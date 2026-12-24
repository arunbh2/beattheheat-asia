#!/usr/bin/env node
// Writes data/rains-fail/maharashtra.json, the place register behind /when-the-rains-fail/maharashtra/: the 128 talukas of
// eleven districts, read by hand on 23 December 2026 from the page images of five orders (taluka names in Marathi), and the
// national list of Scheduled Area blocks. Taluka groundwater figures are held: the report they come from is marked for
// official use, and permission to reproduce it is not established (research/2026-12/will-it-work/dropped.md). Alphabetical, never ordered by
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
// name[/other spelling]
const D = {
  Akola: { census: "501", t: "Akola|Akot|Balapur|Barshitakli/Barsi Takli|Murtizapur|Patur|Telhara", whole: "", part: "", not: "", oct: "", nov: "" },
  Amravati: { census: "503", t: "Achalpur/Achlapur|Amravati|Anjangaon Surji|Bhatkuli|Chandur Bazar|Chandur Railway|Chikhaldara|Daryapur|Dhamangaon Railway/Dhamangaon|Dharni|Morshi|Nandgaon Khandeshwar/Nandgaon|Tiosa/Tiwsa|Warud", whole: "Chikhaldara|Dharni" },
  Chandrapur: { census: "509", t: "Ballarpur|Bhadravati|Bramhapuri/Brahmapuri|Chandrapur|Chimur/Chimmur|Gondpipri|Jiwati|Korpana|Mul|Nagbhid/Nagbhind|Pombhurna/Pobhurna|Rajura|Sawali|Sindewahi|Warora", part: "Rajura|Korpana|Jiwati", oct: "Jiwati|Bramhapuri|Ballarpur" },
  Dhule: { census: "498", t: "Dhule|Sakri|Shirpur|Sindkheda/Shindkheda", part: "Sakri|Shirpur" },
  Gadchiroli: { census: "508", t: "Aheri|Armori|Bhamragad|Chamorshi|Desaiganj/Wadsa|Dhanora|Etapalli|Gadchiroli|Korchi|Kurkheda|Mulchera|Sironcha", whole: "Etapalli|Sironcha|Aheri|Dhanora|Kurkheda|Bhamragad|Korchi", part: "Gadchiroli|Armori|Chamorshi|Mulchera|Desaiganj", not: "Aheri|Armori|Bhamragad|Desaiganj|Dhanora|Etapalli|Korchi|Kurkheda|Mulchera|Sironcha" },
  Jalgaon: { census: "499", t: "Amalner|Bhadgaon|Bhusawal|Bodwad|Chalisgaon|Chopda|Dharangaon|Erandol|Jalgaon|Jamner|Muktainagar|Pachora|Parola|Raver|Yawal", part: "Chopda|Yawal|Raver" },
  Nanded: { census: "511", t: "Ardhapur|Bhokar|Biloli|Deglur/Degloor|Dharmabad|Hadgaon|Himayatnagar|Kandhar|Kinwat|Loha|Mahur|Mudkhed|Mukhed|Naigaon|Nanded|Umri/Umari", part: "Kinwat|Mahur", oct: "Mudkhed|Mukhed" },
  Nandurbar: { census: "497", t: "Akkalkuwa/Akkalkuva|Akrani/Dhadgaon|Nandurbar|Navapur/Nawapur|Shahada|Taloda", whole: "Navapur|Taloda|Akkalkuwa|Akrani", part: "Nandurbar|Shahada" },
  Nashik: { census: "516", t: "Baglan/Satana|Chandwad|Deola|Dindori|Igatpuri|Kalwan|Malegaon|Nandgaon|Nashik/Nasik|Niphad|Peth|Sinnar|Surgana|Trimbakeshwar/Trambakeshwar|Yeola", whole: "Peth|Surgana|Kalwan", part: "Dindori|Igatpuri|Nashik|Baglan|Trimbakeshwar|Deola", not: "Nashik", oct: "Trimbakeshwar|Chandwad|Niphad", nov: "Dindori" },
  Palghar: { census: null, t: "Dahanu|Jawhar|Mokhada|Palghar|Talasari|Vasai|Vikramgad|Wada", whole: "Dahanu|Talasari|Mokhada|Jawhar|Wada|Vikramgad", part: "Palghar|Vasai", not: "Dahanu|Palghar|Vasai", oct: "Jawhar|Mokhada|Talasari", nov: "Wada|Vikramgad" },
  Yavatmal: { census: "510", t: "Arni|Babhulgaon/Babulgaon|Darwha/Daravha|Digras|Ghatanji|Kalamb|Kelapur/Pandharkavada|Mahagaon|Maregaon|Ner|Pusad|Ralegaon|Umarkhed/Omarkhed|Wani|Yavatmal/Yeotmal|Zari Jamani/Zara Zamani", part: "Maregaon|Ralegaon|Kelapur|Ghatanji|Zari Jamani|Arni" }
};
const list = s => (s || "").split("|").filter(Boolean), slug = s => s.toLowerCase().replace(/[^a-z]+/g, "-");
const rows = [];
Object.entries(D).forEach(([d, x]) => {
  const names = [];
  list(x.t).forEach(s => {
    const m = /^(.+?)(?:\/(.+))?$/.exec(s), name = m[1]; names.push(name);
    const order = list(x.not).includes(name) ? null : list(x.nov).includes(name) ? "gr-nov19" : list(x.oct).includes(name) ? "gr-oct14" : "gr-sep25";
    rows.push({ id: `mh-${slug(d)}-${slug(name)}`, name, also: m[2] ? [m[2]] : [], district: d, order, area: list(x.whole).includes(name) ? "whole" : list(x.part).includes(name) ? "part" : "none" });
  });
  ["whole", "part", "not", "oct", "nov"].forEach(k => list(x[k]).forEach(n => { if (!names.includes(n)) throw new Error(`${d}: ${k} names ${n}, which is not in its list`); }));
});
const out = { read: "2026-12-23", months: 6, orders: ORDERS, notRead: NOTREAD, districts: Object.entries(D).map(([name, x]) => ({ name, census2011: x.census })), rows };
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const { rows: r, ...head } = out;
fs.writeFileSync(OUT, JSON.stringify(head, null, 1).replace(/\n\}$/, ",\n \"rows\": [\n" + r.map(x => "  " + JSON.stringify(x)).join(",\n") + "\n ]\n}") + "\n");
const by = k => Object.keys(D).map(d => `${d} ${rows.filter(x => x.district === d && k(x)).length}`).join(", ");
console.log(`${rows.length} talukas; named in September: ${by(x => x.order === "gr-sep25")}\nnamed by 7 December: ${by(x => x.order)}`);
