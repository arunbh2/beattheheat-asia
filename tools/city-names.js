// Other names a headline may use for a covered city: older or English names (ALIASES, used by the heat pulse and the
// city news) and names in the city's own script (LOCAL, used by the city news only, so the heat pulse's counts keep
// their published method). Each local name is written as the city's own government or main newspapers write it.
"use strict";
const ALIASES = { bengaluru: ["Bangalore"], chattogram: ["Chittagong"], hochiminh: ["Saigon", "HCMC"], kolkata: ["Calcutta"], mumbai: ["Bombay"], delhi: ["New Delhi"] };
const LOCAL = {
  delhi: ["दिल्ली"], mumbai: ["मुंबई"], ahmedabad: ["અમદાવાદ", "अहमदाबाद"], kolkata: ["কলকাতা"], chennai: ["சென்னை"], hyderabad: ["హైదరాబాద్"],
  bengaluru: ["ಬೆಂಗಳೂರು"], bhubaneswar: ["ଭୁବନେଶ୍ୱର"], akola: ["अकोला"], nanded: ["नांदेड", "नांदेड़"], jalgaon: ["जळगाव", "जलगांव"],
  dhaka: ["ঢাকা"], chattogram: ["চট্টগ্রাম"], kathmandu: ["काठमाडौं"], colombo: ["කොළඹ", "கொழும்பு"], bangkok: ["กรุงเทพ"], chiangmai: ["เชียงใหม่"],
  hanoi: ["Hà Nội"], hochiminh: ["TP.HCM", "TPHCM", "Sài Gòn"], phnompenh: ["ភ្នំពេញ"], manila: ["Maynila"],
};
const names = c => [c.name, ...(ALIASES[c.id] || []), ...(LOCAL[c.id] || [])];
module.exports = { ALIASES, LOCAL, names };
