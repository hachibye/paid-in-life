import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";
import { MAX_ITEMS, PERS, isFullYear, parseDate, periodUnits, receipt } from "../public/calc.js";
import { EXTRAS, LANGS, PRESETS, TEXT, pickLang } from "../public/i18n.js";

const Y = ["2026-01-01", "2026-12-31"];
const items = (rows) => rows.map(([id, value, unit, times, per]) => ({ id, value, unit, times, per }));
const daily = (...minutes) => minutes.map((value) => ({ value, unit: "min", times: 1, per: "day" }));

test("the love receipt matches the brief", () => {
  const r = receipt(items(PRESETS.love), ...Y);
  assert.deepEqual(r.lines.map((l) => l.tenths / 10), [182.5, 60.8, 121.7, 24]);
  assert.equal(r.hours, 389);
  assert.equal(r.days.toFixed(1), "16.2");
  assert.equal(r.top.item.id, "waiting");
});

test("the yearly table matches the brief", () => {
  const r = receipt(daily(90, 65, 40, 15, 10), "2027-01-01", "2027-12-31");
  assert.deepEqual(r.lines.map((l) => l.tenths / 10), [547.5, 395.4, 243.3, 91.3, 60.8]);
  assert.equal(r.hours, 1338.3);
  assert.equal(r.days.toFixed(1), "55.8");
  assert.equal(Math.round(r.workdays), 167);
});

test("periods count calendar units", () => {
  const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ${b}`);
  const year = periodUnits(...Y);
  assert.deepEqual([year.day, year.workday, year.weekend], [365, 261, 104]);
  near(year.month, 12); near(year.year, 1);
  const leap = periodUnits("2028-01-01", "2028-12-31");
  assert.equal(leap.day, 366); near(leap.year, 1);
  const feb = periodUnits("2026-02-01", "2026-02-28");
  near(feb.month, 1); near(feb.week, 4);
  assert.equal(periodUnits("2026-03-01", "2026-03-01").day, 1);
});

test("impossible periods are refused", () => {
  for (const [a, b] of [["2026-02-30", "2026-03-01"], ["2026-03-02", "2026-03-01"], ["", ""], ["x", "2026-01-01"]]) assert.equal(receipt([], a, b), null);
  assert.equal(parseDate("2028-02-29") !== null, true);
});

test("odd numbers never break the total", () => {
  const odd = ["", "abc", -5, NaN, Infinity, null].map((value) => ({ value, unit: "min", times: 1, per: "day" }));
  const r = receipt([...odd, { value: 60, unit: "min", times: 1, per: "nonsense" }], ...Y);
  assert.equal(r.hours, 0);
  assert.equal(r.top, null);
});

test("printed lines add up to the printed total, and shares are consistent", () => {
  for (const mode of Object.keys(PRESETS)) {
    const r = receipt(items(PRESETS[mode]), ...Y);
    assert.equal(r.lines.reduce((s, l) => s + l.tenths, 0) / 10, r.hours);
    assert.ok(r.share > 0 && r.share < 1, mode);
  }
  assert.equal(receipt(daily(1440), ...Y).lifeYears, 80);
  assert.ok(receipt(daily(1440, 60), ...Y).share > 1);
});

test("a day with more than 24 hours is noticed", () => {
  const eight = (per) => ({ value: 8, unit: "hour", times: 1, per });
  const r = receipt([eight("day"), eight("workday"), eight("day"), eight("day")], ...Y); // sleep, work, rest, waiting
  assert.equal(r.dayHours, 32);
  assert.equal(r.change, 8760 - r.hours, "change uses the same period as the total");
  assert.ok(r.overdrawn && r.wrong === -1);
  assert.equal(r.top, r.lines[3], "the later item wins a tie");
  assert.ok(!receipt([eight("day"), eight("day"), eight("day")], ...Y).overdrawn, "exactly 24 hours is fine");
  assert.ok(!receipt([eight("workday"), eight("workday"), eight("weekend"), eight("weekend")], ...Y).overdrawn, "different days do not add up");
  const typo = receipt([eight("day"), { value: 30, unit: "hour", times: 1, per: "day" }], ...Y);
  assert.deepEqual([typo.wrong, typo.itemHours], [1, 30]);
  assert.equal(receipt([eight("workday"), eight("day")], "2026-12-26", "2026-12-27").dayHours, 8, "a weekend has no workdays");
  for (const mode of Object.keys(PRESETS)) assert.ok(!receipt(items(PRESETS[mode]), ...Y).overdrawn, mode);
});

test("full years are recognised", () => {
  assert.ok(isFullYear(...Y));
  assert.ok(!isFullYear("2025-01-01", "2026-12-31") && !isFullYear("2026-01-01", "2026-12-30"));
});

test("every language has every text", () => {
  const shape = (value) => (value && typeof value === "object" && !Array.isArray(value) ? Object.fromEntries(Object.keys(value).sort().map((k) => [k, shape(value[k])])) : typeof value);
  const holes = (value, out = []) => { if (typeof value === "string") out.push((value.match(/\{\w\}/g) || []).sort().join()); else Object.keys(value).sort().forEach((k) => holes(value[k], out)); return out; };
  for (const lang of Object.keys(LANGS)) {
    assert.deepEqual(shape(TEXT[lang]), shape(TEXT["zh-Hant"]), lang);
    assert.deepEqual(holes(TEXT[lang]), holes(TEXT["zh-Hant"]), lang);
    for (const list of [PRESETS, EXTRAS]) for (const rows of Object.values(list)) for (const [id, , , , per] of rows) assert.ok(TEXT[lang].items[id] && PERS.includes(per), id);
  }
  for (const rows of Object.values(PRESETS)) assert.ok(rows.length <= MAX_ITEMS);
});

test("every style has a name and a drawing", async () => {
  const { STAGE } = await import("../public/draw.js");
  const source = readFileSync(new URL("../public/draw.js", import.meta.url), "utf8");
  assert.deepEqual(Object.keys(STAGE).sort(), Object.keys(TEXT.en.styles).sort());
  for (const key of Object.keys(STAGE)) assert.match(source, new RegExp(`^  ${key}: \\{$`, "m"));
});

test("language choice", () => {
  assert.equal(pickLang(null, ["zh-TW"]), "zh-Hant");
  assert.equal(pickLang("ko", ["ja"]), "ko");
  assert.equal(pickLang(null, ["fr-FR", "ja-JP"]), "ja");
  assert.equal(pickLang("bad", []), "en");
});

test("nothing leaves the browser", () => {
  const folder = new URL("../public/", import.meta.url);
  for (const file of readdirSync(folder).filter((f) => /\.(js|html|css)$/.test(f))) {
    const text = readFileSync(new URL(file, folder), "utf8");
    assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource|localStorage|document\.cookie/.test(text), file);
    assert.ok(!/src="https?:|<link rel="(?!canonical)[^>]*href="https?:|url\(["']?https?:|@import/.test(text), file);
  }
  assert.match(readFileSync(new URL("index.html", folder), "utf8"), /connect-src 'none'/);
});
