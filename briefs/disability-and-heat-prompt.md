# Disability and extreme heat: implementation brief for Common Shade

You are working on Common Shade at https://beattheheat.asia/.

## Mission

Common Shade exists to help humanity adapt to and survive climate change while protecting health, dignity, livelihoods and the conditions for a liveable future. Extreme heat is its organising focus.

This brief makes sure that people with disabilities are:
- **seen:** counted, named and described accurately
- **heard:** their own knowledge and organisations shape the work
- **protected:** the measures the site describes work for them, not only for people without disabilities

throughout the site, and in a dedicated section of their own.

Treat disability as part of how heat risk is produced, not as a footnote to it. Much of the risk comes from:
- warnings people cannot perceive
- cooling places they cannot reach
- power their devices depend on
- care that stops when heat closes services
- work and income they cannot afford to lose
- homes and institutions they do not control

Do not imply that adaptation removes every risk. Show the limits, the residual risk and the link with mitigation.

## Assignment

Research, implement, verify and test. Do not stop at recommendations, a bibliography or a redesign proposal.

1. Build a **dedicated, well-evidenced section on disability and heat** that answers questions no existing page answers.
2. **Integrate disability into every section of the site where it materially applies.** Each section that holds people, risks, measures, money, plans, data or stories gets an explicit disability check. Where a section is assessed and needs no change, record that and the reason.

"Every section" means every section materially affected. It does not mean adding a sentence about disability to every page.

---

## 1. Inspect first

Read `CLAUDE.md`, the schemas, the builders, the navigation and the checks. Confirm what exists before assuming anything. Known starting points include:
- the `disability` group in `data/core/AT_RISK.json` and `AT_RISK_BARRIERS.json`
- `p-disability` in `data/site/equity-taxonomy.json`
- the equity check in `/plan/`
- the disability study cited on `/care-through-heat/`
- learning question `q-assisted-access`
- references in `PLAN_GROUPS`, `ACTION_SETTINGS`, `COOL_PLACES`, `CITY_PROFILES`, `EVIDENCE` and `ORGANISATIONS`
- gap 10 in `research/2026-12/pmc-frontiers/gaps.md` ("no included study centres disabled people")

Produce a disability audit with one row per section:

**page or section → intended reader → how disability appears now → what is missing, inaccurate or tokenistic → proposed change → evidence needed**

Also audit the site itself as something disabled people use:
- screen readers, keyboard use, captions and transcripts for every film
- audio description where pictures carry meaning
- plain language, reflow at large text, colour independence
- whether printable sheets work for assistive technology

The site already holds WCAG checks. Find where they stop short of real use, for example films without described visuals, or charts without text equivalents.

## 2. Frame: social model, rights and Asia-Pacific context

- **Use the social model and a rights-based approach.** Disability arises from the interaction between impairments and barriers in the environment, institutions and attitudes. Heat risk follows the same logic: the barrier is often the warning, the building, the transport, the power supply, the rule or the cost.
- **Ground the framing in instruments that exist, verified at source before citing:**
  - the UN Convention on the Rights of Persons with Disabilities, especially Article 11 (situations of risk and humanitarian emergencies) and Article 9 (accessibility)
  - the Sendai Framework's commitments on disability-inclusive disaster risk reduction
  - the Asia-Pacific decade frameworks: the Incheon Strategy and its successor, the Jakarta Declaration for 2023 to 2032
  - WHO and national heat-health guidance where it addresses disability

  Verify every name, date and article against the primary text. Never cite from memory.
- **Use people-first language by default**, and respect identity-first preferences where a community or source uses them, for example "Deaf" or "autistic people". Never write "suffering from", "confined to a wheelchair" or "the disabled" as a noun. Describe situations, not people, as at risk.
- **Disability is diverse. Never treat it as one group.** Keep these apart where the evidence allows:
  - physical and mobility impairments
  - spinal cord injury and other conditions affecting thermoregulation
  - blind and low-vision people
  - Deaf and hard-of-hearing people
  - intellectual and developmental disability
  - psychosocial disability
  - chronic illness and energy-limiting conditions
  - people who depend on power for medical or assistive devices
  - people living with more than one impairment
- **Disability intersects** with age, gender, poverty, caste, migration, tenure, rural or urban setting and informal work. Explain the mechanism in each case. Do not assume one group's experience transfers to another.
- **Heat can also cause lasting impairment,** for example after heatstroke or through kidney disease. Keep "disability as a factor in risk" apart from "disability as an outcome of heat".

## 3. Research: thorough, traceable, honest about gaps

Run a targeted evidence scan on the established pattern: a protocol, logged searches, screening with reasons, one record per publication, and a progress file. It goes in `research/<YYYY-MM>/disability-heat/`, with sources staged in `data/inbox/<YYYY-MM>-disability-heat/` and checked by `verify-sources.yml`. A study already staged elsewhere keeps its id.

### Where to search
- PMC and Frontiers, through the existing `platforms.js` and the PMC and Frontiers scan code
- Europe PMC and Crossref
- OpenAlex, for grey literature
- WHO IRIS
- UNDRR and PreventionWeb
- UN ESCAP, for the Asia-Pacific disability frameworks and statistics
- the World Bank, ILO and UNICEF
- national disaster management and health authorities

**Organisations of persons with disabilities (OPDs) and disability-inclusive disaster risk networks:** read their public publications. Read only; do not contact them.

### Themes to cover, each searched on its own
1. **Physiology and clinical risk**
   - impaired thermoregulation: spinal cord injury, multiple sclerosis and heat sensitivity, cerebral palsy
   - medicines that affect heat tolerance, described as a reason for clinical review and never as advice to change medicines
   - psychosocial disability and heat-related mortality
   - intellectual disability and recognising symptoms
   - dehydration where drinking or toileting depends on support
2. **Warnings and communication**
   - formats people can perceive: sign language, captions, audio, easy-read, SMS, voice calls and community networks
   - whether warnings lead to protective action for disabled people
   - the role of carers and OPDs in passing warnings on
3. **Getting to cool places**
   - accessibility of cooling centres, shelters, transport and routes
   - assistance animals, carers allowed in, accessible toilets
   - what stops people using a nearby cool place
4. **Power and devices**
   - people dependent on electricity for ventilators, oxygen concentrators, powered wheelchairs, dialysis, or refrigerated medicine such as insulin
   - outages during heat
   - priority registers and backup power, where they exist and who they leave out
5. **Assistive devices in heat**
   - hot surfaces on wheelchairs and devices
   - prosthetic and orthotic comfort and skin breakdown
   - battery performance in heat
6. **Homes, institutions and tenure**
   - residential care, psychiatric facilities, group homes and other closed settings
   - people who cannot open windows, move rooms or leave unaided
   - landlords and accessibility
7. **Care and carers**
   - home support that stops in heat
   - unpaid carers, often women and girls
   - paid care workers' own heat exposure
8. **Work, income and social protection**
   - disabled informal workers
   - workplace accommodation in heat
   - disability allowances and whether heat-linked support reaches disabled people
   - insurance exclusions and accessible enrolment
9. **Children and education:** disabled children in hot classrooms, special schools, and school closures that remove support
10. **Data and visibility**
    - disaggregated data, including the Washington Group short set where it is used
    - whether heat deaths and hospital records capture disability
    - who is missing from studies
11. **Plans and governance**
    - whether heat action plans in the region name disabled people, and with which measures
    - OPD participation in planning
    - evaluations of disability-inclusive heat measures
12. **Local and community knowledge:** disabled people's own strategies, documented with consent and rights as in the Living Knowledge rules
13. **Limits and maladaptation**
    - measures that protect most people but exclude disabled people, such as cooling centres with stairs, warnings only on sirens, or apps only
    - "shelter in place" advice that assumes mobility

### Rules for the research
- **Prioritise South and Southeast Asia.** Label all evidence as local, from a comparable setting, or global and needing local assessment. Much of the clinical evidence comes from high-income countries: say so, and pose the local question rather than transferring the result.
- **Extract claims, not summaries.** For each source, record:
  - the population and impairment type as the source defines them
  - the setting and climate
  - the sample
  - the outcome measured
  - the kind of result: measured, modelled, association, participant-reported, author interpretation or Common Shade inference
  - the limitations and the licence
  - which records it supports
- **Never collapse a temperature, an access improvement or a training score into "works".**
- **Expect gaps.** Where evidence on disabled people in the region does not exist, write it as a research or implementation question, not an answer. A clear, prioritised gap list is a core deliverable.
- **Do not fabricate.** No invented statistics, quotes, case studies or organisational positions. Do not describe a community or OPD as endorsing, approving or partnering with Common Shade.

## 4. The dedicated section

Create a disability and heat section only if it passes the distinct-need test. It almost certainly does: no current page answers "What has to be true for a disabled person to get through a heat wave, and who has to make it true?"

Use the site's existing classes, the four box shapes, the type and colour rules, and a `tools/*-text.js` module shared with `llms-full.txt`. A suggested reader structure:

1. **Why this matters:** the mechanisms, not pity.
2. **What happens and through which pathways:** warning, reaching cool, power, care, work and income, home and institution, the body.
3. **Who is affected differently and why,** by impairment type and intersection, with no ranking.
4. **What the evidence establishes,** with kinds of result shown and local transfer stated.
5. **What people and institutions can do, by role:** city officials, health workers, OPDs, carers, employers, landlords and care providers, utilities, funders, researchers. Apply sense, decide, act and sustain. No advice that needs authority or resources the reader does not have.
6. **Conditions, costs and unintended consequences:** who pays, who maintains, and who gets left out when a measure scales.
7. **What remains uncertain:** the gap backlog in plain words.
8. **Sources and the date of the last substantive review.**

### Practical tools, if evidence supports them
- An **accessibility check for cooling places and warnings** that a city or NGO can print, built as a checklist of questions with no score and no certification.
- A **heat-readiness worksheet for people who depend on power or support,** framed as questions to discuss with a carer or clinician, never as personal medical advice.

Every resource is printable, keeps its citations and limitations, works with screen readers, and has an easy-read companion where the content allows.

### Health and safety
- Verify actionable guidance against current WHO and national guidance.
- No medicine changes; no personal thresholds.
- No universal survival limit, especially for people whose thermoregulation is impaired.
- Separate everyday adaptation, the responsibilities of carers and institutions, and emergency care.

## 5. Integrate into every relevant section

For each item below, decide and record: change, link, or assessed with no change and why. Make each connection only when a source supports it; label editorial connections as editorial.

**The map**
- **Consequences, cycles and levers:** where disability changes a pathway or a lever, for example warnings, cooling places or outage protection.
- **Lever `watch`:** side effects that exclude disabled people.
- **Evidence map and learning agenda:** advance `q-assisted-access` where evidence allows, and add new questions with their history.

**People and equity**
- **Who heat hits hardest and the equity pages:**
  - `p-disability` in the taxonomy
  - "Heat, health and the ability to act", "When home is also the workplace", "Care that continues through heat" and "Rest without losing income": evidence lines with result labels, revised gap panels, and the day-in-a-home and service-closure scenarios
- **Plan a response:** the equity check in step 6, and worked plans.

**Measures and tools**
- **Solutions library:** whether each solution names accessibility, and "not assessed" where it does not. Correct labels only through the record's wording.
- **Cooling options, factory heat, market heat, cotton and heat:** accessibility of the measures, workplace accommodation, disabled workers.
- **Heat Tool Finder:** whether tools and warning services offer accessible formats, as published.
- **Wet-bulb wall and heat futures:** a clear note that no single threshold applies to people whose thermoregulation is impaired. Do not change the equations.

**Places**
- **City pages, profiles, districts and ecosystem profiles:** OPDs and disability-specific measures, only where sources name them.
- **Countries and the Atlas:** national disability frameworks where they touch heat or disasters.

**Knowledge, money and policy**
- **Living Knowledge:**
  - Consider adding disabled people as an `access` group, under the two-places rule and only from sources.
  - Add disability-related conditions such as "help to move or reach" or "power for devices" only once they meet the two-places rule; until then mark them `emerging`.
- **The heat economy:** where heat's costs land for disabled people and carers, and who keeps disability-specific protection running, in the role ledger.
- **Heat insurance and social protection:** accessible enrolment, exclusions, disability allowances, and whether heat-linked payments reach disabled people.
- **Funding, opportunities and the heat network:** OPDs in the network with their own words; funding programmes whose terms name disability (relevance explicit or potential, never assumed eligibility).
- **Signals, State of the field and the HAP archive:**
  - commitments and plans that name disabled people, with what they establish and what they do not
  - the automated HAP equity review extended to disability provisions, if the existing review supports it, labelled as an automated first pass
- **How heat is reported:** whether disability appears in coverage, as a reading of the collection, never a judgement of journalists.

**The site as something disabled people use**
- **Films and scenes:**
  - Drawn, faceless figures can include disabled people, shown with agency, not as objects of care.
  - Every film has captions and a transcript.
  - Audio description where pictures carry information.
- **Glossary, printable sheets, packs, `llms-full.txt` and `/for-ai/`:** matching words from the shared text modules.

## 6. Community knowledge, voice and review

- **"Nothing about us without us"** is a standard to work toward honestly, not a claim to make. AI-prepared work is a draft.
- **Prepare a review route; do not carry it out.** It can include:
  - a short review protocol
  - questions for OPDs and disabled reviewers
  - an accessible feedback route through the existing join form, credited in aggregate with no names unless permission is given
- **Do not contact organisations or individuals.** Do not imply review, endorsement or co-design that has not happened.
- **Keep three things apart:** community accounts, cultural significance and scientific assessment. Respect licences and consent, and never republish community contributions just because they are publicly visible.

## 7. Evidence system, checks and maintenance

- **Reuse the gate.** A claim reaches a page only when every term it rests on passed the content check.
- **Keep dates separate:** source retrieved, content edited, and substantive evidence review.
- **Add a check** (`tools/check-disability.js`, registered in `tools/checks.js`) that confirms:
  - the dedicated section's evidence lines are gated
  - every integrated section in the audit either carries its disability content or records "assessed, no change" with a reason
  - no line uses the excluded language
  - films linked from the section have captions and transcripts
  - printable resources keep their citations
- **Extend the browser checks** for any new interactive element: keyboard, screen-reader names, reflow at 320px and 200% text, and touch targets.
- **Maintenance:** add the disability searches to the monthly refresh or the weekly evidence review where they fit, staged for review, never auto-published. Keep a progress file so later sessions do not repeat searches.

## 8. Deliverables

1. The implemented dedicated section and resources.
2. The integrated changes across sections, with a before-and-after matrix that covers every section, including those assessed with no change.
3. The search protocol, log, screening and coverage gaps.
4. Deduplicated source, study and claim records.
5. Role-based guidance and the printable tools, with easy-read versions where possible.
6. An evidence-gap backlog, ordered by the decisions each gap would improve.
7. The review route for OPDs and disabled reviewers, prepared and not sent.
8. Maintenance instructions, checks and refresh steps.
9. Test and build results, and outstanding limitations.
10. A concise final report that separates:
    - what changed
    - what the evidence supports
    - what remains uncertain
    - what needs review by disabled people and experts
    - what was tested
    - what was not completed, and why

## Constraints

- **Follow `CLAUDE.md`:**
  - zero budget, and no new dependencies without asking
  - privacy first
  - every claim needs a checked source
  - humble voice: no "should" or "must", no em dashes, no named individuals, no ranking
  - keep existing content, routes and anchors
  - stable ids
- Where documentation and code disagree, follow the code and list each inconsistency in the final report.
- Merge only as the owner has authorised. Do not contact organisations or submit anything on anyone's behalf.

## Final test

Could a city official, a health worker, an OPD, a carer or a disabled reader use Common Shade to make a better, fairer and more practical decision about getting through extreme heat? Would they recognise their own situation described accurately, with the barriers named rather than the person?

More pages and more citations are not enough. The result has to show that a disabled person's safety in heat depends on other people and systems: the warning service, the transport, the utility, the landlord, the employer, the carer, the plan. It also has to name what each of those can change.
