"use strict";
// Phase 6.2A, second tranche: the screen of every cohort still ready for a decision after D-0058, read against the
// owner's low-risk conditions (2026-12-19): an explicit controlled field with an exact semantic match, stable
// fingerprints, no causal inference, inferred mandate, implementation status, financial eligibility or sensitive
// demographic inference, no promotion of a control record and no conflict with the term's exclusions or near misses.
// This is Common Shade's reading for the owner's decision. It approves nothing: a cohort becomes public only through a
// recorded decision that names it with the packet hash (tools/taxonomy/cohorts-62a.js --apply).
//
// Every ready cohort is in exactly one group (tools/check-graph-62a.js fails otherwise). A group's `screen` is one of
//   "meets"     meets every condition; ready for a decision
//   "separate"  meets the conditions as written, but the meaning is sensitive enough to ask for its own decision
//   "held"      does not meet a condition; the reason names which, and what would settle it
// `except` lists cohorts inside a group that are held although the rest of the group meets the screen.

const range = (a, b) => { const out = []; for (let i = a; i <= b; i++) out.push("K-" + String(i).padStart(3, "0")); return out; };

const GROUPS = [
  { key: "settings", title: "Described settings: where a record says it applies", screen: "meets",
    cohorts: [...range(35, 39), ...range(237, 238), ...range(277, 283), ...range(300, 305)],
    why: "Each record's own place or setting field (places, setting, settings, or a cool-places entry whose id is the place) names the setting, and the term is that setting. The same kind of reading as the settings cohorts approved under D-0058.",
    watch: "Where a record's field also holds \"neighbourhoods\" or \"neighbourhood\" (K-238, K-279, K-280, K-283), the tag rests on the other, exact value (public, markets, waiting); \"neighbourhoods\" alone stays a candidate that names several settings and is never enough.",
    except: {} },
  { key: "climates", title: "Climatic conditions named by the record", screen: "meets",
    cohorts: ["K-298", "K-299"],
    why: "The later solution batches' climates field reads hot-humid or hot-dry, read as Humid climate and Dry climate, as for the local practices under D-0058 (K-228, K-229). The term excludes a humid day in a dry climate, which a climates field does not describe.",
    except: {} },
  { key: "metrics", title: "Heat measures and kinds of tool", screen: "meets",
    cohorts: [...range(135, 140)],
    why: "A heat tool's heat_metrics field names the measure it reports (air temperature, mean radiant temperature, WBGT, UTCI, heat index), and its resource_type names a warning service. The tag says what the tool reports or is; it does not say the tool is accurate, used or tested.",
    except: {} },
  { key: "membership", title: "Collections whose every record is one kind of thing", screen: "meets",
    cohorts: ["K-141", "K-142", "K-262"],
    why: "Every record of Past heatwaves is a heatwave, and every record of the social protection collection is a scheme, as D-0058 read the cities and loops collections. A tag does not say a scheme paid anyone or covered heat.",
    except: {} },
  { key: "segments", title: "What a business says it sells", screen: "meets",
    cohorts: [...range(9, 16), "K-018"],
    why: "A business record's segment field names the kind of protection it sells (fans, cool roofs, air conditioning, warning data, agricultural measures). The tag classifies the offer as the record states it; it says nothing about quality, reach, price or whether a product works.",
    except: {} },
  { key: "families", title: "The solution family a record belongs to", screen: "meets",
    cohorts: range(264, 276),
    why: "A solution record's family field names its kind of measure (nature-based, building envelope, ventilation, materials, evaporative and personal cooling, fans, vapour-compression cooling, work arrangements, cooled places), read as the matching kind of measure. The tag says what kind of measure a record describes, not that it works.",
    except: {} },
  { key: "glossary", title: "Defined terms whose glossary entry is the term itself", screen: "meets",
    cohorts: range(68, 123).filter(id => id !== "K-083"),  // K-083 is blocked: its term is not in the public edition
    why: "A glossary entry's id names the concept it defines, and where the two are the same idea the tag is an identity.",
    except: {
      "K-070": "wetbulb is a measure; Humid heat is a hazard. K-080 (Wet-bulb temperature) carries the exact reading.",
      "K-073": "mrt is a measure; Radiant heat load is a hazard. K-078 (Mean radiant temperature) carries the exact reading.",
      "K-076": "heatwave read as Departure from normal temperature is one definition among several; K-068 (Heatwave) is the exact reading.",
      "K-092": "telecomheat read as Service interruption infers an effect of heat on a service.",
      "K-093": "gridheat read as Service interruption infers an effect; K-074 (Heat during power outage) is the exact reading.",
      "K-094": "peakdemand read as Electricity supply: demand is not supply.",
      "K-096": "kitchenheat read as Reduce internal heat gains infers a mechanism; K-084 (Kitchen and cooking space) is the exact reading.",
      "K-097": "workrest read as Support body recovery infers what rest does.",
      "K-098": "ews read as Enable early action infers what a warning achieves; K-106 (Information and warning) is the exact reading.",
      "K-099": "riskcarrier read as Transfer residual risk is a function, not the entry; K-114 (Risk carrier) is the exact reading.",
      "K-104": "passivecooling read as Roof insulation is narrower than the entry.",
      "K-105": "workrest read as Paid rest break adds pay, which the entry does not state.",
      "K-107": "firstaid read as Heat awareness and training is broader than first aid.",
      "K-109": "socialprotection read as a social and financial protection measure is close, but K-110 and the social protection collection carry the programme reading; held to avoid two readings of one entry.",
      "K-113": "chiefheatofficer read as Convenor infers a role from a title.",
      "K-116": "riskcarrier read as Reinsurance is narrower than the entry.",
      "K-118": "cobenefits read as Ancillary benefit is close, but a benefit term reads as an outcome; held for the outcome vocabulary decision.",
      "K-120": "excessdeaths read as Avoided heat illness and death inverts the entry.",
      "K-121": "coolinggap read as Affordable access to cooling inverts the entry (a gap, not access).",
      "K-122": "uhi read as Dense settlement infers a cause of the urban heat island.",
      "K-123": "gridheat read as Unreliable electricity supply infers a cause."
    } },
  { key: "methods", title: "How a finding was produced", screen: "meets",
    cohorts: ["K-063", "K-134", "K-226"],
    why: "A reviewed study's result_kind reads measured result, a cost flow's method reads administrative, and a local practice finding's status reads measured; each is the kind of evidence the term names. The tag says how a figure was produced, not that it is right.",
    except: {} },
  { key: "methods-held", title: "Observed, modelled: distinctions the vocabulary would lose", screen: "held",
    cohorts: ["K-064", "K-133", "K-225", "K-227"],
    why: "\"Observed\" (K-133 cost flows, K-225 local practice findings) is read as Field measurement and observation, which would merge what people observed or report with what was measured: the distinction the owner asked to keep. \"Modelled\" (K-064, K-227) is read as Simulation modelling, which excludes economic models, and the field does not say which kind of model a record used.",
    settle: "A term for reported observation, kept apart from measurement, and a reading of each modelled record's method; or hold." },
  { key: "groups", title: "Population groups the record itself names", screen: "separate",
    cohorts: [...range(1, 8), ...range(40, 50)],
    why: "Each record is about a group (older persons, persons with disabilities, women, migrant workers and so on) and its id names the group; nothing is inferred about any person. The meaning is sensitive enough to ask for its own decision.",
    except: {
      "K-006": "settlements read as Tenants and informal settlement residents adds tenants, whom the record does not name.",
      "K-007": "coastal people read as Coastal setting turns a group into a place.",
      "K-008": "remote read as Rural setting: remote is not rural.",
      "K-040": "p-homebased read as Home-based workplace turns a group into a place; K-046 (Home-based workers) is the exact reading."
    } },
  { key: "instruments", title: "Financial instruments and products named by the record", screen: "separate",
    cohorts: ["K-017", "K-066", "K-067", "K-256", "K-263", ...range(143, 169)],
    why: "The record's own field names the instrument (grant, equity, insurance). The tag classifies the instrument as described; it does not say money is available, committed or paid, who is eligible, or that anyone holds cover or received a payout. Asked separately because the vocabulary keeps a financing commitment apart from a payment and insurance coverage apart from household receipt.",
    except: {} },
  { key: "actions", title: "Actions on the map, read as kinds of measure", screen: "meets",
    cohorts: [...range(206, 222)],
    why: "An action's id names a kind of measure (efficient air conditioning, cooling centres, social protection, a heat action plan, heat-tolerant seed, farm-gate cold storage).",
    except: {
      "K-206": "an action about children's drinking water read as Children: a measure is not a population.",
      "K-207": "animalcool read as Livestock and fishery loss: a measure is not the harm it answers; K-222 is the exact reading.",
      "K-214": "coolhousing read as Building regulation infers a mandate the action does not state.",
      "K-217": "coolnights read as Overnight recovery infers what the action achieves.",
      "K-218": "heatbudget read as Public budget infers a financing commitment."
    } },
  { key: "systems", title: "Systems and sectors a record touches", screen: "held",
    cohorts: [...range(27, 34), ...range(126, 132), ...range(291, 297), ...range(306, 312)],
    why: "The systems, sys and channel fields say which systems a record touches, so the tag reads only as \"relates to\", the weakest kind; and the site's energy system (fuels, power plants, demand) is broader than Electricity supply, whose definition excludes a household's ability to pay. The cost-flow channel is itself Common Shade's editorial reading.",
    settle: "A decision that \"relates to\" is meant, and either a broader energy term or energy left unmapped." },
  { key: "roles", title: "Roles and institutional descriptions", screen: "held",
    cohorts: ["K-065", "K-170", "K-171", "K-172", "K-173", "K-174", "K-175", "K-257", "K-258"],
    why: "A heat network role (funders, research), membership of the funders list and a partner role on an insurance product describe an organisation; read as Funder, Evidence provider, Implementer or Risk carrier they would say what it does for an action. A research organisation is not by that fact an evidence provider for a given action, a funder is not the funder of a given one, and an insurer named on a product is not by that fact the body that holds the risk.",
    settle: "Each role read against an action, with its source; or the role terms read as descriptions only." },
  { key: "status", title: "Stage and status of a commitment, product or activity", screen: "held",
    cohorts: ["K-025", "K-026", ...range(176, 205), ...range(259, 261)],
    why: "These record implementation status (proposed, announced, adopted, delivered, active, paused, ended), which the owner's conditions leave out. Adoption is not implementation, delivered is not operational, and an active product is not cover anyone holds.",
    settle: "A decision on status terms, which date and source each status carries, and when a status goes stale." },
  { key: "timing", title: "Time horizon of an action", screen: "held",
    cohorts: ["K-223", "K-224"],
    why: "An action's when field reads years or decade, read as Long-term risk reduction, whose definition says the action lowers heat risk: an effect, not a horizon. Climate season and action timing stay apart.",
    settle: "A time-horizon term without an effect in its definition; or hold." },
  { key: "provisions", title: "Equity provisions read as conditions or outcomes", screen: "held",
    cohorts: range(51, 62),
    why: "A provision (water and toilets, tenure, earnings, rest, care, participation, funding) is read as a vulnerability (Household water insecurity, Insecure tenure), an outcome (Income continuity, Reduced care burden) or a status (Institutionalised). Each reading inverts or extends the provision, and one value reaches up to three terms.",
    settle: "Provision terms, or an exact reading per provision; or hold." },
  { key: "cycles", title: "Vicious cycles read as their consequences", screen: "held",
    cohorts: range(240, 255),
    why: "A cycle record describes a causal chain; a tag to a consequence or a service (Heat-related death, Learning disruption, Health services) could be read as the site asserting the chain. The three readings as feedback terms (K-250 to K-252) are identities, but K-250 names Cooling demand feedback, which the edition keeps apart from its excluded pair, so the group is held together.",
    settle: "A decision that a cycle may be classified by its consequences as \"about\", not \"causes\"; or hold." }
];

function screen(ready) {
  const at = new Map(); for (const g of GROUPS) for (const id of g.cohorts) { if (at.has(id)) throw new Error(`screen: ${id} is in two groups`); at.set(id, g); }
  const byId = new Map(ready.map(k => [k.id, k]));
  const missing = ready.filter(k => !at.has(k.id)).map(k => k.id);
  const stale = [...at.keys()].filter(id => !byId.has(id));
  const out = GROUPS.map(g => {
    const ks = g.cohorts.filter(id => byId.has(id)).map(id => byId.get(id));
    const exc = ks.filter(k => g.except && g.except[k.id]), inn = ks.filter(k => !(g.except && g.except[k.id]));
    const n = a => ({ cohorts: a.length, tags: a.reduce((s, k) => s + k.open, 0), records: new Set(a.flatMap(k => k.members.filter(m => !m.alreadyPublic).map(m => m.record))).size });
    return Object.assign({}, g, { ks, inn, exc, count: n(ks), meets: g.screen === "held" ? n([]) : n(inn), held: g.screen === "held" ? n(ks) : n(exc) });
  });
  return { groups: out, missing, stale };
}

module.exports = { GROUPS, screen };
