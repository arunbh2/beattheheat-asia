# Common Shade partner API and MCP server

One Cloudflare Worker that serves the site's own data, read-only:

- REST at `/v1/*`, described by OpenAPI 3.1 at `/v1/openapi.json`
- a stateless remote MCP server at `/mcp` (Streamable HTTP, `createMcpHandler` from `agents/mcp/server`), with read-only tools (`src/mcp.ts` registers them, and /for-ai/ lists each one)

The Worker has no database, accounts, keys, Durable Objects or logs of what is asked. It is the one exception to the "GitHub Pages only" and "no new dependencies" rules, and covers this folder only, the free Workers plan, and the packages pinned in `package.json`.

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
npm run deploy                    # rebuilds the bundle, then deploys; needs access to the hosting account
```

From the repository root, `node tools/check-api.js` (part of `check-all`) checks several things:

- the bundle agrees with `data/site/counts.json`
- every URL and anchor exists
- the tools and routes match what /for-ai/ lists
- the headers
- /for-ai/ shows the address only once the API is live

## Deploying

The **Deploy partner API** workflow (`.github/workflows/deploy-api.yml`) runs only when a maintainer starts it. It rebuilds the bundle, runs the tests, deploys, runs `tools/check-api-live.js` at the public address, and writes the result in the run summary. It reads two repository secrets, `CLOUDFLARE_API_TOKEN` (Workers Scripts: edit, and Account Settings: read, on one account) and `CLOUDFLARE_ACCOUNT_ID`; their values are never written in this repository.

From a computer signed in to the hosting account, `npm run deploy` does the same. Please do not use `npx wrangler deploy`: it skips building the data bundle.

`node tools/check-api-live.js <address>` tests any running copy from the outside: the MCP protocol, one question to every tool, cited pages, taxonomy ids, the published connections, and what is refused. With `npm run dev` the address is `http://127.0.0.1:8787`.

Once it passes at the custom address, set `"live": true` and `"confirmed": "YYYY-MM-DD"` in `data/site/api.json` and rebuild: /for-ai/ and /privacy/ show the address and the setup lines only then. The custom address is attached in Cloudflare (this Worker, Settings, Domains & Routes), so the deploy token needs no access to the domain.

## Connecting, once live

- Claude Code: `claude mcp add --transport http common-shade https://api.commonshade.asia/mcp`
- Claude Desktop: Settings, Connectors, Add custom connector, with the `/mcp` address.
- Any HTTP client: `curl -s "https://api.commonshade.asia/v1/solutions?setting=work&evidence=measured&limit=5"`

Please keep to a few requests a second and reuse answers for an hour. Credit "Common Shade (beattheheat.asia)", CC BY 4.0, and link each record's `url`.
