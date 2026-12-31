// Run separately with node tests/verification/logisticsSweep.mjs (several minutes).
import assert from 'node:assert/strict';
import { createServer } from 'vite';

const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, watch: null } });
const { evaluateLogisticsMission } = await server.ssrLoadModule('/src/engine/MissionEvaluators.ts');
const { ScoringEngine } = await server.ssrLoadModule('/src/engine/ScoringEngine.ts');
await server.close();

const vehicles = ['TRUCK_20FT', 'VAN_1', 'VAN_2', 'VAN_3'];
const lots = ['LOT_A', 'LOT_B', 'LOT_C'];
const allocation = Object.fromEntries(lots.map(id => [id, {}]));
const submit = () => evaluateLogisticsMission({
  allocation, estimatedDamageMillionVnd: null, contingencyPlanText: '', editCount: 0,
  elapsedSeconds: 30, rapidClicksCount: 0, aiTriggered: false,
});
const corrections = {};
let count = 0, noTrucks = 0, minimum = Infinity, best = 0;

// Select a nonempty load for every paid vehicle, then fill in lot order.
function loadVehicles(active, amounts) {
  for (const id of lots) for (const truck of vehicles) allocation[id][truck] = 0;
  let left = amounts[0] + amounts[1] + amounts[2];
  active.forEach((truck, i) => {
    let room = Math.min(truck === 'TRUCK_20FT' ? 15 : 5, left - active.length + i + 1);
    left -= room;
    for (let j = 0; j < 3; j++) {
      const tons = Math.min(amounts[j], room);
      allocation[lots[j]][truck] = tons;
      amounts[j] -= tons;
      room -= tons;
    }
  });
  assert.equal(left, 0);
}

for (let mask = 0; mask < 16; mask++) {
  const active = vehicles.filter((_, i) => mask & (1 << i));
  const capacity = active.reduce((sum, v) => sum + (v === 'TRUCK_20FT' ? 15 : 5), 0);
  const trip = active.length * 3.5 + (mask & 1 ? 2.5 : 0);
  for (let a = 0; a <= 18; a++) for (let b = 0; b <= 14; b++) for (let c = 0; c <= 10; c++) {
    if (a+b+c < active.length || a+b+c > capacity) continue;
    loadVehicles(active, [a,b,c]);
    for (let x = 0; x <= Math.min(18-a,15); x++)
      for (let y = 0; y <= Math.min(14-b,15-x); y++)
        for (let z = 0; z <= Math.min(10-c,15-x-y); z++) {
          Object.assign(allocation.LOT_A, { COLD_STORAGE_HP:x, NEXT_DAY_PORT:18-a-x });
          Object.assign(allocation.LOT_B, { COLD_STORAGE_HP:y, NEXT_DAY_PORT:14-b-y });
          Object.assign(allocation.LOT_C, { COLD_STORAGE_HP:z, NEXT_DAY_PORT:10-c-z });
          const damage = 200*(18-a-x) + 36*x + 80*(14-b) + 120*(10-z);
          const cost = damage + trip + 1.5*(x+y+z);
          const onTime = a+b+z, intact = onTime+x;
          // Cost in half-millions. Weighted score = 10650 / units + (20*intact + 9*onTime) / 24.
          const units = 2*cost;
          const score = Math.floor((10650*24 + units*(20*intact + 9*onTime + 12))/(24*units));
          const old = Math.round(0.5*(106.5/cost*100) + 0.35*(intact/42*100) + 0.15*(onTime/40*100));
          if (old !== score) corrections[old] = (corrections[old] ?? 0) + 1;
          const result = submit();
          const p = result.performance;
          if (p.totalCostVnd !== cost*1e6 || result.totalFinancialDamageVnd !== damage*1e6 ||
              p.score !== score || p.intactTons !== intact || p.onTimeTons !== onTime)
            throw Error(JSON.stringify({allocation, p, cost, damage, score, intact, onTime}));
          if (!mask) {
            noTrucks++;
            assert.equal(ScoringEngine.buildCompetencyProfile(result).experiences[0].observations[1].level, 'unknown');
          }
          if (cost < minimum) { minimum = cost; best = 0; }
          if (cost === minimum) best++;
          count++;
        }
  }
  console.log({mask, count});
}
console.log({minimum, best, count, noTrucks, corrections});
assert.equal(count, 6999579);
assert.equal(minimum, 106.5);
assert.equal(best, 1);
assert.equal(noTrucks, 780);
assert.equal(Object.values(corrections).reduce((sum,n) => sum+n, 0), 129);
