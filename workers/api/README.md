# Common Shade partner API and MCP server

One Cloudflare Worker that serves the site's own data, read-only:

- REST at `/v1/*`, described by OpenAPI 3.1 at `/v1/openapi.json`
- a stateless remote MCP server at `/mcp` (Streamable HTTP, `createMcpHandler` from `agents/mcp/server`), with seven read-only tools

The Worker has no database, accounts, keys, Durable Objects or logs of what is asked. The site owner approved this exception to the "GitHub Pages only" and "no new dependencies" rules in December 2026. The exception covers this folder only, the free Workers plan, and the packages pinned in `package.json`.

## Data

`tools/build-api-bundle.js` reads the site's files and writes `src/data/bundle.json`. That file is generated and git-ignored, and `npm run dev`, `test` and `deploy` rebuild it first. It reads:

- `data/core`
- the solutions research files
- the India heat action plan catalogue
- `signals/records.json`
- `paying-when-heat-strikes/insurance/city-records.json`

Every record carries the canonical page URL to cite. The bundle is about 0.7 MB. If it grows past 2 MB, the builder stops and says so. The next step would then be static assets or R2.

Every answer carries `_meta`: source, licence (CC BY 4.0), `updated_at` (the last commit's date), the page URL and caveats. REST answers send `Access-Control-Allow-Origin: *` and `Cache-Control: public, max-age=3600`. Errors are JSON with `error.status`, `error.message` and a `hint` that lists the valid values.

What the data does not hold:

- live WBGT, which the city pages estimate in the browser and do not store
- PM2.5
- district excess mortality
- three-day heat streaks (the trigger records hold hottest-day return levels)

The API says so in the answer rather than filling the gap.

## Commands

```sh
cd workers/api
npm install --legacy-peer-deps   # first time only
npm test                          # every /v1 route, the OpenAPI document, MCP initialize, tools/list and tools/call
npm run dev                       # http://127.0.0.1:8787/v1/meta and /mcp
npx wrangler deploy               # needs a free Cloudflare account (npx wrangler login first)
```

From the repository root, `node tools/check-api.js` (part of `check-all`) checks several things:

- the bundle agrees with `data/site/counts.json`
- every URL and anchor exists
- the tools and routes match what /for-ai/ lists
- the headers
- /for-ai/ shows the address only once the API is live

## Going live

1. Run `npx wrangler deploy`. The Worker answers at `common-shade-api.<account>.workers.dev`.
2. Optional: to serve it at `api.beattheheat.asia`, the domain's DNS has to be on Cloudflare. Then uncomment `routes` in `wrangler.toml` and deploy again. Until then, the workers.dev address works, so set that address in `data/site/api.json`.
3. Check that `/v1/meta` and an MCP `tools/list` answer at the address.
4. Set `"live": true` and `"confirmed": "YYYY-MM-DD"` in `data/site/api.json`, then rebuild. /for-ai/ and /privacy/ then show the address and the setup lines.

## Connecting, once live

- Claude Code: `claude mcp add --transport http common-shade https://api.beattheheat.asia/mcp`
- Claude Desktop: Settings, Connectors, Add custom connector, with the `/mcp` address.
- Any HTTP client: `curl -s "https://api.beattheheat.asia/v1/solutions?setting=work&evidence=measured&limit=5"`

Please keep to a few requests a second and reuse answers for an hour. Credit "Common Shade (beattheheat.asia)", CC BY 4.0, and link each record's `url`.
