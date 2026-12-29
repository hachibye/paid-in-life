// Draws the receipt on a canvas. The preview and the exported image are the same drawing.

import { LIFE_YEARS, isFullYear } from "./calc.js";
import { TEXT, fill } from "./i18n.js";

export const FORMATS = { post: [1080, 1350], story: [1080, 1920] };
export const STAGE = { konbini: "#a9cbb9", typewriter: "#4b382b", cinema: "#17151f", boarding: "#8fbbd6", annual: "#c9ced6", luxe: "#a39a8c", pharmacy: "#f0b7b3", album: "#f0805e", library: "#2f5a5c" };

const BARS = "2112142133112313111131231321132122222313112131132122221321312313111323111321132312122331112"; // Code 128: TIME IS LIFE

const CJK = {
  "zh-Hant": ['"PingFang TC","Microsoft JhengHei","Noto Sans CJK TC","Noto Sans TC"', '"Songti TC","Noto Serif CJK TC","Noto Serif TC",PMingLiU'],
  ja: ['"Hiragino Sans","Yu Gothic","Noto Sans CJK JP","Noto Sans JP"', '"Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP"'],
  en: ['"PingFang TC","Noto Sans CJK TC"', '"Songti TC","Noto Serif CJK TC"'],
  ko: ['"Apple SD Gothic Neo","Malgun Gothic","Noto Sans CJK KR"', '"AppleMyungjo",Batang,"Noto Serif CJK KR"'],
};
const LATIN = {
  mono: ['"SF Mono",Menlo,Consolas,"Roboto Mono"', 0, "monospace"],
  type: ['"American Typewriter","Courier New",Courier', 1, "monospace"],
  sans: ['"Helvetica Neue",Arial,Roboto', 0, "sans-serif"],
  heavy: ['"Avenir Next Condensed","Arial Narrow","Roboto Condensed","Helvetica Neue",Arial', 0, "sans-serif"],
  serif: ['Didot,"Bodoni 72","Playfair Display",Georgia', 1, "serif"],
  book: ['Georgia,"Times New Roman"', 1, "serif"],
};

class Pen {
  constructor(ctx, theme, lang) {
    const { width, pad, face, ink, alarm } = theme;
    Object.assign(this, { ctx, w: width, pad, lang, face, ink, alarm, y: 0, tears: [] });
  }

  font(size, weight = 400, face = this.face) {
    const [latin, serif, generic] = LATIN[face];
    this.ctx.font = `${weight} ${size}px ${latin},${CJK[this.lang][serif]},${generic}`;
  }

  width(text, o) {
    this.font(o.size, o.weight, o.face);
    this.space(o.track);
    return this.ctx.measureText(text).width;
  }

  space(track = 0) {
    if ("letterSpacing" in this.ctx) this.ctx.letterSpacing = `${track}px`;
  }

  put(text, x, y, o = {}) {
    const { size = 26, align = "left", color = this.ink, max, alpha = 1 } = o;
    let fitted = size;
    while (max && fitted > 10 && this.width(text, { ...o, size: fitted }) > max) fitted -= 1;
    this.width(text, { ...o, size: fitted });
    const { ctx } = this;
    ctx.save();
    ctx.globalAlpha *= alpha;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "alphabetic";
    if (this.jitter) this.typed(text, x, y, align);
    else ctx.fillText(text, x, y);
    ctx.restore();
    return fitted;
  }

  // Uneven typewriter strokes, the same every time.
  typed(text, x, y, align) {
    const { ctx } = this;
    const total = ctx.measureText(text).width;
    const left = align === "right" ? x - total : align === "center" ? x - total / 2 : x;
    ctx.textAlign = "left";
    let done = "";
    [...text].forEach((char, n) => {
      const seed = Math.sin((n + 1) * 12.9898 + y * 0.731 + char.codePointAt(0)) * 43758.5453;
      const r = seed - Math.floor(seed);
      ctx.globalAlpha = 0.78 + r * 0.22;
      ctx.fillText(char, left + ctx.measureText(done).width, y + (r - 0.5) * 2.4);
      done += char;
    });
  }

  wrap(text, max, o) {
    const tokens = text.match(/[\u3000-\u9fff\uff00-\uffef][、。，．！？）」』’”…]*|[^\s\u3000-\u9fff\uff00-\uffef]+[、。，！？）」』]*|\s+/gu) || [""];
    const pieces = tokens.flatMap((t) => (this.width(t, o) > max ? [...t] : [t]));
    const lines = [""];
    for (const piece of pieces) {
      const next = lines[lines.length - 1] + piece;
      if (lines[lines.length - 1] && this.width(next.trimEnd(), o) > max) lines.push(piece.trimStart());
      else lines[lines.length - 1] = next;
    }
    return lines.map((line) => line.trim());
  }

  // Two lines read best when they break after punctuation.
  sentence(text, max, o) {
    const lines = this.wrap(text, max, o);
    if (lines.length !== 2) return lines;
    const breaks = [...text.matchAll(/[、。，；：,.:;]\s*/gu)].map((m) => m.index + m[0].length).filter((n) => n < text.length);
    const pairs = breaks.map((n) => [text.slice(0, n).trim(), text.slice(n).trim()]).map((pair) => [pair, Math.max(...pair.map((s) => this.width(s, o)))]);
    const best = pairs.filter(([, widest]) => widest <= max).sort((a, b) => a[1] - b[1])[0];
    return best ? best[0] : lines;
  }

  // A paragraph at the cursor.
  para(text, o = {}) {
    const size = o.size || 26;
    const max = o.max || this.w - this.pad * 2;
    const x = o.x ?? (o.align === "center" ? this.w / 2 : o.align === "right" ? this.w - this.pad : this.pad);
    const lines = this[o.sentence ? "sentence" : "wrap"](text, max, { ...o, size });
    for (const line of lines) {
      this.y += size * (o.lead || 1.4);
      this.put(line, x, this.y - size * 0.25, { ...o, size, max: undefined });
    }
  }

  // Name on the left, amount on the right; long names wrap.
  row(name, amount, o = {}) {
    const size = o.size || 28;
    const amountWidth = this.width(amount, { ...o, size, ...o.right });
    const top = this.y;
    const left = o.x ?? this.pad;
    const max = this.w - this.pad - left - amountWidth - 28;
    const lines = this.wrap(name, max, { ...o, size });
    lines.forEach((line) => {
      this.y += size * 1.4;
      this.put(line, left, this.y - size * 0.25, { ...o, size });
    });
    const base = top + size * 1.4 - size * 0.25;
    if (o.dots) {
      const from = left + this.width(lines[0], { ...o, size }) + 14;
      const dot = this.width(".", { size, weight: 400 }) * 1.25;
      for (let x = this.w - this.pad - amountWidth - 14 - dot; x > from; x -= dot) this.put(".", x, base, { size, alpha: 0.6 });
    }
    this.put(amount, this.w - this.pad, base, { ...o, size, align: "right", ...o.right });
  }

  // The red note when a day holds more than 24 hours.
  overdraft(d, o = {}) {
    if (!d.overdrawn) return;
    this.para(d.overdrawn, { size: 27, weight: 700, color: this.alarm, lead: 1.45, ...o });
    this.para(d.roast, { size: 23, weight: 600, color: this.alarm, lead: 1.45, sentence: true, ...o });
    this.gap(18);
  }

  rule(o = {}) {
    const { ctx } = this;
    this.y += o.before ?? 18;
    ctx.save();
    ctx.strokeStyle = o.color || this.ink;
    ctx.globalAlpha = o.alpha ?? 1;
    ctx.lineWidth = o.thick || 2;
    ctx.setLineDash(o.dash || []);
    ctx.beginPath();
    ctx.moveTo(o.x0 ?? this.pad, this.y);
    ctx.lineTo(o.x1 ?? this.w - this.pad, this.y);
    ctx.stroke();
    ctx.restore();
    this.y += o.after ?? 18;
  }

  gap(n) {
    this.y += n;
  }

  tear() {
    this.y += 26;
    this.tears.push(this.y);
    this.rule({ before: 0, after: 26, dash: [4, 10], alpha: 0.55, x0: 40, x1: this.w - 40 });
  }

  barcode(x, y, width, height) {
    const units = [...BARS].reduce((sum, n) => sum + Number(n), 0);
    const { ctx } = this;
    ctx.fillStyle = this.ink;
    let at = x;
    [...BARS].forEach((n, i) => {
      const w = (Number(n) * width) / units;
      if (i % 2 === 0) ctx.fillRect(at, y, w, height);
      at += w;
    });
  }
}

const signature = (p, d, o = {}) => {
  if (d.signature) p.para("adamah.dev", { size: 17, align: "center", alpha: 0.6, lead: 1.5, ...o });
};

const facts = (d) => [d.equalDays, d.equalWork, d.equalShare, d.equalLife];

const THEMES = {
  konbini: {
    face: "mono", ink: "#23282b", alarm: "#c4261d", width: 700, pad: 54,
    paper(ctx, w, h) {
      ctx.fillStyle = "#fcfdfb";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, h);
      const teeth = 28;
      for (let n = 0; n < teeth; n += 1) {
        ctx.lineTo(w - ((n + 0.5) * w) / teeth, h - 13);
        ctx.lineTo(w - ((n + 1) * w) / teeth, h);
      }
      ctx.closePath();
      ctx.fill();
    },
    draw(p, d) {
      p.gap(44);
      p.para(d.title, { size: 52, weight: 700, align: "center", lead: 1.25 });
      p.para(d.subtitle, { size: 25, align: "center", lead: 1.6 });
      p.gap(22);
      p.row(`${d.t.issued} ${d.today}`, `No.${d.number}`, { size: 21 });
      p.row(`${d.t.customer} ${d.customer}`, "", { size: 21 });
      p.rule({ dash: [9, 7], before: 14, after: 10 });
      for (const line of d.lines) {
        p.row(line.name, `${line.hours}${d.gapHours}`, { size: 28, weight: 500 });
        p.para(line.detail, { size: 20, x: p.pad + 24, max: p.w - p.pad * 2 - 24, alpha: 0.72, lead: 1.35 });
        p.gap(5);
      }
      p.rule({ dash: [9, 7], before: 10, after: 8 });
      p.row(d.t.total, `${d.total}${d.gapHours}`, { size: 46, weight: 700 });
      p.gap(4);
      p.row(d.t.payment, d.t.life, { size: 23 });
      p.row(d.t.change, d.change, { size: 23, right: d.overdrawn ? { color: p.alarm, weight: 700 } : {} });
      p.rule({ dash: [9, 7], before: 12, after: 8 });
      facts(d).forEach((fact) => p.para(fact, { size: 22, lead: 1.5 }));
      p.gap(22);
      p.overdraft(d, { align: "center" });
      p.para(d.closing, { sentence: true, size: 29, weight: 600, align: "center", lead: 1.5 });
      p.gap(24);
      p.barcode(p.w / 2 - 190, p.y, 380, 62);
      p.gap(72);
      p.para(d.t.refund, { size: 19, align: "center", lead: 1.5 });
      signature(p, d);
      p.gap(34);
    },
  },

  typewriter: {
    face: "type", ink: "#2c2621", alarm: "#a92a1e", width: 740, pad: 66, tilt: -0.012,
    paper(ctx, w, h) {
      ctx.fillStyle = "#efe3c8";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#4b382b";
      for (const x of [w / 2 - 130, w / 2 + 130]) {
        ctx.beginPath();
        ctx.arc(x, 34, 11, 0, 7);
        ctx.fill();
      }
    },
    draw(p, d) {
      p.jitter = true;
      p.gap(78);
      p.para(d.title, { size: 44, weight: 600, lead: 1.3 });
      p.para(d.subtitle, { size: 25, lead: 1.6 });
      p.gap(16);
      p.para(`${d.t.customer}: ${d.customer}`, { size: 22, lead: 1.5 });
      p.para(`${d.t.issued}: ${d.today}`, { size: 22, lead: 1.5 });
      p.gap(28);
      for (const line of d.lines) {
        p.row(line.name, line.hours, { size: 27, dots: true });
        p.gap(9);
      }
      p.gap(12);
      p.row(d.t.total, `${d.total}${d.gapHours}`, { size: 42, weight: 600, color: "#a92a1e" });
      p.gap(22);
      const top = p.y;
      facts(d).forEach((fact) => p.para(fact, { size: 21, lead: 1.55 }));
      p.gap(30);
      p.overdraft(d);
      p.para(d.closing, { sentence: true, size: 30, weight: 600, lead: 1.5 });
      p.gap(40);
      p.para(d.t.refund, { size: 18, lead: 1.5, alpha: 0.75 });
      signature(p, d, { align: "left" });
      p.gap(52);
      p.jitter = false;
      const { ctx } = p;
      const size = 30;
      const w = Math.min(330, p.width(d.t.stamp, { size, weight: 700, face: "heavy", track: 2 }) + 44);
      ctx.save();
      ctx.translate(p.w - p.pad - w / 2 + 14, Math.max(top + 30, p.y - 110));
      ctx.rotate(-0.13);
      ctx.globalAlpha = 0.72;
      ctx.strokeStyle = "#a92a1e";
      ctx.lineWidth = 5;
      ctx.strokeRect(-w / 2, -34, w, 68);
      p.put(d.t.stamp, 0, 11, { size, weight: 700, face: "heavy", align: "center", color: "#a92a1e", track: 2, max: w - 24 });
      ctx.restore();
    },
  },

  cinema: {
    face: "heavy", ink: "#2a1408", alarm: "#8f1006", width: 720, pad: 60, notch: 26,
    paper(ctx, w, h, tears) {
      ctx.fillStyle = "#f0a92e";
      notched(ctx, w, h, tears, 26, 10);
      ctx.fill();
      ctx.strokeStyle = "rgba(42,20,8,.75)";
      ctx.lineWidth = 2.5;
      const edge = tears[0] || h;
      ctx.strokeRect(26, 26, w - 52, edge - 52);
    },
    draw(p, d) {
      p.gap(58);
      p.row("ADMIT ONE", `No.${d.number}`, { size: 25, weight: 700, track: 2 });
      p.rule({ before: 12, after: 14, thick: 5 });
      p.para(d.title, { size: 82, weight: 800, lead: 1.02, align: "center" });
      p.para(d.subtitle, { size: 25, weight: 500, lead: 1.7, align: "center" });
      p.rule({ before: 16, after: 10 });
      p.para(d.t.feature, { size: 19, weight: 700, lead: 1.6, track: 2 });
      for (const line of d.lines) {
        p.row(line.name, `${line.hours}${d.gapHours}`, { size: 28, weight: 600 });
        p.gap(4);
      }
      p.rule({ before: 12, after: 0 });
      const size = 190;
      p.y += size * 0.95;
      p.put(d.total, p.w / 2, p.y, { size, weight: 800, align: "center", max: p.w - p.pad * 2 });
      p.gap(10);
      p.para(`${d.t.total} (${d.t.hours})`, { size: 24, weight: 700, align: "center", lead: 1.4 });
      p.gap(10);
      p.para(`${d.equalDays}  /  ${d.equalShare}`, { size: 23, weight: 500, align: "center", lead: 1.5 });
      p.para(d.equalLife, { size: 23, weight: 500, align: "center", lead: 1.4 });
      p.gap(18);
      p.tear();
      p.overdraft(d, { align: "center" });
      p.para(d.closing, { sentence: true, size: 33, weight: 700, align: "center", lead: 1.4 });
      p.gap(16);
      p.para(`${d.customer}  ·  ${d.today}`, { size: 20, weight: 500, align: "center", lead: 1.5 });
      p.para(d.t.refund, { size: 18, align: "center", weight: 500, lead: 1.5 });
      signature(p, d);
      p.gap(34);
    },
  },

  boarding: {
    face: "sans", ink: "#14243c", alarm: "#c4321f", width: 740, pad: 50, notch: 22,
    paper(ctx, w, h, tears) {
      ctx.fillStyle = "#fdfdfb";
      notched(ctx, w, h, tears, 22, 26);
      ctx.fill();
      ctx.save();
      ctx.clip();
      ctx.fillStyle = "#d8432f";
      ctx.fillRect(0, 0, w, 104);
      ctx.restore();
    },
    draw(p, d) {
      const { ctx } = p;
      p.put(d.title, p.pad, 66, { size: 34, weight: 700, color: "#fff", track: 1, max: 420 });
      p.put("BOARDING PASS", p.w - p.pad, 64, { size: 20, weight: 600, color: "#fff", align: "right", track: 1 });
      p.y = 150;
      p.put(d.t.from, p.pad, p.y, { size: 19, alpha: 0.7 });
      p.put(d.t.to, p.w - p.pad, p.y, { size: 19, alpha: 0.7, align: "right" });
      p.y += 76;
      p.put(d.fromCode, p.pad, p.y, { size: 70, weight: 700 });
      p.put(d.toCode, p.w - p.pad, p.y, { size: 70, weight: 700, align: "right" });
      const mid = p.w / 2;
      ctx.save();
      ctx.strokeStyle = p.ink;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([3, 8]);
      ctx.beginPath();
      ctx.moveTo(mid - 74, p.y - 27);
      ctx.lineTo(mid + 74, p.y - 27);
      ctx.stroke();
      ctx.translate(mid, p.y - 27);
      ctx.fillStyle = "#fdfdfb";
      ctx.fillRect(-32, -20, 64, 40);
      ctx.fillStyle = "#d8432f";
      ctx.fill(new Path2D("M26 0c0-3-4-4-8-4H8L-6-20h-6L-5-4h-9l-5-6h-4l3 10-3 10h4l5-6h9l-7 16h6L8 4h10c4 0 8-1 8-4Z"));
      ctx.restore();
      p.y += 34;
      p.put(d.fromYear, p.pad, p.y, { size: 21 });
      p.put(d.toYear, p.w - p.pad, p.y, { size: 21, align: "right" });
      p.gap(44);
      const cells = [[d.t.customer, d.customer, 0, 300], [d.t.cls, d.t.clsName, 330, 170], [d.t.seat, "1A", 540, 90]];
      cells.forEach(([label, value, x, max]) => {
        p.put(label, p.pad + x, p.y, { size: 18, alpha: 0.7, max });
        p.put(value, p.pad + x, p.y + 36, { size: 28, weight: 600, max });
      });
      p.gap(54);
      p.rule({ before: 8, after: 14, alpha: 0.25 });
      p.para(d.t.baggage, { size: 18, alpha: 0.7, lead: 1.5 });
      for (const line of d.lines) {
        p.row(line.name, `${line.hours}${d.gapHours}`, { size: 26, right: { weight: 600 } });
        p.gap(4);
      }
      p.rule({ before: 10, after: 10, alpha: 0.25 });
      p.row(d.t.total, `${d.total}${d.gapHours}`, { size: 48, weight: 700, right: { color: "#d8432f" } });
      p.gap(4);
      p.para(d.equalDays, { size: 21, lead: 1.5 });
      p.para(d.equalWork, { size: 21, lead: 1.5 });
      p.para(d.equalLife, { size: 21, lead: 1.5 });
      p.tear();
      p.overdraft(d);
      p.para(d.closing, { sentence: true, size: 31, weight: 600, lead: 1.4 });
      p.gap(22);
      p.barcode(p.pad, p.y, p.w - p.pad * 2, 76);
      p.gap(84);
      p.para(d.t.refund, { size: 18, lead: 1.5 });
      signature(p, d, { align: "left" });
      p.gap(30);
    },
  },

  annual: {
    face: "book", ink: "#1c2430", alarm: "#c4261d", width: 780, pad: 66,
    paper(ctx, w, h) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#24497e";
      ctx.fillRect(0, 0, 14, h);
    },
    draw(p, d) {
      p.gap(58);
      p.para(d.subtitle, { size: 40, weight: 600, lead: 1.35 });
      p.para(`${d.customer}  ·  ${d.today}`, { size: 21, face: "sans", lead: 1.7, alpha: 0.75 });
      p.gap(26);
      p.y += 104;
      const size = p.put(d.total, p.pad - 4, p.y, { size: 128, max: 470, color: "#24497e" });
      const at = p.pad + p.width(d.total, { size }) + 16;
      p.put(d.t.hours, at, p.y, { size: 28, face: "sans" });
      p.gap(36);
      p.para(`${d.equalDays}  /  ${d.equalWork}`, { size: 22, face: "sans", lead: 1.5 });
      p.rule({ before: 24, after: 6, thick: 3 });
      p.row(d.t.item, `${d.t.hours}  /  ${d.t.share}`, { size: 19, face: "sans", alpha: 0.75 });
      p.rule({ before: 6, after: 8, thick: 1 });
      const { ctx } = p;
      for (const line of d.lines) {
        p.row(line.name, `${line.hours}  /  ${line.percent}`, { size: 26, face: "sans", right: { weight: 500 } });
        ctx.fillStyle = "#e6eaf0";
        ctx.fillRect(p.pad, p.y + 3, p.w - p.pad * 2, 9);
        ctx.fillStyle = "#24497e";
        ctx.fillRect(p.pad, p.y + 3, (p.w - p.pad * 2) * line.ratio, 9);
        p.gap(24);
      }
      p.rule({ before: 2, after: 12, thick: 3 });
      p.para(d.equalShare, { size: 22, face: "sans", lead: 1.5 });
      p.para(d.equalLife, { size: 22, face: "sans", lead: 1.5 });
      p.gap(30);
      p.para(d.t.auditor, { size: 20, face: "sans", weight: 600, color: "#24497e", lead: 1.5 });
      p.overdraft(d);
      p.para(d.closing, { sentence: true, size: 33, lead: 1.5 });
      p.gap(26);
      p.para(d.t.refund, { size: 17, face: "sans", lead: 1.5, alpha: 0.7 });
      signature(p, d, { align: "left", face: "sans" });
      p.gap(50);
    },
  },

  luxe: {
    face: "serif", ink: "#eee6d6", alarm: "#ff7f6b", width: 700, pad: 84,
    paper(ctx, w, h) {
      ctx.fillStyle = "#171513";
      ctx.fillRect(0, 0, w, h);
    },
    draw(p, d) {
      p.gap(92);
      p.para(d.title, { size: 45, track: 5, align: "center", lead: 1.3 });
      p.para(d.subtitle, { size: 21, align: "center", lead: 2, alpha: 0.75 });
      p.gap(52);
      for (const line of d.lines) {
        p.row(line.name, line.hours, { size: 26, weight: 300 });
        p.gap(20);
      }
      p.rule({ before: 16, after: 34, thick: 1, alpha: 0.7 });
      p.y += 84;
      p.put(d.total, p.w / 2, p.y, { size: 116, align: "center", max: p.w - p.pad * 2 });
      p.gap(12);
      p.para(d.t.hours === "h" ? "hours" : d.t.hours, { size: 23, weight: 300, align: "center", lead: 1.6 });
      p.para(d.equalDays, { size: 21, align: "center", lead: 1.8, alpha: 0.75 });
      p.para(d.equalLife, { size: 21, align: "center", lead: 1.6, alpha: 0.75 });
      p.gap(48);
      p.overdraft(d, { align: "center" });
      p.para(d.closing, { sentence: true, size: 30, align: "center", lead: 1.6 });
      p.gap(58);
      p.para(`${d.customer}  ·  ${d.today}`, { size: 18, align: "center", alpha: 0.7 });
      p.para(d.t.refund, { size: 18, align: "center", alpha: 0.7, lead: 1.8 });
      signature(p, d);
      p.gap(66);
    },
  },

  pharmacy: {
    face: "sans", ink: "#0d5a4a", alarm: "#b3362f", width: 700, pad: 56,
    paper(ctx, w, h) {
      ctx.fillStyle = "#fdfefc";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "#dfeae5"; // the folded flap of the bag
      ctx.fillRect(0, 0, w, 46);
      ctx.fillStyle = "#b9cdc5";
      ctx.fillRect(0, 45, w, 2);
    },
    draw(p, d) {
      const { ctx } = p;
      p.gap(124);
      p.put(d.t.rx, p.w / 2, p.y, { size: 62, weight: 700, align: "center", track: 10, max: p.w - 200 });
      p.gap(14);
      p.para(d.title, { size: 21, weight: 600, align: "center", track: 3 });
      p.gap(18);
      p.put(d.customer, p.w / 2, p.y + 34, { size: 36, weight: 600, align: "center", max: p.w - p.pad * 2 });
      p.gap(58);
      p.rule({ before: 0, after: 8, thick: 3 });
      p.row(d.subtitle, d.today, { size: 21 });
      p.gap(14);
      for (const line of d.lines) {
        const top = p.y;
        p.gap(10);
        p.row(line.name, `${line.hours}${d.gapHours}`, { size: 29, weight: 700, x: p.pad + 20 });
        p.para(line.dose, { size: 21, x: p.pad + 20, max: p.w - p.pad * 2 - 20, lead: 1.4 });
        p.gap(8);
        ctx.fillRect(p.pad, top + 14, 6, p.y - top - 18);
      }
      p.gap(14);
      const top = p.y;
      p.gap(14);
      const pad = p.pad;
      p.pad += 24;
      p.row(d.t.totalDose, `${d.total}${d.gapHours}`, { size: 42, weight: 700 });
      p.para(`${d.equalDays}  /  ${d.equalShare}`, { size: 21 });
      p.para(d.equalLife, { size: 21 });
      p.pad = pad;
      p.gap(18);
      ctx.strokeStyle = p.ink;
      ctx.lineWidth = 3;
      ctx.strokeRect(p.pad, top, p.w - p.pad * 2, p.y - top);
      p.gap(24);
      p.overdraft(d, { align: "center" });
      p.para(d.closing, { sentence: true, size: 30, weight: 700, align: "center", lead: 1.5 });
      p.gap(14);
      p.para(d.t.effect, { size: 21, align: "center", color: "#b3362f", weight: 600, lead: 1.5 });
      signature(p, d);
      p.gap(38);
    },
  },

  album: {
    face: "heavy", ink: "#fbf1dc", alarm: "#ffab96", width: 740, pad: 54,
    paper(ctx, w, h) {
      ctx.fillStyle = "#2536a8";
      ctx.fillRect(0, 0, w, h);
    },
    draw(p, d) {
      const { ctx } = p;
      p.gap(50);
      p.row("STEREO", `No.${d.number}`, { size: 22, weight: 700, track: 2 });
      p.gap(20);
      // Each ring is one item; its width is that item's part of the total.
      const inks = ["#f6b93b", "#ef6a4c", "#fbf1dc", "#7fc4b8", "#e7a0b4"];
      const outer = 176;
      const inner = 38;
      const x = p.w / 2;
      const y = p.y + outer;
      const disc = (radius, color) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      };
      disc(outer, inks[0]);
      let radius = outer;
      d.lines.filter((line) => line.part > 0).forEach((line, n) => {
        disc(radius, inks[n % inks.length]);
        radius -= (outer - inner) * line.part;
      });
      disc(inner, "#14195a");
      disc(9, "#fbf1dc");
      p.gap(outer * 2 + 26);
      p.para(d.title, { size: 78, weight: 800, lead: 1.05 });
      p.para(d.subtitle, { size: 24, weight: 500, lead: 1.6 });
      p.gap(14);
      p.para(d.t.tracks, { size: 20, weight: 700, color: "#f6b93b", lead: 1.5 });
      d.lines.forEach((line, n) => {
        const top = p.y;
        p.row(line.name, `${line.hours}${d.gapHours}`, { size: 28, weight: 600, x: p.pad + 48 });
        p.put(String(n + 1), p.pad, top + 28 * 1.15, { size: 28, weight: 600, color: "#f6b93b" });
        p.gap(4);
      });
      p.rule({ before: 12, after: 6, thick: 3 });
      p.row(d.t.running, `${d.total}${d.gapHours}`, { size: 42, weight: 800 });
      p.para(`${d.equalDays}  /  ${d.equalShare}`, { size: 22, weight: 500, lead: 1.5 });
      p.para(d.equalLife, { size: 22, weight: 500, lead: 1.4 });
      p.gap(22);
      p.overdraft(d);
      p.para(d.closing, { sentence: true, size: 33, weight: 700, lead: 1.4 });
      p.gap(16);
      p.para(`${d.customer}  ·  ${d.today}  ·  ${d.t.refund}`, { size: 18, weight: 500, lead: 1.5 });
      signature(p, d, { align: "left" });
      p.gap(40);
    },
  },

  library: {
    face: "type", ink: "#2b2a33", alarm: "#b5372d", width: 720, pad: 52,
    paper(ctx, w, h) {
      ctx.fillStyle = "#f6f1e3";
      ctx.beginPath();
      ctx.roundRect(0, 0, w, h, 18);
      ctx.fill();
    },
    draw(p, d) {
      const { ctx } = p;
      const blue = "#8fb0c9";
      const stamp = "#5a3f9c";
      const first = 188; // where the date column ends
      p.gap(54);
      p.para(d.t.card, { size: 42, weight: 600, align: "center", lead: 1.3 });
      p.para(d.subtitle, { size: 23, align: "center", lead: 1.6 });
      p.gap(14);
      p.row(`${d.t.customer}  ${d.customer}`, `No.${d.number}`, { size: 22 });
      p.rule({ before: 14, after: 0, thick: 4, color: "#c2473d", x0: 0, x1: p.w });
      const top = p.y;
      p.gap(6);
      p.put(d.t.due, p.pad, p.y + 22, { size: 19, max: first - p.pad - 10 });
      p.row(d.t.item, d.t.hours === "h" ? "hours" : d.t.hours, { size: 19, x: first + 22 });
      p.rule({ before: 8, after: 0, thick: 2, color: blue, x0: 0, x1: p.w });
      d.lines.forEach((line, n) => {
        const start = p.y;
        p.gap(11);
        p.row(line.name, line.hours, { size: 27, x: first + 22 });
        p.gap(9);
        ctx.save();
        ctx.translate(p.pad - 8 + ((n * 7) % 9), start + 39 + ((n * 5) % 6) - 3);
        ctx.rotate((((n * 37) % 11) - 5) * 0.011);
        p.put(d.end, 0, 0, { size: 21, weight: 600, color: stamp, alpha: 0.62 + ((n * 3) % 4) * 0.1, max: first - p.pad - 6 });
        ctx.restore();
        p.rule({ before: 0, after: 0, thick: 2, color: blue, x0: 0, x1: p.w });
      });
      ctx.fillStyle = "#c2473d";
      ctx.fillRect(first, top, 2.5, p.y - top);
      p.gap(12);
      p.row(d.t.total, `${d.total}${d.gapHours}`, { size: 40, weight: 600 });
      facts(d).forEach((fact) => p.para(fact, { size: 21, lead: 1.5 }));
      p.gap(24);
      p.overdraft(d);
      p.para(d.closing, { sentence: true, size: 30, weight: 600, lead: 1.5 });
      p.gap(24);
      p.para(`${d.t.due}: ${d.t.never}`, { size: 25, weight: 600, color: "#c2473d", lead: 1.5 });
      signature(p, d, { align: "left" });
      p.gap(38);
    },
  },
};

function notched(ctx, w, h, tears, r, corner) {
  ctx.beginPath();
  ctx.moveTo(corner, 0);
  ctx.arcTo(w, 0, w, h, corner);
  for (const y of tears) {
    ctx.lineTo(w, y - r);
    ctx.arc(w, y, r, -Math.PI / 2, Math.PI / 2, true);
  }
  ctx.arcTo(w, h, 0, h, corner);
  ctx.arcTo(0, h, 0, 0, corner);
  for (const y of [...tears].reverse()) {
    ctx.lineTo(0, y + r);
    ctx.arc(0, y, r, Math.PI / 2, -Math.PI / 2, true);
  }
  ctx.arcTo(0, 0, w, 0, corner);
  ctx.closePath();
}

const MONTHS = "JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC".split(" ");

export function itemName(item, lang) {
  return item.name ?? (item.id ? TEXT[lang].items[item.id][0] : TEXT[lang].newItem);
}

export function autoClosing(result, state) {
  const text = TEXT[state.lang];
  if (!result.top) return text.empty;
  const { item } = result.top;
  if (item.id && item.name == null && text.special[item.id]) return text.special[item.id];
  const word = item.id && item.name == null ? text.items[item.id][1] : itemName(item, state.lang);
  const span = text.spans[isFullYear(state.start, state.end) ? "year" : "other"];
  return fill(text.closers[state.mode], { p: span, x: word });
}

// Waiting for someone deserves its own remark, also when it is a hand-written item.
const LONGING = /等.*(回|訊息|他|她|你)|想(念|他|她|你)|返信|待つ|会いたい|waiting for|missing (him|her|them|you)|답장|기다|그리/i;

function roastFor(result, state) {
  const longing = result.lines.some(({ item, tenths }) => tenths > 0 && (["waiting", "missing", "reread"].includes(item.id) || LONGING.test(item.name || "")));
  return longing ? "love" : state.mode;
}

// Everything the drawings need, as finished text.
export function printable(result, state, today) {
  const { lang } = state;
  const text = TEXT[lang];
  const t = text.receipt;
  const one = new Intl.NumberFormat(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const short = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 });
  const percent = new Intl.NumberFormat(lang, { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const slash = (iso) => iso.replaceAll("-", "/");
  const period = isFullYear(state.start, state.end) ? fill(t.year, { y: state.start.slice(0, 4) }) : `${slash(state.start)}–${slash(state.end)}`;
  const say = (template, n) => fill(template, { n, l: LIFE_YEARS });
  const code = (iso) => `${MONTHS[Number(iso.slice(5, 7)) - 1]}${iso.slice(8)}`;
  const most = Math.max(1, ...result.lines.map((line) => line.tenths));
  return {
    t,
    title: t.titles[state.mode],
    subtitle: fill(t.subtitles[state.mode], { p: period }),
    customer: state.customer.trim() || t.you,
    today: slash(today),
    number: String((result.lines.reduce((n, line) => n * 31 + line.tenths, 7) % 900000) + 100000),
    gapHours: lang === "en" ? " h" : ` ${t.hours}`,
    lines: result.lines.map(({ item, count, tenths }) => ({
      name: itemName(item, lang),
      hours: one.format(tenths / 10),
      detail: `${short.format(Number(item.value) || 0)} ${item.unit === "hour" ? t.hr : t.min} × ${short.format(count)}`,
      percent: percent.format(result.hours ? tenths / 10 / result.hours : 0),
      ratio: tenths / most,
      part: result.hours ? tenths / 10 / result.hours : 0,
      dose: fill(t.dose, { p: text.pers[item.per], t: short.format(Number(item.times) || 0), v: short.format(Number(item.value) || 0), u: text.units[item.unit] }),
    })),
    total: one.format(result.hours),
    equalDays: say(t.equalDays, one.format(result.days)),
    equalWork: say(t.equalWork, short.format(result.workdays)),
    equalShare: say(t.equalShare, percent.format(result.share)),
    equalLife: say(t.equalLife, one.format(result.lifeYears)),
    closing: state.closing.trim() || autoClosing(result, state),
    end: `${state.end.slice(8)} ${MONTHS[Number(state.end.slice(5, 7)) - 1]} ${state.end.slice(0, 4)}`,
    fromCode: code(state.start), toCode: code(state.end), fromYear: state.start.slice(0, 4), toYear: state.end.slice(0, 4),
    overdrawn: result.overdrawn ? fill(t.overdrawn, { n: short.format(result.dayHours) }) : "",
    roast: t.roast[roastFor(result, state)],
    change: result.overdrawn ? `${one.format(24 - result.dayHours)}${lang === "en" ? " h" : ` ${t.hours}`}` : "0",
    signature: state.signature,
  };
}

export function render(canvas, data, style, format, lang) {
  const theme = THEMES[style] || THEMES.konbini;
  const [W, H] = FORMATS[format];
  const measure = document.createElement("canvas").getContext("2d");
  const dry = new Pen(measure, theme, lang);
  theme.draw(dry, data);
  const height = dry.y;

  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = STAGE[style];
  ctx.fillRect(0, 0, W, H);
  const scale = Math.min((W - 120) / theme.width, (H - (format === "story" ? 260 : 90)) / height);
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.rotate(theme.tilt || 0);
  ctx.scale(scale, scale);
  ctx.translate(-theme.width / 2, -height / 2);
  ctx.save();
  ctx.shadowColor = "rgba(10,14,20,.28)";
  ctx.shadowBlur = 34;
  ctx.shadowOffsetY = 14;
  theme.paper(ctx, theme.width, height, dry.tears);
  ctx.restore();
  theme.paper(ctx, theme.width, height, dry.tears);
  theme.draw(new Pen(ctx, theme, lang), data);
  ctx.restore();
}
