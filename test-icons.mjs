import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const app=readFileSync(new URL('./app.mjs',import.meta.url),'utf8');
const svg=readFileSync(new URL('./settings.svg',import.meta.url),'utf8');
const icon=app.match(/settings:'([^']+)'/)[1];
assert(svg.includes(icon),'The in-app and standalone settings SVG must match');
assert(svg.includes('viewBox="0 0 24 24"')&&svg.includes('stroke="currentColor"')&&svg.includes('stroke-width="1.7"'));
assert(svg.includes('<circle cx="12" cy="12" r="3.1"/>'));
const outer=icon.match(/<path d="([^"]+)"/)[1];
assert.equal((outer.match(/A7\.5 7\.5/g)||[]).length,8);
assert.equal((outer.match(/L/g)||[]).length,24);
// Each tooth's four vertices must be identical after rotation about the viewBox centre.
const points=[...outer.matchAll(/(?:M|L|A7\.5 7\.5 0 0 1 )([\d.]+) ([\d.]+)/g)].map(m=>[Number(m[1]),Number(m[2])]);
assert.equal(points.length,33);
for(let tooth=0;tooth<8;tooth++){
 const theta=tooth*Math.PI/4;
 for(let j=0;j<4;j++){
  const [x,y]=points[j].map(v=>v-12);
  const target=[12+x*Math.cos(theta)-y*Math.sin(theta),12+x*Math.sin(theta)+y*Math.cos(theta)];
  const actual=points[tooth*4+j];assert(Math.hypot(target[0]-actual[0],target[1]-actual[1])<.0002);
 }
}
assert.deepEqual(points[0],points[32]);
console.log('PASS: shared settings SVG, centred ring, eight geometrically equal teeth, exact 45° symmetry and theme-adaptive vector stroke');
