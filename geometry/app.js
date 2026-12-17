"use strict";
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
  pick = (a) => a[ri(0, a.length - 1)],
  fmt = (x) => String(Math.round(x * 100) / 100),
  PI = 3.14;
const text = (x, y, t, anchor = "middle") =>
  `<text fill="#172744" stroke="none" x="${x}" y="${y}" text-anchor="${anchor}">${t}</text>`;
const line = (x, y, X, Y, dash = false) =>
  `<path d="M${x},${y} L${X},${Y}" ${dash ? 'stroke-dasharray="3 2"' : ""}/>`;
const polygon = (pts, shade = false) =>
  `<polygon points="${pts}" fill="${shade ? "#dce2ec" : "white"}"/>`;
const rect = (x, y, w, h, shade = false) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${shade ? "#dce2ec" : "white"}"/>`;
const svg = (s) =>
  `<svg viewBox="0 0 200 96" role="img" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#172744" stroke-width="1.3" stroke-linejoin="round">${s}</g></svg>`;
const right = (x, y) => `<path d="M${x},${y - 6} h6 v6"/>`;
const frac = (n, d) =>
  `<span class="frac"><span>${n}</span><span>${d}</span></span>`;
const pt = (x, y) => [x, y],
  pathPts = (p) => p.map((p) => p.join(",")).join(" "),
  lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
function angleMark(o, p, q, label, r = 12, offset = 11) {
  let a = Math.atan2(p[1] - o[1], p[0] - o[0]),
    b = Math.atan2(q[1] - o[1], q[0] - o[0]);
  let d = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  const end = a + d,
    m = a + d / 2;
  return (
    `<path class="angle-arc" d="M${o[0] + r * Math.cos(a)},${o[1] + r * Math.sin(a)} A${r},${r} 0 0 ${d > 0 ? 1 : 0} ${o[0] + r * Math.cos(end)},${o[1] + r * Math.sin(end)}"/>` +
    text(
      o[0] + (r + offset) * Math.cos(m),
      o[1] + (r + offset) * Math.sin(m) + 3,
      label,
    ).replace("<text ", '<text style="font-size:10.5px" ')
  );
}
function sectorMark(o, start, sweep, label, r = 12) {
  const e = start + sweep,
    m = start + sweep / 2;
  return (
    `<path class="angle-arc" d="M${o[0] + r * Math.cos(start)},${o[1] + r * Math.sin(start)} A${r},${r} 0 ${Math.abs(sweep) > Math.PI ? 1 : 0} ${sweep > 0 ? 1 : 0} ${o[0] + r * Math.cos(e)},${o[1] + r * Math.sin(e)}"/>` +
    text(
      o[0] + (r + 12) * Math.cos(m),
      o[1] + (r + 12) * Math.sin(m) + 3,
      label,
    ).replace("<text ", '<text style="font-size:10.5px" ')
  );
}
function triPts(a, b) {
  const A = (a * Math.PI) / 180,
    B = (b * Math.PI) / 180,
    x = (120 * Math.tan(B)) / (Math.tan(A) + Math.tan(B)),
    y = x * Math.tan(A),
    scale = Math.min(1, 64 / y);
  return [
    [100 - 60 * scale, 80],
    [100 + 60 * scale, 80],
    [100 - 60 * scale + x * scale, 80 - y * scale],
  ];
}
function triangleAngles(a, b, unknown = "top", external = false) {
  let [L, R, T] = triPts(a, b),
    s =
      polygon(pathPts([L, R, T])) +
      angleMark(L, R, T, a + "°", 13, 12) +
      angleMark(R, T, L, external ? "□°" : b + "°", 13, 12);
  if (external) {
    let E = [T[0] + (T[0] - L[0]) * 0.2, T[1] + (T[1] - L[1]) * 0.2];
    s += line(...T, ...E) + angleMark(T, E, R, a + b + "°", 12, 12);
  } else s += angleMark(T, L, R, "□°", 13, 12);
  return svg(s);
}
function quadrilateral(a, b, c) {
  const rad = (x) => (x * Math.PI) / 180;
  const u = [Math.cos(rad(180 - b)), Math.sin(rad(180 - b))],
    v = [Math.cos(rad(360 - b - c)), Math.sin(rad(360 - b - c))],
    w = [Math.cos(rad(a)), Math.sin(rad(a))];
  const p = [100 + 55 * u[0], 55 * u[1]],
    cross = (a, b) => a[0] * b[1] - a[1] * b[0],
    t = -cross(p, w) / cross(v, w);
  let pts = [[0, 0], [100, 0], p, [p[0] + t * v[0], p[1] + t * v[1]]];
  const maxy = Math.max(...pts.map((p) => p[1])),
    scale = Math.min(1.25, 58 / maxy);
  pts = pts.map(([x, y]) => [42 + x * scale, 76 - y * scale]);
  return svg(
    polygon(pathPts(pts)) +
      pts
        .map((p, i) =>
          angleMark(
            p,
            pts[(i + 3) % 4],
            pts[(i + 1) % 4],
            [a + "°", b + "°", c + "°", "□°"][i],
            9,
            9,
          ),
        )
        .join(""),
  );
}
function make(col, i) {
  let question, diagram, answer, unit, steps, key;
  const t = i % 4;
  if (col === 0) {
    unit = "°";
    question = "□の角度";
    if (t === 0) {
      let a = pick([35, 40, 45, 50, 55, 60, 65]),
        b = pick([35, 40, 45, 50, 55, 60, 65]);
      answer = 180 - a - b;
      diagram = triangleAngles(a, b);
      steps = [`180 − ${a} − ${b}`, `＝ ${answer}°`];
      key = `tri-${a}-${b}`;
    }
    if (t === 1) {
      let a = pick([48, 52, 56, 64, 72, 80]);
      answer = (180 - a) / 2;
      let [L, R, T] = triPts((180 - a) / 2, (180 - a) / 2);
      const ml = lerp(L, T, 0.5),
        mr = lerp(R, T, 0.5);
      diagram = svg(
        polygon(pathPts([L, R, T])) +
          line(ml[0] - 3, ml[1] - 2, ml[0] + 3, ml[1] + 2) +
          line(mr[0] - 3, mr[1] + 2, mr[0] + 3, mr[1] - 2) +
          angleMark(T, L, R, a + "°", 15, 13) +
          angleMark(L, R, T, "□°", 12, 12),
      );
      steps = [`（180 − ${a}）÷ 2`, `＝ ${answer}°`];
      key = `iso-${a}`;
    }
    if (t === 2) {
      let a = pick([75, 80, 85]),
        b = pick([85, 90, 95]),
        c = pick([95, 100, 105]);
      answer = 360 - a - b - c;
      diagram = quadrilateral(a, b, c);
      steps = [`360 − ${a} − ${b} − ${c}`, `＝ ${answer}°`];
      key = `quad-${a}-${b}-${c}`;
    }
    if (t === 3) {
      let a = pick([35, 40, 45, 50]),
        b = pick([35, 40, 45, 50, 55]);
      answer = b;
      diagram = triangleAngles(a, b, "", true);
      steps = [`${a + b} − ${a}`, `＝ ${answer}°`];
      key = `ext-${a}-${b}`;
    }
  }
  if (col === 1) {
    unit = "cm²";
    question = "面積";
    if (t === 0) {
      let b = ri(4, 9) * 2,
        h = ri(4, 10);
      answer = (b * h) / 2;
      diagram = svg(
        polygon("29,66 145,66 80,14") +
          line(80, 14, 80, 66, true) +
          right(80, 66) +
          text(99, 42, h + "cm") +
          text(86, 84, b + "cm"),
      );
      steps = [`${b} × ${h} ÷ 2`, `＝ ${answer}cm²`];
      key = `area-tri-${b}-${h}`;
    }
    if (t === 1) {
      let a = ri(3, 7) * 2,
        b = a + ri(2, 5) * 2,
        h = ri(3, 8);
      answer = ((a + b) * h) / 2;
      question = "台形の面積";
      diagram = svg(
        polygon("32,66 146,66 121,19 58,19") +
          line(58, 19, 58, 66, true) +
          right(58, 66) +
          text(90, 12, a + "cm") +
          text(90, 84, b + "cm") +
          text(78, 46, h + "cm"),
      );
      steps = [`（${a} ＋ ${b}）× ${h} ÷ 2`, `＝ ${answer}cm²`];
      key = `trap-${a}-${b}-${h}`;
    }
    if (t === 2) {
      let b = ri(6, 15),
        h = ri(3, 9);
      answer = b * h;
      question = "平行四辺形の面積";
      diagram = svg(
        polygon("27,66 127,66 151,20 51,20") +
          line(51, 20, 51, 66, true) +
          right(51, 66) +
          text(74, 46, h + "cm") +
          text(78, 84, b + "cm"),
      );
      steps = [`${b} × ${h}`, `＝ ${answer}cm²`];
      key = `para-${b}-${h}`;
    }
    if (t === 3) {
      let a = ri(4, 9) * 2,
        b = ri(3, 6) * 2;
      answer = (a * b) / 2;
      diagram = svg(
        polygon("20,44 90,13 160,44 90,75") +
          line(20, 44, 160, 44, true) +
          line(90, 13, 90, 75, true) +
          right(90, 44),
      );
      question = `ひし形の面積（対角線${a}cm・${b}cm）`;
      steps = [`${a} × ${b} ÷ 2`, `＝ ${answer}cm²`];
      key = `diamond-${a}-${b}`;
    }
  }
  if (col === 2) {
    const r = t === 2 ? pick([4, 6, 8, 10]) : pick([3, 4, 5, 6, 8, 10]);
    key = `circle-${t}-${r}`;
    if (t === 0) {
      question = "面積（円周率3.14）";
      unit = "cm²";
      answer = r * r * PI;
      diagram = svg(
        `<circle cx="88" cy="44" r="32" fill="white"/>` +
          line(88, 44, 120, 44) +
          `<circle cx="88" cy="44" r="1.5" fill="#172744"/>` +
          text(104, 37, r + "cm"),
      );
      steps = [`${r} × ${r} × 3.14`, `＝ ${fmt(answer)}cm²`];
    }
    if (t === 1) {
      question = "円周（円周率3.14）";
      unit = "cm";
      answer = 2 * r * PI;
      diagram = svg(
        `<circle cx="88" cy="44" r="32" fill="white"/>` +
          line(56, 44, 120, 44) +
          text(88, 37, 2 * r + "cm"),
      );
      steps = [`${2 * r} × 3.14`, `＝ ${fmt(answer)}cm`];
    }
    if (t === 2) {
      question = "面積（円周率3.14）";
      unit = "cm²";
      let angle = pick([90, 180, 270]);
      answer = (r * r * PI * angle) / 360;
      const cx = 83,
        cy = 47,
        R = 32,
        rad = (angle * Math.PI) / 180,
        ex = cx + R * Math.cos(rad),
        ey = cy - R * Math.sin(rad);
      diagram = svg(
        `<path d="M${cx},${cy} L${cx + R},${cy} A${R},${R} 0 ${angle > 180 ? 1 : 0} 0 ${ex},${ey} Z" fill="white"/>` +
          `<circle cx="83" cy="47" r="1.6" fill="#172744"/>` +
          text(106, 64, r + "cm") +
          sectorMark([cx, cy], 0, -rad, angle + "°", 10),
      );
      steps = [
        `${r} × ${r} × 3.14`,
        `× ${frac(angle, 360)} ＝ ${fmt(answer)}cm²`,
      ];
      key += `-${angle}`;
    }
    if (t === 3) {
      question = "半円の周りの長さ（円周率3.14）";
      unit = "cm";
      answer = r * PI + 2 * r;
      diagram = svg(
        `<path d="M40,64 A48,48 0 0 1 136,64 Z" fill="white"/>` +
          text(88, 82, 2 * r + "cm"),
      );
      steps = [`${2 * r} × 3.14 ÷ 2 ＋ ${2 * r}`, `＝ ${fmt(answer)}cm`];
    }
  }
  if (col === 3) {
    unit = "cm²";
    if (t === 0) {
      let w = ri(10, 18),
        h = ri(8, 12),
        a = ri(3, 6),
        b = ri(3, 6);
      answer = w * h - a * b;
      question = "色の部分の面積";
      diagram = svg(
        polygon("34,15 108,15 108,40 147,40 147,70 34,70", true) +
          line(108, 15, 147, 15, true) +
          line(147, 15, 147, 40, true) +
          text(90, 88, w + "cm") +
          text(27, 46, h + "cm", "end") +
          text(131, 11, a + "cm") +
          text(151, 31, b + "cm", "start"),
      );
      steps = [`${w} × ${h} − ${a} × ${b}`, `＝ ${answer}cm²`];
      key = `L-${w}-${h}-${a}-${b}`;
    }
    if (t === 1) {
      let r = pick([3, 4, 5, 6, 8]);
      answer = (2 * r) ** 2 - r * r * PI;
      question = "色の部分の面積（円周率3.14）";
      diagram = svg(
        rect(58, 12, 64, 64, true) +
          `<circle cx="90" cy="44" r="32" fill="white"/>` +
          line(90, 44, 122, 44) +
          text(105, 38, r + "cm") +
          text(90, 93, 2 * r + "cm"),
      ); // explicit square and inscribed circle condition
      question = "正方形内の色の面積（円周率3.14）";
      steps = [
        `${2 * r} × ${2 * r} − ${r} × ${r} × 3.14`,
        `＝ ${fmt(answer)}cm²`,
      ];
      key = `cutcircle-${r}`;
    }
    if (t === 2) {
      let r = pick([4, 6, 8, 10]);
      answer = (r * r * PI) / 4 - (r * r) / 2;
      question = "色の部分の面積（円周率3.14）";
      diagram = svg(
        `<path d="M54,72 L54,16 A56,56 0 0 1 110,72 Z" fill="#dce2ec"/>` +
          polygon("54,72 54,16 110,72") +
          right(54, 72) +
          text(82, 88, r + "cm") +
          text(48, 45, r + "cm", "end"),
      );
      steps = [
        `${r} × ${r} × 3.14 × ${frac(1, 4)}`,
        `− ${r} × ${r} ÷ 2 ＝ ${fmt(answer)}cm²`,
      ];
      key = `segment-${r}`;
    }
    if (t === 3) {
      let r = pick([3, 4, 5, 6]),
        w = ri(7, 13);
      answer = w * 2 * r + (r * r * PI) / 2;
      question = "色の部分の面積（円周率3.14）";
      diagram = svg(
        `<path d="M32,18 H112 A28,28 0 0 1 112,74 H32 Z" fill="#dce2ec"/>` +
          line(112, 18, 112, 74, true) +
          text(72, 89, w + "cm") +
          text(27, 50, 2 * r + "cm", "end"),
      );
      steps = [
        `${w} × ${2 * r} ＋ ${r} × ${r} × 3.14 ÷ 2`,
        `＝ ${fmt(answer)}cm²`,
      ];
      key = `semirect-${w}-${r}`;
    }
  }
  return {
    question,
    diagram,
    answer: Math.round(answer * 100) / 100,
    unit,
    steps,
    key,
  };
}
const hardSvg = (s) => svg(s).replace("0 0 200 96", "0 0 200 142");
const labelP = (p, name, dx = 0, dy = 0) => text(p[0] + dx, p[1] + dy, name);
const seg = (a, b, d = false) => line(...a, ...b, d);
const poly = (p) => polygon(pathPts(p));
const shade = (p) => polygon(pathPts(p), true);
const length = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const intersect = (a, b, c, d) => {
  let u = [b[0] - a[0], b[1] - a[1]],
    v = [d[0] - c[0], d[1] - c[1]],
    cross = (u, v) => u[0] * v[1] - u[1] * v[0];
  let t = cross([c[0] - a[0], c[1] - a[1]], v) / cross(u, v);
  return lerp(a, b, t);
};
function hard(col, i) {
  let question,
    diagram,
    answer,
    unit = col === 0 ? "°" : "cm²",
    steps,
    key;
  const A = [90, 18],
    B = [28, 114],
    C = [172, 114];
  if (col === 0) {
    if (i === 0) {
      let ang = pick([40, 50, 60, 70, 80]);
      let [b, c, a] = triPts((180 - ang) / 2, (180 - ang) / 2);
      a = [a[0], a[1] + 20];
      b = [b[0], b[1] + 20];
      c = [c[0], c[1] + 20];
      let la = length(b, c),
        lb = length(a, c),
        lc = length(a, b),
        I = [
          (la * a[0] + lb * b[0] + lc * c[0]) / (la + lb + lc),
          (la * a[1] + lb * b[1] + lc * c[1]) / (la + lb + lc),
        ];
      answer = 90 + ang / 2;
      question = "BI、CIは∠B、∠Cの二等分線。□の角度";
      diagram = hardSvg(
        poly([a, b, c]) +
          seg(b, I) +
          seg(c, I) +
          angleMark(a, b, c, ang + "°", 12, 12) +
          angleMark(I, b, c, "□°", 8, 5) +
          labelP(a, "A", 0, -7) +
          labelP(b, "B", -10, 8) +
          labelP(c, "C", 10, 8) +
          labelP(I, "I", 0, -8),
      );
      steps = [
        `∠IBC＋∠ICB＝（180−${ang}）÷2`,
        `□＝180−${(180 - ang) / 2}＝${answer}°`,
      ];
      key = `bisector-${ang}`;
    }
    if (i === 1) {
      let ang = pick([60, 70, 80]),
        part = pick([30, 35]);
      let [b, c, a] = triPts((180 - ang) / 2, (180 - ang) / 2);
      a[1] += 20;
      b[1] += 20;
      c[1] += 20;
      let theta = Math.atan2(b[1] - a[1], b[0] - a[0]) - (part * Math.PI) / 180,
        D = intersect(
          a,
          [a[0] + 100 * Math.cos(theta), a[1] + 100 * Math.sin(theta)],
          b,
          c,
        );
      answer = 90 + ang / 2 - part;
      question = `AB＝AC、∠BAC＝${ang}°。□の角度`;
      diagram = hardSvg(
        poly([a, b, c]) +
          seg(a, D) +
          angleMark(a, b, D, part + "°", 17, 14) +
          angleMark(D, a, b, "□°", 10, 6) +
          labelP(a, "A", 0, -7) +
          labelP(b, "B", -9, 10) +
          labelP(c, "C", 9, 10) +
          labelP(D, "D", 0, 15),
      );
      steps = [
        `∠ABD＝（180−${ang}）÷2＝${(180 - ang) / 2}°`,
        `□＝180−${part}−${(180 - ang) / 2}＝${answer}°`,
      ];
      key = `splitiso-${ang}-${part}`;
    }
    if (i === 2) {
      let n = pick([5, 6, 8, 10]);
      let pts = Array.from({ length: n }, (_, j) => [
        100 + 53 * Math.cos(-Math.PI / 2 + (j * 2 * Math.PI) / n),
        72 + 53 * Math.sin(-Math.PI / 2 + (j * 2 * Math.PI) / n),
      ]);
      let a = pts[0],
        b = pts[1],
        c = pts[2];
      answer = 180 / n;
      question = `正${n}角形。□の角度`;
      diagram = hardSvg(
        poly(pts) +
          seg(a, c) +
          angleMark(a, b, c, "□°", 14, 15) +
          labelP(a, "A", 0, -7) +
          labelP(b, "B", 11, 0) +
          labelP(c, "C", 9, 8),
      );
      steps = [
        `∠ABC＝180−360÷${n}＝${180 - 360 / n}°`,
        `AB＝BCより □＝（180−${180 - 360 / n}）÷2`,
        `＝${answer}°`,
      ];
      key = `polygon-${n}`;
    }
    if (i === 3) {
      let ang = pick([40, 60, 80]);
      const rad = (ang * Math.PI) / 180,
        l = 2 * Math.sin(rad / 2),
        scale = 136 / (1 + l),
        a = [27, 116],
        d = [27 + scale, 116],
        b = [27 + scale * Math.cos(rad), 116 - scale * Math.sin(rad)],
        c = [163, 116];
      answer = (180 - ang) / 4;
      question = "AB＝AD、BD＝DC。□の角度";
      diagram = hardSvg(
        poly([a, b, c]) +
          seg(b, d) +
          angleMark(a, d, b, ang + "°", 13, 15) +
          angleMark(c, b, d, "□°", 14, 15) +
          labelP(a, "A", -9, 6) +
          labelP(b, "B", 0, -8) +
          labelP(c, "C", 10, 6) +
          labelP(d, "D", 0, 14),
      );
      steps = [
        `∠ADB＝（180−${ang}）÷2＝${(180 - ang) / 2}°`,
        `∠DBC＝∠BCD より`,
        `□＝${(180 - ang) / 2}÷2＝${answer}°`,
      ];
      key = `chain-${ang}`;
    }
    if (i === 4) {
      let a = [45, 115],
        b = [145, 115],
        c = [145, 15],
        d = [45, 15],
        e = [95, 115 - 50 * Math.sqrt(3)];
      answer = 15;
      question = "ABCDは正方形、ABEは正三角形。□の角度";
      diagram = hardSvg(
        poly([a, b, c, d]) +
          poly([a, b, e]) +
          seg(d, e) +
          angleMark(d, c, e, "□°", 30, 12) +
          labelP(a, "A", -10, 10) +
          labelP(b, "B", 10, 10) +
          labelP(c, "C", 10, -2) +
          labelP(d, "D", -10, -2) +
          labelP(e, "E", 4, 17),
      );
      steps = [
        "∠DAE＝90−60＝30°",
        "AD＝AEより ∠ADE＝（180−30）÷2",
        "□＝90−75＝15°",
      ];
      key = "square-equilateral";
    }
  }
  if (col === 1) {
    if (i === 0) {
      let S = pick([60, 90, 120, 150]),
        D = lerp(B, C, 2 / 5),
        E = lerp(A, C, 1 / 3);
      answer = (S * 4) / 15;
      question = `△ABC＝${S}cm²、BD：DC＝2：3、AE：EC＝1：2。△BDEの面積`;
      diagram = hardSvg(
        poly([A, B, C]) +
          shade([B, D, E]) +
          labelP(A, "A", 0, -7) +
          labelP(B, "B", -9, 9) +
          labelP(C, "C", 9, 9) +
          labelP(D, "D", 0, 16) +
          labelP(E, "E", 10, -1),
      );
      steps = [
        `△ABD＝${S}×${frac(2, 5)}＝${(S * 2) / 5}cm²`,
        `△BDE＝${(S * 2) / 5}×${frac(2, 3)}＝${answer}cm²`,
      ];
      key = `area-double-${S}`;
    }
    if (i === 1) {
      let a = pick([3, 4, 5]),
        b = 2 * a,
        S = ri(4, 9) * 3,
        aP = [65, 25],
        bP = [130, 25],
        cP = [162.5, 115],
        dP = [32.5, 115],
        O = intersect(aP, cP, bP, dP);
      answer = S * 4;
      question = `台形ABCD、AB∥CD。AB＝${a}cm、CD＝${b}cm、△AOB＝${S}cm²。△CODの面積`;
      diagram = hardSvg(
        poly([aP, bP, cP, dP]) +
          shade([cP, O, dP]) +
          seg(aP, cP) +
          seg(bP, dP) +
          labelP(aP, "A", -8, -6) +
          labelP(bP, "B", 8, -6) +
          labelP(cP, "C", 9, 10) +
          labelP(dP, "D", -9, 10) +
          labelP(O, "O", 12, 0),
      );
      steps = ["AB：CD＝1：2、高さも1：2", `△COD＝${S}×2×2＝${answer}cm²`];
      key = `trapezoid-ratio-${a}-${S}`;
    }
    if (i === 2) {
      let S = ri(5, 14) * 10,
        D = lerp(B, C, 0.5),
        E = lerp(A, C, 2 / 3),
        P = intersect(A, D, B, E);
      answer = S / 10;
      question = `△ABC＝${S}cm²、BD＝DC、AE：EC＝2：1。△BDPの面積`;
      diagram = hardSvg(
        poly([A, B, C]) +
          shade([B, D, P]) +
          seg(A, D) +
          seg(B, E) +
          labelP(A, "A", 0, -7) +
          labelP(B, "B", -9, 9) +
          labelP(C, "C", 9, 9) +
          labelP(D, "D", 0, 16) +
          labelP(E, "E", 10, 0) +
          labelP(P, "P", 12, -6),
      );
      steps = [
        "△BDPを1とすると、△BCPは2",
        "△ABP＝△ACPはそれぞれ4",
        `△BDP＝${S}÷（2＋4＋4）＝${answer}cm²`,
      ];
      key = `cevian-${S}`;
    }
    if (i === 3) {
      let S = ri(4, 10) * 4,
        D = lerp(A, B, 2 / 3),
        E = lerp(A, C, 2 / 3);
      answer = (S * 5) / 4;
      question = `DE∥BC、AD：DB＝2：1、△ADE＝${S}cm²。台形DBCEの面積`;
      diagram = hardSvg(
        poly([A, B, C]) +
          shade([D, B, C, E]) +
          labelP(A, "A", 0, -7) +
          labelP(B, "B", -9, 9) +
          labelP(C, "C", 9, 9) +
          labelP(D, "D", -10, 0) +
          labelP(E, "E", 10, 0),
      );
      steps = [
        `△ABC＝${S}×${frac(3, 2)}×${frac(3, 2)}＝${(S * 9) / 4}`,
        `台形＝${(S * 9) / 4}−${S}＝${answer}cm²`,
      ];
      key = `parallel-${S}`;
    }
    if (i === 4) {
      let L = pick([9, 12, 15, 18]),
        a = [45, 20],
        b = [145, 20],
        c = [145, 120],
        d = [45, 120],
        E = lerp(a, b, 1 / 3),
        F = lerp(b, c, 1 / 3),
        G = lerp(c, d, 1 / 3),
        H = lerp(d, a, 1 / 3);
      answer = (L * L * 5) / 9;
      question = `正方形ABCDの1辺${L}cm。AE＝BF＝CG＝DH＝${L / 3}cm。色の面積`;
      diagram = hardSvg(
        poly([a, b, c, d]) +
          shade([E, F, G, H]) +
          labelP(a, "A", -9, -5) +
          labelP(b, "B", 9, -5) +
          labelP(c, "C", 9, 10) +
          labelP(d, "D", -9, 10) +
          labelP(E, "E", 0, -7) +
          labelP(F, "F", 10, 2) +
          labelP(G, "G", 0, 13) +
          labelP(H, "H", -10, 2),
      );
      steps = [
        `白い三角形1つ＝${L / 3}×${(2 * L) / 3}÷2`,
        `色＝${L}×${L}−${(L * L) / 9}×4＝${answer}cm²`,
      ];
      key = `inner-square-${L}`;
    }
  }
  if (col === 2) {
    const r = pick([4, 6, 8, 10]);
    if (i === 0) {
      let L = r;
      answer = L * L * (PI / 2 - 1);
      question = `1辺${L}cmの正方形。向かい合う頂点を中心とする半径${L}cmの四分円。重なりの面積（円周率3.14）`;
      diagram = hardSvg(
        rect(45, 20, 100, 100) +
          `<path d="M45,20 A100,100 0 0 1 145,120 A100,100 0 0 1 45,20 Z" fill="#dce2ec"/>`,
      );
      steps = [
        `四分円2つ＝${L}×${L}×3.14×${frac(1, 4)}×2`,
        `重なり＝${fmt((L * L * PI) / 2)}−${L * L}＝${fmt(answer)}cm²`,
      ];
      key = `lens-${L}`;
    }
    if (i === 1) {
      let k = pick([1, 2, 3]),
        R = 6 * k,
        r = 3 * k,
        angle = pick([120, 240]),
        f = angle / 120;
      answer = ((R * R - r * r) * PI * f) / 3;
      let o = [100, 70],
        ro = 50,
        rr = 25,
        e = (-angle * Math.PI) / 180;
      const P = (r, a) => [o[0] + r * Math.cos(a), o[1] + r * Math.sin(a)];
      let a = P(ro, 0),
        b = P(ro, e),
        c = P(rr, e),
        d = P(rr, 0);
      question = `同じ中心、外半径${R}cm・内半径${r}cm。色の面積（円周率3.14）`;
      diagram = hardSvg(
        `<path d="M${a} A50,50 0 ${angle > 180 ? 1 : 0} 0 ${b} L${c} A25,25 0 ${angle > 180 ? 1 : 0} 1 ${d} Z" fill="#dce2ec"/>` +
          seg(o, a, true) +
          seg(o, b, true) +
          sectorMark(o, 0, e, angle + "°", 9),
      );
      steps = [
        `円全体の差＝（${R}×${R}−${r}×${r}）×3.14`,
        `色＝${fmt((R * R - r * r) * PI)}×${frac(f, 3)}＝${fmt(answer)}cm²`,
      ];
      key = `ringsector-${k}-${angle}`;
    }
    if (i === 2) {
      let r = pick([3, 4, 5]),
        L = ri(18, 26),
        w = L - 2 * r;
      answer = 2 * w + 2 * r * PI;
      unit = "cm";
      question = `両端は直径${2 * r}cmの半円、全長${L}cm。周りの長さ（円周率3.14）`;
      diagram = hardSvg(
        `<path d="M65,40 H135 A30,30 0 0 1 135,100 H65 A30,30 0 0 1 65,40 Z" fill="white"/>` +
          line(65, 40, 65, 100, true) +
          line(135, 40, 135, 100, true) +
          line(35, 119, 165, 119) +
          text(100, 136, L + "cm") +
          text(177, 75, 2 * r + "cm"),
      );
      steps = [
        `直線1本＝${L}−${2 * r}＝${w}cm`,
        `全周＝${w}×2＋${2 * r}×3.14＝${fmt(answer)}cm`,
      ];
      key = `stadium-${r}-${L}`;
    }
    if (i === 3) {
      let a = pick([2, 3, 4]),
        b = pick([3, 4, 5]),
        R = a + b,
        scale = 130 / (2 * R),
        left = 35,
        mid = left + 2 * a * scale,
        right = 165,
        base = 115;
      answer = PI * a * b;
      question = `直径${2 * a}cm・${2 * b}cmの半円を、大きな半円から除いた色の面積（円周率3.14）`;
      diagram = hardSvg(
        `<path d="M35,115 A65,65 0 0 1 165,115 Z" fill="#dce2ec"/><path d="M35,115 A${a * scale},${a * scale} 0 0 1 ${mid},115 Z" fill="white"/><path d="M${mid},115 A${b * scale},${b * scale} 0 0 1 165,115 Z" fill="white"/>` +
          text((left + mid) / 2, 133, 2 * a + "cm") +
          text((mid + right) / 2, 133, 2 * b + "cm"),
      );
      steps = [
        `大半円の半径＝（${2 * a}＋${2 * b}）÷2＝${R}`,
        `色＝（${R * R}−${a * a}−${b * b}）×3.14×${frac(1, 2)}`,
        `＝${fmt(answer)}cm²`,
      ];
      key = `arbelos-${a}-${b}`;
    }
    if (i === 4) {
      let r = pick([6, 9, 12]),
        den = 3,
        arc = (2 * r * PI) / den;
      answer = (r * r * PI) / den;
      let o = [72, 96],
        e = (-2 * Math.PI) / 3,
        R = 68,
        p = [o[0] + R * Math.cos(e), o[1] + R * Math.sin(e)];
      question = `半径${r}cm、弧の長さ${fmt(arc)}cmのおうぎ形の面積（円周率3.14）`;
      diagram = hardSvg(
        `<path d="M${o} L${o[0] + R},${o[1]} A${R},${R} 0 0 0 ${p} Z" fill="white"/>` +
          text(110, 115, r + "cm") +
          text(125, 40, fmt(arc) + "cm"),
      );
      steps = [
        `全周＝${2 * r}×3.14＝${fmt(2 * r * PI)}cm`,
        `弧の割合＝${frac(fmt(arc), fmt(2 * r * PI))}＝${frac(1, 3)}`,
        `面積＝${r}×${r}×3.14×${frac(1, 3)}＝${fmt(answer)}cm²`,
      ];
      key = `arc-area-${r}`;
    }
  }
  if (col === 3) {
    if (i === 0) {
      let L = pick([8, 10, 12, 15]),
        r = pick([1, 2, 3]);
      answer = 4 * L + 2 * r * PI;
      unit = "cm";
      question = `半径${r}cmの円が、1辺${L}cmの正方形の外側を接しながら1周。円の中心が通る長さ（円周率3.14）`;
      diagram = hardSvg(
        rect(60, 40, 80, 80) +
          `<rect x="46" y="26" width="108" height="108" rx="14" stroke-dasharray="4 3"/><circle cx="100" cy="26" r="14" fill="white"/>` +
          line(100, 26, 100, 40) +
          text(125, 21, r + "cm") +
          text(100, 85, L + "cm"),
      );
      steps = [
        `直線部分＝${L}×4＝${4 * L}cm`,
        `曲線部分＝${2 * r}×3.14＝${fmt(2 * r * PI)}cm`,
        `合計＝${fmt(answer)}cm`,
      ];
      key = `roll-${L}-${r}`;
    }
    if (i === 1) {
      let L = pick([8, 10, 12, 16]);
      answer = (PI * L * L) / 4 - (L * L) / 2;
      question = `1辺${L}cmの正方形に円が内接し、円に小さい正方形が内接。色の面積（円周率3.14）`;
      diagram = hardSvg(
        rect(45, 20, 100, 100) +
          `<circle cx="95" cy="70" r="50" fill="#dce2ec"/>` +
          polygon("95,20 145,70 95,120 45,70") +
          text(95, 138, L + "cm"),
      );
      steps = [
        `小正方形＝${L}×${L}÷2＝${(L * L) / 2}cm²`,
        `色＝${L / 2}×${L / 2}×3.14−${(L * L) / 2}`,
        `＝${fmt(answer)}cm²`,
      ];
      key = `circle-square-${L}`;
    }
    if (i === 2) {
      let w = pick([1, 2, 3]),
        a = ri(12, 18),
        b = ri(8, 11);
      answer = a * b - w * (a + b) + w * w;
      question = `縦${b}cm・横${a}cmの長方形に、幅${w}cmの縦横の道。道を除く色の面積`;
      diagram = hardSvg(
        rect(35, 27, 130, 90, true) +
          rect(90, 27, 15, 90) +
          rect(35, 66, 130, 14) +
          text(100, 136, a + "cm") +
          text(18, 76, b + "cm") +
          text(98, 19, w + "cm") +
          text(181, 76, w + "cm"),
      );
      steps = [
        `道＝${a}×${w}＋${b}×${w}−${w}×${w}`,
        `色＝${a}×${b}−${w * (a + b) - w * w}＝${answer}cm²`,
      ];
      key = `roads-${a}-${b}-${w}`;
    }
    if (i === 3) {
      let L = pick([8, 12, 16]),
        r = L / 2;
      answer = (PI / 2 - 1) * L * L;
      let petal = `<path d="M45,20 A50,50 0 0 0 95,70 A50,50 0 0 0 45,20 Z" fill="#dce2ec"/>`;
      question = `1辺${L}cmの正方形。各辺を直径とする4つの半円の重なり（色）の面積（円周率3.14）`;
      diagram = hardSvg(
        rect(45, 20, 100, 100) +
          [0, 90, 180, 270]
            .map((a) => `<g transform="rotate(${a} 95 70)">${petal}</g>`)
            .join("") +
          text(95, 138, L + "cm"),
      );
      steps = [
        `花びら1枚＝${r}×${r}×3.14×${frac(1, 2)}−${r * r}`,
        `色＝${fmt(r * r * (PI / 2 - 1))}×4＝${fmt(answer)}cm²`,
      ];
      key = `petals-${L}`;
    }
    if (i === 4) {
      let k = pick([2, 3, 4]),
        R = 3 * k;
      answer = 4 * k * k * PI;
      question = `大円の直径${6 * k}cm。直径上に並ぶ2小円は互いと大円に接し、半径比は2：1。色の面積（円周率3.14）`;
      diagram = hardSvg(
        `<circle cx="100" cy="70" r="50" fill="#dce2ec"/><circle cx="83.333" cy="70" r="33.333" fill="white"/><circle cx="133.333" cy="70" r="16.667" fill="white"/>` +
          line(50, 70, 150, 70, true) +
          text(100, 137, 6 * k + "cm"),
      );
      steps = [
        `小円の半径＝${R}÷3＝${k}、${2 * k}cm`,
        `色＝（${R * R}−${4 * k * k}−${k * k}）×3.14`,
        `＝${fmt(answer)}cm²`,
      ];
      key = `two-circles-${k}`;
    }
  }
  return {
    question,
    diagram,
    answer: Math.round(answer * 100) / 100,
    unit,
    steps,
    key,
  };
}
const state = { columns: [], show: false, layout: "compact", hard: false };
function generate() {
  state.columns = Array.from({ length: 4 }, (_, c) => {
    let seen = new Set();
    return Array.from({ length: state.hard ? 5 : 10 }, (_, i) => {
      for (let k = 0; k < 100; k++) {
        let p = state.hard ? hard(c, i) : make(c, i);
        if (!seen.has(p.key)) {
          seen.add(p.key);
          return p;
        }
      }
      throw Error("generation failed");
    });
  });
  state.show = false;
  render();
}
function sheet(start, end, ans) {
  return `<article class="sheet ${state.layout === "roomy" ? "roomy" : ""} ${ans ? "answer-sheet" : ""} ${state.hard ? "hard-sheet" : ""}"><div class="sheet-head"><h2>けいさんノート | 図形${ans ? "　解答" : ""}</h2>${ans ? "" : "<span>名前：________________</span>"}</div><div class="columns">${state.columns
    .map(
      (col, c) =>
        `<div class="column">${col
          .slice(start, end)
          .map(
            (p, j) =>
              `<div class="problem"><div class="question"><span class="number">${c * (state.hard ? 5 : 10) + start + j + 1}</span><span>${p.question}</span></div><div class="diagram">${p.diagram}</div><div class="work">${ans ? p.steps.map((s) => `<div class="step">${s}</div>`).join("") : ""}</div></div>`,
          )
          .join("")}</div>`,
    )
    .join("")}</div></article>`;
}
const ranges = () =>
  state.hard
    ? [[0, 5]]
    : state.layout === "roomy"
      ? [
          [0, 5],
          [5, 10],
        ]
      : [[0, 10]];
function printMarkup() {
  let m = document.getElementById("printMode").value;
  document.getElementById("printPages").innerHTML = ranges()
    .map(
      ([s, e]) =>
        (m !== "answers" ? sheet(s, e, false) : "") +
        (m !== "questions" ? sheet(s, e, true) : ""),
    )
    .join("");
}
function render() {
  document.getElementById("difficulty").textContent = state.hard
    ? "標準ver"
    : "難問ver";
  document
    .getElementById("difficulty")
    .setAttribute("aria-pressed", String(state.hard));
  document.getElementById("generate").textContent = state.hard
    ? "新しい20問をつくる"
    : "新しい40問をつくる";
  document.getElementById("layout").disabled = state.hard;
  document.getElementById("layout").options[0].textContent = state.hard
    ? "A4・20問"
    : "A4・40問";
  document.getElementById("pages").innerHTML = ranges()
    .map(([s, e]) => sheet(s, e, state.show))
    .join("");
  let b = document.getElementById("answers");
  b.textContent = state.show ? "問題を表示" : "解答を表示";
  b.setAttribute("aria-pressed", String(state.show));
  printMarkup();
}
document.getElementById("difficulty").onclick = () => {
  state.hard = !state.hard;
  state.layout = "compact";
  document.getElementById("layout").value = "compact";
  generate();
};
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
