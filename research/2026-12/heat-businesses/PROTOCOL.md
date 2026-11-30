# Heat businesses: search protocol and log

A targeted search for businesses that sell or deliver protection from heat, run for `briefs/heat-businesses-100x-prompt.md`. It is not a census of the market; a thin list describes the records gathered, not the market.

## Discovery

- **Leads** came from the heat network, funding records and city ecosystem profiles already on the site, accelerator and programme reports the researchers knew, industry directories, appliance and building-material makers by country, and the brief's priority countries and segments. Leads are discovery only.
- **Five rounds** of leads are in `candidates.js` and `candidates-2.js` to `candidates-5.js`: 541 leads in all. `probe.js` read each lead's own page, and `deep.js` followed links on its site whose address or link text named the kind of protection, so a record cites the page that states the use.
- **The log** is `search-log.json`: every lead, its round, kind of protection, country, the page status, whether readable text came back, and whether it matched an included record. No page text is kept in the repository.

## Inclusion (all four, as the brief sets)

1. The business's own website confirms it exists and describes the product.
2. The page states the heat-protection use: cooling people, rooms, goods, vaccines or crops, keeping heat out, measuring heat, warning of it, or paying out on it. Nothing is inferred.
3. The page lists current products or services (`operating_basis`), read on 30 November 2026.
4. The page is staged in `data/inbox/2026-12-heat-businesses/` with the exact terms the record rests on (the name and the product as the page writes them) and passes `verify-sources.yml`. A record whose source does not pass is held back and named in the build output.

## What was left out, and why

- Pages that could not be read automatically (blocked, empty without JavaScript, or timing out): most leads in Nepal, Cambodia, Myanmar and Laos, and many pay-as-you-go energy providers.
- Pages that describe a related product without a heat use: drinking water kiosks (safe water, not water in the heat), solar home systems, microfinance, general crop insurance, air purifiers, solar dryers.
- General insurers and lenders whose pages did not name heat or temperature.
- Non-profits are listed only where they deliver a service people or organisations pay for, and are labelled "Non-profit organisation", never "social enterprise", unless the source says so.
- Retailers are listed only where the business itself sells the product under its own name.

## Records

- `records-src.js` holds the hand-written rows; `assemble.js` writes `wave-a/records.json` (empty segments and South Asia), `wave-b/records.json` (Southeast Asia and businesses elsewhere) and `wave-c/records.json` (India beyond the October records, and remaining gaps), and stages the sources. `precheck.js` reads each page before the GitHub check, to choose terms the page holds.
- Price and reach are recorded only as published; none of the wave pages published either, so both read "Not found in the sources read". Groups served, founders and evaluations are left empty unless a source passage says so.
