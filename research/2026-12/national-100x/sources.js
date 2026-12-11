// Common Shade: the primary documents the national workbook's money map, legal basis lines, budget calendars and
// code mapping rest on (briefs/national-workbook-100x-prompt.md, Phase 1). Each source names the exact words its lines
// rest on; stage.js stages them in data/inbox/2026-12-national-100x/ and verify-sources.yml (month 2026-12-national-100x)
// checks them. A line reaches a page only when every term it names was found (tools/national-money.js).
// Ids start nw-. Countries are read one at a time and never set side by side. Read on 11 December 2026.
"use strict";
module.exports = [
  // India
  { id: "nw-in-fc16", cc: "india", kind: "Finance Commission report", title: "Report of the Sixteenth Finance Commission, Volume I (award period 2026-27 to 2030-31)", publisher: "Sixteenth Finance Commission, Government of India", year: 2025,
    url: "https://fincomindia.nic.in/asset/doc/commission-reports/16th-FC/reports/Vol1-Main-Report.pdf",
    terms: ["eleven States have already notified heat wave as a State", "Heatwave and Lightning be added to the national list of notified disasters under the SDRF", "allowed States to undertake mitigation efforts related to heat waves through the SDMF and NDMF", "flexibility to use 10 per cent of SDRF allocations for State", "duly approved by the State Executive Committee"] },
  { id: "nw-in-fc16-em", cc: "india", kind: "Explanatory memorandum (action taken)", title: "Explanatory Memorandum as to the action taken on the recommendations of the Sixteenth Finance Commission", publisher: "Government of India", year: 2026,
    url: "https://fincomindia.nic.in/asset/doc/commission-reports/16th-FC/16fc-EM.pdf",
    terms: ["divided between the SDRF and SDMF in the ratio of 80:20", "Preparedness and Capacity Building has been recommended to be covered under SDMF and National Disaster Mitigation Fund", "The Government has accepted the above recommendations"] },
  { id: "nw-in-cga-lmmh", cc: "india", kind: "Chart of accounts (correction slips)", title: "Correction slips to the List of Major and Minor Heads of Account of Union and States", publisher: "Controller General of Accounts, Ministry of Finance, Government of India", year: 2026,
    url: "https://cga.gov.in/Book/CorrectionSlip/Published/List-of-Major-and-Minor-Heads-of-Account-of-Union-and-States-LMMH.aspx",
    terms: ["Major Head-2245-Relief on account of Natural Calamities", "opening of new Major Heads 2246-Disaster Risk Mitigation", "08-State Disaster Mitigation Fund"] },
  // Bangladesh
  { id: "nw-bd-dma2012", cc: "bangladesh", kind: "Statute (English translation)", title: "Disaster Management Act, 2012 (Act No. 34 of 2012)", publisher: "Government of Bangladesh (English text published by FAOLEX)", year: 2012,
    url: "https://faolex.fao.org/docs/pdf/bgd167044.pdf",
    terms: ["heat wave, cold wave, long term water logging", "National Disaster Management Fund", "District Disaster Management Fund", "maintained under supervision of District Disaster Management Committee", "Grant given by any local authority"] },
  // Indonesia
  { id: "nw-id-gr22", cc: "indonesia", kind: "Government regulation (English translation)", title: "Government Regulation No. 22 of 2008 concerning Disaster Aid Financing and Management", publisher: "Government of Indonesia (English text published by FAOLEX)", year: 2008,
    url: "https://faolex.fao.org/docs/pdf/ins115000.pdf",
    terms: ["Ready fund means funds available and reserved by the Government for use during disaster emergency response", "Disaster contingency fund means a fund reserved for potential disasters", "Regional government may provide ready fund", "necessary water supply and sanitation"] },
  { id: "nw-id-law24", cc: "indonesia", kind: "Statute (English translation)", title: "Law of the Republic of Indonesia No. 24 of 2007 concerning Disaster Management", publisher: "Government of Indonesia (English text published by the IFRC Disaster Law database)", year: 2007,
    url: "https://disasterlaw.ifrc.org/sites/default/files/media/disaster_law/2020-08/956EN.pdf",
    terms: ["earthquake, tsunami, volcanic eruption, flood, drought", "caused by nature such as earthquake", "allocation of sufficient disaster management budget in APBD"] },
  // Nepal
  { id: "nw-np-drrm", cc: "nepal", kind: "Statute and rules (English translation)", title: "Disaster Risk Reduction and Management Act, 2074 (2017) and Rules, 2076 (2019)", publisher: "Government of Nepal (English text published by the Disaster Preparedness Network-Nepal)", year: 2017,
    url: "https://dpnet.org.np/uploads/files/DRRM_Act_and_Regulation_english%202022-04-13%2007-11-33.pdf",
    terms: ["cold wave, heat wave", "A separate fund to be called a Disaster Management Fund shall be established at the central level", "shall not be used for regular administrative functions", "There shall be established a disaster management fund in every province, district and local level"] },
  { id: "nw-np-heatplan", cc: "nepal", kind: "Plan of action", title: "Plan of Action for Risk Reduction and Response on Measures for Protection from Heat Wave 2024", publisher: "National Disaster Risk Reduction and Management Authority, Ministry of Home Affairs, Government of Nepal", year: 2024,
    url: "https://dpnet.org.np/uploads/files/Heatwavd%20related%202081In%20english%202024-06-11%2009-40-14.pdf",
    terms: ["Plan of Action for Risk Reduction and Response on Measures for Protection from Heat Wave", "Keep local health posts", "Ceramic white paint on G. I. sheets"] },
  // Philippines
  { id: "nw-ph-ra10121", cc: "philippines", kind: "Statute", title: "Republic Act No. 10121: Philippine Disaster Risk Reduction and Management Act of 2010", publisher: "Congress of the Philippines (text published by the Lawphil Project)", year: 2010,
    url: "https://lawphil.net/statutes/repacts/ra2010/ra_10121_2010.html",
    terms: ["Not less than five percent (5%) of the estimated revenue from regular sources shall be set aside as the LDRRMF", "thirty percent (30%) shall be allocated as Quick Response Fund (QRF) or stand-by fund for relief and recovery programs", "Unexpended LDRRMF shall accrue to a special trust fund"] },
  { id: "nw-ph-ra7160", cc: "philippines", kind: "Statute", title: "Republic Act No. 7160: The Local Government Code of 1991", publisher: "Congress of the Philippines (text published by the Lawphil Project)", year: 1991,
    url: "https://lawphil.net/statutes/repacts/ra1991/ra_7160_1991.html",
    terms: ["budget proposal for his department or office to the local chief executive on or before the fifteenth (15th) of July of each year", "not later than the sixteenth (16th) of October of the current fiscal year", "On or before the end of the current fiscal year, the sanggunian concerned shall, through an ordinance"] },
  // Sri Lanka
  { id: "nw-lk-dma2005", cc: "sri-lanka", kind: "Statute", title: "Sri Lanka Disaster Management Act, No. 13 of 2005", publisher: "Parliament of Sri Lanka (text published by Laws of Sri Lanka)", year: 2005,
    url: "https://www.srilankalaw.lk/sri-lanka-disaster-management-act/",
    terms: ["a drought", "endangers or threatens to endanger the safety or health of any person", "The Council shall have its own Fund", "recommend the allocation of funds for disaster management"] },
  // Thailand
  { id: "nw-th-dpma2007", cc: "thailand", kind: "Statute (English translation)", title: "Disaster Prevention and Mitigation Act B.E. 2550 (2007)", publisher: "Government of Thailand (English text published by the IFRC Disaster Law database)", year: 2007,
    url: "https://disasterlaw.ifrc.org/sites/default/files/media/disaster_law/2020-08/Thailand_DMAct_2007.pdf",
    terms: ["fire, storm, strong wind, flood, drought, epidemic", "other public disaster", "adequate budget to support disaster prevention and mitigation"] },
  // Methods: COFOG and PEFA's climate-responsive framework
  { id: "nw-cofog", cc: null, kind: "Statistical manual", title: "Manual on sources and methods for the compilation of COFOG statistics (2019 edition)", publisher: "Eurostat", year: 2019,
    url: "https://ec.europa.eu/eurostat/documents/3859598/10142242/KS-GQ-19-010-EN-N.pdf",
    terms: ["Public health services", "Civil defence", "Social protection n.e.c.", "General economic, commercial and labour", "Fuel and energy", "Mining, manufacturing and construction", "Community development", "Pollution abatement", "financial and fiscal affairs", "R&D Health", "social protection n.e.c. (10.9), economic affairs (04), civil defence (02.2)"] },
  { id: "nw-pefa-climate", cc: null, kind: "Assessment framework", title: "Supplementary Framework for Assessing Climate Responsive Public Financial Management (PEFA Climate), First Edition", publisher: "PEFA Secretariat", year: 2024,
    url: "https://www.pefa.org/sites/default/files/resources/downloads/20240501-PEFA%20Climate%20supplementary%20Framework%20for%20publication%20-%20Clean.pdf",
    terms: ["Budget alignment with climate change strategies", "Tracking climate-related expenditure", "Climate responsive budget circular", "Climate responsive public investment management", "Climate responsive public procurement", "Climate responsive fiscal decentralization framework"] }
];
