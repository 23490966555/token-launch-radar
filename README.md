# Token Launch Radar

A dashboard for the **newest token launches on Solana**: price, liquidity,
24h volume, price change, launch age, and a transparent 0–100 risk score
with a per-factor breakdown. Built as an entry for the make.fun bounty
**"Build the best token launch radar"** (token-radar-01).

## Data

`data.json` is a baked snapshot of 19 real Solana tokens captured from the
**DexScreener public API** on **2 Dec 2026, 23:23 WIB**
(`token-profiles/latest/v1` + batch pair data via `/latest/dex/tokens`).
The dashboard renders entirely from this snapshot — it makes **no network
calls** when viewed.

Holder counts are **not** included: DexScreener's public API does not
provide them, and this project never guesses numbers. Each token's detail
view links to its Solscan page instead.

## How to run

Requires **Node.js 22 or newer** (standard library only — nothing to install):

```sh
node main.ts
```

This scores every token and writes the built dashboard to
`out/dashboard/`. Then open `out/dashboard/index.html` in a browser.
No server needed.

## What the risk score means

A heuristic from public data only — **never a guarantee** that a token is
safe or a scam. 0–100 points, higher = riskier:

| Factor | Points |
|---|---|
| Liquidity under $1k / $5k / $10k / $50k (or unknown) | 30 / 22 / 15 / 8 (25) |
| 24h volume >10× liquidity, or no volume reported | 10 / 5 |
| Largest 5m/1h/24h price move over 100% / 50% / 25% | 15 / 10 / 5 |
| Launched under 1h / 6h / 24h ago | 15 / 10 / 5 |
| No website and no X account (or only one of them) | 10 / 5 |
| No USD price reported | 10 |

**0–33 Low · 34–66 Medium · 67–100 High.** The exact formula lives in
`main.ts` (`scoreRisk()`), and the dashboard shows every token's factor
breakdown. Not financial advice — always check the contract on Solscan
before touching a fresh launch.

## License

MIT — see [LICENSE](LICENSE).
