# Pluck MCP + x402 Starter

Minimal open-source starter for [Pluck](https://plucklive.com): score a 3-second
TikTok Shop hook, connect Pluck's MCP server, and inspect x402 v2 payment
challenges. Pluck docs: [https://plucklive.com](https://plucklive.com) ·
Agents: [https://plucklive.com/agents](https://plucklive.com/agents).

Built as an open-source example for a Pluck Taskmarket bounty.

## Runnable preview

Requires Node.js 18+. No dependencies, no API key. Pluck offers a limited
number of free live previews per day; paid calls use x402 / Tempo MPP or a
Pluck Pro key.

```sh
git clone https://github.com/KroteikO/pluck-mcp-x402-starter.git
cd pluck-mcp-x402-starter
node score-hook.mjs "Stop buying bitter matcha. See this ceremonial matcha kit." "Ceremonial matcha kit"
```

Real output captured live against `https://plucklive.com` on 2026-12-10
(`sample/score-hook.json`, command + first lines in `sample/live-command.txt`):

```json
{
  "score": 1.18,
  "verdict": "average",
  "probabilities": {
    "0": 0.21856023458220675,
    "1": 0.444285551239612,
    "2": 0.2737607838383246,
    "3": 0.06339343033985666
  },
  "engine": "gemini-decision-1",
  "latencyMs": 200
}
```

Score meaning (Pluck): `score` is 0–3, where 0 is weak and 3 is strongest;
`verdict` is Pluck's own label. Scores are model output, not a payment,
income, or conversion guarantee.

## MCP: Claude Code / Cursor

Copy-paste MCP install snippet:

```sh
claude mcp add --transport http pluck https://plucklive.com/api/mcp
```

For Claude Desktop / Cursor:

```json
{
  "mcpServers": {
    "pluck": {
      "url": "https://plucklive.com/api/mcp"
    }
  }
}
```

Official registry name: `com.plucklive/pluck`.

## Paid APIs and x402 v2

The paid score-hook endpoint is `GET /api/x402/score-hook`. Without payment it
answers `402 Payment Required`, a `PAYMENT-REQUIRED` header and a JSON x402 v2
challenge. `sample/x402-challenge.json` contains a real challenge captured on
2026-12-10. Nothing in `x402-challenge.mjs` pays or signs anything.

Inspect a challenge:

```sh
node x402-challenge.mjs "Stop buying bitter matcha" "Ceremonial matcha kit"
```

Production agents can retry with one of Pluck's supported rails:

- **x402 v2:** `PAYMENT-SIGNATURE`, Base mainnet USDC on `eip155:8453`
- **Tempo MPP:** `Authorization: Payment`, OUSD / USDC.e on `eip155:4217`
- **Pluck Pro:** `x-pluck-key`, or `Authorization: Bearer`

Payment libraries and wallet policy are intentionally left out of this zero
dependency starter. Review price, asset, recipient, timeout, and spend limits
before enabling payment. See Pluck's `@x402/fetch`, `@agentcash/cli`, `mppx`,
OpenAPI, and `.well-known/x402.json` docs.

## Tests

```sh
npm test
```

The tests use a mocked `fetch`; they make no network calls and move no money.

## License

MIT. See `LICENSE`.
