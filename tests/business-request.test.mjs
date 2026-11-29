import test from "node:test";
import assert from "node:assert/strict";
import { buildBusinessRequest } from "../src/lib/business-request.ts";

const catalogue = [{ slug: "classic-900", name: "Arzu Classic", weight: "900 г" }];
const details = { company: "  Компания   Тест  ", city: "Алматы", note: "Доставка раз в месяц" };

test("business draft preserves the chosen real packaging and quantity without prices or order promises", () => {
  const draft = buildBusinessRequest("ru", details, [{ slug: "classic-900", quantity: "24", unit: "packs" }], catalogue);
  assert.equal(draft.ok, true);
  assert.match(draft.message, /Компания: Компания Тест/);
  assert.match(draft.message, /Arzu Classic, 900 г — 24 уп\./);
  assert.match(draft.message, /Прошу уточнить наличие, цены и условия поставки\./);
  assert.ok(draft.message.length <= 2000);
  const kk = buildBusinessRequest("kk", details, [{ slug: "classic-900", quantity: "1,5", unit: "tonnes" }], catalogue);
  assert.equal(kk.ok, true);
  assert.match(kk.message, /Қала: Алматы/);
  assert.match(kk.message, /1,5 т/);
});

test("business draft rejects unknown products, invalid amounts, duplicate choices and oversized messages", () => {
  for (const quantity of ["0", "-1", "1e3", "Infinity", "0x10", "", "1.5"]) {
    assert.equal(buildBusinessRequest("ru", details, [{ slug: "classic-900", quantity, unit: "packs" }], catalogue).ok, false, quantity);
  }
  assert.equal(buildBusinessRequest("ru", details, [{ slug: "unknown", quantity: "1", unit: "packs" }], catalogue).ok, false);
  assert.equal(buildBusinessRequest("ru", details, [{ slug: "classic-900", quantity: "1", unit: "bad" }], catalogue).ok, false);
  const line = { slug: "classic-900", quantity: "1", unit: "packs" };
  assert.equal(buildBusinessRequest("ru", details, [line, line], catalogue).ok, false);
  assert.equal(buildBusinessRequest("ru", { ...details, company: " " }, [line], catalogue).field, "company");
  assert.equal(buildBusinessRequest("ru", { ...details, city: " " }, [line], catalogue).field, "city");
  assert.equal(buildBusinessRequest("ru", { ...details, note: "а".repeat(2000) }, [line], catalogue).field, "length");
});


test("business draft supports messages above the former 1000-character limit", () => {
  for (const locale of ["ru", "kk"]) {
    const draft = buildBusinessRequest(locale, { ...details, note: "а".repeat(1200) },
      [{ slug: "classic-900", quantity: "1", unit: "packs" }], catalogue);
    assert.equal(draft.ok, true);
    assert.ok(draft.message.length > 1000);
    assert.ok(draft.message.length <= 2000);
  }
});
