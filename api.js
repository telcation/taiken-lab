// API 連携の画面。コードと動きは api-code.js にある。
"use strict";
{
const KEY = "api-v1", NAMES = ["返事から値を取り出す", "断られた理由を見分ける", "返事が来なくても止めない"];
const READ_FIX = [['data.get("minutes", 0)　（なければ 0 にする）', "zero", "エラーは消えました。でも、4分後のバスが「あと0分」と出ています。エラーを消しただけで、値は取り出せていません。"],
  ['data["buses"]["minutes"]', "list", "buses の中身は、バスが2台並んだリストです。何番目のバスかを書いていないので、エラーになりました。"],
  ['data["buses"][1]["minutes"]', "second", "エラーは消えましたが、12分後のバスが出ています。リストの番号は 0 から数えるので、[1] は2台目です。"],
  ['data["buses"][0]["minutes"]', "first", ""]];
const ACTS = ["鍵が正しいかを確かめる", "停留所の番号が正しいかを確かめる", "少し待ってから聞く"];
const QUIZ = [[401, 0, "401 は「あなたがだれか確かめられない」という返事です。待っても、番号を直しても変わりません。"],
  [404, 1, "404 は「頼まれたものが見つからない」という返事です。鍵は合っています。"],
  [429, 2, "429 は「短い間に、頼まれた回数が多すぎる」という返事です。鍵も番号も合っています。"]];
const STATUS_FIX = [["失敗したら、「エラーです」と表示する", "error", "「バスはありません」という間違った案内は消えました。でも、3つとも同じ表示なので、店の人は何を直せばよいか分かりません。"],
  ["失敗したら、成功するまですぐに聞き直す", "retry", "鍵や番号が違うときは、何回聞いても成功しません。429 のときは、聞くほど回数が増えます。表示板は固まり、相手のサーバーにも迷惑がかかります。"],
  ["番号ごとに、することが分かる文を表示する", "split", ""]];
const WHY = [["ナポリタンの行を、書き忘れているから", 0, "コードを見ると、おすすめの行は先に作っています。10:00 には表示されていました。"],
  ["バスの返事を待ったまま、先へ進めないから", 1, "そのとおりです。返事が来るまで next_bus が終わらないので、board も終わりません。"],
  ["鍵が間違っているから", 0, "鍵が違うときは、すぐに 401 の返事が来ます。今回は、返事そのものが来ていません。"]];
const BOARD_FIX = [["待つ時間を3秒までにする（timeout=3）", "timeout", "3秒で待つのをやめました。でも、そのときに起きるエラーを受け止めていないので、プログラムが止まり、おすすめも消えました。"],
  ["3秒でやめて、前に出した時刻をそのまま出す", "last", "表示は出ましたが、10:10 の「あと4分」は 10:00 に聞いた古い時刻です。そのバスは 10:04 に出ています。お客さんは古いと気付けません。"],
  ["3秒でやめて、「いま分かりません」と出す", "tell", ""]];
const HINTS = [["「返ってきた返事」で、minutes がどこにあるかを探します。", "minutes は、いちばん外側にはありません。buses の [ ] の中に、バスが1台ずつ { } で並んでいます。", "外側から順に「buses」「何番目か」「minutes」と書きます。リストの番号は 0 から数えます。"],
  ["番号（ステータスコード）を見ます。200 は成功で、400 番台は「頼み方に問題がある」という返事です。", "右の「番号」と「送ったもの」を見比べます。いつもどおりのときと、どこが違うでしょう。", "失敗の理由によって、することが違います。表示を読んだ人が、次に動けるかを考えます。"],
  ["10:10 の表示板で、バスと関係のない行も消えていることに注目します。", "requests.get は、timeout を書かないと、返事が来るまで待ち続けることがあります。", "よい直し方は、「長く待たない」「おすすめは出す」「間違った時刻を出さない」の3つがそろっています。"]];
let s = loadState(KEY, { v: 1, now: 0, hint: [0, 0, 0], done: [0, 0, 0], a: { step: 0, code: "bug", ran: 0, msg: "", ok: 0 },
  b: { step: 0, code: "none", seen: [], last: "", quiz: 0, msg: "", ok: 0 }, c: { step: 0, code: "forever", ran: 0, msg: "", ok: 0 } });
const cur = () => [s.a, s.b, s.c][s.now];

const flow = list => `<ol class="flow">${list.map(([a, b, c]) => `<li class="${c || ""}"><b>${a}</b>${b}</li>`).join("")}</ol>`;
const sign = (lines, note = "") => `<div class="sign">${lines ? lines.map(l => `<p>${esc(l)}</p>`).join("") : `<p class="off">${note}</p>`}</div>`;
const sent = (stop, key) => `<section><h3>送ったもの（リクエスト）</h3><p><b>宛先</b>GET https://bus.example.com/arrivals</p><p><b>知りたい停留所</b>stop=${stop}</p><p><b>鍵</b>X-API-Key: ${key}</p></section>`;
const number = c => `<b class="${c === 200 ? "good" : "bad"}">${c}</b>（${REASON[c]}）`;
function bench() {
  const m = cur(); let html, name = "board.py", lines, base;
  if (s.now === 0) {
    const r = m.ran && runRead(m.code);
    html = flow([["表示板のプログラム", r ? (r.error ? "値を取り出せず止まった" : "値を取り出した") : "まだ動いていない", r && (r.error ? "ng" : "on")], ["バス案内サーバー", r ? "返事を返した" : "頼まれるのを待っている", r && "on"], ["店の表示板", r ? (r.error ? "表示できない" : "表示した") : "まだ何も出ていない", r && (r.error ? "ng" : "on")]])
      + `<div class="bar"><button type="button" class="main" id="ask">バスの時刻を聞く</button></div>`
      + sign(r && !r.error ? [r.text] : null, r ? "エラーで止まりました" : "まだ何も出ていません")
      + (r && r.error ? `<p class="err"><b>エラー</b>　<code>${esc(r.error)}</code></p>` : "")
      + `<div class="boxes">${r ? sent(STOP, BUS_KEY) : "<section><h3>送ったもの（リクエスト）</h3><p>まだ送っていません。</p></section>"}<section><h3>返ってきた返事</h3>${r ? `<p><b>番号</b>${number(200)}</p><b class="cap">中身（JSON という書き方）</b><pre tabindex="0">${esc(REPLY_TEXT.join("\n"))}</pre>` : "<p>まだ来ていません。</p>"}</section></div>`;
    lines = READ[m.code]; base = READ.bug;
  } else if (s.now === 1) {
    const c = CASES[m.last], text = c && runStatus(m.code, m.last), stuck = c && text === null;
    html = `<p>押すと、表示板がバス案内サーバーに聞きます。（${m.seen.length}/4 通り試した）</p><div class="cases">${Object.entries(CASES).map(([k, v]) => `<button type="button" id="case-${k}" data-case="${k}" aria-pressed="${m.last === k}">${v.name}${m.seen.includes(k) ? "　✓" : ""}</button>`).join("")}</div>`
      + sign(c && !stuck ? [text] : null, stuck ? "固まったまま動きません" : "まだ何も出ていません")
      + `<div class="boxes">${c ? sent(c.stop === STOP ? c.stop : `<mark>${c.stop}</mark>`, c.key === BUS_KEY ? c.key : `<mark>${c.key}</mark>`) : "<section><h3>送ったもの（リクエスト）</h3><p>まだ送っていません。</p></section>"}<section><h3>返ってきた返事</h3>${c ? `<p><b>番号（ステータスコード）</b>${c.times ? `1〜3回目　${number(200)}<br>4回目　${number(429)}` : number(c.code)}</p>${stuck ? `<p class="bad">すぐに聞き直して、${c.code} が何度も返り続けています。</p>` : ""}` : "<p>まだ来ていません。</p>"}</section></div>`
      + "<p>正しい鍵は renshu-bus-1234、市役所前の停留所は 1024 番です。聞けるのは、10秒に3回までです。</p>";
    lines = STATUS[m.code]; base = STATUS.none;
  } else {
    const r = m.ran ? runBoard(m.code) : null;
    html = `<div class="bar"><button type="button" class="main" id="run">10:00 と 10:10 に動かす</button></div><div class="boxes">${[0, 1].map(i => { const b = r && r[i];
      return `<section><h3>${i ? "10:10　サーバーから返事が来ない" : "10:00　いつもどおり"}</h3>${sign(b && b.lines, !b ? "まだ何も出ていません" : b.error ? "エラーで止まりました" : "何も出ません")}<p>${b ? b.wait : "まだ動かしていません。"}</p>${b && b.error ? `<p class="err"><b>エラー</b>　<code>${b.error}</code>（時間切れ）</p>` : ""}</section>`; }).join("")}</div>`;
    lines = BOARD[m.code]; base = BOARD.forever;
  }
  $("bench").innerHTML = html + `<div class="files"><button type="button" aria-pressed="true">${name}</button></div><div id="code" class="code" tabindex="0">${codeHtml(lines, t => t && !base.includes(t))}</div>`;
}
const finish = (text, next) => `<div class="fb ok" role="status"><b>この課題は完了です。</b>${text}</div>${next ? `<button type="button" class="main" data-task="${next}">次の課題へ</button>` : '<a class="button main" href="index.html">体験ラボの一覧へ</a>'}`;
function task() {
  const t = s.now, m = cur(), pick = list => optionsHtml(list.map(x => x[0]), "pick"); let html = `<h2>課題${t + 1}　${NAMES[t]}</h2>`;
  if (t === 0) {
    html += '<p class="story">喫茶店の表示板に「次のバスは あと何分」と出します。時刻は、バス会社のサーバーに聞きます。このように、ほかのサービスに決まった形で頼み、返事をもらう窓口を <b>API</b> と呼びます。</p>';
    html += s.done[0] ? finish("4分後のバスが出ました。API の返事は、先に中身の形を見てから、外側から順に取り出します。", 1)
      : stepsHtml(["聞いて、返事を見る", "取り出し方を選ぶ", "もう一度聞いて確かめる"], m.step, messageHtml(m) + ["<p>右の「バスの時刻を聞く」を押します。</p>", `<p>次に来る3番のバスの minutes（あと何分）を取り出します。どう書けばよいでしょう。</p>${pick(READ_FIX)}`, "<p>コードが書き換わりました。もう一度「バスの時刻を聞く」を押します。</p>"][m.step]);
  } else if (t === 1) {
    html += '<p class="story">表示板に「バスはありません」と出たので、お客さんはタクシーで帰りました。ところが、バスは来ていました。サーバーに断られたときも、同じ文を出していたのです。</p>';
    html += s.done[1] ? finish("失敗の理由ごとに、次にすることが分かる表示になりました。API の返事は、中身を読む前に番号を確かめます。", 2)
      : stepsHtml(["4通りの聞き方を試す", "番号の意味を考える", "直し方を選ぶ", "4通りとも、もう一度試す"], m.step, messageHtml(m) + ["<p>右の4つのボタンを全部押して、返ってくる番号と表示板の文を見ます。</p>", `<p><b>${QUIZ[m.quiz][0]}</b> が返ってきました。まず、何をすればよいでしょう。（${m.quiz + 1}/3）</p>${optionsHtml(ACTS, "act")}`, pick(STATUS_FIX), "<p>コードが書き換わりました。右の4つのボタンを、もう一度全部押します。</p>"][m.step]);
  } else {
    html += '<p class="story">10:10 に、バス会社のサーバーの調子が悪くなりました。すると、バスだけでなく「今日のおすすめ」まで、表示板から消えてしまいました。</p>';
    html += s.done[2] ? finish("バスの時刻が分からなくても、おすすめは出ています。相手のサーバーは、いつか必ず止まります。「待つ時間を決める」「止まっても続けられる部分は続ける」「分からないことは、分からないと伝える」の3つが大切です。")
      : stepsHtml(["動かして、何が起きるかを見る", "原因を考える", "直し方を選ぶ", "もう一度動かして確かめる"], m.step, messageHtml(m) + ["<p>右の「10:00 と 10:10 に動かす」を押します。</p>", `<p>おすすめまで消えたのは、なぜでしょう。</p>${pick(WHY)}`, pick(BOARD_FIX), "<p>コードが書き換わりました。もう一度「10:00 と 10:10 に動かす」を押します。</p>"][m.step]);
  }
  $("task").innerHTML = html + (s.done[t] ? "" : hintsHtml(HINTS[t], s.hint[t]));
}
function draw() { $("tabs").innerHTML = tabsHtml(NAMES, s.now, i => s.done[i]); task(); bench(); saveState(KEY, s); }
const say = (m, ok, msg, step) => { m.ok = ok; m.msg = msg; if (step !== undefined) m.step = step; };
// 直した後に動かしたとき。悪い直し方なら、困ることを伝えて選び直しへ戻す
function judge(m, list, back) {
  const note = list.find(f => f[1] === m.code)[2];
  if (note) say(m, 0, note + "別の直し方も試しましょう。", back); else s.done[s.now] = 1;
}
function ran() {
  const m = cur(); if (s.done[s.now]) return;
  if (s.now === 0) {
    if (m.step === 0) say(m, 1, "返事は来ましたが、表示板は止まりました。KeyError は「その名前の値が、そこにはない」という意味です。", 1);
    else if (m.step === 2) judge(m, READ_FIX, 1);
  } else if (s.now === 1) {
    if (m.seen.length < 4) return;
    if (m.step === 0) say(m, 1, "断られた3つは番号が違うのに、表示板はどれも「バスはありません」でした。", 1);
    else if (m.step === 3) judge(m, STATUS_FIX, 2);
  } else if (m.step === 0) say(m, 1, "10:10 は、おすすめの行も出ていません。", 1);
  else if (m.step === 3) judge(m, BOARD_FIX, 2);
}
function picked(i) {
  const m = cur();
  if (s.now === 2 && m.step === 1) return say(m, WHY[i][1], WHY[i][2], WHY[i][1] ? 2 : 1);
  m.code = [READ_FIX, STATUS_FIX, BOARD_FIX][s.now][i][1];
  m.ran = 0; if (m.seen) { m.seen = []; m.last = ""; } say(m, 0, "", m.step + 1);
}
function acted(i) {
  const m = s.b, [, right, text] = QUIZ[m.quiz];
  if (i !== right) return say(m, 0, "それでは直りません。" + ["鍵を間違えたとき", "番号を間違えたとき", "続けて聞いたとき"][m.quiz] + "の番号です。右のボタンでもう一度見てみましょう。");
  if (m.quiz < 2) { m.quiz++; say(m, 1, text); } else say(m, 1, text, 2);
}
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset, m = cur();
  if (d.task) { s.now = Number(d.task); draw(); scrollTo(0, 0); return; }
  if (b.id === "hint") s.hint[s.now]++;
  else if (b.id === "ask" || b.id === "run") { m.ran = 1; ran(); }
  else if (d.case) { m.last = d.case; if (!m.seen.includes(d.case)) m.seen.push(d.case); ran(); }
  else if (d.pick) picked(Number(d.pick));
  else if (d.act) acted(Number(d.act));
  else return;
  draw(); if (b.id) $(b.id)?.focus({ preventScroll: true });
});
draw();
}
