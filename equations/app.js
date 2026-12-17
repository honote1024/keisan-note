"use strict";
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
  pick = (a) => a[ri(0, a.length - 1)];
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
function R(n, d = 1) {
  if (!Number.isInteger(n) || !Number.isInteger(d) || !d)
    throw Error("Invalid rational");
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d);
  return { n: n / g, d: d / g };
}
const add = (a, b) => R(a.n * b.d + b.n * a.d, a.d * b.d),
  sub = (a, b) => R(a.n * b.d - b.n * a.d, a.d * b.d),
  mul = (a, b) => R(a.n * b.n, a.d * b.d),
  div = (a, b) => R(a.n * b.d, a.d * b.n),
  neg = (a) => R(-a.n, a.d),
  cmp = (a, b) => a.n * b.d - b.n * a.d;
const zero = R(0),
  one = R(1);
function fraction(r) {
  const sign = r.n < 0 ? "−" : "";
  return r.d === 1
    ? sign + Math.abs(r.n)
    : `${sign}<span class="frac"><span>${Math.abs(r.n)}</span><span>${r.d}</span></span>`;
}
function shown(r, decimal = false) {
  return decimal && [1, 2, 4, 5, 10].includes(r.d)
    ? String(r.n / r.d).replace("-", "−")
    : fraction(r);
}
const signed = (r, fmt = fraction) =>
  r.n < 0 ? " − " + fmt(neg(r)) : " ＋ " + fmt(r);
const cx = (a, fmt = fraction) => (cmp(a, one) === 0 ? "□" : `${fmt(a)} × □`);
const linear = (a, b, fmt = fraction) =>
  cx(a, fmt) + (b.n ? signed(b, fmt) : "");
const pool = [
  ...Array.from({ length: 10 }, (_, i) => R(i + 2)),
  R(1, 2),
  R(3, 2),
  R(5, 2),
  R(2, 3),
  R(4, 3),
  R(5, 3),
  R(3, 4),
  R(5, 4),
  R(7, 4),
  R(2, 5),
  R(3, 5),
  R(7, 5),
  R(5, 6),
  R(7, 6),
  R(3, 8),
];
const coeff = () =>
  pick([
    R(2),
    R(3),
    R(4),
    R(5),
    R(6),
    R(1, 2),
    R(3, 2),
    R(2, 3),
    R(3, 4),
    R(4, 3),
    R(5, 2),
  ]);
const simple = (r) =>
  r.d <= 12 && Math.abs(r.n) <= 60 && Math.abs(r.n / r.d) <= 40;
function makeProblem(col, index) {
  for (let attempt = 0; attempt < 3000; attempt++) {
    const q = pick(pool),
      a = coeff(),
      b = pick(pool),
      decimal = index % 3 === 1,
      f = (r) => shown(r, decimal);
    let question,
      lines,
      lhs,
      rhs,
      values = [q, a, b],
      kind;
    if (col === 0) {
      kind = index % 4;
      if (kind < 2) {
        const offset = kind === 0 ? b : neg(b),
          c = add(q, offset);
        if (c.n <= 0) continue;
        values.push(c);
        question = `□${signed(offset, f)} ＝ ${f(c)}`;
        lines = [
          `□ ＝ ${fraction(c)}${signed(neg(offset))}`,
          `□ ＝ ${fraction(q)}`,
        ];
        lhs = { a: one, b: offset };
        rhs = { a: zero, b: c };
      } else {
        const effective = kind === 2 ? a : div(one, a),
          c = mul(effective, q);
        values.push(c);
        question =
          kind === 2 ? `□ × ${f(a)} ＝ ${f(c)}` : `□ ÷ ${f(a)} ＝ ${f(c)}`;
        lines = [
          `□ ＝ ${fraction(c)} ${kind === 2 ? "÷" : "×"} ${fraction(a)}`,
          `□ ＝ ${fraction(q)}`,
        ];
        lhs = { a: effective, b: zero };
        rhs = { a: zero, b: c };
      }
    }
    if (col === 1) {
      kind = index % 2;
      const offset = kind ? neg(b) : b,
        c = add(mul(a, q), offset);
      if (c.n <= 0) continue;
      values.push(c);
      question = `${linear(a, offset, f)} ＝ ${f(c)}`;
      lines = [
        `${cx(a)} ＝ ${fraction(c)}${signed(neg(offset))}`,
        `${cx(a)} ＝ ${fraction(mul(a, q))}`,
        `□ ＝ ${fraction(q)}`,
      ];
      lhs = { a, b: offset };
      rhs = { a: zero, b: c };
    }
    if (col === 2) {
      kind = index % 2;
      const offset = kind ? neg(b) : b,
        d = index % 3 === 0 ? pick(pool) : zero,
        k = add(mul(a, offset), d),
        c = add(mul(a, q), k);
      if (c.n <= 0 || k.n === 0 || add(q, offset).n <= 0) continue;
      values.push(d, k, c, mul(a, b));
      question = `${f(a)} ×（□${signed(offset, f)}）${d.n ? signed(d, f) : ""} ＝ ${f(c)}`;
      lines = [
        `${linear(a, k)} ＝ ${fraction(c)}`,
        `${cx(a)} ＝ ${fraction(mul(a, q))}`,
        `□ ＝ ${fraction(q)}`,
      ];
      lhs = { a, b: k };
      rhs = { a: zero, b: c };
    }
    if (col === 3) {
      kind = 0;
      let c = coeff();
      const diff = sub(a, c);
      if (diff.n <= 0 || cmp(diff, one) === 0) continue;
      const d = add(mul(diff, q), b);
      values.push(c, d, diff, mul(diff, q));
      question = `${linear(a, b, f)} ＝ ${linear(c, d, f)}`;
      lines = [
        `（${fraction(a)} − ${fraction(c)}）× □ ＝ ${fraction(sub(d, b))}`,
        `${cx(diff)} ＝ ${fraction(mul(diff, q))}`,
        `□ ＝ ${fraction(q)}`,
      ];
      lhs = { a, b };
      rhs = { a: c, b: d };
    }
    if (!values.every(simple) || !simple(mul(lhs.a, q))) continue;
    return { col, kind, question, lines, answer: q, lhs, rhs };
  }
  throw Error("Could not generate a suitable problem");
}
let state = { show: false, layout: "compact", columns: [] };
function generate() {
  const columns = Array.from({ length: 4 }, (_, col) => {
    const seen = new Set();
    return Array.from({ length: 15 }, (_, i) => {
      for (let j = 0; j < 300; j++) {
        const p = makeProblem(col, i);
        if (!seen.has(p.question)) {
          seen.add(p.question);
          return p;
        }
      }
      throw Error("Duplicate generation");
    });
  });
  state.columns = columns;
  state.show = false;
  render();
}
function sheet(start, end, answers) {
  return `<article class="sheet ${state.layout === "roomy" ? "roomy" : ""} ${answers ? "answer-sheet" : ""}"><div class="sheet-head"><h2>けいさんノート | 方程式${answers ? "　解答" : ""}</h2>${answers ? "" : "<span>名前：________________</span>"}</div><div class="columns">${state.columns
    .map(
      (col, k) =>
        `<div class="column">${col
          .slice(start, end)
          .map(
            (p, j) =>
              `<div class="problem"><div class="question"><span class="number">${k * 15 + start + j + 1}</span><span class="expression">${p.question}</span></div><div class="work">${answers ? p.lines.map((s) => `<div class="step">${s}</div>`).join("") : ""}</div></div>`,
          )
          .join("")}</div>`,
    )
    .join("")}</div></article>`;
}
const ranges = () =>
  state.layout === "roomy"
    ? [
        [0, 8],
        [8, 15],
      ]
    : [[0, 15]];
function printMarkup() {
  const mode = document.getElementById("printMode").value;
  document.getElementById("printPages").innerHTML = ranges()
    .map(
      ([s, e]) =>
        (mode !== "answers" ? sheet(s, e, false) : "") +
        (mode !== "questions" ? sheet(s, e, true) : ""),
    )
    .join("");
}
function render() {
  document.getElementById("pages").innerHTML = ranges()
    .map(([s, e]) => sheet(s, e, state.show))
    .join("");
  const b = document.getElementById("answers");
  b.textContent = state.show ? "問題を表示" : "解答を表示";
  b.setAttribute("aria-pressed", String(state.show));
  printMarkup();
}
document.getElementById("generate").onclick = generate;
document.getElementById("answers").onclick = () => {
  state.show = !state.show;
  render();
};
document.getElementById("layout").onchange = (e) => {
  state.layout = e.target.value;
  render();
};
document.getElementById("printMode").onchange = printMarkup;
document.getElementById("print").onclick = () => {
  printMarkup();
  window.print();
};
window.addEventListener("beforeprint", printMarkup);
generate();
