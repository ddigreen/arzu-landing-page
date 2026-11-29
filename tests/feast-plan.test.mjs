import test from "node:test";
import assert from "node:assert/strict";
import { calculateFeastPlan, packageGrams, feastAmount } from "../src/lib/feast-plan.ts";

test("feast planner preserves event calculator quantities and rounds packages up", () => {
  const plan = calculateFeastPlan("beshbarmak", 10, false, 900);
  assert.deepEqual(plan.ingredients.map((item) => item.amount), [1500, 3000, 500, 1000]);
  assert.equal(plan.packs, 2);
  assert.equal(plan.spareGrams, 300);
  const larger = calculateFeastPlan("beshbarmak", 10, true, 900);
  assert.equal(larger.pastaGrams, 2250);
  assert.equal(larger.packs, 3);
});
test("recipe-based plans scale real quantities and round whole vegetables upward", () => {
  const lagman = calculateFeastPlan("lagman", 10, false, 300);
  assert.equal(lagman.pastaGrams, 1000);
  assert.equal(lagman.packs, 4);
  assert.equal(lagman.ingredients.find((item) => item.key === "onion").amount, 3);
  const lasagna = calculateFeastPlan("lasagna-zhaima", 8, false, 300);
  assert.equal(lasagna.pastaGrams, 600);
  assert.equal(lasagna.ingredients.find((item) => item.key === "mozzarella").amount, 500);
});
test("package parsing and invalid plans cannot create zero, negative or nonfinite shopping amounts", () => {
  assert.equal(packageGrams("1,8 кг"), 1800);
  assert.equal(packageGrams("980 г"), 980);
  for (const weight of ["", "0 г", "-3 кг", "NaN г"]) assert.throws(() => packageGrams(weight));
  for (const guests of [0, 101, 5.5, NaN]) assert.throws(() => calculateFeastPlan("lagman", guests, false, 300));
  assert.throws(() => calculateFeastPlan("lagman", 10, false, 0));
  assert.match(feastAmount(1500, "g", "ru"), /1,5 кг/);
});
