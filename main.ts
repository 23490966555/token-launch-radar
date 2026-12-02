// Token Launch Radar — build script (entry point).
//
// What it does:
//   1. Reads the baked snapshot in ./data.json (real tokens fetched from the
//      DexScreener public API; see README.md for when it was captured).
//   2. Computes a transparent 0-100 rug-risk score for every token from the
//      snapshot's own fields (see scoreRisk() below — the formula is also
//      shown in the dashboard's "How the risk score works" panel).
//   3. Writes the built dashboard to ./out/dashboard/ :
//        index.html, app.css, app.js  (copied from ./dashboard/)
//        data.js                      (generated: snapshot + scored tokens)
//
// Run it with plain Node 22 (standard library only, no installs, no network):
//   node main.ts
// Then open out/dashboard/index.html in a browser. The page renders with
// no network calls at view time: all data is embedded in data.js.

import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = process.env.OUT_DIR ?? join(ROOT, "out", "dashboard");

type TokenLinks = { website?: string; twitter?: string; telegram?: string };
type Txns = { buys?: number; sells?: number };
type RawToken = {
  address: string;
  name: string;
  symbol: string;
  pairAddress: string;
  dex: string;
  priceUsd: number | null;
  liquidityUsd: number | null;
  volume24h: number | null;
  txns24h: Txns | null;
  change5m: number | null;
  change1h: number | null;
  change24h: number | null;
  fdv: number | null;
  marketCap: number | null;
  pairCreatedAt: number | null;
  links: TokenLinks;
  holders: null;
};
type RiskFactor = { label: string; points: number };
type ScoredToken = RawToken & {
  risk: number;
  verdict: "Low" | "Medium" | "High";
  factors: RiskFactor[];
  ageMinutes: number | null;
};
type Snapshot = {
  generatedAt: string;
  generatedAtWib: string;
  source: string;
  chain: string;
  note: string;
  tokens: RawToken[];
};

// ---------------------------------------------------------------------------
// Risk model (0-100, higher = riskier). Every point comes from a real field.
// The dashboard shows this same formula and each token's factor breakdown.
// ---------------------------------------------------------------------------
export function scoreRisk(t: RawToken, snapshotMs: number): { risk: number; factors: RiskFactor[] } {
  const factors: RiskFactor[] = [];
  const liq = t.liquidityUsd;
  const vol = t.volume24h;

  // 1. Liquidity — thin or unknown liquidity is the biggest single risk.
  if (liq === null || liq === undefined) factors.push({ label: "Liquidity unknown (not reported)", points: 25 });
  else if (liq < 1000) factors.push({ label: "Liquidity under $1,000", points: 30 });
  else if (liq < 5000) factors.push({ label: "Liquidity under $5,000", points: 22 });
  else if (liq < 10000) factors.push({ label: "Liquidity under $10,000", points: 15 });
  else if (liq < 50000) factors.push({ label: "Liquidity under $50,000", points: 8 });

  // 2. Volume vs liquidity — volume many times the liquidity is abnormal,
  //    and zero volume on a fresh launch means nobody is trading it.
  if (liq !== null && liq > 0 && vol !== null && vol > 10 * liq) {
    factors.push({ label: "24h volume is >10x its liquidity", points: 10 });
  } else if (vol === null || vol === 0) {
    factors.push({ label: "No 24h volume reported", points: 5 });
  }

  // 3. Extreme price moves in the last day (largest absolute move wins).
  const moves = [t.change5m, t.change1h, t.change24h].filter(
    (v): v is number => typeof v === "number" && Number.isFinite(v)
  );
  const maxMove = moves.length ? Math.max(...moves.map((v) => Math.abs(v))) : 0;
  if (maxMove > 100) factors.push({ label: "Price moved >100% in a day", points: 15 });
  else if (maxMove > 50) factors.push({ label: "Price moved >50% in a day", points: 10 });
  else if (maxMove > 25) factors.push({ label: "Price moved >25% in a day", points: 5 });

  // 4. Age — minutes-old launches have no track record at all.
  const ageMin = t.pairCreatedAt ? Math.max(0, (snapshotMs - t.pairCreatedAt) / 60000) : null;
  if (ageMin !== null && ageMin < 60) factors.push({ label: "Launched less than 1 hour ago", points: 15 });
  else if (ageMin !== null && ageMin < 360) factors.push({ label: "Launched less than 6 hours ago", points: 10 });
  else if (ageMin !== null && ageMin < 1440) factors.push({ label: "Launched less than 24 hours ago", points: 5 });

  // 5. Public presence — a token with no website and no X account is easier
  //    to abandon; having both is a (small) positive signal.
  const hasSite = Boolean(t.links?.website);
  const hasX = Boolean(t.links?.twitter);
  if (!hasSite && !hasX) factors.push({ label: "No website and no X account listed", points: 10 });
  else if (!hasSite || !hasX) factors.push({ label: "Only a website or an X account listed, not both", points: 5 });

  // 6. No price at all — the pair is not really trading yet.
  if (t.priceUsd === null || t.priceUsd === undefined) {
    factors.push({ label: "No USD price reported", points: 10 });
  }

  const risk = Math.max(0, Math.min(100, factors.reduce((s, f) => s + f.points, 0)));
  return { risk, factors };
}

export function verdictFor(risk: number): "Low" | "Medium" | "High" {
  if (risk <= 33) return "Low";
  if (risk <= 66) return "Medium";
  return "High";
}

function main(): void {
  const snapshot = JSON.parse(readFileSync(join(ROOT, "data.json"), "utf-8")) as Snapshot;
  const snapshotMs = Date.parse(snapshot.generatedAt);

  const scored: ScoredToken[] = snapshot.tokens.map((t) => {
    const { risk, factors } = scoreRisk(t, snapshotMs);
    return {
      ...t,
      risk,
      verdict: verdictFor(risk),
      factors,
      ageMinutes:
        t.pairCreatedAt !== null ? Math.max(0, Math.round((snapshotMs - t.pairCreatedAt) / 60000)) : null,
    };
  });
  // Newest first — the dashboard's default order.
  scored.sort((a, b) => (b.pairCreatedAt ?? 0) - (a.pairCreatedAt ?? 0));

  const payload = {
    generatedAt: snapshot.generatedAt,
    generatedAtWib: snapshot.generatedAtWib,
    source: snapshot.source,
    chain: snapshot.chain,
    note: snapshot.note,
    riskFormula:
      "Risk 0-100 = liquidity (0-30 pts) + volume-vs-liquidity (0-10) + extreme price move (0-15) + launch age (0-15) + public presence (0-10) + missing price (0-10). 0-33 Low, 34-66 Medium, 67-100 High. It is a heuristic from public data only — never a guarantee.",
    tokens: scored,
  };

  mkdirSync(OUT_DIR, { recursive: true });
  for (const file of readdirSync(join(ROOT, "dashboard"))) {
    if (file === "data.js") continue; // generated below, never copied stale
    copyFileSync(join(ROOT, "dashboard", file), join(OUT_DIR, file));
  }
  writeFileSync(
    join(OUT_DIR, "data.js"),
    "window.TOKEN_RADAR_DATA = " + JSON.stringify(payload, null, 2) + ";\n",
    "utf-8"
  );

  const counts = { Low: 0, Medium: 0, High: 0 };
  for (const t of scored) counts[t.verdict]++;
  console.log(`Token Launch Radar — built ${scored.length} tokens (snapshot ${snapshot.generatedAtWib})`);
  console.log(`Risk split: Low ${counts.Low} / Medium ${counts.Medium} / High ${counts.High}`);
  console.log(`Output: ${OUT_DIR} (index.html, app.css, app.js, data.js)`);
  console.log("Open out/dashboard/index.html in a browser — no server or network needed.");
}

main();
