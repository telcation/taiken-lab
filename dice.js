// サイコロ対決の画面
"use strict";
{
const KEY = "dice-v1", MAX = 5;
const NAMES = ["人数を増やす", "だれの仕事？", "新しい参加者を足す"];
const DUTIES = [["自分の名前を覚えておく", "Player"], ["出た目を覚えておく", "Player"], ["勝った回数を覚えておく", "Player"], ["全員に振らせて、勝った人を決める", "DiceGame"], ["参加者の一覧を持っておく", "DiceGame"]];
const WHY = [["サイコロの目が大きいから", 0, "目の大きさは、コードの行数とは関係ありません。"],
  ["参加者1人ごとに、変数と if をコピーして書いているから", 1, "正解です。書き方B は「参加者」を1つのクラスにまとめたので、人数の数字を変えるだけで済みます。"],
  ["書き方A には for 文がないから", 0, "書き方A にも for 文はあります。勝負を3回くり返す所です。"]];
const ADD = [["Player の roll を、1なら振り直すように変える", "parent", "「ねばり屋」だけでなく、全員の 1 が減ってしまいました。Player は全員が使うクラスなので、直すと全員に影響します。"],
  ["DiceGame で名前を調べ、「ねばり屋」なら振り直す", "name", "動きは正しくなりました。でも、特別な参加者が増えるたびに、進行役の中に if が増えていきます。もっと分けやすい方法を探しましょう。"],
  ["Player を受け継ぐ RetryPlayer を作る", "child", "good"]];
const HINTS = [["CPU を1人増やしてから、コードの緑色の行を数えてみましょう。", "書き方A では、cpu1・cpu2 のように、同じ形の行が人数分あります。"],
  ["「1人ずつ違うもの」は、参加者が自分で持っています。", "「全員のことが分からないとできない仕事」は、進行役がします。"],
  ["extends は「受け継ぐ」という意味です。もとのクラスを変えずに、違う所だけを書けます。", "グラフで、ほかの人の割合が変わっていないかも見てください。"]];
const fresh = () => ({ v: 1, now: 0, n: 1, prev: 1, hint: [0, 0, 0], done: [0, 0, 0], a: { step: 0, guess: "", msg: "", ok: 0 }, b: { pick: ["", "", "", "", ""], judged: 0 }, c: { step: 0, extra: "", msg: "", ok: 0, stat: null } });
let s = loadState(KEY, fresh()), view = s.now ? "B" : "A", hands = [], wins = [];

const extra = () => s.now === 2 ? s.c.extra : "";
const names = () => ["あなた", ...Array.from({ length: s.n }, (_, i) => "CPU" + (i + 1)), ...(extra() ? ["ねばり屋"] : [])];
const die = () => Math.floor(Math.random() * 6) + 1;
const throwFor = name => { let d = die(); if (d === 1 && (extra() === "parent" || (extra() && name === "ねばり屋"))) d = die(); return d; };
const DOTS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const dieSvg = d => `<svg viewBox="0 0 100 100" role="img" aria-label="${d ? d + "の目" : "まだ振っていない"}"><rect x="6" y="6" width="88" height="88" rx="18" fill="#fff"/>${d ? DOTS[d].map(p => `<circle cx="${27 + (p % 3) * 23}" cy="${27 + Math.floor(p / 3) * 23}" r="${d === 1 ? 13 : 9}" fill="${d === 1 ? "#d5261a" : "#10223a"}"/>`).join("") : ""}</svg>`;

function drawTable() {
  const list = names(), max = Math.max(0, ...hands);
  $("dice").innerHTML = list.map((n, i) => `<div class="${hands[i] && hands[i] === max ? "win" : ""}"><b>${n}</b>${dieSvg(hands[i])}${wins[i] || 0}勝</div>`).join("");
  $("say").textContent = hands.length ? list.filter((_, i) => hands[i] === max).join("・") + " の勝ち！" : "いちばん大きい目を出した人の勝ちです。";
  $("less").disabled = s.n <= 1; $("more").disabled = s.n >= MAX;
}
function drawCode() {
  const make = v => v === "A" ? k => codeA(k) : k => codeB(k, extra());
  const after = make(view)(s.n), before = s.now === 2 ? codeB(s.n) : make(view)(s.prev), marks = changedLines(before, after);
  $("files").innerHTML = (s.now === 0 ? [["A", "書き方A　1か所に全部"], ["B", "書き方B　役割で分ける"]] : [["B", "書き方B　役割で分ける"]]).map(([k, n]) => `<button type="button" data-view="${k}" aria-pressed="${view === k}">${n}</button>`).join("");
  $("code").innerHTML = codeHtml(after, (t, i) => marks.has(i));
  let html = "";
  if (s.now === 0 && s.a.step > 1 && s.n > 1) {
    const a = changedLines(codeA(s.n - 1), codeA(s.n)).size, b = changedLines(codeB(s.n - 1), codeB(s.n)).size;
    html = `<div class="compare"><h3>CPUを ${s.n - 1}人から ${s.n}人にするときに変える行</h3><div><b>書き方A</b><i style="--w:${a * 13}%">${a}行</i></div><div class="b"><b>書き方B</b><i style="--w:${b * 13}%">${b}行</i></div><p>最初に書く量は、書き方B のほうが多くなります（いまは A が ${codeA(s.n).length}行、B が ${codeB(s.n).length}行）。差が出るのは、後から変えるときです。</p></div>`;
  } else if (s.now === 2 && s.c.stat) {
    html = `<div class="compare"><h3>1000回振って、1が出た割合</h3>${s.c.stat.map(([n, p]) => `<div class="${n === "ねばり屋" ? "" : "b"}"><b>${n}</b><i style="--w:${p * 4}%">${p.toFixed(1)}%</i></div>`).join("")}<p>ふつうのサイコロでは約16.7%、1回振り直すと約2.8%になります。</p></div>`;
  }
  $("compare").innerHTML = html;
}
function showMark() { const r = $("code").querySelector(".added"); $("code").scrollTop = r ? r.offsetTop - 120 : 0; }

function task() {
  const t = s.now; let html = `<h2>課題${t + 1}　${NAMES[t]}</h2>`;
  if (t === 0) {
    const a = s.a;
    html += `<p class="story">同じゲームを、2つの書き方で作りました。CPU（コンピューターの参加者）を増やすと、直す量はどう違うでしょう。</p>`
      + stepsHtml(["予想する", "CPUを増やす", "理由を考える"], a.step, messageHtml(a) + [
        `<p>書き方A で CPU を1人増やすとき、足す行は何行くらいでしょう。右のコードを見て予想します。</p>${optionsHtml(["1行", "3行", "6行"], "guess")}`,
        `<p>あなたの予想は <b>${a.guess}</b> です。右の「CPUを増やす」を押してください。</p>`,
        `<p>緑色が、変わった行です。書き方B にも切り替えて見比べてください。なぜ書き方A は、変える行が多いのでしょう。</p>${optionsHtml(WHY.map(w => w[0]), "why")}`][a.step]);
  } else if (t === 1) {
    const b = s.b;
    html += `<p class="story">書き方B では、仕事をクラスに分けています。Player は参加者1人、DiceGame は進行役です。それぞれの仕事は、どちらに任せるとよいでしょう。</p>`
      + DUTIES.map(([text, ans], i) => `<div class="duty"><span>${text}</span><div class="bar">${["Player", "DiceGame"].map(k => `<button type="button" data-duty="${i}" data-to="${k}" aria-pressed="${b.pick[i] === k}">${k}</button>`).join("")}${b.judged && b.pick[i] ? (b.pick[i] === ans ? '<span class="r">正解</span>' : '<span class="x">もう一度</span>') : ""}</div></div>`).join("")
      + (s.done[1] ? "" : `<p style="margin-top:14px"><button type="button" class="main" id="judge" ${b.pick.every(Boolean) ? "" : "disabled"}>答え合わせ</button></p>`);
  } else {
    const c = s.c;
    html += `<p class="story">「ねばり屋」という参加者を足します。1が出たら、1回だけ振り直します。ほかの人のルールは変えません。</p>`;
    if (!s.done[2]) html += stepsHtml(["直し方を選ぶ", "1000回振って確かめる"], c.step, messageHtml(c) + [optionsHtml(ADD.map(x => x[0]), "add"),
      `<p>コードが書き換わりました。緑色の行を見てから、確かめます。</p><div class="bar"><button type="button" class="main" id="many">1000回振る</button></div>`][c.step]);
  }
  if (s.done[t]) html += `<div class="fb ok"><b>この課題は完了です。</b>${["「同じ形のもの」を1つのクラスにまとめると、増やすときに変える所が少なくなります。",
    "自分のことは自分で覚え、全体のことは進行役が見ます。役割が分かれていると、直す場所をすぐに見つけられます。",
    "ねばり屋だけ 1 が減り、ほかの人は変わりません。もとの Player を変えずに、違う所だけを書けました。これを継承といいます。"][t]}</div>`
    + (t < 2 ? `<button type="button" class="main" data-task="${t + 1}">次の課題へ</button>` : '<a class="button main" href="index.html">体験ラボの一覧へ</a>');
  else html += hintsHtml(HINTS[t], s.hint[t]);
  $("task").innerHTML = html;
}
function draw() { $("tabs").innerHTML = tabsHtml(NAMES, s.now, i => s.done[i]); task(); drawTable(); drawCode(); saveState(KEY, s); }
function people(n) { s.prev = s.n; s.n = n; s.c.stat = null; hands = []; wins = []; }

$("roll").onclick = () => { hands = names().map(throwFor); const max = Math.max(...hands); hands.forEach((h, i) => { if (h === max) wins[i] = (wins[i] || 0) + 1; }); drawTable(); };
$("more").onclick = () => { people(s.n + 1); if (s.now === 0 && s.a.step === 1) { s.a.step = 2; s.a.ok = 1; s.a.msg = s.a.guess === "6行" ? "予想どおり、6行でした。" : `予想は${s.a.guess}でしたが、6行でした。`; } draw(); showMark(); };
$("less").onclick = () => { people(s.n - 1); draw(); };
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.task) { s.now = Number(d.task); view = s.now ? "B" : "A"; s.prev = s.n; hands = []; wins = []; draw(); $("code").scrollTop = 0; scrollTo(0, 0); }
  else if (d.view) { view = d.view; drawCode(); showMark(); }
  else if (d.guess) { s.a.guess = b.textContent; s.a.step = 1; if (s.n >= MAX) people(1); draw(); }
  else if (d.why) { const [, ok, msg] = WHY[d.why]; s.a.ok = ok; s.a.msg = msg; if (ok) { s.a.step = 3; s.done[0] = 1; } draw(); }
  else if (d.duty) { s.b.pick[d.duty] = d.to; s.b.judged = 0; draw(); }
  else if (b.id === "judge") { s.b.judged = 1; if (DUTIES.every(([, a], i) => s.b.pick[i] === a)) s.done[1] = 1; draw(); }
  else if (d.add) { Object.assign(s.c, { extra: ADD[d.add][1], step: 1, msg: "", stat: null }); hands = []; wins = []; draw(); showMark(); }
  else if (b.id === "many") {
    s.c.stat = names().map(n => { let one = 0; for (let i = 0; i < 1000; i++) if (throwFor(n) === 1) one++; return [n, one / 10]; });
    const note = ADD.find(x => x[1] === s.c.extra)[2];
    if (note === "good") { s.done[2] = 1; s.c.step = 2; } else { s.c.step = 0; s.c.ok = 0; s.c.msg = note; }
    draw();
  }
  else if (b.id === "hint") { s.hint[s.now]++; draw(); }
});
draw();
}
