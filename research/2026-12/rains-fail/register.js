#!/usr/bin/env node
// Writes data/rains-fail/maharashtra.json, the place register behind /when-the-rains-fail/maharashtra/: the 128 talukas of
// eleven districts, read by hand on 23 December 2026 from the page images of five orders (taluka names in Marathi), the
// 2024 groundwater assessment (Annexure VI) and the national list of Scheduled Area blocks. Alphabetical, never ordered by
// need. Correct a value here and rerun; a new order is a new row in ORDERS plus the names it adds in `add`.
//   node research/2026-12/rains-fail/register.js
"use strict";
const fs = require("fs"), path = require("path"), OUT = path.join(__dirname, "..", "..", "..", "data", "rains-fail", "maharashtra.json");
// list: how many talukas the orders named once this one is read (the last figure is our sum; the order gives the 310 it adds to)
const ORDERS = [
  { id: "gr-sep25", src: "rf-gr-sep25", line: "grSep", date: "2026-09-25", list: 265, names: "265 talukas" },
  { id: "gr-oct14", src: "rf-gr-oct14", line: "grOct", date: "2026-10-14", list: 305, names: "305 talukas, the 265 included" },
  { id: "gr-oct14c", src: "rf-gr-oct14c", line: "grFix", date: "2026-10-14", list: 304, names: "a correction: 304, not 305", fixes: "gr-oct14" },
  { id: "gr-nov19", src: "rf-gr-nov19", line: "grNov", date: "2026-11-19", list: 310, names: "six more" },
  { id: "gr-dec07", src: "rf-gr-dec07", line: "grDec", date: "2026-12-07", list: 316, sum: true, names: "six more, none in these eleven districts" }
];
const NOTREAD = ["22 September 2026", "29 September 2026", "4 October 2026"];
// name[/other spelling] stage; category: s safe, c semi-critical, C critical, o over-exploited, x salinity
const D = {
  Akola: { census: "501", t: "Akola 59.2 s|Akot 64.8 s|Balapur 61.5 s|Barshitakli/Barsi Takli 71.4 c|Murtizapur 66.4 s|Patur 63.1 s|Telhara 64.1 s", whole: "", part: "", not: "", oct: "", nov: "" },
  Amravati: { census: "503", t: "Achalpur/Achlapur 82.9 c|Amravati 67.4 s|Anjangaon Surji 52.6 s|Bhatkuli 54.7 s|Chandur Bazar 117.4 o|Chandur Railway 63.6 s|Chikhaldara 62.2 s|Daryapur 0 x|Dhamangaon Railway/Dhamangaon 65.1 s|Dharni 51.5 s|Morshi 83.2 c|Nandgaon Khandeshwar/Nandgaon 72.2 c|Tiosa/Tiwsa 64.7 s|Warud 120.7 o", whole: "Chikhaldara|Dharni" },
  Chandrapur: { census: "509", t: "Ballarpur 17.8 s|Bhadravati 22.2 s|Bramhapuri/Brahmapuri 44 s|Chandrapur 21.5 s|Chimur/Chimmur 44.9 s|Gondpipri 25.6 s|Jiwati 32.1 s|Korpana 31.3 s|Mul 32.6 s|Nagbhid/Nagbhind 33.5 s|Pombhurna/Pobhurna 27.7 s|Rajura 26.9 s|Sawali 24.6 s|Sindewahi 32.5 s|Warora 33.7 s", part: "Rajura|Korpana|Jiwati", oct: "Jiwati|Bramhapuri|Ballarpur" },
  Dhule: { census: "498", t: "Dhule 61.9 s|Sakri 49.6 s|Shirpur 45.2 s|Sindkheda/Shindkheda 48.8 s", part: "Sakri|Shirpur" },
  Gadchiroli: { census: "508", t: "Aheri 15.2 s|Armori 35.7 s|Bhamragad 8.3 s|Chamorshi 30.4 s|Desaiganj/Wadsa 26.4 s|Dhanora 28 s|Etapalli 17.1 s|Gadchiroli 27.3 s|Korchi 26.7 s|Kurkheda 33.3 s|Mulchera 23.9 s|Sironcha 35.7 s", whole: "Etapalli|Sironcha|Aheri|Dhanora|Kurkheda|Bhamragad|Korchi", part: "Gadchiroli|Armori|Chamorshi|Mulchera|Desaiganj", not: "Aheri|Armori|Bhamragad|Desaiganj|Dhanora|Etapalli|Korchi|Kurkheda|Mulchera|Sironcha" },
  Jalgaon: { census: "499", t: "Amalner 70.8 c|Bhadgaon 79.2 c|Bhusawal 77.3 c|Bodwad 77 c|Chalisgaon 75.7 c|Chopda 83.9 c|Dharangaon 55.2 s|Erandol 67.1 s|Jalgaon 54.2 s|Jamner 70.6 c|Muktainagar 71.7 c|Pachora 71.1 c|Parola 74.2 c|Raver 125.9 o|Yawal 105.7 o", part: "Chopda|Yawal|Raver" },
  Nanded: { census: "511", t: "Ardhapur 58.5 s|Bhokar 33.4 s|Biloli 21.2 s|Deglur/Degloor 35 s|Dharmabad 15.3 s|Hadgaon 38.4 s|Himayatnagar 37.1 s|Kandhar 26.6 s|Kinwat 23.3 s|Loha 31.5 s|Mahur 39.2 s|Mudkhed 53.3 s|Mukhed 26.4 s|Naigaon 29 s|Nanded 42.6 s|Umri/Umari 28.4 s", part: "Kinwat|Mahur", oct: "Mudkhed|Mukhed" },
  Nandurbar: { census: "497", t: "Akkalkuwa/Akkalkuva 38.7 s|Akrani/Dhadgaon 27.9 s|Nandurbar 52.9 s|Navapur/Nawapur 35.6 s|Shahada 41.4 s|Taloda 47.9 s", whole: "Navapur|Taloda|Akkalkuwa|Akrani", part: "Nandurbar|Shahada" },
  Nashik: { census: "516", t: "Baglan/Satana 80.2 c|Chandwad 81.1 c|Deola 87.9 c|Dindori 61.9 s|Igatpuri 25.1 s|Kalwan 61.9 s|Malegaon 59.7 s|Nandgaon 57.6 s|Nashik/Nasik 44 s|Niphad 95.1 C|Peth 5.3 s|Sinnar 93.8 C|Surgana 12.4 s|Trimbakeshwar/Trambakeshwar 11.5 s|Yeola 76.9 c", whole: "Peth|Surgana|Kalwan", part: "Dindori|Igatpuri|Nashik|Baglan|Trimbakeshwar|Deola", not: "Nashik", oct: "Trimbakeshwar|Chandwad|Niphad", nov: "Dindori" },
  Palghar: { census: null, t: "Dahanu 31.5 s|Jawhar 11.1 s|Mokhada 14.2 s|Palghar 27.7 s|Talasari 31.9 s|Vasai 38 s|Vikramgad 16.3 s|Wada 16.8 s", whole: "Dahanu|Talasari|Mokhada|Jawhar|Wada|Vikramgad", part: "Palghar|Vasai", not: "Dahanu|Palghar|Vasai", oct: "Jawhar|Mokhada|Talasari", nov: "Wada|Vikramgad" },
  Yavatmal: { census: "510", t: "Arni 37.8 s|Babhulgaon/Babulgaon 43.4 s|Darwha/Daravha 45.2 s|Digras 45.8 s|Ghatanji 22.3 s|Kalamb 40.8 s|Kelapur/Pandharkavada 26.1 s|Mahagaon 54.7 s|Maregaon 34.4 s|Ner 54.8 s|Pusad 39.8 s|Ralegaon 38.4 s|Umarkhed/Omarkhed 34.6 s|Wani 31.3 s|Yavatmal/Yeotmal 40.6 s|Zari Jamani/Zara Zamani 26 s", part: "Maregaon|Ralegaon|Kelapur|Ghatanji|Zari Jamani|Arni" }
};
const CAT = { s: "safe", c: "semi-critical", C: "critical", o: "over-exploited", x: "salinity" };
const list = s => (s || "").split("|").filter(Boolean), slug = s => s.toLowerCase().replace(/[^a-z]+/g, "-");
const rows = [];
Object.entries(D).forEach(([d, x]) => {
  const names = [];
  list(x.t).forEach(s => {
    const m = /^(.+?)(?:\/(.+?))? ([\d.]+) ([scCox])$/.exec(s), name = m[1]; names.push(name);
    const order = list(x.not).includes(name) ? null : list(x.nov).includes(name) ? "gr-nov19" : list(x.oct).includes(name) ? "gr-oct14" : "gr-sep25";
    rows.push({ id: `mh-${slug(d)}-${slug(name)}`, name, also: m[2] ? [m[2]] : [], district: d, order, area: list(x.whole).includes(name) ? "whole" : list(x.part).includes(name) ? "part" : "none", gw: m[4] === "x" ? null : +m[3], gwCat: CAT[m[4]] });
  });
  ["whole", "part", "not", "oct", "nov"].forEach(k => list(x[k]).forEach(n => { if (!names.includes(n)) throw new Error(`${d}: ${k} names ${n}, which is not in its list`); }));
});
const out = { read: "2026-12-23", months: 6, orders: ORDERS, notRead: NOTREAD, districts: Object.entries(D).map(([name, x]) => ({ name, census2011: x.census })), rows };
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const { rows: r, ...head } = out;
fs.writeFileSync(OUT, JSON.stringify(head, null, 1).replace(/\n\}$/, ",\n \"rows\": [\n" + r.map(x => "  " + JSON.stringify(x)).join(",\n") + "\n ]\n}") + "\n");
const by = k => Object.keys(D).map(d => `${d} ${rows.filter(x => x.district === d && k(x)).length}`).join(", ");
console.log(`${rows.length} talukas; named in September: ${by(x => x.order === "gr-sep25")}\nnamed by 7 December: ${by(x => x.order)}`);
