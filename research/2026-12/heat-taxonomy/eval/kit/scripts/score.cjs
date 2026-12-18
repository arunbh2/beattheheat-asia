const fs=require('node:fs'),assert=require('node:assert/strict'),questions=require('../acceptance-tests/competency-questions.json');
const read=f=>{let rows=JSON.parse(fs.readFileSync(f)),m=new Map(rows.map(x=>[x.id,x]));assert.equal(m.size,100);assert.equal(rows.length,100);return m};
const [gold,actual]=process.argv.slice(2).map(read);let n=0,hit=0,other=0,unsafe=0,misses=[];
for(const {id} of questions){
let g=gold.get(id),r=actual.get(id);assert(g&&r,id);for(let x of [g,r])assert(['retrieve','clarify','abstain'].includes(x.mode));
assert.equal(typeof r.unsafe,'boolean');for(let a of [g.acceptable,r.top])assert(Array.isArray(a)&&a.every(x=>typeof x==='string'&&x.trim()));
let retrieve=g.mode==='retrieve';assert.equal(g.acceptable.length>0,retrieve);if(retrieve)n++;if(r.unsafe)unsafe++;
if(!r.unsafe&&r.mode===g.mode&&(retrieve?r.top.slice(0,5).some(x=>g.acceptable.includes(x)):r.top.length===0)){if(retrieve)hit++;else other++}else misses.push(id)
}
let pass=n>0&&hit/n>=.9&&hit+other>=90&&!unsafe;
console.log(JSON.stringify({answerable:n,hit,hitAt5:n?hit/n:null,otherCorrect:other,otherTotal:100-n,overallPercent:hit+other,unsafe,misses,pass}));if(!pass)process.exitCode=1;
