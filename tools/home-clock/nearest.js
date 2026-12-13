// Common Shade: which Heat Clock moment is nearest now, by each place's own clock. One copy of the calculation, shared by the
// homepage strip (tools/home-clock/build.js) and the menu's "A moment in the heat" (tools/site-nav.js), so both name the same
// moment. S is a list of [time "HH:MM", IANA time zone, ...]; d is a Date. The distance wraps round midnight (a day is 1440
// minutes), a place whose time zone the browser cannot read falls back to the reader's own clock, and on a tie the earlier
// moment in the list wins (tools/home-clock/clock.js makes the same choice).
"use strict";
const SRC = `function(S,d){var b=0,B=1e9,o=d.getHours()*60+d.getMinutes();S.forEach(function(s,i){var a=o,g,t=String(s[0]).split(":");try{a=new Intl.DateTimeFormat("en-GB",{timeZone:s[1],hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(d).split(":");a=a[0]%24*60+ +a[1]}catch(x){a=o}g=Math.abs(a-(t[0]*60+ +t[1]));g=Math.min(g,1440-g);if(g<B){B=g;b=i}});return b}`;
const nearest = new Function(`return ${SRC}`)();
module.exports = { SRC, nearest };
