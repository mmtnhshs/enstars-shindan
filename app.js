// 画面の動作（出題・採点・マッチング・結果表示・シェア）
const N = QUESTIONS.length;
const DELTA = [10, 4, -4, -10];
let current = 0, responses = Array(N).fill(null), quitArmed = false;
// 出題順。診断を始めるたびにランダムに並べ替える（回答は元の問番号で保存する）
let order = QUESTIONS.map((_, i) => i);
function shuffleOrder(){
  order = QUESTIONS.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--){
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
}
const $ = id => document.getElementById(id);
const show = id => ["intro","quiz","result"].forEach(x => $(x).classList.toggle("hidden", x !== id));

function renderQuestion(){
  const qi = order[current];
  const [axis, tag, q, opts] = QUESTIONS[qi];
  $("stepLabel").textContent = `QUESTION ${current+1} / ${N}`;
  $("percent").textContent = `${Math.round((current+1)/N*100)}%`;
  $("progress").style.width = `${(current+1)/N*100}%`;
  $("question").textContent = q;
  const box = $("choices"); box.innerHTML = "";
  opts.forEach((label, i) => {
    const b = document.createElement("button");
    b.className = "choice" + (responses[qi] === i ? " on" : "");
    b.id = `choice-${i}`;
    const n = document.createElement("span"); n.className = "num"; n.textContent = i + 1;
    const t = document.createElement("span"); t.textContent = label;
    b.append(n, t);
    b.addEventListener("click", () => {
      responses[qi] = i;
      if (current < N - 1){ current++; renderQuestion(); } else finish();
    });
    box.appendChild(b);
  });
  $("back").disabled = current === 0;
  quitArmed = false; $("quit").textContent = "最初に戻る";
}
function calcUser(){
  const v = {E:50,S:50,T:50,J:50};
  QUESTIONS.forEach((q, i) => { if (responses[i] !== null) v[q[0]] += DELTA[responses[i]]; });
  AXIS_ORDER.forEach(k => v[k] = Math.max(0, Math.min(100, v[k])));
  return v;
}
const typeOf = v => (v.E>=50?"E":"I")+(v.S>=50?"S":"N")+(v.T>=50?"T":"F")+(v.J>=50?"J":"P");
function dist(a, c){ return Math.sqrt(AXIS_ORDER.reduce((s,k,i) => s + Math.pow(a[k]-c.v[i], 2), 0)); }
const sim = d => Math.max(0, Math.round(100 - d/150*100));

const hex2rgb = h => [1,3,5].map(i => parseInt(h.slice(i, i+2), 16));
const mix = (a, b, t) => a.map((v, i) => Math.round(v*(1-t) + b[i]*t));
const rgbCss = a => `rgb(${a[0]},${a[1]},${a[2]})`;
const lum = a => { const f = v => { v/=255; return v <= .03928 ? v/12.92 : Math.pow((v+.055)/1.055, 2.4); }; return .2126*f(a[0]) + .7152*f(a[1]) + .0722*f(a[2]); };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
function flawColor(box, h){
  const base = hex2rgb(window.__col), white = [255,255,255], black = [0,0,0];
  const bg = mix(base, white, .84);
  let txt = base, k = 0;
  while (contrast(txt, bg) < 4.5 && k < 20){ k++; txt = mix(base, black, k*.05); }
  box.style.background = rgbCss(bg); box.style.color = rgbCss(txt); h.style.color = rgbCss(txt);
}
function rankNo(el, col){
  const base = hex2rgb(col);
  el.style.background = rgbCss(base);
  el.style.color = contrast(base, [255,255,255]) >= 3 ? "#fff" : "#282828";
}
function resultColor(col){
  const base = hex2rgb(col), white = [255,255,255], black = [0,0,0];
  let txt = base, k = 0;
  while (contrast(txt, white) < 4.5 && k < 20){ k++; txt = mix(base, black, k*.05); }
  $("resultName").style.color = rgbCss(txt);
  $("resultUnit").style.color = rgbCss(txt);
  const tg = document.querySelector("#result .tag");
  tg.style.background = rgbCss(mix(base, white, .8)); tg.style.color = rgbCss(txt);
  document.querySelectorAll("#scores .score-fill").forEach(f => { f.style.background = col; });
  $("result").style.borderTop = "6px solid " + col;
}
function finish(){
  const user = calcUser();
  const type = typeOf(user);
  // 公式タイプが決まっている4人は、同じタイプの人にだけ表示する。ほかのキャラは全員が対象
  const eligible = CHARACTERS
    .filter(c => !(c.name in OFFICIAL) || OFFICIAL[c.name] === type)
    .map(c => { const d = dist(user, c); return {...c, d, da: Math.max(0, d - (c.fb||0))}; });
  const ranked = eligible.slice().sort((a,b) => a.da - b.da);
  const worst = eligible.slice().sort((a,b) => b.d - a.d)[0];
  const best = ranked[0];
  $("resultName").textContent = best.name;
  $("resultUnit").textContent = best.unit;
  $("resultNote").textContent = best.note;
  window.__col = best.col;

  const sc = $("scores"); sc.innerHTML = "";
  AXIS_ORDER.forEach(k => {
    const val = user[k], first = val >= 50, pct = first ? val : 100 - val;
    const row = document.createElement("div"); row.className = "score-row";
    const a = document.createElement("span"); a.textContent = POLES[k][first?0:1];
    const tr = document.createElement("div"); tr.className = "score-track";
    const f = document.createElement("div"); f.className = "score-fill"; f.style.width = pct + "%"; tr.appendChild(f);
    row.append(a, tr); sc.appendChild(row);
  });

  resultColor(window.__col);
  const fl = $("flaws"); fl.innerHTML = "";
  AXIS_ORDER.forEach(k => {
    const val = user[k], dev = Math.abs(val - 50), side = val >= 50 ? 0 : 1;
    const box = document.createElement("div"); box.className = "flaw";
    const h = document.createElement("b"); const p = document.createElement("span");
    if (dev < 8){ h.textContent = AXIS_LABEL[k] + "：どちらにも振れる"; p.textContent = "場面によって両方の持ち味が出ます。どちらの良さも、少しずつ持っています。"; }
    else { h.textContent = AXIS_LABEL[k] + "：" + FLAWS[k][side*2]; p.textContent = FLAWS[k][side*2+1]; }
    box.append(h, p); flawColor(box, h); fl.appendChild(box);
  });

  const rk = $("ranking"); rk.innerHTML = "";
  ranked.slice(0,5).forEach((c, i) => {
    const row = document.createElement("div"); row.className = "rank";
    const no = document.createElement("span"); no.className = "rank-no"; no.textContent = i + 1; rankNo(no, c.col);
    const mid = document.createElement("span"); const nm = document.createElement("b"); nm.textContent = c.name;
    const un = document.createElement("small"); un.textContent = c.unit; mid.append(nm, un);
    const s = document.createElement("span"); s.className = "rank-score"; s.textContent = Math.min(99, sim(c.da)) + "%";
    row.append(no, mid, s); rk.appendChild(row);
  });
  const target = {E: 100 - user.E, S: user.S, T: user.T, J: 100 - user.J};
  const compat = eligible
    .map(c => ({...c, cd: Math.max(0, Math.sqrt(AXIS_ORDER.reduce((s,k,i) => s + Math.pow(target[k]-c.v[i], 2), 0)) - (c.cb||0))}))
    .sort((a,b) => a.cd - b.cd).slice(0,3);
  const cp = $("compat"); cp.innerHTML = "";
  compat.forEach((c, i) => {
    const row = document.createElement("div"); row.className = "rank";
    const no = document.createElement("span"); no.className = "rank-no"; no.textContent = i + 1; rankNo(no, c.col);
    const mid = document.createElement("span"); const nm = document.createElement("b"); nm.textContent = c.name;
    const un = document.createElement("small"); un.textContent = c.unit; mid.append(nm, un);
    row.append(no, mid); cp.appendChild(row);
  });
  $("worst").textContent = `${worst.name}（${worst.unit}）。考え方は大きく違いますが、一緒にいて刺激を受ける相手かもしれません。`;
  window.__result = {id: best.id, name: best.name, unit: best.unit, type, col: best.col, note: best.note, user: {...user}};
  show("result"); window.scrollTo(0, 0);
}
function reset(){ responses.fill(null); current = 0; $("copyBox").classList.add("hidden"); $("copy").textContent = "結果をコピー"; $("shareOther").textContent = "LINEなどでシェア"; show("intro"); }

$("start").addEventListener("click", () => { current = 0; responses.fill(null); shuffleOrder(); show("quiz"); renderQuestion(); });
$("back").addEventListener("click", () => { if (current > 0){ current--; renderQuestion(); } });
$("quit").addEventListener("click", () => {
  if (!quitArmed){ quitArmed = true; $("quit").textContent = "もう一度押すとリセット"; return; }
  reset();
});
$("retry").addEventListener("click", reset);
$("copy").addEventListener("click", async () => {
  const r = window.__result;
  const text = `あんスタ性格診断\n私に最も近いキャラクター：${r.name}（${r.unit}）\n#ENST性格診断`;
  try { await navigator.clipboard.writeText(text); $("copy").textContent = "コピーしました"; }
  catch(e){ const box = $("copyBox"); box.value = text; box.classList.remove("hidden"); box.focus(); box.select(); }
});

const SHARE_URL = "https://mmtnhshs.github.io/enstars-shindan/";
function shareLink(){ return SHARE_URL + "c/" + window.__result.id + ".html"; }
function shareText(){ const r = window.__result; return `あんスタ性格診断\n私に最も近いキャラクター：${r.name}（${r.unit}）\n#ENST性格診断`; }
$("shareX").addEventListener("click", () => {
  const u = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(shareText()) + "&url=" + encodeURIComponent(shareLink());
  window.open(u, "_blank", "noopener");
});
$("shareOther").addEventListener("click", async () => {
  const text = shareText();
  if (navigator.share){ try { await navigator.share({text, url: shareLink()}); return; } catch(e){ if (e && e.name === "AbortError") return; } }
  const full = text + "\n" + shareLink();
  try { await navigator.clipboard.writeText(full); $("shareOther").textContent = "コピーしました"; }
  catch(e){ const box = $("copyBox"); box.value = full; box.classList.remove("hidden"); box.focus(); box.select(); }
});
const IMG_FONT = '"Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,"Noto Sans CJK JP",sans-serif';
function makeResultImage(){
  const r = window.__result, W = 1200, H = 675;
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const g = cv.getContext("2d");
  const base = hex2rgb(r.col), white = [255,255,255], black = [0,0,0];
  let dark = base, k = 0;
  while (contrast(dark, white) < 4.5 && k < 20){ k++; dark = mix(base, black, k*.05); }
  const grad = g.createLinearGradient(0, 0, W, H); grad.addColorStop(0, "#f5fbfd"); grad.addColorStop(1, "#fff9e9");
  g.fillStyle = grad; g.fillRect(0, 0, W, H);
  g.fillStyle = r.col; g.fillRect(0, 0, W, 16);
  g.fillStyle = rgbCss(mix(base, white, .82)); g.beginPath(); g.arc(970, 250, 190, 0, Math.PI*2); g.fill();
  g.fillStyle = r.col; g.beginPath(); g.arc(970, 250, 140, 0, Math.PI*2); g.fill();
  g.fillStyle = contrast(base, white) >= 3 ? "#fff" : "#282828"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = "700 120px " + IMG_FONT; g.fillText(r.name.replace(/\s/g, "").charAt(0), 970, 255);
  g.textAlign = "left"; g.textBaseline = "alphabetic";
  g.fillStyle = "#6f8f9e"; g.font = "700 26px " + IMG_FONT; g.fillText("あんスタ性格診断", 60, 78);
  g.fillStyle = "#426b80"; g.font = "700 34px " + IMG_FONT; g.fillText("あなたに最も近いキャラクター", 60, 150);
  g.fillStyle = rgbCss(dark); g.font = "700 96px " + IMG_FONT; g.fillText(r.name, 60, 262);
  g.font = "700 36px " + IMG_FONT; g.fillText(r.unit, 60, 322);
  g.fillStyle = "#6f8f9e"; g.font = "400 26px " + IMG_FONT; g.fillText(r.note.length > 36 ? r.note.slice(0, 35) + "…" : r.note, 60, 384);
  AXIS_ORDER.forEach((ax, i) => {
    const v = r.user[ax], pct = Math.round(Math.max(v, 100 - v)), y = 438 + i * 44;
    g.fillStyle = "#426b80"; g.font = "700 26px " + IMG_FONT; g.fillText(POLES[ax][v >= 50 ? 0 : 1], 60, y + 20);
    g.fillStyle = "#edf4f5"; g.beginPath(); g.roundRect(160, y, 700, 22, 11); g.fill();
    g.fillStyle = r.col; g.beginPath(); g.roundRect(160, y, 700 * pct / 100, 22, 11); g.fill();
  });
  g.fillStyle = rgbCss(dark); g.font = "700 30px " + IMG_FONT; g.textAlign = "right"; g.fillText("#ENST性格診断", W - 60, H - 40);
  g.textAlign = "left"; g.fillStyle = "#8aa0ab"; g.font = "400 18px " + IMG_FONT; g.fillText("非公式のファンメイド診断 ©Happy Elements K.K", 60, H - 40);
  return new Promise(res => cv.toBlob(res, "image/png"));
}
$("shareImg").addEventListener("click", async () => {
  const btn = $("shareImg"), old = btn.textContent;
  const blob = await makeResultImage();
  const file = new File([blob], "enst-shindan.png", {type: "image/png"});
  const text = shareText() + "\n" + shareLink();
  if (navigator.canShare && navigator.canShare({files: [file]})){
    try { await navigator.share({files: [file], text}); return; } catch(e){ if (e && e.name === "AbortError") return; }
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "enst-shindan.png";
  document.body.appendChild(a); a.click(); a.remove();
  btn.textContent = "画像を保存しました"; setTimeout(() => { btn.textContent = old; }, 2500);
});
