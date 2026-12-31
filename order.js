// リアクティブ Web アプリの画面。コードと動きは order-code.js にある。
"use strict";
{
const KEY = "order-v1", NAMES = ["聞きに行く", "知らせてもらう", "切れたときに備える"], GUESTS = 200, LIMIT = 20;
const FIX = [[["ページを開いたときに、続けて3回聞く", "three", "3回とも、開いた直後に聞いています。料理ができるのは5分後なので、返事は3回とも「調理中」でした。"],
  ["60秒おきに聞く", "sec60", "画面は変わりました。でも、できてから40秒たっています。あと少しずれていたら、1分近く待たせます。"],
  ["3秒おきに聞く", "sec3", ""]],
 [["聞く間隔を、60秒に延ばす", "sec60", "回数は減りました。でも、料理ができてから40秒も気付けません。課題1で困ったことが、また起きています。"],
  ["聞く間隔を、0.1秒に縮める", "sec01", "早く気付けますが、聞く回数は30倍に増えました。サーバーは、もっと苦しくなります。"],
  ["サーバーとつないだままにして、できたら知らせてもらう", "push", ""]],
 [["切れたときに「電波が切れました」と出す", "notice", "切れたことは分かります。でも、つながり直した後も「できました」は出ません。"],
  ["つながったら、いつも「できました」と出す", "guess", "ページを開いてすぐ、まだ調理中なのに「できました」と出ました。サーバーに確かめずに決めつけると、間違った案内になります。"],
  ["つながるたびに、いまの状態をサーバーに聞く", "ask", ""]]];
const WHY = [[["お店のサーバーが止まっているから", 0, "ページを開いたときは「調理中」と返事が来ました。サーバーは動いています。"],
  ["ページを開いたときに1回聞いただけだから", 1, "そのとおりです。この書き方では、聞いたときにだけ返事が来ます。後で変わっても、画面には伝わりません。"],
  ["12番の料理が、まだできていないから", 0, "「お店」の帯を見てください。12:05:20 に、できています。"]],
 [["お店の料理が遅いから", 0, "料理ができる時間と、聞く回数は関係ありません。3秒おきに、必ず聞いています。"],
  ["何も変わっていないときも、聞き続けているから", 1, "そのとおりです。返事のほとんどは、前と同じ「調理中」でした。"],
  ["1回の返事の文字が多すぎるから", 0, "返事は「調理中」のような短い文字です。多いのは、文字ではなく回数です。"]],
 [["電波が戻っても、つながり直していないから", 0, "「通信」の線を見てください。12:06:20 に、つながり直しています。"],
  ["つながり直したとき、番号を伝えていないから", 0, "socket.on(\"connect\", …) の中で、つながるたびに番号を伝えています。"],
  ["切れている間に送られた知らせは、後から届かないから", 1, "そのとおりです。12:05:20 の知らせは、切れている間に送られて、それで終わりでした。"]]];
const STEPS = ["10分間 動かす", "原因を考える", "直し方を選ぶ", "もう一度動かして確かめる"];
const STORY = ["フードコートで、12番の料理を頼みました。できたら、手元の画面が「できました」に変わるはずでした。ところが、ずっと「調理中」のままです。料理は冷めてしまいました。",
  "3秒おきに聞く画面が好評で、お客さんが200人になりました。すると、お店のサーバーが重くなりました。このサーバーが楽に答えられるのは、1秒に20回までです。",
  "知らせてもらう画面に変えました。ところが、エレベーターに乗ったお客さんから「できたのに、出なかった」と言われました。電波が少しの間、切れていたのです。"];
const AFTER = [["12:05:20 に料理ができても、画面は「調理中」のままでした。", 0], ["すぐに気付けますが、200人分では1秒に約67回も聞かれています。", 0], ["電波が戻っても、画面は「調理中」のままでした。", 0]];
const DONE = ["1秒ほどで気付けました。このように、決まった間隔で聞きに行く方法を、<b>ポーリング</b>と呼びます。作りが簡単なので、天気予報のように、少し遅れても困らないものに向いています。",
  "聞く回数は1人1回になり、できたらすぐに変わりました。つないだままにする仕組みを <b>WebSocket</b>（ウェブソケット）と呼びます。変化が届いたら画面を変える、このような作り方が<b>リアクティブ</b>です。",
  "電波が戻った 12:06:20 に、すぐ「できました」が出ました。知らせてもらう方法は、切れている間の知らせを受け取れません。「変化は知らせてもらう」「つながったら、いまの状態を聞く」の2つを組み合わせます。"];
const HINTS = [["「通信」の青い線は、サーバーに聞いたときの印です。いつ聞いているでしょう。", "ページを開いた後も、聞く必要があります。setInterval は「決まった時間ごとに、くり返す」という命令です。", "間隔が長いほど、気付くのが遅くなります。温かい料理なら、何秒まで待てるでしょう。"],
  ["200回聞いて、役に立った返事は何回だったでしょう。", "間隔を変えると、「回数」か「遅れ」の片方が悪くなります。聞きに行くこと自体を、やめられないでしょうか。", "変わったことを最初に知るのは、お店のサーバーです。"],
  ["「通信」の線が切れている間に、「お店」で何が起きたかを見ます。", "connect は、最初につながったときだけでなく、つながり直したときにも動きます。", "分からないときは、決めつけずに、知っている相手に聞きます。"]];
const FIRST = ["once", "sec3", "push"];
const start = i => ({ step: 0, code: FIRST[i], ran: 0, msg: "", ok: 0 });
let s = loadState(KEY, { v: 1, now: 0, hint: [0, 0, 0], done: [0, 0, 0], m: [0, 1, 2].map(start) });
const cur = () => s.m[s.now], RESULT = {}, slot = () => cur().code + (s.now === 2 ? "-cut" : "");
let moving = false;

const pos = t => (t / END * 100).toFixed(2) + "%";
const clock = t => { const n = Math.floor(t / 1000); return `12:${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`; };
const block = (from, to, cls, text) => `<span class="${cls}" style="left:${pos(from)};width:${pos(to - from)}">${text}</span>`;
const lane = (name, html, cls = "") => `<div class="lane"><b>${name}</b><div class="track ${cls}">${html}</div></div>`;
function timeline(r) {
  let screen = "", net = "";
  if (r) {
    const parts = r.shown.filter((x, i) => !i || x.text !== r.shown[i - 1].text);
    screen = parts.map((x, i) => block(x.t, i + 1 < parts.length ? parts[i + 1].t : END, x.text === "調理中" ? "cook" : x.text !== "できました" ? "lost" : x.t < READY ? "wrong" : "good", x.text)).join("");
    const line = (a, b) => `<u style="left:${pos(a)};width:${pos(b - a)}"></u>`;
    if (r.linked) net += r.cut ? line(0, CUT[0]) + line(CUT[1], END) : line(0, END);
    // 図の幅より細かい印は、1秒に1本までにまとめる
    net += [...new Set(r.asked.map(t => Math.floor(t / 1000) * 1000))].map(t => `<i style="left:${pos(t)}"></i>`).join("") + r.told.map(t => `<em style="left:${pos(t)}"></em>`).join("");
  }
  const cut = s.now === 2 ? lane("電波", block(0, CUT[0], "good", "ある") + block(CUT[0], CUT[1], "lost", "なし") + block(CUT[1], END, "good", "ある")) : "";
  return `<div id="time" class="${moving ? "go" : ""}">${lane("お店（12番）", block(0, READY, "cook", "調理中") + block(READY, END, "good", "できました"))}${cut}${lane("手元の画面", screen)}${lane("通信", net, "net")}
<div class="lane end"><b></b><div class="scale"><span>12:00</span><span>12:05</span><span>12:10</span></div></div>
<p class="key">通信の見方：青い縦の線は「聞いた」（何回も聞くと、線がくっついて見えます）${s.now || cur().code === "push" ? "、横の線は「つながっている」、オレンジの丸は「知らせが届いた」" : ""}</p></div>`;
}
function numbers(r) {
  const box = (name, value, cls = "") => `<div class="${r ? cls : ""}"><dt>${name}</dt><dd>${r ? value : "―"}</dd></div>`;
  const late = r && r.seen !== null ? r.seen - READY : null, slow = late === null || late > 10000;
  const wait = r && (r.early !== null ? "間違った案内" : late === null ? "気付けない" : late < 1000 ? "1秒未満" : Math.floor(late / 1000) + "秒");
  // 電波が戻るまでの遅れは、直しようがないので悪い印にしない
  const bad = r && (r.early !== null || (s.now === 2 ? late === null : slow));
  if (s.now !== 1) return `<dl class="nums">${box("「できました」の表示", r && (r.early !== null ? clock(r.early) : r.seen === null ? "出なかった" : clock(r.seen)), bad ? "n" : "y")}${box("できてからの遅れ", wait, bad ? "n" : "y")}${box("サーバーに聞いた", r && r.asked.length + "回")}</dl>`;
  const all = r && r.asked.length * GUESTS, rate = r && all / (END / 1000);
  return `<dl class="nums">${box("できてからの遅れ", wait, bad ? "n" : "y")}${box("聞いた回数（200人分）", r && all.toLocaleString("ja-JP") + "回", rate > LIMIT ? "n" : "y")}${box("1秒あたり（20回まで）", r && (rate < 1 ? "1回未満" : "約" + Math.round(rate).toLocaleString("ja-JP") + "回"), rate > LIMIT ? "n" : "y")}</dl>`;
}
function bench() {
  const m = cur(), r = m.ran ? RESULT[slot()] : null, base = codeOf(FIRST[s.now]);
  $("bench").innerHTML = `<div class="bar"><button type="button" class="main" id="run">10分間 動かす</button></div>${timeline(r)}${numbers(r)}
<div class="files"><button type="button" aria-pressed="true">main.js</button></div><div id="code" class="code" tabindex="0">${codeHtml(codeOf(m.code), t => t && !base.includes(t))}</div>`;
}
const finish = (text, next) => `<div class="fb ok" role="status"><b>この課題は完了です。</b>${text}</div>${next < 3 ? `<button type="button" class="main" data-task="${next}">次の課題へ</button>` : '<a class="button main" href="index.html">体験ラボの一覧へ</a>'}`;
function task() {
  const t = s.now, m = cur(), pick = list => optionsHtml(list.map(x => x[0]), "pick");
  const ask = ["画面が変わらなかったのは、なぜでしょう。", "聞かれる回数がこんなに多いのは、なぜでしょう。", "電波が戻ったのに出ないのは、なぜでしょう。"][t];
  $("task").innerHTML = `<h2>課題${t + 1}　${NAMES[t]}</h2><p class="story">${STORY[t]}</p>` + (s.done[t] ? finish(DONE[t], t + 1)
    : stepsHtml(STEPS, m.step, messageHtml(m) + ["<p>右の「10分間 動かす」を押します。10分間を早送りで動かし、帯の図にします。</p>", `<p>${ask}</p>${pick(WHY[t])}`, pick(FIX[t]), "<p>コードが書き換わりました。もう一度「10分間 動かす」を押します。</p>"][m.step])
      + hintsHtml(HINTS[t], s.hint[t]));
}
function draw() { $("tabs").innerHTML = tabsHtml(NAMES, s.now, i => s.done[i]); task(); bench(); moving = false; saveState(KEY, s); }
const say = (m, ok, msg, step) => { m.ok = ok; m.msg = msg; if (step !== undefined) m.step = step; };
function ran() {
  const m = cur(); m.ran = 1; moving = true; if (s.done[s.now]) return;
  if (m.step === 0) say(m, AFTER[s.now][1], AFTER[s.now][0], 1);
  else if (m.step === 3) {
    const note = FIX[s.now].find(f => f[1] === m.code)[2];
    // 悪い直し方なら、困ることを伝えて選び直しへ戻す
    if (note) say(m, 0, note + "別の直し方も試しましょう。", 2); else s.done[s.now] = 1;
  }
}
function picked(i) {
  const m = cur();
  if (m.step === 1) { const w = WHY[s.now][i]; return say(m, w[1], w[2], w[1] ? 2 : 1); }
  m.code = FIX[s.now][i][1]; m.ran = 0; say(m, 0, "", 3);
}
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.task) { s.now = Number(d.task); draw(); scrollTo(0, 0); return; }
  if (b.id === "hint") s.hint[s.now]++;
  else if (b.id === "run") ran();
  else if (d.pick) picked(Number(d.pick));
  else return;
  draw(); if (b.id) $(b.id)?.focus({ preventScroll: true });
});
// 使う動きを先に全部計算してから、画面を出す
(async () => {
  for (const key of ["once", "three", "sec60", "sec3", "sec01", "push"]) RESULT[key] = await simulate(key, false);
  for (const key of ["push", "notice", "guess", "ask"]) RESULT[key + "-cut"] = await simulate(key, true);
  draw();
})();
}
