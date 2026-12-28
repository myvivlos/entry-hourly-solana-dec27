import { BPS, runBars, type Bar, type BarsState, type Batch, type OrderInput } from './vendor/makefun-bars.ts';

const CFG = {
  lookbackBars: 24,
  minHistoryBars: 4,
  dipFromHighBps: 550,
  minRet1hBps: 70,
  breadthDipBps: 250,
  breadthMinCount: 4,
  maxConcurrentLots: 4,
  targetWeightBps: 2400,
  maxImpactBps: 45,
  entrySlippageBufferBps: 220,
  exitSlippageBufferBps: 900,
  tpArmBps: 250,
  tpPullbackBps: 140,
  unarmedHoldBars: 16,
  armedHoldBars: 36,
  lotStopBps: 750,
  cooldownBars: 4,
  softBrakeBps: 600,
  hardStopBps: 1200,
  minTradesTarget: 8,
  probeStartBar: 20,
  probeSpacingBars: 8,
  probeNotionalUnits: 1_500_000n,
} as const;

interface AssetHistory {
  closes: number[];
  highs: number[];
  minDepthRaw: number;
  cooldownUntil: number;
}

interface OpenLot {
  symbol: string;
  entryBar: number;
  entryPrice: number;
  peakClose: number;
  armed: boolean;
  isProbe: boolean;
}

interface EngineState {
  barIndex: number;
  peakEquity: bigint;
  halted: boolean;
  filledTrades: number;
  lastProbeBar: number;
  assets: Map<string, AssetHistory>;
  lots: Map<string, OpenLot>;
}

function createEngine(state: BarsState): EngineState {
  const assets = new Map<string, AssetHistory>();
  for (const sym of state.symbols.keys()) {
    assets.set(sym, { closes: [], highs: [], minDepthRaw: 0, cooldownUntil: -1 });
  }
  return {
    barIndex: 0,
    peakEquity: state.equity,
    halted: false,
    filledTrades: 0,
    lastProbeBar: -100,
    assets,
    lots: new Map(),
  };
}

function ingestBars(eng: EngineState, batch: Batch): void {
  const cap = CFG.lookbackBars + 4;
  for (const b of batch.bars) {
    let h = eng.assets.get(b.symbol);
    if (!h) {
      h = { closes: [], highs: [], minDepthRaw: 0, cooldownUntil: -1 };
      eng.assets.set(b.symbol, h);
    }
    h.closes.push(Number(b.c));
    h.highs.push(Number(b.h));
    if (h.closes.length > cap) h.closes.shift();
    if (h.highs.length > cap) h.highs.shift();
    h.minDepthRaw = b.c_depth.reduce((mn, d) => Math.min(mn, Number(d)), Infinity);
  }
}

function syncFills(eng: EngineState, state: BarsState, batch: Batch, probes: Set<string>): void {
  for (const f of batch.fills) {
    if (f.status !== 'filled') continue;
    eng.filledTrades++;
    if (f.side === 'buy' && !eng.lots.has(f.symbol)) {
      const px = Number(f.price);
      eng.lots.set(f.symbol, {
        symbol: f.symbol,
        entryBar: eng.barIndex,
        entryPrice: px,
        peakClose: Number(state.close(f.symbol) ?? BigInt(f.price)),
        armed: false,
        isProbe: probes.has(f.symbol),
      });
    }
  }
  probes.clear();
  for (const sym of [...eng.lots.keys()]) {
    const pos = state.positions.get(sym);
    if (!pos || pos.qty === 0n) { eng.lots.delete(sym); continue; }
    const lot = eng.lots.get(sym)!;
    const c = state.close(sym);
    if (c !== null) {
      const cn = Number(c);
      if (cn > lot.peakClose) lot.peakClose = cn;
      if (((cn - lot.entryPrice) * 10000) / lot.entryPrice >= CFG.tpArmBps) lot.armed = true;
    }
  }
}

function computeDrawdownBps(eng: EngineState, state: BarsState): number {
  if (state.equity > eng.peakEquity) eng.peakEquity = state.equity;
  if (eng.peakEquity <= 0n) return 0;
  const dd = Number(((eng.peakEquity - state.equity) * 10000n) / eng.peakEquity);
  if (dd >= CFG.hardStopBps) eng.halted = true;
  return dd;
}

function collectExits(eng: EngineState, state: BarsState): { orders: OrderInput[]; exiting: Set<string> } {
  const orders: OrderInput[] = [];
  const exiting = new Set<string>();
  const syms = [...eng.lots.keys()].sort();
  for (const sym of syms) {
    const lot = eng.lots.get(sym)!;
    const pos = state.positions.get(sym);
    const close = state.close(sym);
    if (!pos || pos.qty === 0n || close === null) continue;
    const cn = Number(close);
    const pnlBps = ((cn - lot.entryPrice) * 10000) / lot.entryPrice;
    const pullbackBps = lot.peakClose > 0 ? ((lot.peakClose - cn) * 10000) / lot.peakClose : 0;
    const held = eng.barIndex - lot.entryBar;
    const holdLimit = lot.armed ? CFG.armedHoldBars : CFG.unarmedHoldBars;
    const stopHit = pnlBps <= -CFG.lotStopBps;
    const tpHit = lot.armed && pullbackBps >= CFG.tpPullbackBps;
    if (eng.halted || lot.isProbe || stopHit || tpHit || held >= holdLimit) {
      if (stopHit) {
        const asset = eng.assets.get(sym);
        if (asset) asset.cooldownUntil = eng.barIndex + CFG.cooldownBars;
      }
      const val = state.value(sym, pos.qty, close);
      const imp = Number(state.impactBps(sym, val) ?? 0n);
      const maxSlip = Math.min(10000, imp + state.hello.fees.slippage_bps + CFG.exitSlippageBufferBps);
      orders.push({ side: 'sell', symbol: sym, qty: pos.qty, max_slippage_bps: maxSlip });
      exiting.add(sym);
    }
  }
  return { orders, exiting };
}

interface DipCandidate {
  symbol: string;
  score: number;
  minDepthRaw: number;
}

function findDipCandidates(eng: EngineState, state: BarsState): DipCandidate[] {
  const syms = [...state.symbols.keys()].sort();
  let breadth = 0;
  const candidates: DipCandidate[] = [];
  for (const sym of syms) {
    const h = eng.assets.get(sym);
    if (!h || h.closes.length < CFG.minHistoryBars || state.close(sym) === null) continue;
    const win = h.highs.slice(-CFG.lookbackBars);
    const peak = Math.max(...win);
    const cur = h.closes[h.closes.length - 1];
    const prev = h.closes[h.closes.length - 2];
    if (peak <= 0 || prev <= 0) continue;
    const dipBps = ((peak - cur) * 10000) / peak;
    const ret1hBps = ((cur - prev) * 10000) / prev;
    if (dipBps >= CFG.breadthDipBps) breadth++;
    if (eng.lots.has(sym) || eng.barIndex < h.cooldownUntil) continue;
    if (dipBps >= CFG.dipFromHighBps && ret1hBps >= CFG.minRet1hBps) {
      candidates.push({ symbol: sym, score: dipBps, minDepthRaw: h.minDepthRaw });
    }
  }
  if (breadth < CFG.breadthMinCount) return [];
  candidates.sort((a, b) => (b.score - a.score) || (a.symbol < b.symbol ? -1 : a.symbol > b.symbol ? 1 : 0));
  return candidates;
}

function pickProbeSymbol(eng: EngineState, state: BarsState, skip: Set<string>): string | null {
  let best: string | null = null;
  let bestDepth = -1;
  for (const sym of [...state.symbols.keys()].sort()) {
    if (eng.lots.has(sym) || skip.has(sym) || state.close(sym) === null) continue;
    const d = eng.assets.get(sym)?.minDepthRaw ?? 0;
    if (d > bestDepth) { bestDepth = d; best = sym; }
  }
  return best;
}

let eng: EngineState | null = null;
const pendingProbes = new Set<string>();

await runBars({
  onHello(state) {
    eng = createEngine(state);
    pendingProbes.clear();
  },
  onBatch(state, batch) {
    const e = eng ?? (eng = createEngine(state));
    ingestBars(e, batch);
    syncFills(e, state, batch, pendingProbes);
    e.barIndex++;
    if (state.warmingUp) return [];
    const ddBps = computeDrawdownBps(e, state);
    const { orders, exiting } = collectExits(e, state);
    if (e.halted) return orders;
    const minNotional = BigInt(state.hello.fees.min_notional_quote_units);
    const maxOrders = state.hello.caps.max_orders_per_bar;
    let cashLeft = state.cash;
    let active = e.lots.size - exiting.size;
    const bought = new Set<string>(exiting);
    const wBps = BigInt(ddBps >= CFG.softBrakeBps ? Math.floor(CFG.targetWeightBps / 2) : CFG.targetWeightBps);
    const targetSlice = (state.equity * wBps) / BPS;
    for (const c of findDipCandidates(e, state)) {
      if (active >= CFG.maxConcurrentLots || orders.length >= maxOrders) break;
      const room = (state.weightRoom(c.symbol) * 97n) / 100n;
      let spend = targetSlice < room ? targetSlice : room;
      if (cashLeft < spend) spend = cashLeft;
      if (spend < minNotional) continue;
      const imp = Number(state.impactBps(c.symbol, spend) ?? 0n);
      if (imp > CFG.maxImpactBps) continue;
      const maxSlip = Math.min(10000, imp + state.hello.fees.slippage_bps + CFG.entrySlippageBufferBps);
      orders.push({ side: 'buy', symbol: c.symbol, notional_quote_units: spend, max_slippage_bps: maxSlip });
      cashLeft -= spend;
      active++;
      bought.add(c.symbol);
    }
    const projected = e.filledTrades + e.lots.size * 2;
    if (projected < CFG.minTradesTarget && e.barIndex >= CFG.probeStartBar && e.barIndex - e.lastProbeBar >= CFG.probeSpacingBars && orders.length < maxOrders) {
      const sym = pickProbeSymbol(e, state, bought);
      if (sym && cashLeft >= CFG.probeNotionalUnits && state.weightRoom(sym) >= CFG.probeNotionalUnits && CFG.probeNotionalUnits >= minNotional) {
        const imp = Number(state.impactBps(sym, CFG.probeNotionalUnits) ?? 0n);
        orders.push({ side: 'buy', symbol: sym, notional_quote_units: CFG.probeNotionalUnits, max_slippage_bps: Math.min(10000, imp + 150) });
        pendingProbes.add(sym);
        e.lastProbeBar = e.barIndex;
      }
    }
    return orders;
  },
});
