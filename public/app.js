import { MAX_ITEMS, PERS, isoDate, receipt } from "./calc.js";
import { EXTRAS, LANGS, PRESETS, TEXT, pickLang } from "./i18n.js";
import { STAGE, autoClosing, itemName, printable, render } from "./draw.js";

const $ = (id) => document.getElementById(id);
const KEY = "time-receipt";
const now = new Date();
const today = isoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
const thisYear = String(now.getFullYear());

const toItem = ([id, value, unit, times, per]) => ({ id, value, unit, times, per });
const presetItems = (mode) => PRESETS[mode].map(toItem);

function fresh(lang) {
  return {
    lang, mode: "life", style: "konbini", format: "post", period: "this", start: `${thisYear}-01-01`, end: `${thisYear}-12-31`,
    customer: "", closing: "", signature: true, items: Object.fromEntries(Object.keys(PRESETS).map((mode) => [mode, presetItems(mode)])),
  };
}

function load() {
  const wanted = new URLSearchParams(location.search).get("lang");
  const lang = pickLang(wanted, navigator.languages || []);
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY));
    if (saved?.items?.life) return { ...fresh(lang), ...saved, lang: wanted ? lang : saved.lang };
  } catch { /* Storage may be blocked; the page works without it. */ }
  return fresh(lang);
}

let state = load();
let blob = null;
let drawing = 0;
const items = () => state.items[state.mode];

function make(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function options(select, entries, value) {
  select.replaceChildren(...entries.map(([key, label]) => make("option", { value: key, textContent: label })));
  select.value = value;
}

function choices(id, labels, current, pick) {
  $(id).replaceChildren(...Object.entries(labels).map(([key, label]) => {
    const button = make("button", { type: "button", textContent: label });
    button.dataset.key = key;
    button.setAttribute("aria-pressed", String(key === current));
    button.onclick = () => {
      pick(key);
      build();
      draw(true);
      $(id).querySelector(`[data-key="${key}"]`).focus({ preventScroll: true });
      if (id === "styles" || id === "formats") showReceipt();
    };
    return button;
  }));
}

function field(tag, label, value, change, props = {}) {
  const node = make(tag, props);
  node.setAttribute("aria-label", label);
  if (tag !== "select") node.value = value;
  node.addEventListener("input", () => {
    change(node.value);
    draw();
  });
  return node;
}

function row(item, index) {
  const text = TEXT[state.lang];
  const title = itemName(item, state.lang);
  const say = (label) => `${title}: ${label}`;
  const name = field("input", text.name, title, (value) => { item.name = value; }, { maxLength: 40, autocomplete: "off" });
  const number = { type: "number", min: 0, step: "any", inputMode: "decimal" };
  const value = field("input", say(text.value), item.value, (v) => { item.value = v; }, number);
  const times = field("input", say(text.times), item.times, (v) => { item.times = v; }, number);
  const unit = field("select", say(text.unit), item.unit, (v) => { item.unit = v; });
  options(unit, Object.entries(text.units), item.unit);
  const per = field("select", say(text.times), item.per, (v) => { item.per = v; });
  options(per, PERS.map((key) => [key, text.pers[key]]), item.per);
  const remove = make("button", { type: "button", className: "remove", textContent: "×" });
  remove.setAttribute("aria-label", say(text.remove));
  remove.onclick = () => {
    items().splice(index, 1);
    build();
    draw();
    ($("items").children[Math.min(index, items().length - 1)]?.querySelector("input") || $("add")).focus();
  };
  const how = make("div", { className: "how" });
  if (state.lang === "en") how.append(value, unit, make("span", { textContent: "×" }), times, per);
  else how.append(per, times, make("span", { textContent: `${text.timesUnit} ×` }), value, unit);
  return make("li", {}, make("div", { className: "top" }, name, make("output"), remove), how);
}

function addItem(item) {
  if (items().length >= MAX_ITEMS) return;
  items().push(item);
  build();
  draw();
  const input = $("items").lastElementChild.querySelector("input");
  input.focus();
  if (!item.id) input.select();
}

// Rebuild the controls from the state.
function build() {
  const text = TEXT[state.lang];
  document.documentElement.lang = state.lang;
  document.title = text.title;
  document.querySelectorAll("[data-t]").forEach((node) => { node.textContent = text[node.dataset.t]; });
  document.querySelectorAll("[data-label]").forEach((node) => node.setAttribute("aria-label", text[node.dataset.label]));
  options($("lang"), Object.entries(LANGS), state.lang);
  choices("modes", text.modes, state.mode, (key) => { state.mode = key; state.closing = ""; });
  // While an update is going live, wording and drawings may briefly be from different versions.
  if (!STAGE[state.style] || !text.styles[state.style]) state.style = "konbini";
  choices("styles", Object.fromEntries(Object.entries(text.styles).filter(([key]) => STAGE[key])), state.style, (key) => { state.style = key; });
  choices("formats", text.formats, state.format, (key) => { state.format = key; });
  choices("periods", text.periods, state.period, setPeriod);
  $("items").replaceChildren(...items().map(row));
  const full = items().length >= MAX_ITEMS;
  $("full").hidden = !full;
  $("add").disabled = full;
  $("extras").replaceChildren(...EXTRAS[state.mode].filter(([id]) => !items().some((item) => item.id === id)).map((extra) => {
    const button = make("button", { type: "button", textContent: `+ ${text.items[extra[0]][0]}`, disabled: full });
    button.onclick = () => addItem(toItem(extra));
    return button;
  }));
  $("dates").hidden = state.period !== "custom";
  for (const id of ["start", "end", "closing", "customer"]) $(id).value = state[id];
  $("signature").checked = state.signature;
}

function setPeriod(key) {
  state.period = key;
  const last = String(now.getFullYear() - 1);
  if (key === "this") [state.start, state.end] = [`${thisYear}-01-01`, `${thisYear}-12-31`];
  if (key === "last") [state.start, state.end] = [`${last}-01-01`, `${last}-12-31`];
  if (key === "sofar") [state.start, state.end] = [`${thisYear}-01-01`, today];
}

// Recalculate, redraw, and prepare the file so that sharing can start at once.
function draw(printing = false) {
  const text = TEXT[state.lang];
  const result = receipt(items(), state.start, state.end);
  $("bad-period").hidden = Boolean(result);
  for (const id of ["share", "download", "copy"]) $(id).disabled = !result;
  if (!result) return;
  try { sessionStorage.setItem(KEY, JSON.stringify(state)); } catch { /* Not saved; still usable. */ }

  const data = printable(result, state, today);
  [...$("items").children].forEach((li, n) => { li.querySelector("output").textContent = `${data.lines[n].hours}${data.gapHours}`; });
  const wrong = items()[result.wrong];
  $("over").textContent = wrong
    ? text.wrong.replace("{x}", itemName(wrong, state.lang)).replace("{n}", new Intl.NumberFormat(state.lang, { maximumFractionDigits: 1 }).format(result.itemHours))
    : result.overdrawn ? `${data.overdrawn}${["en", "ko"].includes(state.lang) ? ". " : "。"}${text.over}` : "";
  $("over").hidden = !$("over").textContent;
  $("closing").placeholder = autoClosing(result, state);

  const canvas = $("receipt");
  render(canvas, data, state.style, state.format, state.lang);
  canvas.setAttribute("aria-label", `${text.preview}: ${data.title}. ${data.lines.map((l) => `${l.name} ${l.hours}${data.gapHours}`).join(", ")}. ${data.t.total} ${data.total}${data.gapHours}. ${data.overdrawn ? `${data.overdrawn}. ${data.roast} ` : ""}${data.closing}`);
  document.documentElement.style.setProperty("--stage", STAGE[state.style]);
  document.querySelector('meta[name="theme-color"]').content = STAGE[state.style];
  if (printing) {
    canvas.classList.remove("print");
    void canvas.offsetWidth;
    canvas.classList.add("print");
  }
  blob = null;
  const turn = ++drawing;
  clearTimeout(draw.timer);
  draw.timer = setTimeout(() => canvas.toBlob((made) => { if (turn === drawing) blob = made; }, "image/png"), 150);
}

const image = () => (blob ? Promise.resolve(blob) : new Promise((done, fail) => {
  $("receipt").toBlob((made) => (made ? done(made) : fail(new Error("no image"))), "image/png");
}));
const fileName = () => `time-receipt-${state.mode}-${state.start.slice(0, 4)}.png`;

// On a phone the receipt may be scrolled away when its look changes.
function showReceipt() {
  if ($("stage").getBoundingClientRect().bottom < innerHeight * 0.4) scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
}

let quiet;
function say(message) {
  $("said").textContent = message;
  clearTimeout(quiet);
  quiet = setTimeout(() => { $("said").textContent = ""; }, 5000);
}

function showImage() {
  $("hold-image").src = $("receipt").toDataURL("image/png");
  $("hold-image").alt = $("receipt").getAttribute("aria-label");
  $("hold").showModal();
}

// Browsers inside social apps usually cannot download files, so show an image to press and hold.
const insideApp = /Instagram|FBAN|FBAV|Barcelona|Threads|Line\/|MicroMessenger|KAKAOTALK/i.test(navigator.userAgent);

$("download").onclick = async () => {
  if (insideApp) return showImage();
  const url = URL.createObjectURL(await image());
  make("a", { href: url, download: fileName() }).click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  return say(TEXT[state.lang].saved);
};

$("share").onclick = async () => {
  try {
    await navigator.share({ files: [new File([await image()], fileName(), { type: "image/png" })] });
  } catch (error) {
    if (error.name !== "AbortError") showImage();
  }
};

$("copy").onclick = async () => {
  try {
    await navigator.clipboard.write([new ClipboardItem({ "image/png": image() })]);
    say(TEXT[state.lang].copied);
  } catch {
    say(TEXT[state.lang].failed);
  }
};

const touch = matchMedia("(pointer: coarse)").matches;
const canShare = Boolean(navigator.canShare?.({ files: [new File(["x"], "x.png", { type: "image/png" })] }));
$("share").hidden = !(touch && canShare);
$("copy").hidden = touch || !(navigator.clipboard?.write && window.ClipboardItem);

$("hold-close").onclick = () => $("hold").close();
$("add").onclick = () => addItem({ id: null, value: 30, unit: "min", times: 1, per: "day" });
$("lang").onchange = (event) => { state.lang = event.target.value; build(); draw(); };
$("reset").onclick = () => { state = fresh(state.lang); build(); draw(true); scrollTo(0, 0); };
for (const id of ["start", "end", "closing", "customer"]) $(id).addEventListener("input", (event) => { state[id] = event.target.value; draw(); });
$("signature").onchange = (event) => { state.signature = event.target.checked; draw(); };

build();
draw(true);
