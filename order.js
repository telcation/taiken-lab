// リアクティブ Web アプリの画面。コードと動きは order-code.js にある。
"use strict";
{
const KEY = "order-v1", NAMES = ["聞きに行く", "知らせてもらう", "切れたときに備える", "名前を安全に出す"], GUESTS = 200, LIMIT = 20;
const FIX = [[["ページを開いたときに、続けて3回聞く", "three", "3回とも、開いた直後に聞いています。料理ができるのは5分後なので、返事は3回とも「調理中」でした。"],
  ["60秒おきに聞く", "sec60", "画面は変わりました。でも、できてから40秒たっています。あと少しずれていたら、1分近く待たせます。"],
  ["3秒おきに聞く", "sec3", ""]],
 [["聞く間隔を、60秒に延ばす", "sec60", "回数は減りました。でも、料理ができてから40秒も気付けません。課題1で困ったことが、また起きています。"],
  ["聞く間隔を、0.1秒に縮める", "sec01", "早く気付けますが、聞く回数は30倍に増えました。サーバーは、もっと苦しくなります。"],
  ["サーバーとつないだままにして、できたら知らせてもらう", "push", ""]],
 [["切れたときに「電波が切れました」と出す", "notice", "切れたことは分かります。でも、つながり直した後も「できました」は出ません。"],
  ["つながったら、いつも「できました」と出す", "guess", "ページを開いてすぐ、まだ調理中なのに「できました」と出ました。サーバーに確かめずに決めつけると、間違った案内になります。"],
  ["つながるたびに、いまの状態をサーバーに聞く", "ask", ""]],
 [["名前から <h1> を消す", "tag", "「全品無料」は大きく出なくなりました。でも、<button> と書いた人のボタンは、まだ出ています。HTML のタグはたくさんあるので、1つずつ消しても追いつきません。"],
  ["名前から < を全部消す", "strip", "タグは動かなくなりました。でも、いたずらをしていない「たろう<3」さんの名前まで「たろう3」に変わりました。"],
  ["innerHTML を textContent に変える", "text", ""]]];
const WHY = [[["お店のサーバーが止まっているから", 0, "ページを開いたときは「調理中」と返事が来ました。サーバーは動いています。"],
  ["ページを開いたときに1回聞いただけだから", 1, "そのとおりです。この書き方では、聞いたときにだけ返事が来ます。後で変わっても、画面には伝わりません。"],
  ["12番の料理が、まだできていないから", 0, "「お店」の帯を見てください。12:05:20 に、できています。"]],
 [["お店の料理が遅いから", 0, "料理ができる時間と、聞く回数は関係ありません。3秒おきに、必ず聞いています。"],
  ["何も変わっていないときも、聞き続けているから", 1, "そのとおりです。返事のほとんどは、前と同じ「調理中」でした。"],
  ["1回の返事の文字が多すぎるから", 0, "返事は「調理中」のような短い文字です。多いのは、文字ではなく回数です。"]],
 [["電波が戻っても、つながり直していないから", 0, "「通信」の線を見てください。12:06:20 に、つながり直しています。"],
  ["つながり直したとき、番号を伝えていないから", 0, "socket.on(\"connect\", …) の中で、つながるたびに番号を伝えています。"],
  ["切れている間に送られた知らせは、後から届かないから", 1, "そのとおりです。12:05:20 の知らせは、切れている間に送られて、それで終わりでした。"]],
 [["名前が長すぎるから", 0, "長さは関係ありません。<h1> は、大きな見出しにする HTML のタグです。"],
  ["お店の画面が壊れているから", 0, "「さくら」さんは、正しく出ています。画面は壊れていません。"],
  ["innerHTML が、名前を HTML として読んだから", 1, "そのとおりです。innerHTML に入れた文字は、ただの文字ではなく、HTML の命令として読まれます。"]]];
const STEPS = ["10分間 動かす", "原因を考える", "直し方を選ぶ", "もう一度動かして確かめる"];
const STEPS4 = ["4人を呼び出す", "原因を考える", "直し方を選ぶ", "もう一度、4人を呼び出す"];
const STORY = ["フードコートで、12番の料理を頼みました。できたら、手元の画面が「できました」に変わるはずでした。ところが、ずっと「調理中」のままです。料理は冷めてしまいました。",
  "3秒おきに聞く画面が好評で、お客さんが200人になりました。すると、お店のサーバーが重くなりました。このサーバーが楽に答えられるのは、1秒に20回までです。",
  "知らせてもらう画面に変えました。ところが、エレベーターに乗ったお客さんから「できたのに、出なかった」と言われました。電波が少しの間、切れていたのです。",
  "注文のときに名前を入れてもらい、お店の大きな画面で呼ぶことにしました。ある日、画面に大きく「全品無料」と出て、お店は大混乱になりました。名前の欄に、HTML を書いた人がいたのです。"];
const AFTER = [["12:05:20 に料理ができても、画面は「調理中」のままでした。", 0], ["すぐに気付けますが、200人分では1秒に約67回も聞かれています。", 0], ["電波が戻っても、画面は「調理中」のままでした。", 0], ["「全品無料」が大きく出て、押せるボタンまで出ました。どちらも、名前の欄に書かれた文字です。", 0]];
const DONE = ["1秒ほどで気付けました。このように、決まった間隔で聞きに行く方法を、<b>ポーリング</b>と呼びます。作りが簡単なので、天気予報のように、少し遅れても困らないものに向いています。",
  "聞く回数は1人1回になり、できたらすぐに変わりました。つないだままにする仕組みを <b>WebSocket</b>（ウェブソケット）と呼びます。変化が届いたら画面を変える、このような作り方が<b>リアクティブ</b>です。",
  "電波が戻った 12:06:20 に、すぐ「できました」が出ました。知らせてもらう方法は、切れている間の知らせを受け取れません。「変化は知らせてもらう」「つながったら、いまの状態を聞く」の2つを組み合わせます。",
  "4人とも、書いたとおりの文字で出ました。人が入力した文字は、textContent で出します。HTML として読ませると、見た目を変えられるだけでなく、ほかの人のブラウザでプログラムを動かされることもあります。この攻撃を <b>XSS</b>（クロスサイトスクリプティング）と呼びます。ほかの人のサイトやアプリで試してはいけません。"];
const HINTS = [["「通信」の青い線は、サーバーに聞いたときの印です。いつ聞いているでしょう。", "ページを開いた後も、聞く必要があります。setInterval は「決まった時間ごとに、くり返す」という命令です。", "間隔が長いほど、気付くのが遅くなります。温かい料理なら、何秒まで待てるでしょう。"],
  ["200回聞いて、役に立った返事は何回だったでしょう。", "間隔を変えると、「回数」か「遅れ」の片方が悪くなります。聞きに行くこと自体を、やめられないでしょうか。", "変わったことを最初に知るのは、お店のサーバーです。"],
  ["「通信」の線が切れている間に、「お店」で何が起きたかを見ます。", "connect は、最初につながったときだけでなく、つながり直したときにも動きます。", "分からないときは、決めつけずに、知っている相手に聞きます。"],
  ["名前の欄に書かれた文字と、画面に出たものを見比べます。", "main.js の中で、名前を画面に入れているのはどの行でしょう。", "名前を消したり変えたりせずに、「ただの文字」として出す方法を選びます。"]];
const FIRST = ["once", "sec3", "push", "html"];
const start = i => ({ step: 0, code: FIRST[i], ran: 0, msg: "", ok: 0 });
let s = loadState(KEY, { v: 2, now: 0, hint: [0, 0, 0, 0], done: [0, 0, 0, 0], m: [0, 1, 2, 3].map(start), called: [] });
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
// 課題4の見本。枠の中ではスクリプトが動かないようにしてある
function board() {
  $("bench").innerHTML = `<p>押すと、その名前のお客さんを呼び出します。（${s.called.length}/4 人）</p><div class="names">${GUEST_NAMES.map((n, i) => `<button type="button" id="name-${i}" data-name="${i}" ${s.called.includes(i) ? "disabled" : ""}>${esc(n)}</button>`).join("")}</div>
<p><b>お店の大きな画面</b></p><iframe id="board" title="お店の大きな画面の見本" sandbox="allow-same-origin"></iframe>
<div class="files"><button type="button" aria-pressed="true">main.js</button></div><div id="code" class="code" tabindex="0">${codeHtml(codeOf(cur().code), t => t && !codeOf("html").includes(t))}</div>`;
  const f = $("board"), { code } = cur(), picks = [...s.called];
  f.addEventListener("load", () => callNames(code, f.contentDocument, picks));
  f.srcdoc = '<!doctype html><html lang="ja"><style>body{margin:12px 16px;font:bold 22px/1.4 "BIZ UDPGothic","Yu Gothic UI",Meiryo,sans-serif;color:#10223a}p{margin:0 0 8px}h1{margin:0;font-size:48px;color:#b3190f}button{font:inherit}</style><div id="list"></div>';
}
function bench() {
  if (s.now === 3) return board();
  const m = cur(), r = m.ran ? RESULT[slot()] : null, base = codeOf(FIRST[s.now]);
  $("bench").innerHTML = `<div class="bar"><button type="button" class="main" id="run">10分間 動かす</button></div>${timeline(r)}${numbers(r)}
<div class="files"><button type="button" aria-pressed="true">main.js</button></div><div id="code" class="code" tabindex="0">${codeHtml(codeOf(m.code), t => t && !base.includes(t))}</div>`;
}
const finish = (text, next) => `<div class="fb ok" role="status"><b>この課題は完了です。</b>${text}</div>${next < 4 ? `<button type="button" class="main" data-task="${next}">次の課題へ</button>` : '<a class="button main" href="index.html">体験ラボの一覧へ</a>'}`;
function task() {
  const t = s.now, m = cur(), pick = list => optionsHtml(list.map(x => x[0]), "pick");
  const ask = ["画面が変わらなかったのは、なぜでしょう。", "聞かれる回数がこんなに多いのは、なぜでしょう。", "電波が戻ったのに出ないのは、なぜでしょう。", "名前が大きな見出しになったのは、なぜでしょう。"][t];
  $("task").innerHTML = `<h2>課題${t + 1}　${NAMES[t]}</h2><p class="story">${STORY[t]}</p>` + (s.done[t] ? finish(DONE[t], t + 1)
    : stepsHtml(t === 3 ? STEPS4 : STEPS, m.step, messageHtml(m) + [t === 3 ? "<p>右の4つの名前を全部押して、お店の画面に何が出るかを見ます。</p>" : "<p>右の「10分間 動かす」を押します。10分間を早送りで動かし、帯の図にします。</p>", `<p>${ask}</p>${pick(WHY[t])}`, pick(FIX[t]), t === 3 ? "<p>コードが書き換わりました。右の4つの名前を、もう一度全部押します。</p>" : "<p>コードが書き換わりました。もう一度「10分間 動かす」を押します。</p>"][m.step])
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
  m.code = FIX[s.now][i][1]; m.ran = 0; if (s.now === 3) s.called = []; say(m, 0, "", 3);
}
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.task) { s.now = Number(d.task); draw(); scrollTo(0, 0); return; }
  if (b.id === "hint") s.hint[s.now]++;
  else if (b.id === "run") ran();
  else if (d.name) { s.called.push(Number(d.name)); if (s.called.length === 4) ran(); }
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
