import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  cities,
  countryFlags,
  countryNames,
  countryShort,
  countryNamesKk,
  countryShortKk,
  cityNamesKk,
  totalOutlets,
  totalPartners,
  totalCountries,
  uniquePartnerCount,
} from "../src/data/store-network.ts";
import { COUNTRY_MAPS } from "../src/data/countryMaps.ts";

// Captured from StoreMapSection before its visual redesign on 2026-10-27.
// The hash covers every original name, translated label, key, flag, outlet
// string, numeric total, partner record and array order; it is not a hash of
// the implementation being tested. Update only after a verified source change.
const ORIGINAL_NETWORK_SHA256 = "5ff1f6ea89da6f5d647be697e63bfb48f389063374e7151a56fe74b8d4b83cdb";
const COUNTRY_CITY_COUNTS = { KZ: 17, UZ: 1, KG: 2, RU: 2, DE: 1 };

test("the map redesign preserves the complete original distribution network in both languages", () => {
  const snapshot = {
    cities,
    countryFlags,
    countryNames,
    countryShort,
    countryNamesKk,
    countryShortKk,
    cityNamesKk,
  };
  const actualHash = createHash("sha256").update(JSON.stringify(snapshot)).digest("hex");
  assert.equal(actualHash, ORIGINAL_NETWORK_SHA256,
    "The original network data changed: verify every country, city, partner and translation against the approved source");

  assert.equal(cities.length, 23);
  assert.equal(totalPartners, 35);
  // «Максат трейд» serves four cities: 35 partner rows, 32 distinct companies.
  assert.equal(uniquePartnerCount, 32);
  assert.equal(totalCountries, 5);
  assert.equal(totalOutlets, 49385);
  assert.equal(totalPartners, cities.reduce((sum, city) => sum + city.partners.length, 0));
  assert.equal(totalOutlets, cities.reduce((sum, city) => sum + city.totalOutlets, 0));
  assert.equal(new Set(cities.map((city) => city.id)).size, cities.length);

  const actualCountryCounts = Object.fromEntries(Object.keys(countryFlags).map((code) => [
    code,
    cities.filter((city) => city.country === code).length,
  ]));
  assert.deepEqual(actualCountryCounts, COUNTRY_CITY_COUNTS);
});

test("every original location has a valid map position and every country has complete labels", () => {
  const countries = Object.keys(COUNTRY_CITY_COUNTS);
  for (const labels of [countryFlags, countryNames, countryShort, countryNamesKk, countryShortKk]) {
    assert.deepEqual(Object.keys(labels), countries);
    for (const label of Object.values(labels)) assert.ok(label.trim().length > 0);
  }

  for (const city of cities) {
    const map = COUNTRY_MAPS[city.country];
    assert.ok(map?.path, `Missing country outline: ${city.country}`);
    const position = map.cities[city.name];
    assert.ok(position, `Missing map position: ${city.country}/${city.name}`);
    assert.ok(Number.isFinite(position.x) && position.x >= 0 && position.x <= 800,
      `Invalid horizontal position: ${city.name}`);
    assert.ok(Number.isFinite(position.y) && position.y >= 0 && position.y <= 450,
      `Invalid vertical position: ${city.name}`);
  }
});
