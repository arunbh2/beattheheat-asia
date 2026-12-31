// The OpenAPI 3.1 description of the partner API, served at /v1/openapi.json.
import * as C from "./core";

const q = (name: string, description: string, schema: object = { type: "string" }) => ({ name, in: "query", required: false, description, schema });
const p = (name: string, description: string) => ({ name, in: "path", required: true, description, schema: { type: "string" } });
const PAGE = [q("limit", "Results per page, 1 to 100 (default 20)", { type: "integer", minimum: 1, maximum: 100, default: 20 }), q("offset", "Results to skip (default 0)", { type: "integer", minimum: 0, default: 0 })];
const ok = (description: string) => ({
  "200": { description, content: { "application/json": { schema: { $ref: "#/components/schemas/Envelope" } } } },
  "400": { $ref: "#/components/responses/BadRequest" }
});
const op = (operationId: string, summary: string, parameters: object[], description: string, notFound = false) =>
  ({ get: { operationId, summary, parameters, responses: { ...ok(description), ...(notFound ? { "404": { $ref: "#/components/responses/NotFound" } } : {}) } } });

// base: the address the API was reached at (workers.dev or a custom domain), so the document is right on either.
export function openapi(base: string = C.API) {
  return {
    openapi: "3.1.0",
    info: {
      title: "Common Shade partner API",
      version: "1.0.0",
      summary: "Read-only evidence on extreme heat.",
      description: `${C.PLATFORM.descriptor} ${C.PLATFORM.coverage} ${C.PLATFORM.no_record} ${C.CAVEATS.general} Data is ${C.LICENSE}: credit "${C.SOURCE}" and link the record's url. No key is needed; please keep to a few requests a second and cache answers (responses may be cached for an hour). An MCP server with the same data is at ${base}/mcp.`,
      license: { name: "CC BY 4.0", identifier: "CC-BY-4.0" },
      contact: { name: "Common Shade", url: `${C.SITE}/for-ai/` }
    },
    servers: [{ url: base }],
    externalDocs: { url: `${C.SITE}/for-ai/` },
    paths: {
      "/v1/meta": op("getMeta", "Counts, licence, endpoints and caveats", [], "About the API"),
      "/v1/cities": op("listCities", "Covered cities", [q("country", "Country name"), q("q", "Words to match"), ...PAGE], "A page of cities"),
      "/v1/cities/{id}": op("getCity", "One city's heat profile", [p("id", "City id or name")], "The city's profile", true),
      "/v1/solutions": op("searchSolutions", "Search the solutions library", [
        q("q", "Words to match"), q("setting", "Where it is used", { type: "string", enum: C.SETTINGS }),
        q("evidence", "Minimum evidence level (each includes the stronger levels before it)", { type: "string", enum: [...C.EVIDENCE] }),
        q("cost", "'known', 'unknown', or a maximum upfront cost in US dollars per unit, as converted by each record's own rate and date"),
        q("cycle", "A cycle id the solution acts on"), ...PAGE], "A page of solutions"),
      "/v1/solutions/{id}": op("getSolution", "One solution as its card on /solutions/ shows it: the structured fields, plus page_fields, the card's own words for every field those do not already carry in full", [p("id", "Solution id, as search results give it")], "The solution", true),
      "/v1/cycles": op("listCycles", "Vicious cycles, with counts of consequences, break points and institutional levers", [q("q", "Keyword or system to search")], "Cycles"),
      "/v1/cycles/{id}": op("getCycle", "One cycle with its consequences, links, break points and solutions", [p("id", "Cycle id")], "The cycle", true),
      "/v1/haps": op("searchHaps", "Indian heat action plans", [q("state", "State or union territory"), q("q", "Words to match"), q("level", "national, state, district or city"), q("year", "Year as printed"), ...PAGE], "A page of plan documents"),
      "/v1/signals": op("searchSignals", "Developments on heat, newest first", [
        q("place", "City or country"), q("kind", "Kind of signal", { type: "string", enum: C.SIGNAL_KINDS }),
        q("status", "A step (for example 'adopted') or how it was checked"), q("since", "Latest development on or after, YYYY-MM-DD", { type: "string", format: "date" }), ...PAGE], "A page of signals"),
      "/v1/basis-risk": op("basisRisk", "Hottest-day trigger levels and station-versus-grid basis risk", [q("country", "Country name"), q("city", "City id or name"), ...PAGE], "A page of city records"),
      "/v1/actions": op("practicalActions", "Practical actions for one setting", [
        { name: "setting", in: "query", required: true, description: "Setting", schema: { type: "string", enum: C.ACTION_SETTINGS } }, q("audience", "Who acts or is protected")], "The setting's problems and action cards"),
      "/v1/aidmi-corpus": op("searchAidmiCorpus", "AIDMI's Southasiadisasters.net issues on heat (an index; credit AIDMI and link the issue)", [
        q("q", "Words to match in the title, description, quotes, places, themes and tags"),
        q("theme", "An editorial theme", { type: "string", enum: C.AIDMI.vocab.themes }),
        q("intervention", "A topic the issue returns to, matched by keyword", { type: "string", enum: C.AIDMI.vocab.interventions }),
        q("group", "A group the issue returns to, matched by keyword", { type: "string", enum: C.AIDMI.vocab.groups }), ...PAGE], "A page of issues, each with credit, aidmi.org links and short quotes"),
      "/v1/finance-sources": op("searchFinanceSources", "Documents read on the Fund lenses: public finance, banks and regulators, private capital", [
        q("q", "Words to match in the title, institution or place"),
        q("page", "The lens page", { type: "string", enum: C.FINANCE_PAGES }),
        q("kind", "Kind of document", { type: "string", enum: C.FINANCE_KINDS }),
        q("check", "checked or not confirmed", { type: "string", enum: ["checked", "not confirmed"] }),
        q("place", "Place code as in the lists, for example IN, BD, PH"), ...PAGE], "A page of documents, each with its link and check"),
      "/v1/country-scaffold": op("listCountryScaffold", "Covered countries for the national heat resilience scaffold, alphabetical, with whether each has been read lever by lever", [], "Countries, each with its page"),
      "/v1/unit-costs": op("listUnitCosts", "Countries with a unit-cost library read from awarded public contracts, with their items", [], "Countries, each with its items and file"),
      "/v1/unit-costs/{id}": op("getUnitCosts", "One country's unit costs from awarded public contracts: ranges by currency and three-year band, a median only from three awards", [{ name: "id", in: "path", required: true, description: "Country id, for example india or indonesia", schema: { type: "string" } }, q("item", "Item id, for example hand-pump")], "The country's items, ranges and sources", true),
      "/v1/country-scaffold/{id}": op("getCountryScaffold", "One country's checked records, stage by stage: projections, city heat stress, levers and finance questions", [{ name: "id", in: "path", required: true, description: "Country id, name or ISO3 code, for example india or BGD", schema: { type: "string" } }], "The country's record, with its page and workbook links", true),
      "/v1/district-heat": op("listAtlasDistricts", "States and union territories in the India heat atlas, or one state's districts, alphabetical (names and ids only, never ordered by a value)", [q("state", "A state or union territory id or name, for example maharashtra", { type: "string" })], "States, or one state's districts, with ids and page addresses"),
      "/v1/district-heat/{id}": op("getDistrictHeat", "One Indian district's observed heat since 1979 (only where checked against India Meteorological Department's record), projected change with the spread across models, Census 2011 conditions and the two fixed overlap lines", [{ name: "id", in: "path", required: true, description: "District id or name, for example akola", schema: { type: "string" } }, q("state", "The state, needed when a district name is used in more than one", { type: "string" })], "The district's figures with their columns, sources and caveats", true),
      "/v1/heat-terms": op("getHeatTerms", "Heat taxonomy terms and approved evidence statements", [q("q", "A term, its id (CS-C-000114) or words")], "One term in full, matching terms and statements, or the overview"),
      "/v1/heat-connections": op("getHeatConnections", "The published knowledge graph: records by term, terms by record, with neighbouring terms and statements", [q("q", "A term id or label, a record id, or words"), q("collection", "One collection, as named in the overview"), ...PAGE], "A page of records with their terms, or the overview"),
      "/v1/csr-rules": op("listCsrRules", "Covered countries for company giving (CSR) rules and heat, alphabetical, with each country's kind of rule and number of checked lines", [], "Countries, the protection and implementer ids, and the not-advice note"),
      "/v1/csr-rules/{id}": op("getCsrRules", "One country's checked lines on CSR rules, with sources, Common Shade's reading of the protections and implementers each speaks to, and four common questions answered only from checked lines", [{ name: "id", in: "path", required: true, description: "Country code or name, for example in, India or Sri Lanka", schema: { type: "string" } }, q("protection", "Keep only lines that speak to this heat protection (lines for all protections stay)", { type: "string", enum: ["water", "shade", "cooling", "warn", "health", "income", "green", "data"] })], "The country's lines, common questions, reading and not-advice note", true),
      "/v1/system-lens-sources": op("searchSystemLensSources", "Documents read on the system lenses: the cooling trap, and food, seeds and cold chains", [
        q("q", "Words to match in the title, institution or place"),
        q("page", "The lens page", { type: "string", enum: C.LENS_PAGES }),
        q("kind", "Kind of document", { type: "string", enum: C.FINANCE_KINDS }),
        q("check", "checked or not confirmed", { type: "string", enum: ["checked", "not confirmed"] }),
        q("place", "Place code as in the lists, for example IN, BD, ASEAN"), ...PAGE], "A page of documents, each with its link and check"),
      "/v1/water/pulse.json": { get: { operationId: "getWaterPulse", summary: "The daily water pulse: modelled rain, drying power, soil moisture and river flow for every covered city, with local reports and data credits",
        description: `${C.CAVEATS.water} Cite "${C.CITATION}" and link ${C.PULSE_URL}. Responses may be cached for an hour.`,
        responses: { "200": { description: "The water pulse as written each day (alphabetical by city)", content: { "application/json": { schema: { $ref: "#/components/schemas/WaterPulse" } } } }, "503": { description: "Not read yet" } } } },
      "/v1/openapi.json": { get: { operationId: "openapi", summary: "This document", responses: { "200": { description: "OpenAPI 3.1 document", content: { "application/json": { schema: { type: "object" } } } } } } }
    },
    components: {
      schemas: {
        WaterPulse: {
          type: "object", required: ["_meta", "attribution", "cities"],
          properties: {
            _meta: { type: "object", properties: { citation: { type: "string" }, canonical_url: { type: "string", format: "uri" }, generated_at: { type: "string" }, content_changed: { type: ["string", "null"] }, what_it_is_not: { type: "string" }, stale: { type: "array", items: { type: "string" } } } },
            attribution: { type: "array", items: { type: "object", properties: { text: { type: "string" }, url: { type: "string" }, licence: { type: ["string", "null"] }, terms: { type: "string" } } } },
            cities: { type: "array", items: { type: "object", properties: {
              city_id: { type: "string" }, name: { type: "string" }, country: { type: "string" }, canonical_url: { type: "string", format: "uri" },
              live_pulse: { type: "object", properties: { precip_30d_mm: { type: ["number", "null"] }, et0_7d_mm: { type: ["number", "null"] }, vpd_max_kpa: { type: ["number", "null"] }, soil_moisture_0_100cm: { type: ["number", "null"] }, glofas_discharge_m3s: { type: ["number", "null"] } } },
              structural_baseline: { type: ["object", "null"] }, local_ground_truth: { type: ["object", "null"] } } } }
          }
        },
        Meta: {
          type: "object", required: ["source", "license", "updated_at", "url"],
          properties: { source: { type: "string" }, license: { type: "string" }, updated_at: { type: "string" }, url: { type: "string", format: "uri" }, caveats: { type: "array", items: { type: "string" } } }
        },
        Envelope: { type: "object", required: ["_meta"], properties: { _meta: { $ref: "#/components/schemas/Meta" } }, additionalProperties: true },
        Error: { type: "object", required: ["error", "_meta"], properties: { error: { type: "object", properties: { status: { type: "integer" }, message: { type: "string" }, hint: { type: "string" } } }, _meta: { $ref: "#/components/schemas/Meta" } } }
      },
      responses: {
        BadRequest: { description: "A parameter is not valid; the message says which and what it accepts", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } },
        NotFound: { description: "No such record; the hint lists the known ids", content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } } }
      }
    }
  };
}
