// Pure calculations: no page access, so they can be tested with Node.

const DAY = 86400000;
export const LIFE_YEARS = 80;
export const MAX_ITEMS = 10;
export const PERS = ["day", "workday", "weekend", "week", "month", "year", "once"];

export function parseDate(text) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text || "");
  if (!match) return null;
  const [y, m, d] = match.slice(1).map(Number);
  const time = Date.UTC(y, m - 1, d);
  const date = new Date(time);
  return y >= 1900 && y <= 2200 && date.getUTCMonth() === m - 1 && date.getUTCDate() === d ? time : null;
}

export const isoDate = (y, m, d) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

// How many days, weeks, months ... the period holds. Both ends are included.
export function periodUnits(start, end) {
  const a = parseDate(start);
  const b = parseDate(end);
  if (a === null || b === null || b < a) return null;
  const units = { day: 0, workday: 0, weekend: 0, week: 0, month: 0, year: 0, once: 1 };
  for (let t = a; t <= b; t += DAY) {
    const date = new Date(t);
    const y = date.getUTCFullYear();
    const weekday = date.getUTCDay();
    units.day += 1;
    units[weekday === 0 || weekday === 6 ? "weekend" : "workday"] += 1;
    units.month += 1 / new Date(Date.UTC(y, date.getUTCMonth() + 1, 0)).getUTCDate();
    units.year += 1 / ((Date.UTC(y + 1, 0, 1) - Date.UTC(y, 0, 1)) / DAY);
  }
  units.week = units.day / 7;
  return units;
}

const clean = (value, max) => {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? Math.min(number, max) : 0;
};

export const minutesOf = (item) => clean(item.value, 10000) * (item.unit === "hour" ? 60 : 1);

// Hours an item takes on a workday and on a weekend day; rarer things are spread evenly.
export function dailyHours(item, periodDays) {
  const hours = (minutesOf(item) * clean(item.times, 1000)) / 60;
  const spread = { day: 1, week: 7, month: 365.2425 / 12, year: 365.2425, once: periodDays }[item.per];
  if (item.per === "workday") return [hours, 0];
  if (item.per === "weekend") return [0, hours];
  return spread ? [hours / spread, hours / spread] : [0, 0];
}

// Hours are kept as whole tenths, so the printed lines always add up to the printed total.
export function receipt(items, start, end) {
  const units = periodUnits(start, end);
  if (!units) return null;
  const lines = items.map((item) => {
    const count = clean(item.times, 1000) * (units[item.per] ?? 0);
    return { item, count, tenths: Math.round((minutesOf(item) * count) / 6 + 1e-7) };
  });
  const tenths = lines.reduce((sum, line) => sum + line.tenths, 0);
  const hours = tenths / 10;
  // On a tie the later item wins: people add what is on their mind last.
  const top = lines.reduce((best, line) => (line.tenths > 0 && line.tenths >= (best ? best.tenths : 0) ? line : best), null);
  const share = hours / (units.day * 24);
  const daily = items.map((item) => dailyHours(item, units.day).map((h, n) => (units[n ? "weekend" : "workday"] ? h : 0)));
  const dayHours = Math.max(...[0, 1].map((n) => daily.reduce((sum, pair) => sum + pair[n], 0)));
  const wrong = daily.findIndex((pair) => Math.max(...pair) > 24.04); // one thing alone cannot take more than a day
  return { change: (units.day * 240 - tenths) / 10, dayHours, itemHours: wrong < 0 ? 0 : Math.max(...daily[wrong]), overdrawn: dayHours > 24.04, wrong, lines, hours, days: hours / 24, workdays: hours / 8, share, lifeYears: share * LIFE_YEARS, top, periodDays: units.day };
}

export function isFullYear(start, end) {
  return start.slice(5) === "01-01" && end.slice(5) === "12-31" && start.slice(0, 4) === end.slice(0, 4);
}
