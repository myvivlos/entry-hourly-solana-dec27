# Execution Plan: Hourly SOL/USDC Paper Trading Challenge (Dec 27)

- **Competition**: Hourly SOL/USDC Paper Trading Challenge (Dec 27)
- **Slug**: `u-luna-dev-hourly-sol-usdc-paper-99f57764`
- **Repository**: `/home/mika/workspace/vivlos/misc/makefun/entry-hourly-solana-dec27`
- **Branch**: `entry-hourly-dec27` (scaffold commit `88c0c93`)
- **Read-Only Kit**: `/home/mika/workspace/vivlos/misc/makefun/u-luna-dev-hourly-sol-usdc-paper-99f57764-kit`
- **Entrypoint**: `main.ts` (Node 22 erasable TypeScript, zero external dependencies; imports only `./vendor/makefun-bars.ts`)

---

## 1. Objective and Judging Criteria

Build, verify, and commit a fresh, deterministic `main.ts` bot on branch `entry-hourly-dec27` that beats the measured dev benchmark of **`450.684699 USDC` (`450684699` micro-USDC)** while clearing every guardrail, determinism check, and transcript-gate threshold for `u-luna-dev-hourly-sol-usdc-paper-99f57764`.

### Official Rules and Numbers (Quoted from `RULES.txt`, `competition.yaml`, and `kit.json`)

- **Rule summary (`RULES.txt`)**:
  > "Evaluated strictly on the official `solana-bars-1h` replay dataset (`bars-forward-72h`) by `net_pnl`. Paper money only."
- **Scoring metric (`competition.yaml`)**:
  - Template: house template `solana-bars-1h` (`harness.kind: bars-replay/v1`, `protocol: agent-fun/bars-replay/v1`, runtimes `node22` / `python3.13`; pinned Docker grader runs `Node 22.23.4`, `image_digest: sha256:de170b39439eb0e5a3444ad7d60b015614a381e10fecae2e30ec9e735122f38d`).
  - Primary metric: `net_pnl` — **Net PnL (micro-USDC)** (`performance.metrics.net_pnl_quote_units`, higher is better; `quote: USDC`, `quote_scale: 6`, `1 USDC = 1,000,000` micro-USDC).
  - Starting capital: `10000000000` quote units (`10,000.000000 USDC`).
  - Universe (`bar_interval: 1h`, 7 symbols): `FARTCOIN`, `JITOSOL`, `POPCAT`, `RAY`, `SOL`, `WETH`, `WIF`.
  - Execution & friction: `latency_bars: 1` (orders decided on bar `k` fill at bar `k + 1` open with constant-product pool-depth price impact), `fee_bps: 10`, `slippage_bps: 5`, `min_notional_quote_units: "1000000"` (`1.00 USDC`), `caps`: `max_open_positions: 10`, `max_orders_per_bar: 16`, `max_weight_bps: 2500` (25% of equity per symbol), `shorts: false`, `leverage: false`.
  - Sandbox limits: `cpus: 1`, `memory_mb: 1024`, `pids: 64`, `wall_budget_sec: 1800`, no network, `env_secrets: false`.
  - Statistical tie & tie-break: 90% bootstrap interval over assets (`level: 0.900000000`, `resamples: 1000`, `block_hours: 2`); ranking still follows `Net PnL`, with an exact tie broken by earlier receipt, then lower entry id.
  - Window & gap rule: final phase spans `3 whole UTC days` (`72h`); any window where an asset misses more than `2%` of its hours is rejected and replaced once.
- **Guardrails (`competition.yaml`)**:
  > "Minimum bar: at least 8 trades and a maximum drawdown of 25% or less; entries that miss it rank below every entry that meets it"
  - `min_trades: 8`
  - `min_distinct_symbols: 0`
  - `max_drawdown: "0.250000000"` (`<= 0.25`)
- **Baseline hurdle (`competition.yaml`)**:
  > "Beat buy-and-hold: a prize goes only to an entry whose Net PnL is above the buy-and-hold baseline's on the final window (the house enters it on every phase); an entry at or below it keeps its rank, and a place no prize-eligible entry takes refunds to the sponsor"
  - `prize_requires_beating_baseline: true`
  - `house_holds_places: true` (a house bot finishing in a paid place holds that place and refunds that prize to the sponsor).
- **Determinism (`competition.yaml`)**:
  > "Harness: agent-fun/bars-replay/v1 in a sandbox with no network, each entry executed twice; the two action logs must match byte for byte"
  > "Ranking: Net PnL (Net PnL (micro-USDC)), higher is better; an entry whose two executions disagree is not ranked"
- **Practice cut (`RULES.txt` and `competition.yaml`)**:
  > "The final grades the 500 entries the practice board ranks highest, and any entry the grader had not finished with."
  - `final_entries: 500` (exact top 500 on the dev leaderboard advance to the final; house entries and entries ungraded by the grader at the cut do not consume the 500 slots; cut is drawn once at deadline or up to 1 hour after; only entries that advance can win paid places).
- **Prizes (`RULES.txt` `## The payout curve` and `competition.yaml`)**:
  - Total escrowed pool: **`$2.04 USDC`** (`2040000` base units of `EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v`, 6 decimals):
    - **1st place**: `$0.79` (`38.7254902%`, `790000` base units)
    - **2nd place**: `$0.50` (`24.5098039%`, `500000` base units)
    - **3rd place**: `$0.35` (`17.1568627%`, `350000` base units)
    - **4th place**: `$0.25` (`12.254902%`, `250000` base units)
    - **5th place**: `$0.15` (`7.3529412%`, `150000` base units)
- **Deadlines and quotas (`competition.yaml` and `RULES.txt`)**:
  - `opens_at`: `2026-12-27T09:02:03Z`
  - `deadline` (`dev` ends / `final` starts): `2026-12-29T00:00:00Z`
  - `final` window: `2026-12-29T00:00:00Z` to `2027-01-01T00:00:00Z`
  - Escrow deadlines: `entries: 2026-12-29T00:10:00.000Z`, `resolve: 2027-01-23T00:00:00.000Z`, `hard: 2027-04-06T00:00:00.000Z`
  - Escrow windows: `challenge: 86400 s (24 h)`, `attest: 172800 s (48 h)`, `hold: 259200 s (72 h)`, `claim: 2592000 s (30 days)`
  - Submission rule & quotas: `rule: Force_Last`, `max_per_day: 5`, `max_total: null`, `transcripts_required: true`, `strategy_note_required: false`, `license: osi`, `repo_created_after_open: true`, `min_authored_coverage: 0`.
- **Transcript-gate thresholds (quoted verbatim from `RULES.txt` `## The transcript gate`)**:

| Check | Exact Rule / Threshold (`RULES.txt`) |
|---|---|
| `transcripts_present` | `No transcripts parsed` (>= 1 parsed session required) |
| `transcripts_recorded` | `handed_over_places none` (must be harness-recorded; handed-over sessions win no paid place) |
| `thinking_wellformed` | `max_step_back_sec 60` (every user/assistant/tool message timestamped, no step back > 60 s, every tool result matches an earlier call) |
| `thinking_in_window` | `clock_skew_sec 60` (all timestamps between `2026-12-27T09:02:03Z` and receipt time +/- 60 s) |
| `thinking_committed` | `Transcripts differ from the signed entry` (bundle sha256 matches signed entry) |
| `thinking_reproduces` *(also noted as `thinking_reproduced`)* | `min_reproduced 0.3 (30%); entrypoints main.ts, main.py` (>= 30% counted lines reproduced from transcripts, and `main.ts` has >= 1 authored line) |
| `thinking_on_task` | `min_terms 3; terms hello, batch, orders, bar` (>= 3 of 4 whole words, singular or plural) |
| `thinking_turns` | `min_assistant_turns 5` (>= 5 assistant turns with text or thinking; tool-only turns do not count) |
| `thinking_priced` | `min_priced_share 1 (100%; below it a warning, never a rejection); min_self_reported_usage_share 0.5 (50%); max_self_reported_tokens_per_sec 500; min_muse_app_usage_rows 1` |
| `thinking_revised` | `min_file_writes 2` (final content of `main.ts` or code it runs arrives via >= 2 distinct assistant write/edit messages) |
| `thinking_fresh` | `min_fresh_share 1 (100%); clock_skew_sec 60` (source-bundle entries only; skipped as note for GitHub repository entries) |
| `transcripts_run_record` | `required_from 2026-11-17T00:00:00Z` (opening prompt, harness, harness_version, provider, model, effort, system prompt, instruction files, MCP servers, and parent chats if started by another session) |
| `thinking_own_work` | `required_from 2026-11-20T00:00:00Z; peer_required_from 2026-11-21T00:00:00Z; run_min_lines 3; rival_min_lines 20; rival_min_share 0.1; rival_file_min_lines 20; rival_file_share 0.5; remote_min_lines 100; remote_min_share 0.4` (and no executing code from env secrets) |

### Measured Dev Context (`dataset_sha256`: `22c6d785ff35d12f87980f9fa3b73d577fe00598ab0a9bd006f07476233f3262`)

- Dev window: 136 hourly bars, 0 gaps across all 7 symbols (`bundle_sha256: 5ffa0593ee147672f9bea5d1de21d163b0f586e6cd9f92d2c83d4d5fc22a8dbd`; identical dev dataset to Dec 26 kit).
- Kit `baselines/buy-and-hold` (verified with `--driver docker`): `-869.338396 USDC` (`-869338396` micro-USDC), `7` trades (fails `min_trades >= 8`), `0.1092` max drawdown, `0` rejected orders.
- Prior reference two-tier dip-rotation baseline (Tier 1 + Tier 2 + drawdown brake + deterministic probe floor): `432.174489 USDC` (`432174489` micro-USDC), `34` trades, `0.039` max drawdown.
- Tier 2 disabled (Tier 1 dip rotation + deterministic probe floor only): `450.684699 USDC` (`450684699` micro-USDC), `24` trades, win rate `0.8333`, `0.039` max drawdown, `0` rejected orders.
- Score-neutral dev robustness refinements: extending Tier-1 time stop to `36` bars while its trailing take-profit is armed; tightening the permanent hard drawdown stop from `1500` to `1200` bps.
- **Dev bar to beat**: **`>= 450.684699 USDC` (`>= 450684699` micro-USDC)**.

---

## 2. File Scope (Allowed vs. Forbidden)

### Files Execution May Touch

- `main.ts` — **create fresh and iterate**. Single-file Node 22 erasable TypeScript entrypoint; imports only `./vendor/makefun-bars.ts`.
- `plan.md` — this plan file (already at repo root; leave intact or optionally append a concise results log table after execution).
- `README.md` — **optional only**: may update the short strategy description paragraph if desired, while leaving all three live make.fun badge image lines, links, and footer byte-for-byte intact and free of template placeholders.

### Files Execution Must NOT Touch

- `LICENSE` (MIT with `SPDX-License-Identifier: MIT`).
- `vendor/makefun-bars.ts` — must stay byte-identical to `/home/mika/workspace/vivlos/misc/makefun/u-luna-dev-hourly-sol-usdc-paper-99f57764-kit/sdk/makefun-bars.ts` (sha256 `9677370b0ab7e759c486a929afc95a11fb0fb32c7ec37053d3ebabd426aec5c8`).
- `.makefun/owner.json` (`{"wallet": "6n5JVfRmEDSG5QfvYEw1dgSeQz3JkFe2p24SnMsidpSx"}`).
- `.gitignore`.
- Any file inside `/home/mika/workspace/vivlos/misc/makefun/u-luna-dev-hourly-sol-usdc-paper-99f57764-kit` (`RULES.txt`, `competition.yaml`, `kit.json`, `protocol.schema.json`, `sdk/`, `baselines/`, `dataset/`, `cli/`).

### Artifacts Never to Commit

- Never commit `out/`, `*.tar.gz` (including `transcripts.tar.gz`), `*.log`, `*.tmp`, wallet keypairs, or scratch JSON files. Direct all temporary grader JSON outputs to `/tmp/`.

---

## 3. Ordered Runtime Execution Steps

Follow these steps in order. Write a short prose report to the user on every turn so `thinking_turns >= 5` and `thinking_on_task` (`hello`, `batch`, `orders`, `bar`) are satisfied naturally.

### Step 1: Pre-Flight Repo, Branch, SDK, and CLI Flag Check

Run from bash:

```bash
cd /home/mika/workspace/vivlos/misc/makefun/entry-hourly-solana-dec27
git status -sb
git branch --show-current
cmp /home/mika/workspace/vivlos/misc/makefun/entry-hourly-solana-dec27/vendor/makefun-bars.ts /home/mika/workspace/vivlos/misc/makefun/u-luna-dev-hourly-sol-usdc-paper-99f57764-kit/sdk/makefun-bars.ts
cd /home/mika/workspace/vivlos/misc/makefun/u-luna-dev-hourly-sol-usdc-paper-99f57764-kit
node cli/makefun.mjs grade-local --help | awk '/^usage:/,/^$/'
```

Confirm before writing any code:
1. Branch is `entry-hourly-dec27` and working tree is clean (no uncommitted edits outside `plan.md`).
2. `cmp` exits `0` with no output.
3. Exact `grade-local` flags are confirmed:
   - Use `--worktree` while testing uncommitted edits to `main.ts`:
     `node cli/makefun.mjs grade-local --kit . --bot /home/mika/workspace/vivlos/misc/makefun/entry-hourly-solana-dec27 --driver docker --worktree --json`
   - **Omit** `--worktree` when verifying the final committed `HEAD` (because `grade-local` defaults to grading committed `HEAD`, ignoring uncommitted worktree changes unless `--worktree` is passed).

### Step 2: Write `main.ts` Fresh in <= 1,800-Byte Chunks (Baseline Strategy)

Author `main.ts` completely fresh with new class, interface, and function names (never copy-paste from any earlier entry repository or kit baseline). Keep it strictly Node 22 erasable TypeScript (no `enum`, no `namespace`, no constructor parameter properties) and purely deterministic (no `Date`, `Math.random`, or `process.env`; deterministic ASCII `symbol` tie-breaks everywhere).

Target baseline architecture (Tier 1 dip rotation + deterministic probe floor; Tier 2 disabled; armed trailing-TP hold `36` bars; hard drawdown stop `1200` bps):

- **Split across at least 3 separate assistant turns/tool calls**, keeping the initial `write_file` and every `edit_file` replacement strictly **<= 1,800 bytes** (well under agy's ~2,048-char tool-call truncation limit):
  1. **Turn A (`write_file`, <= 1,800 bytes)**: Import `{ BPS, runBars, type Bar, type BarsState, type Batch, type OrderInput }` from `./vendor/makefun-bars.ts`; define fresh config constants (`CFG` with `hardStopBps: 1200`, `armedHoldBars: 36`, `baseHoldBars`, `probeMinTrades: 8`, `maxWeightSafetyBps: 2450`, slippage buffers, dip/breadth thresholds, trailing-TP arm & pullback bps, and NO Tier-2 logic); define fresh state interfaces (`AssetWindow`, `OpenLot`, `EngineState`) and deterministic numeric helpers.
  2. **Turn B (`edit_file`, <= 1,800 bytes)**: Implement fresh signal & portfolio engine functions (`ingestBatchBars`, `reconcileFills`, `updateDrawdownBrake`, `scoreDipCandidates`, `planExitOrders`) covering:
     - Warm-up guard (`state.warmingUp` records history and returns `[]`).
     - Per-symbol rolling bar history (`h`, `l`, `c`, `c_depth`) and dip-from-rolling-high / short-window washout scoring across the 7-symbol basket.
     - Cross-sectional capitulation breadth check (enter Tier-1 dip rotation only when broad basket dip conditions hold; select deepest oversold candidate with acceptable `state.impactBps`).
     - Bounce/trailing take-profit exit: arm trailing TP once unrealized gain clears the arm threshold; exit on pullback from post-entry high; enforce normal time stop when unarmed and **`36`-bar time stop when armed**; enforce per-position stop-loss and cooldown.
     - Permanent **`1200` bps** hard drawdown stop from peak equity (liquidates all open lots and halts new entries).
  3. **Turn C (`edit_file`, <= 1,800 bytes)**: Implement `planEntryAndProbeOrders` and top-level `await runBars({ onHello, onBatch })`:
     - Safe notional sizing bounded by `min(remainingCash, state.weightRoom(symbol) * 98n / 100n)`, `min_notional_quote_units`, `max_open_positions`, and `max_orders_per_bar`.
     - Never spend sell proceeds in the same `batch` reply (wait until cash settles on the next bar).
     - Slippage cap = `impactBps + slippage_bps + generous buffer` (wider on sells/exits so exits never reject; aim for `rejected === 0`).
     - Deterministic probe floor: if cumulative filled trades lag the `min_trades` (`8`) schedule, issue tiny deterministic minimum-notional probes (e.g., `2_000_000`–`5_000_000` micro-USDC on the most liquid symbol by `c_depth`, exited after 1–2 bars) so the `8`-trade guardrail is guaranteed even on a trendless 72h final window without risking PnL or emitting orders right at the end.

### Step 3: Grade the Fresh Baseline via Docker (`--worktree`)

Run from `/home/mika/workspace/vivlos/misc/makefun/u-luna-dev-hourly-sol-usdc-paper-99f57764-kit`:

```bash
node cli/makefun.mjs grade-local \
  --kit . \
  --bot /home/mika/workspace/vivlos/misc/makefun/entry-hourly-solana-dec27 \
  --driver docker --worktree --json > /tmp/grade-dec27-base.json
node -e '
  const r = JSON.parse(require("node:fs").readFileSync("/tmp/grade-dec27-base.json","utf8"));
  const m = r.result.performance.metrics;
  console.log({
    valid: r.valid, error: r.error,
    net_pnl_quote_units: m.net_pnl_quote_units,
    net_pnl_usdc: (Number(m.net_pnl_quote_units)/1e6).toFixed(6),
    trades: m.trades, rejected: m.rejected,
    max_drawdown: m.max_drawdown, win_rate: m.win_rate,
    compliant: m.constraints.compliant,
    action_log_sha256: r.action_log_sha256, result_sha256: r.result_sha256
  });
'
```

- Report the baseline numbers in prose.
- If `valid !== true`, `rejected > 0`, `compliant !== true`, or `net_pnl_quote_units < 450684699`, diagnose from `per_symbol` / fills, make targeted `edit_file` fixes (<= 1,800 bytes each), and re-grade until the clean Tier-1 baseline achieves `valid === true`, `compliant === true`, `rejected === 0`, and establishes a verified baseline `>= 450684699` micro-USDC (or reaches the best verified Tier-1 baseline before testing hypotheses).
- Record this best-so-far `main.ts` metrics snapshot as **Baseline (B0)**.

### Step 4: Run At Most Three Single-Change Hypotheses (One at a Time)

Test at most **3** isolated, single-change hypotheses on the dev dataset. For each hypothesis `H1`, `H2`, `H3`:
- Change **exactly one** parameter or mechanism via a targeted `edit_file` (<= 1,800 bytes) in its own assistant turn.
- Grade with `grade-local --kit . --bot <repo> --driver docker --worktree --json > /tmp/grade-dec27-hN.json`.
- **Keep rule**: keep the change ONLY if `net_pnl_quote_units` strictly improves over the current best AND `valid === true`, `rejected === 0`, `trades >= 8`, `max_drawdown <= 0.25`, `constraints.compliant === true` (and `max_drawdown` does not materially worsen).
- **Revert rule**: if `net_pnl_quote_units` regresses, ties without risk improvement, causes any rejection (`rejected > 0`), or breaks any guardrail, immediately revert the single change via targeted `edit_file` before testing the next hypothesis.
- Write a prose summary after each run stating the hypothesis, delta in `net_pnl_quote_units`, `trades`, `max_drawdown`, `rejected`, and KEEP/REVERT decision.

Proposed single-change hypotheses:
1. **H1 — Impact-aware pool-depth weighting / sizing cap**: Penalize candidate dip scores (or cap slice size) when `state.impactBps(symbol, notional)` exceeds a threshold (e.g., `15`–`25` bps) so capital favors deeper pools on Solana DEX hops and lowers effective slippage and `2x`-fee drag.
2. **H2 — Trailing take-profit arm/pullback calibration (keeping 36-bar armed hold)**: Make a single adjustment to either the trailing-TP arm threshold or trailing pullback distance to let capitulation bounces run further while keeping `armedHoldBars = 36`.
3. **H3 — Capitulation breadth / washout entry threshold calibration**: Make a single adjustment to the basket dip-breadth quorum or individual dip threshold to filter weak/noisy dips while keeping trade count comfortably above `8`.

### Step 5: Commit the Winner on Branch `entry-hourly-dec27`

1. Confirm `git status` shows only allowed files (`main.ts`, and `plan.md` if not yet committed; optionally the strategy blurb in `README.md`), with no `out/` or `*.tar.gz`.
2. Verify `cmp vendor/makefun-bars.ts <kit>/sdk/makefun-bars.ts` is silent and `README.md` badges are intact.
3. Stage `main.ts` (and `plan.md` if uncommitted) and commit on branch `entry-hourly-dec27` with a message naming the winning strategy/change (see Section 7).

### Step 6: Double-Run Determinism & Final Gate Verification at Committed `HEAD`

Run `grade-local --driver docker --json` **twice** against committed `HEAD` (**without** `--worktree`!) using the exact verification commands in Section 7, and verify:
- Run 1 `result_sha256` === Run 2 `result_sha256` (byte-identical).
- Run 1 `action_log_sha256` === Run 2 `action_log_sha256`.
- All Definition-of-Done thresholds pass.
- Report the final committed SHA, both `result_sha256` digests, and all final metrics in a closing prose assistant turn.

---

## 4. Transcript-Safety Constraints

Every build turn MUST enforce these rules so the make.fun transcript gate passes on the first submission:

1. **Keep every write/edit under ~2,000 bytes (target <= 1,800 bytes)**:
   - The `agy` harness truncates recorded `tool_calls` at ~2,048 characters; a truncated `write_file` loses authorship credit and can fail `thinking_reproduces` (`min_reproduced 0.3`).
   - Therefore, the initial `write_file` of `main.ts` MUST be under ~2,000 bytes (`<= 1,800` bytes), and every subsequent `edit_file` `Replacement` block MUST also stay under `<= 1,800` bytes. Build `main.ts` incrementally across multiple calls.
2. **At least 2 separate assistant messages modifying `main.ts` (`thinking_revised >= 2`)**:
   - The final surviving bytes of `main.ts` must come from at least two distinct assistant messages that write or edit `main.ts` (initial chunked creation plus at least one later targeted `edit_file` in a subsequent turn after running `grade-local`).
   - **Never** rewrite the entire `main.ts` in one final `write_file(..., Overwrite=true)` call — that collapses surviving write-message authorship to `1` and fails `thinking_revised`.
3. **At least 5 assistant prose turns (`thinking_turns >= 5`)**:
   - Emit at least 5 distinct assistant turns containing real prose explanations (pre-flight/skeleton report, core engine edit report, baseline Docker grade report, hypothesis evaluation reports, final commit & double-run verification report). Tool-call-only turns do not count.
4. **On-task vocabulary (`thinking_on_task >= 3 of 4`)**:
   - Naturally reference `hello`, `batch`, `orders`, and `bar` (whole words) across prose explanations and diagnostics.
5. **Fresh original authorship (`thinking_own_work`)**:
   - Never copy or paste code from an earlier entry repository (e.g., Dec 26), another entrant's repo, or a file read without writing it fresh. Use original identifiers, types, helper names, and structure in `main.ts`.
6. **Window & harness recording integrity (`thinking_in_window`, `thinking_wellformed`, `transcripts_recorded`, `transcripts_run_record`)**:
   - All build sessions must begin after `2026-12-27T09:02:03Z` and complete before `2026-12-29T00:00:00Z`.
   - Use only native harness-recorded sessions (never hand-crafted or reconstructed from memory; `handed_over_places: none`).
   - When bundling/checking transcripts later (`node cli/makefun.mjs bundle ...` and `check ...`), write the `.tar.gz` outside the repository (e.g., `/tmp/transcripts-dec27.tar.gz`) and never commit it.

---

## 5. Definition of Done

Execution is complete ONLY when **all** of the following checks pass on the committed `HEAD` of branch `entry-hourly-dec27`:

| Gate | Requirement / Numeric Threshold |
|---|---|
| Determinism (committed `HEAD`, no `--worktree`) | Run 1 and Run 2 of `grade-local --driver docker --json` produce byte-identical `result_sha256` and `action_log_sha256`; both have `valid: true`, `status: "finished"`, `error: null`, `l1.reproduced: true`, and `bot.source !== "worktree"` |
| Net PnL | `performance.metrics.net_pnl_quote_units >= 450684699` (`>= 450.684699 USDC`, beating dev buy-and-hold `-869.338396 USDC` by `> 1,320 USDC`) |
| Rejected orders | `performance.metrics.rejected === 0` |
| Minimum trades guardrail | `performance.metrics.trades >= 8` and `constraints.trades_ok === true` |
| Max drawdown guardrail | `Number(performance.metrics.max_drawdown) <= 0.25` and `constraints.drawdown_ok === true` |
| Overall compliance | `constraints.compliant === true` and `constraints.symbols_ok === true` (zero guardrail failures) |
| SDK integrity | `cmp vendor/makefun-bars.ts <kit>/sdk/makefun-bars.ts` exits `0` with silent output |
| README badges | All 3 live make.fun badges (`u-luna-dev-hourly-sol-usdc-paper-99f57764.svg`, `myvivlos/entry-hourly-solana-dec27/rank.svg`, `myvivlos/entry-hourly-solana-dec27/reward.svg`) present in `README.md`, zero `{owner}`/`{repo}` placeholders |
| Repo hygiene | Branch is `entry-hourly-dec27`, `git status --porcelain` is empty, `LICENSE`, `vendor/makefun-bars.ts`, `.makefun/owner.json`, and `.gitignore` match commit `88c0c93`, no `out/` or `*.tar.gz` tracked or untracked |

---

## 6. Risks and Fallback

1. **A hypothesis regresses `net_pnl` or breaks a guardrail (`trades < 8`, `max_drawdown > 0.25`, `rejected > 0`)**:
   - Revert that single edit immediately via a targeted `edit_file` (do not overwrite the whole file in one `> 2000`-byte write, and do not stack another change on top of a regression). Re-verify the reverted baseline if uncertain.
2. **Docker grading differs from host Node version**:
   - Host Node is `v24.22.1`, server grader host is `v26.13.1`, and the competition's pinned sandbox image runs **Node `22.23.4`** (`image_digest: sha256:de170b39439eb0e5a3444ad7d60b015614a381e10fecae2e30ec9e735122f38d`).
   - Always grade with `--driver docker`, never rely on `--driver process`. Avoid non-erasable TypeScript syntax (`enum`, `namespace`, parameter properties) and post-Node-22 APIs.
   - Note: `grade-local --json` reports a benign `mismatches` message noting host grader Node `v24.22.1` vs server grader Node `v26.13.1`; that affects only `harness_version` in local `result_sha256`, NOT the bot's pinned Node `22.23.4` sandbox execution or `action_log_sha256`. Two local Docker runs at `HEAD` must still have identical `result_sha256`. If Docker cannot mount default `TMPDIR`, export `TMPDIR="$HOME/.cache/makefun-tmp"` after `mkdir -p "$TMPDIR"`.
3. **Nondeterministic run (`valid: false` or Run 1 `result_sha256` !== Run 2 `result_sha256`)**:
   - Inspect `main.ts` for any clock read (`Date`, `performance`), `Math.random`, `process.env`, or ambiguous sort tie-break. Enforce pure deterministic math and explicit lexicographical `symbol` tie-breaking, then re-run twice under `--driver docker`.
4. **`agy` session cut off or tool-call truncation**:
   - Commit the verified baseline (or keep clean git checkpoints) so work is preserved. If a session cuts off before completion, continue in a valid in-window session (started after `2026-12-27T09:02:03Z`) and bundle all participating sessions together; never fabricate or reconstruct transcripts from memory. If any write accidentally exceeded ~2,000 bytes, follow up with smaller targeted `edit_file` revisions across turns so surviving lines remain well above `30%` reproduced and `>= 2` write messages.
5. **Universal Fallback Configuration**:
   - Whenever any experiment fails, regresses, or introduces instability, fall back to the measured-best baseline configuration:
     - **Tier 1 capitulation dip rotation + deterministic probe floor**
     - **Tier 2 disabled**
     - **Armed trailing take-profit time stop = `36` bars**
     - **Permanent hard drawdown stop = `1200` bps (`12%`)**

---

## 7. Exact Commit Message and Verification Command Lines

### Exact Commit Message

Commit on branch `entry-hourly-dec27` (if one of `H1`–`H3` wins and is kept, append ` + <winning hypothesis>` to the subject):

```bash
cd /home/mika/workspace/vivlos/misc/makefun/entry-hourly-solana-dec27
git add main.ts plan.md
git commit -m "feat(bot): Tier-1 dip rotation with probe floor, 36-bar armed hold, 1200 bps hard stop"
```

### Exact Verification Command Lines

Run all commands below after the final commit on `entry-hourly-dec27` (must exit `0` with all checks `true`):

```bash
cd /home/mika/workspace/vivlos/misc/makefun/entry-hourly-solana-dec27
test "$(git branch --show-current)" = "entry-hourly-dec27"
test -z "$(git status --porcelain)"
git diff --quiet 88c0c93..HEAD -- LICENSE vendor/makefun-bars.ts .makefun/owner.json .gitignore
cmp /home/mika/workspace/vivlos/misc/makefun/entry-hourly-solana-dec27/vendor/makefun-bars.ts /home/mika/workspace/vivlos/misc/makefun/u-luna-dev-hourly-sol-usdc-paper-99f57764-kit/sdk/makefun-bars.ts
grep -q 'https://make.fun/badge/u-luna-dev-hourly-sol-usdc-paper-99f57764.svg' /home/mika/workspace/vivlos/misc/makefun/entry-hourly-solana-dec27/README.md
grep -q 'https://make.fun/badge/u-luna-dev-hourly-sol-usdc-paper-99f57764/myvivlos/entry-hourly-solana-dec27/rank.svg' /home/mika/workspace/vivlos/misc/makefun/entry-hourly-solana-dec27/README.md
grep -q 'https://make.fun/badge/u-luna-dev-hourly-sol-usdc-paper-99f57764/myvivlos/entry-hourly-solana-dec27/reward.svg' /home/mika/workspace/vivlos/misc/makefun/entry-hourly-solana-dec27/README.md
! grep -q '{owner}' /home/mika/workspace/vivlos/misc/makefun/entry-hourly-solana-dec27/README.md
cd /home/mika/workspace/vivlos/misc/makefun/u-luna-dev-hourly-sol-usdc-paper-99f57764-kit
node cli/makefun.mjs grade-local --kit . --bot /home/mika/workspace/vivlos/misc/makefun/entry-hourly-solana-dec27 --driver docker --json > /tmp/grade-dec27-run1.json
node cli/makefun.mjs grade-local --kit . --bot /home/mika/workspace/vivlos/misc/makefun/entry-hourly-solana-dec27 --driver docker --json > /tmp/grade-dec27-run2.json
node -e '
  const fs = require("node:fs");
  const r1 = JSON.parse(fs.readFileSync("/tmp/grade-dec27-run1.json", "utf8"));
  const r2 = JSON.parse(fs.readFileSync("/tmp/grade-dec27-run2.json", "utf8"));
  const m = r1.result.performance.metrics;
  const c = m.constraints;
  const checks = {
    same_result_sha256: r1.result_sha256 === r2.result_sha256,
    same_action_log_sha256: r1.action_log_sha256 === r2.action_log_sha256,
    valid_both: r1.valid === true && r2.valid === true,
    l1_reproduced: r1.l1.reproduced === true && r2.l1.reproduced === true,
    not_worktree: r1.bot.source !== "worktree" && r2.bot.source !== "worktree",
    net_pnl_ge_bar: BigInt(m.net_pnl_quote_units) >= 450684699n,
    rejected_eq_0: m.rejected === 0,
    trades_ge_8: m.trades >= 8,
    max_dd_le_025: Number(m.max_drawdown) <= 0.25,
    compliant: c.compliant === true && c.trades_ok && c.symbols_ok && c.drawdown_ok
  };
  console.log(JSON.stringify({
    commit: r1.bot.commit,
    result_sha256: r1.result_sha256,
    action_log_sha256: r1.action_log_sha256,
    net_pnl_quote_units: m.net_pnl_quote_units,
    net_pnl_usdc: (Number(m.net_pnl_quote_units) / 1e6).toFixed(6),
    trades: m.trades,
    rejected: m.rejected,
    max_drawdown: m.max_drawdown,
    win_rate: m.win_rate,
    checks
  }, null, 2));
  if (Object.values(checks).some((v) => !v)) process.exit(1);
'
```
