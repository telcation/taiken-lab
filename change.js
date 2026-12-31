// 要件・仕様変更の画面。Java のコードと動きは change-code.js にある
"use strict";
{
const KEY = "change-v1", NAMES = ["依頼を確かめる", "影響する場所を探す", "また変わったときに直す"];
const MAIL = ["お年寄りの入館料を安くしてください。4月1日から始めます。よろしくお願いします。",
  "60歳から、1500円でお願いします。4月1日から始めます。",
  "すみません、会議で「65歳から」に変わりました。1500円はそのままです。来年は、高校生の料金も作るかもしれません。"];
const STORY = ["あなたは、水族館のシステムの担当です。館長から、変更の依頼が届きました。",
  "館長に確かめて、内容が決まりました。次は、どのファイルを直すかを調べます。料金の書いてある場所が、1つとは限りません。",
  "3つのファイルを直して、ほっとしたところに、また館長からメールが届きました。始まる前に変わることは、仕事ではよくあります。"];
const FIRST = [["「65歳以上は 1500円」だと考えて、すぐに作り始める", 0, "3日かけて作り、館長に見せました。返事は「60歳からのつもりでした。ポスターも印刷しました」。作り直しです。自分の「ふつう」と、相手の「ふつう」は違います。"],
  ["「あいまいなので、できません」と断る", 0, "館長は困ってしまいました。足りないことは、聞けば決まります。"],
  ["決まっていないことを、館長に聞く", 1, "作る前なら、聞くだけで済みます。次は、何を聞くかを決めます。"]];
const ASKS = [["何歳から安くするか", 1], ["いつから始めるか", 0, "始める日は、メールに「4月1日から」と書いてあります。もう一度メールを読みましょう。"], ["いくらにするか", 1],
  ["いまの、おとなの料金はいくらか", 0, "おとなの料金は、右の料金表にあります。自分で調べられることは、先に調べます。"], ["どのファイルを直せばよいか", 0, "館長は、プログラムの中身を知りません。直すファイルは、自分で調べます。"]];
const EXAMPLES = [[12, 1000], [13, 2000], [59, 2000], [60, 1500], [61, 1500]];
const FIX = [["「60」を、すべてのファイルでまとめて「65」に置き換える", "all", "入館料はそろいました。ところが、駐車場の「60」は年齢ではなく、1時間の60分でした。60分停めた人が 0円になっています。"],
  ["3つのファイルの「60」を、1つずつ「65」に直す", "each", "全部合っていて、間違いではありません。ただ、来年の高校生の料金でも、また3つを探して直します。1つ忘れると、課題2と同じことが起きます。"],
  ["料金の決まりを1つのファイルにまとめて、そこを「65」にする", "one", ""]];
const REPORT = [["「直しました」", 0, "何がどう変わったのか、館長には分かりません。"],
  ["「Price.java を作り、of メソッドにまとめました」", 0, "館長は、プログラムの言葉を知りません。知りたいのは、お客さんの料金がどうなるかです。"],
  ["「65歳から 1500円にしました。60〜64歳の方は 2000円に戻ります。駐車料金は変わりません」", 1, ""]];
const STEPS = [["最初にすることを選ぶ", "館長に聞くことを選ぶ", "返事を、例にして確かめる"], ["いまの動きを確かめる", "直すファイルを探して選ぶ", "動かして、結果をくらべる"], ["いまの動きを確かめる", "直し方を選ぶ", "もう一度動かして確かめる", "館長への報告を選ぶ"]];
const DONE = ["「60歳から」に60歳が入ることも、例で確かめました。この表を館長に見せて「これで合っています」と言ってもらえば、作る人と頼む人の考えがそろいます。このように、何を作るかを確かめて決めた内容を<b>要件</b>と呼びます。",
  "3つとも、同じ料金になりました。変更の影響を受ける場所を<b>影響範囲</b>と呼びます。同じ決まりでも、「&lt; 13」と「&lt;= 12」のように書き方が違うことがあるので、言葉を変えて何度か探します。",
  "決まりが1か所になったので、来年の高校生の料金も、Price.java だけを直せば済みます。変えていない駐車場やショーも、いっしょに確かめました。前からある動きが壊れていないかの確認を、<b>回帰テスト</b>と呼びます。"];
const HINTS = [["メールに書いてあることと、書いていないことを分けてみましょう。", "聞くのは、館長にしか決められないことだけです。2つあります。", "「60歳から」は、60歳の人も入ります。12歳と13歳の料金は、いままでどおりです。"],
  ["まず「13」で検索します。見つかった13が、どれも年齢とは限りません。", "書き方が違うと、「13」では見つかりません。「1000」や「age」でも検索してみましょう。", "入館料を使う場所は3つです。券売機のほかに、お客さんに渡すものと、水族館の中で使うものがあります。"],
  ["同じ「60」でも、意味が違うことがあります。Parking.java を読んでみましょう。", "館長のメールの、最後の文も読みましょう。変更は、これで終わりではなさそうです。", "報告は、読む人が知りたいことを、読む人の言葉で書きます。"]];
const AGES = [[10, 12, 13, 59, 60, 75], [12, 13, 59, 60, 64, 65]];
const m0 = () => ({ step: 0, msg: "", ok: 0 });
let s = loadState(KEY, { v: 1, now: 0, hint: [0, 0, 0], done: [0, 0, 0], m: [m0(), { ...m0(), files: [], word: "", ran: 0 }, { ...m0(), plan: "before", ran: 0 }], asks: [], ex: ["", "", "", "", ""], exRan: 0 });
let view = "TicketMachine";
const cur = () => s.m[s.now];
const say = (m, ok, msg, step) => { m.ok = ok; m.msg = msg; if (step !== undefined) m.step = step; };
const mail = i => `<div class="mail"><h3>館長からのメール${i === 1 ? "（返事）" : ""}</h3><p>${MAIL[i]}</p></div>`;
const feeTable = '<table class="sheet"><caption>いまの料金表</caption><thead><tr><th>年齢</th><th>入館料</th></tr></thead><tbody><tr><td>12歳以下</td><td>1000円</td></tr><tr><td>13歳以上</td><td>2000円</td></tr></tbody></table>';

// いま画面に出ているコードの版
const now2 = () => Object.fromEntries(FILES.map(f => [f, s.m[1].step === 2 || s.done[1] ? (s.m[1].files.includes(f) ? "n60" : "old") : "old"]));
const plan = () => s.now === 1 ? now2() : PLANS[s.m[2].plan];
const base = () => s.now === 1 ? versions("old") : PLANS.before;
const from = () => s.now === 1 ? (cur().step === 2 ? 60 : 999) : s.m[2].plan === "before" ? 60 : 65;
const want = age => age < 13 ? 1000 : age >= from() ? 1500 : 2000;
// 動かした結果を行にする
function results(p) {
  const rows = AGES[s.now - 1].map(age => ({ name: age + "歳", want: want(age), got: [RUN.TicketMachine(p.TicketMachine, age), Number(RUN.Receipt(p.Receipt, age).match(/\d+/)[0]), RUN.SalesReport(p.SalesReport, [age])] }));
  const others = [["駐車場　60分", "300円", RUN.Parking(p.Parking, 60) + "円"], ["駐車場　180分", "900円", RUN.Parking(p.Parking, 180) + "円"], ["ショーの案内　10時", "次は 13時のイルカショー", RUN.ShowGuide(p.ShowGuide, 10)]];
  return { rows, others, ok: rows.every(r => r.got.every(g => g === r.want)) && others.every(o => o[1] === o[2]) };
}
function resultHtml(p) {
  const r = results(p), cell = (got, ok, w) => `<td class="${ok ? "y" : "n"}">${got}${ok ? "" : `<small>正しくは ${w}</small>`}</td>`;
  return `<table class="sheet fees"><caption>入館料（1人分）</caption><thead><tr><th>お客さん</th><th>券売機</th><th>領収書</th><th>売上</th></tr></thead><tbody>${r.rows.map(x => `<tr><td>${x.name}</td>${x.got.map(g => cell(g + "円", g === x.want, x.want + "円")).join("")}</tr>`).join("")}</tbody></table>
<table class="sheet"><caption>変えていないはずの動き</caption><tbody>${r.others.map(([n, w, g]) => `<tr><td>${n}</td>${cell(g, w === g, w)}</tr>`).join("")}</tbody></table>`;
}
function codeBox() {
  const p = plan(), b = base(), names = Object.keys(p).filter(f => p[f]); if (!names.includes(view)) view = "TicketMachine";
  const old = b[view] ? SOURCE[view](b[view]) : [], lines = SOURCE[view](p[view]);
  return `<div class="files">${names.map(f => `<button type="button" id="v-${f}" data-view="${f}" aria-pressed="${f === view}">${f}.java</button>`).join("")}</div><div id="code" class="code" tabindex="0">${codeHtml([`// ◆ ${view}.java（${LABELS[view]}）`, ...lines], t => t && !t.startsWith("// ◆") && !old.includes(t)).replace(/<span class="no">(\d+)</g, (x, n) => `<span class="no">${n - 1}<`)}</div>`;
}
function searchBox() {
  const w = s.m[1].word, hits = w ? FILES.flatMap(f => SOURCE[f]("old").map((t, i) => [f, i + 1, t.trim()]).filter(h => h[2].includes(w))) : [];
  const files = new Set(hits.map(h => h[0])).size, mark = t => t.split(w).map(esc).join(`<mark>${esc(w)}</mark>`);
  return `<h3>全部のファイルから検索する</h3><form id="find"><label for="word">探す言葉<input id="word" value="${esc(w)}" autocomplete="off" maxlength="30"></label><button id="go">検索</button></form>
<div class="bar">${["13", "1000", "age"].map(t => `<button type="button" id="w-${t}" data-word="${t}">「${t}」で検索</button>`).join("")}</div>
<div class="hits" id="hits" role="status">${!w ? "<p>検索すると、ここに結果が出ます。</p>" : `<p><b>「${esc(w)}」：${hits.length ? `${files}つのファイルに ${hits.length}行` : "見つかりません"}</b></p>` + hits.map(([f, n, t], i) => `${i && hits[i - 1][0] === f ? "" : `<div class="row two file"><span class="no"></span><span class="tx">${f}.java</span></div>`}<div class="row two"><span class="no">${n}</span><span class="tx">${mark(t)}</span></div>`).join("")}</div>`;
}
function examples() {
  const bad = s.exRan ? EXAMPLES.map(([, f], i) => Number(s.ex[i]) !== f) : [], fixed = s.done[0];
  return `<form id="ex"><table class="sheet"><caption>変更の後の料金（例）</caption><thead><tr><th>お客さん</th><th>入館料</th></tr></thead><tbody>${EXAMPLES.map(([a], i) => `<tr><td><label for="ex-${i}">${a}歳</label></td><td class="${bad[i] ? "n" : fixed ? "y" : ""}">${fixed ? EXAMPLES[i][1] + "円" : `<select id="ex-${i}" data-ex="${i}"><option value="">選んでください</option>${[1000, 1500, 2000].map(y => `<option value="${y}" ${s.ex[i] === String(y) ? "selected" : ""}>${y}円</option>`).join("")}</select>${bad[i] ? "<small>もう一度考えましょう</small>" : ""}`}</td></tr>`).join("")}</tbody></table>${fixed ? "" : '<button class="main" id="check">例を確かめる</button>'}</form>`;
}
function bench() {
  const m = cur(); let html;
  if (s.now === 0) html = mail(0) + (m.step === 2 || s.done[0] ? mail(1) + examples() : "") + feeTable;
  else {
    const r = m.ran ? resultHtml(plan()) : "<p>まだ動かしていません。</p>";
    html = mail(s.now) + (s.now === 1 && m.step === 1 ? searchBox() + codeBox() : `<div class="bar"><button type="button" class="main" id="run">動かして確かめる</button></div>${r}`
      + (s.now === 2 && m.ran && m.plan !== "before" ? `<p class="next-cost">次に料金を変えるとき、直すファイル：<b>${m.plan === "one" ? "1つ" : "3つ"}</b></p>` : "") + codeBox());
  }
  $("bench").innerHTML = html;
}
const ticks = (list, on, name) => `<ul class="tick">${list.map(([v, t]) => `<li><label><input type="checkbox" id="${name}-${v}" data-${name}="${v}" ${on.includes(v) ? "checked" : ""}>${t}</label></li>`).join("")}</ul>`;
function body(t, m) {
  const pick = list => optionsHtml(list.map(x => x[0]), "pick");
  if (t === 0) return [`<p>右のメールを読みます。最初に、何をしますか。</p>${pick(FIRST)}`,
    `<p>メールだけでは決められず、館長にしか分からないことを、全部選びます。</p>${ticks(ASKS.map((a, i) => [i, a[0]]), s.asks, "ask")}<button type="button" class="main" id="send" ${s.asks.length ? "" : "disabled"}>館長に聞く</button>`,
    "<p>返事が来ました。言葉だけだと、思い違いが残ることがあります。右の表に、お客さんの年齢ごとの料金を入れて確かめます。</p>"][m.step];
  if (t === 1) return ["<p>変える前に、いまの動きを見ておきます。右の「動かして確かめる」を押します。</p>",
    `<p>右の検索とコードを使って、料金の変更で直すファイルを全部選びます。</p>${ticks(FILES.map(f => [f, `${LABELS[f]}<br>${f}.java`]), m.files, "file")}<button type="button" class="main" id="apply" ${m.files.length ? "" : "disabled"}>選んだファイルを直す</button>`,
    m.ran ? '<p>右の表の赤い所を見てから、選び直します。</p><button type="button" class="main" id="back">ファイルを選び直す</button>' : "<p>選んだファイルに、60歳からの料金を足しました。右の「動かして確かめる」を押します。</p>"][m.step];
  return ["<p>課題2で直したコードです。右の「動かして確かめる」を押します。</p>", pick(FIX), "<p>コードが書き換わりました。右の「動かして確かめる」を押します。</p>", `<p>館長には、どのように報告しますか。</p>${pick(REPORT)}`][m.step];
}
function task() {
  const t = s.now, m = cur();
  $("task").innerHTML = `<h2>課題${t + 1}　${NAMES[t]}</h2><p class="story">${STORY[t]}</p>` + (s.done[t]
    ? `<div class="fb ok" role="status"><b>この課題は完了です。</b>${DONE[t]}</div>${t < 2 ? `<button type="button" class="main" data-task="${t + 1}">次の課題へ</button>` : '<a class="button main" href="index.html">体験ラボの一覧へ</a>'}`
    : stepsHtml(STEPS[t], m.step, messageHtml(m) + body(t, m)) + hintsHtml(HINTS[t], s.hint[t]));
}
function draw() { $("tabs").innerHTML = tabsHtml(NAMES, s.now, i => s.done[i]); task(); bench(); saveState(KEY, s); }

function send() {
  const m = cur(), extra = s.asks.map(i => ASKS[i]).find(a => !a[1]), need = ASKS.filter((a, i) => a[1] && !s.asks.includes(i)).length;
  if (extra) say(m, 0, extra[2]);
  else if (need) say(m, 0, "まだ聞くことがあります。その返事だけで、料金表を書けるでしょうか。");
  else say(m, 1, "館長にしか決められない2つを聞きました。", 2);
}
function check() {
  const m = cur(); s.exRan = 1;
  if (s.ex.includes("")) { s.exRan = 0; return say(m, 0, "まだ選んでいない年齢があります。"); }
  if (EXAMPLES.every(([, f], i) => Number(s.ex[i]) === f)) s.done[0] = 1;
  else say(m, 0, "合っていない年齢があります。料金表と、館長の返事を読み直しましょう。");
}
function apply() {
  const m = cur();
  if (m.files.includes("ShowGuide")) return say(m, 0, "ShowGuide.java の「13」は、年齢ではなく、ショーが始まる時刻です。直すと、案内が間違ってしまいます。");
  if (m.files.includes("Parking")) return say(m, 0, "Parking.java の「1000」は、入館料ではなく、駐車料金の1日の上限です。");
  m.ran = 0; view = m.files[0]; say(m, 1, "", 2);
}
function run() {
  const m = cur(); m.ran = 1; if (s.done[s.now]) return;
  if (s.now === 1) {
    if (m.step === 0) { m.ran = 0; return say(m, 1, "いまは、3つとも同じ料金です。12歳以下は 1000円、13歳以上は 2000円です。", 1); }
    if (results(plan()).ok) { s.done[1] = 1; return; }
    const miss = TARGETS.filter(f => !m.files.includes(f)).map(f => LABELS[f]);
    say(m, 0, `同じお客さんなのに、料金がそろっていません。${miss.join("と")}が、前の料金のままです。${miss.includes("領収書") ? "「1500円払ったのに、領収書が 2000円です」と、お客さんが受付に来ました。" : miss.includes("券売機") ? "60歳のお客さんに、券売機が 2000円と案内しました。" : "1日の終わりに、レジのお金と売上の数字が合いませんでした。"}`);
    return;
  }
  if (m.step === 0) say(m, 1, "60歳から 1500円で、全部そろっています。この結果を覚えておくと、直した後にくらべられます。", 1);
  else if (m.step === 2) {
    const note = FIX.find(f => f[1] === m.plan)[2];
    if (note) say(m, 0, note + "別の直し方も試しましょう。", 1); else say(m, 1, "全部合っています。最後に、館長へ知らせます。", 3);
  }
}
function picked(i) {
  const m = cur();
  if (s.now === 0) return say(m, FIRST[i][1], FIRST[i][2], FIRST[i][1] ? 1 : 0);
  if (m.step === 3) { if (REPORT[i][1]) s.done[2] = 1; else say(m, 0, REPORT[i][2]); return; }
  m.plan = FIX[i][1]; m.ran = 0; view = m.plan === "one" ? "Price" : m.plan === "all" ? "Parking" : "TicketMachine"; say(m, 0, "", 2);
}
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.task) { s.now = Number(d.task); view = "TicketMachine"; draw(); scrollTo(0, 0); return; }
  if (d.view) { view = d.view; bench(); }
  else {
    if (b.id === "hint") s.hint[s.now]++;
    else if (b.id === "run") run();
    else if (b.id === "send") send();
    else if (b.id === "apply") apply();
    else if (b.id === "back") { cur().ran = 0; say(cur(), 0, "", 1); }
    else if (d.word) s.m[1].word = d.word;
    else if (d.pick) picked(Number(d.pick));
    else return;
    draw();
  }
  if (b.id) $(b.id)?.focus({ preventScroll: true });
});
document.addEventListener("change", e => {
  const d = e.target.dataset, flip = (list, v) => list.includes(v) ? list.filter(x => x !== v) : [...list, v];
  if (d.ask) { s.asks = flip(s.asks, Number(d.ask)); $("send").disabled = !s.asks.length; }
  else if (d.file) { s.m[1].files = flip(s.m[1].files, d.file); $("apply").disabled = !s.m[1].files.length; }
  else if (d.ex) s.ex[d.ex] = e.target.value;
  else return;
  saveState(KEY, s);
});
document.addEventListener("submit", e => {
  e.preventDefault(); const id = e.target.id === "find" ? "word" : "check";
  if (id === "word") s.m[1].word = $("word").value.trim(); else check();
  draw(); $(id)?.focus({ preventScroll: true });
});
draw();
}
