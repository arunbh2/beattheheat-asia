#!/usr/bin/env node
// India, district by district (briefs/india-heat-atlas-prompt.md): stages every source the atlas rests on in one batch,
// data/inbox/2026-12-india-heat-atlas/, with the exact words each use rests on (its licence, its grid, its period, the
// benchmark figures). verify-sources.yml with month 2026-12-india-heat-atlas checks them; tools/source-gate.js found()
// then lets a line or a credit through only when every term was found. Data files themselves are read by the pipeline
// scripts beside this one; what is staged here is the page that describes each source and states its terms.
//   node research/2026-12/india-heat-atlas/stage.js
"use strict";
const fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), BATCH = "2026-12-india-heat-atlas", OUT = path.join(ROOT, "data", "inbox", BATCH);
const NOTE = "Staged to check that the page opens and holds these terms before the atlas uses it. Not published from the inbox.";
// kind: data (a source of figures), boundary, licence, benchmark, study
const S = [
  // projections
  { id: "iha-nex-registry", kind: "data", title: "NASA Earth Exchange Global Daily Downscaled Projections (NEX-GDDP-CMIP6)", publisher: "Registry of Open Data on AWS", year: 2022, url: "https://registry.opendata.aws/nex-gddp-cmip6/", expect: ["NEX-GDDP-CMIP6", "Creative Commons Zero"] },
  { id: "iha-nex-paper", kind: "study", title: "NASA Global Daily Downscaled Projections, CMIP6", publisher: "Scientific Data 9, 262", year: 2022, url: "https://doi.org/10.1038/s41597-022-01393-4", expect: ["NEX-GDDP-CMIP6"] },
  { id: "iha-ipcc-gwl", kind: "data", title: "Global Warming Levels (IPCC AR6 WGI Atlas repository)", publisher: "IPCC Working Group I", year: 2021, url: "https://raw.githubusercontent.com/IPCC-WG1/Atlas/main/warming-levels/README.md", expect: ["20-year moving window", "central year"] },
  { id: "iha-ipcc-licence", kind: "licence", title: "IPCC WGI Atlas repository licence", publisher: "IPCC Working Group I", year: 2021, url: "https://raw.githubusercontent.com/IPCC-WG1/Atlas/main/LICENSE.md", expect: ["Attribution 4.0"] },
  // observed
  { id: "iha-cpc-das", kind: "data", title: "CPC GLOBAL TEMP V1.0, dataset attributes (tmax 1979)", publisher: "NOAA Physical Sciences Laboratory", year: 2026, url: "https://psl.noaa.gov/thredds/dodsC/Datasets/cpc_global_temp/tmax.1979.nc.das", expect: ["CPC GLOBAL TEMP V1.0"] },
  { id: "iha-cpc-form", kind: "data", title: "CPC GLOBAL TEMP V1.0, OPeNDAP dataset form (tmax 1979)", publisher: "NOAA Physical Sciences Laboratory", year: 2026, url: "https://psl.noaa.gov/thredds/dodsC/Datasets/cpc_global_temp/tmax.1979.nc.html", expect: ["CPC GLOBAL TEMP V1.0"] },
  { id: "iha-imd-tmax", kind: "data", title: "Yearly Gridded Maximum Temperature (1.0 x 1.0) data", publisher: "India Meteorological Department, Pune", year: 2025, url: "https://imdpune.gov.in/cmpg/Griddata/Max_1_Bin.html", expect: ["1951-2024", "31x31 grid points"] },
  { id: "iha-imd-tmin", kind: "data", title: "Yearly Gridded Minimum Temperature (1.0 x 1.0) data", publisher: "India Meteorological Department, Pune", year: 2025, url: "https://imdpune.gov.in/cmpg/Griddata/Min_1_Bin.html", expect: ["31x31 grid points"] },
  { id: "iha-imd-rain", kind: "data", title: "Yearly Gridded Rainfall (0.25 x 0.25) data", publisher: "India Meteorological Department, Pune", year: 2025, url: "https://imdpune.gov.in/cmpg/Griddata/Rainfall_25_Bin.html", expect: ["0.25 x 0.25", "135x129 grid points"] },
  { id: "iha-gsod", kind: "data", title: "Global Surface Summary of the Day (GSOD)", publisher: "NOAA National Centers for Environmental Information", year: 2026, url: "https://www.ncei.noaa.gov/data/global-summary-of-the-day/doc/readme.txt", expect: ["GLOBAL SURFACE SUMMARY OF DAY DATA"] },
  // boundaries and people
  { id: "iha-gb-adm2", kind: "boundary", title: "geoBoundaries: India, second-level divisions (ADM2)", publisher: "geoBoundaries, William & Mary geoLab", year: 2023, url: "https://www.geoboundaries.org/api/current/gbOpen/IND/ADM2/", expect: ["Open Data Commons Open Database License 1.0", "lgdirectory.gov.in"] },
  { id: "iha-gb-adm1", kind: "boundary", title: "geoBoundaries: India, states and union territories (ADM1)", publisher: "geoBoundaries, William & Mary geoLab", year: 2023, url: "https://www.geoboundaries.org/api/current/gbOpen/IND/ADM1/", expect: ["Creative Commons Attribution 2.5 India", "DataMeet India community"] },
  { id: "iha-datameet", kind: "boundary", title: "DataMeet maps: Census 2011 districts", publisher: "DataMeet India community", year: 2024, url: "https://raw.githubusercontent.com/datameet/maps/master/README.md", expect: ["CC BY 4.0"] },
  { id: "iha-census-a01", kind: "data", title: "A-01: Number of villages, towns, households, population and area (India, states/UTs, districts and sub-districts), Census 2011", publisher: "Office of the Registrar General and Census Commissioner, India", year: 2011, url: "https://censusindia.gov.in/nada/index.php/catalog/42526", expect: ["Number of villages, towns, households, population and area"] },
  { id: "iha-worldpop", kind: "data", title: "Global 1km population, 2000-2020, UN adjusted (WorldPop)", publisher: "WorldPop, University of Southampton", year: 2020, url: "https://hub.worldpop.org/doi/10.5258/SOTON/WP00671", expect: ["Creative Commons Attribution 4.0"] },
  // the fixed counting lines, each with its source (a counting line, never a medical limit)
  { id: "iha-cckp-docs", kind: "definition", title: "CMIP6 0.25-degree collection: variables (World Bank Climate Change Knowledge Portal documentation)", publisher: "World Bank", year: 2024, url: "https://raw.githubusercontent.com/worldbank/climateknowledgeportal/main/docs/collections/cmip6-x0.25.md", expect: ["Number of Hot Days (Tmax > 40°C)", "Number of Tropical Nights (T-min > 26°C)"] },
  { id: "iha-imd-faq", kind: "definition", title: "Frequently asked questions on heat waves", publisher: "India Meteorological Department", year: 2024, url: "https://internal.imd.gov.in/section/nhac/dynamic/FAQ_heat_wave.pdf", expect: ["or more for Plains", "What is a warm night?"] },
  // conditions (Phase 5): Census of India 2011 tables, one catalogue page standing for the series (every district and state file is read the same way)
  { id: "iha-census-hl14", kind: "data", title: "HL-14: Percentage of households to total households by amenities and assets, 2011 (district tables)", publisher: "Office of the Registrar General & Census Commissioner, India", year: 2011, url: "https://censusindia.gov.in/nada/index.php/catalog/9799", expect: ["Percentage of households to total households by amenities and assets", "Houselisting and Housing Census data"] },
  { id: "iha-census-c14", kind: "data", title: "C-14: Population in five year age group by residence and sex, 2011 (state tables)", publisher: "Office of the Registrar General & Census Commissioner, India", year: 2011, url: "https://censusindia.gov.in/nada/index.php/catalog/1562", expect: ["Population in five year age group by residence and sex", "District and City levels"] },
  { id: "iha-census-c08", kind: "data", title: "C-08: Educational level by age and sex for population age 7 and above, 2011 (state tables)", publisher: "Office of the Registrar General & Census Commissioner, India", year: 2011, url: "https://censusindia.gov.in/nada/index.php/catalog/44811", expect: ["Educational level by age and sex for population age 7 and above", "District and City level"] },
  // benchmark (read only, never copied)
  { id: "iha-tca-climate", kind: "benchmark", title: "Telangana Climate Atlas: climate hazards, method and limits", publisher: "Bharti Institute of Public Policy, Indian School of Business", year: 2026, url: "https://telanganaclimateatlas.in/climate", expect: ["nearest grid point", "Projections have a 27 km grid", "15 NEX-GDDP-CMIP6 models"] },
  { id: "iha-tca-km", kind: "benchmark", title: "Telangana Climate Atlas: key messages", publisher: "Bharti Institute of Public Policy, Indian School of Business", year: 2026, url: "https://telanganaclimateatlas.in/downloads/telangana-climate-atlas-key-messages.pdf", expect: ["26.7 a year", "39.2 in 2027", "Nights above 30", "0.2 a year"] },
  // published studies of observed heat in India (criterion 5)
  { id: "iha-shah-2025", kind: "study", title: "Spatiotemporal changes in heat stress exposure in India, 1981-2023", publisher: "Nature Communications", year: 2025, url: "https://doi.org/10.1038/s41467-025-64840-x", expect: ["India's districts", "1981-2023"] },
  { id: "iha-kishore-2022", kind: "study", title: "Anthropogenic influence on the changing risk of heat waves over India", publisher: "Scientific Reports 12, 3337", year: 2022, url: "https://doi.org/10.1038/s41598-022-07373-3", expect: ["Heat Wave Magnitude Index daily", "large increase in the heat waves"] },
  { id: "iha-ratnam-2016", kind: "study", title: "Anatomy of Indian heatwaves", publisher: "Scientific Reports 6, 24395", year: 2016, url: "https://doi.org/10.1038/srep24395", expect: ["rising trend of number of intense heatwaves"] }
];
const ids = new Set(); S.forEach((s) => { if (ids.has(s.id)) throw new Error("duplicate id " + s.id); ids.add(s.id); if (!s.expect.length) throw new Error(s.id + ": no terms"); });
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, "sources.json"), JSON.stringify(S.map((s) => ({ type: "source", ...s, note: NOTE })), null, 1) + "\n");
fs.writeFileSync(path.join(OUT, "README.md"), `# ${BATCH}\n\nSources for India, district by district (briefs/india-heat-atlas-prompt.md), staged by \`research/2026-12/india-heat-atlas/stage.js\` and checked by \`verify-sources.yml\` (\`month: ${BATCH}\`). Not published from here; a line or a credit reaches a page only when every term it rests on was found.\n`);
module.exports = S;
if (require.main === module) console.log(`staged ${S.length} sources in data/inbox/${BATCH}/ (${S.reduce((a, s) => a + s.expect.length, 0)} terms)`);
