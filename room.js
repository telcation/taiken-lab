// システム開発の画面。コードの動きと日数の計算は room-code.js にある
"use strict";
{
const KEY = "room-v1", NAMES = ["何を記録するかを決める", "つなぐと動かない", "作る順番を決める"];
const FLOW = ["1　要件定義", "2　設計", "3　実装", "4　テスト", "5　リリース・運用"], FLOW_ON = [[0, 1], [2, 3], [0, 1, 2, 3, 4]];
const STORY = ["公民館の部屋の予約を、紙のノートからアプリに変えます。まず、完成したアプリを触りましょう。その後で、作る前に戻ります。",
  "3人で部品を1つずつ作りました。どの部品も、テストは成功しています。ところが、3つをつなぐと、おかしなことが起きます。",
  "アプリを使い始める「開館日」は、4週間後です。働ける日は 20日です。何から作り、いつ職員に見せるかを決めます。"];
const STEPS = [["完成したアプリを触る", "記録する項目を選ぶ", "その項目で、1日動かす"], ["部品ごとにテストする", "つないでテストする", "食い違いを探す", "直し方を選ぶ", "もう一度テストする"], ["作る順番を決める", "見せる時期を決める", "4週間を進める", "ほかの仕事で考える"]];
const ITEMS = { room: "部屋", date: "日付", start: "はじまりの時刻", end: "おわりの時刻", group: "団体の名前", phone: "電話番号", birth: "代表者の生年月日", home: "代表者の住所" };
const GROUPS = { "歌の会": "000-0000-0001", "お茶の会": "000-0000-0002", "書道の会": "000-0000-0003" };
const TIMES = Array.from({ length: 17 }, (_, i) => `${9 + Math.floor(i / 2)}:${i % 2 ? "30" : "00"}`);
const CAUSE = [["画面の入力を、予約の形にする部品（form.py）", 1, "設計書では、時刻は「数」で渡します。form.py は「9:00」という文字のまま渡していました。作った人が、設計書を見ないでテストの答えも書いたので、部品のテストは成功していました。"],
  ["予約の重なりを調べる部品（check.py）", 0, "check.py は、数を受け取る前提で作ってあります。設計書のとおりです。check.py に何が渡されているかを見ましょう。"],
  ["予約を一覧に足す部品（ledger.py）", 0, "ledger.py は、受け取った予約をそのまま足すだけです。設計書とも合っています。"]];
const FIX = [["部品のテストを、もう一度全部動かす", "again", "コードを変えていないので、結果は同じです。部品のテストは、部品どうしの食い違いを見つけられません。"],
  ["つないだテストの「正しい答え」を、いまの結果に書き換える", "expect", "テストは全部成功になりました。でも、和室に2つの団体が来てしまいました。答えを変えても、間違いは残ります。"],
  ["check.py に「9:00 なら断る」を足す", "patch", "9:00 からの1つは直りましたが、9:30 は直っていません。空いている 9:00〜10:00 まで断るようになりました。"],
  ["form.py を、設計書のとおり「数」で渡すように直す", "fix", ""]];
const SHOW = [["毎週の終わりに、できた所まで見せる", "week"], ["全部できてから、最後に一度だけ見せる", "last"]];
const FIT = [["新しい店のアプリ。お客さんの反応を見ながら、毎月変えたい", 0, "途中で変えることが決まっている仕事です。小さく作って見せる進め方のほうが合います。"],
  ["古い計算システムの入れ替え。動きは細かい所まで決まっていて、途中で変わらない", 1, ""],
  ["町の相談アプリ。職員の希望が、まだまとまっていない", 0, "作る前に全部を決められません。見せながら決めていくほうが合います。"]];
const DONE = ["職員の困りごとを調べて、何が必要かを決めるのが<b>要件定義</b>です。それをもとに、記録する項目や画面を決めるのが<b>設計</b>です。使い道のない個人情報は、集めないことも大切です。",
  "部品を1つずつ確かめるのが<b>単体テスト</b>、つないで確かめるのが<b>結合テスト</b>、使う人の困りごとがなくなったかを全体で確かめるのが<b>総合テスト</b>です。今回の間違いは、単体テストでは見つかりませんでした。なお、form.py のテストの答えも直しましたが、これは設計書に合わせるためです。結果に合わせて書き換えるのとは違います。",
  "使い始めることを<b>リリース</b>、その後に見守って直し続けることを<b>運用・保守</b>と呼びます。決めた工程を順番に1回で進めるのが<b>ウォーターフォール</b>、小さく作って見せることを繰り返すのが<b>アジャイル</b>です。どちらが良いかは、仕事によって変わります。"];
const HINTS = [["ノートの困りごとを1つずつ読み、「何が分かれば防げたか」を考えます。", "10:00 から使う団体と、11:00 から使う団体は、重なるでしょうか。はじまりの時刻だけで決められますか。", "使い道を説明できない項目は、選びません。生年月日や住所は、どの困りごとに使いますか。"],
  ["右の設計書の「時刻」の行を読んで、部品のテストの「正しい答え」とくらべます。", "Python は、文字の「9:00」と「12:00」を、先頭の文字「9」と「1」でくらべます。", "直すのは、設計書と違っている部品です。"],
  ["その機能がないと、開館日に何が起きるかを考えましょう。写真や色がなくても、予約はできます。", "見せるのが遅いほど、その上にたくさん作った後なので、直す日数が増えます。", "先に「予約を入れる」を作ると、1週目の終わりに見てもらえます。"]];
const m0 = () => ({ step: 0, msg: "", ok: 0 });
const BOOKED = () => [{ room: "和室", start: "10:00", end: "12:00", group: "歌の会" }];
let s = loadState(KEY, { v: 1, now: 0, hint: [0, 0, 0], done: [0, 0, 0], m: [{ ...m0(), items: [], booked: BOOKED(), form: ["和室", "11:00", "13:00", "お茶の会"], note: "", added: 0, refused: 0 }, { ...m0(), plan: "before", ran: 0 }, { ...m0(), order: [], show: "", ran: 0 }] });
let view = "form";
const cur = () => s.m[s.now], say = (m, ok, msg, step) => { m.ok = ok; m.msg = msg; if (step !== undefined) m.step = step; };
const cell = (ok, text, want) => `<td class="${ok ? "y" : "n"}">${text}${ok || !want ? "" : `<small>正しい答え：${want}</small>`}</td>`;
const table = (caption, heads, rows) => `<table class="sheet"><caption>${caption}</caption><thead><tr>${heads.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table>`;
const note = '<div class="paper"><h3>職員のノート（困っていること）</h3><ol><li>同じ部屋に、2つの団体が来てしまった。</li><li>部屋に来た人が、どの団体なのか分からなかった。</li><li>雨もりで和室が使えなくなった日に、予約した人へ知らせられなかった。</li></ol></div>';
const choose = (id, label, list, on) => `<label for="f-${id}">${label}<select id="f-${id}" data-f="${id}">${list.map(t => `<option ${t === on ? "selected" : ""}>${t}</option>`).join("")}</select></label>`;

function appBox() {
  const m = s.m[0], [room, start, end, group] = m.form;
  return `<div class="app"><h3>公民館　部屋の予約（1月20日）</h3><div><form id="book">${choose(0, "部屋", ["和室", "会議室"], room)}${choose(3, "団体", Object.keys(GROUPS), group)}${choose(1, "はじまり", TIMES, start)}${choose(2, "おわり", TIMES, end)}<button class="main" id="reserve">予約する</button></form>
<div role="status">${m.note ? `<p class="fb ${m.note === OK ? "ok" : ""}">${m.note}</p>` : ""}</div>${table("今日の予約", ["部屋", "時間", "団体", "電話"], m.booked.map(b => `<tr><td>${b.room}</td><td>${b.start}〜${b.end}</td><td>${b.group}</td><td>${GROUPS[b.group]}</td></tr>`))}</div></div>`;
}
// 選んだ項目で1日動かす。行は [できごと, うまくいったか, 結果]
function dayRows(items) {
  const has = k => items.includes(k), song = { date: 20, room: "和室", start: 600, end: 720 };
  const c = other => clash(items, song, other), rows = [];
  const two = c({ date: 20, room: "和室", start: 660, end: 780 });
  rows.push(["和室に、歌の会（10:00〜12:00）の予約がある。お茶の会が、同じ日の 11:00〜13:00 を頼んだ", two, two ? "重なるので断った" : `${has("start") ? "はじまりの時刻が違うので" : "おわりの時刻が違うので"}受け付けた。11:00 に、2つの団体が来てしまった`]);
  const later = !c({ date: 20, room: "和室", start: 780, end: 900 });
  rows.push(["書道の会が、同じ日の 13:00〜15:00 に和室を頼んだ", later, later ? "時間が重ならないので受け付けた" : "何時の予約か分からず、空いている時間まで断った"]);
  const room = !c({ date: 20, room: "会議室", start: 600, end: 720 });
  rows.push(["書道の会が、同じ時間の会議室を頼んだ", room, room ? "部屋が違うので受け付けた" : "どの部屋の予約か分からず、空いている会議室まで断った"]);
  const date = !c({ date: 21, room: "和室", start: 600, end: 720 });
  rows.push(["書道の会が、次の日の和室を頼んだ", date, date ? "日付が違うので受け付けた" : "何日の予約か分からず、空いている日まで断った"]);
  rows.push(["10:00 に、和室へ人が来た", has("group"), has("group") ? "歌の会だと分かり、案内した" : "どの団体の予約か、分からなかった"]);
  rows.push(["和室が雨もりで使えなくなった", has("phone"), has("phone") ? "電話で知らせた" : "電話番号がなく、知らせられなかった"]);
  const extra = ["birth", "home"].filter(has).map(k => ITEMS[k]);
  rows.push(["名簿のあつかいを見直した", !extra.length, extra.length ? `${extra.join("と")}は、一度も使わなかった。もれたときの害だけが残る` : "使い道のない個人情報は、集めていない"]);
  return rows;
}
const dayBox = () => table("選んだ項目で、動かした結果", ["できごと", "結果"], dayRows(s.m[0].items).map(r => `<tr><td>${r[0]}</td>${cell(r[1], r[2])}</tr>`));
const designBox = () => table("できあがった設計（1つの予約に記録するもの）", ["項目", "例", "使い道"], [["部屋", "和室", "重なりを見つける"], ["日付", "1月20日", "重なりを見つける"], ["はじまりの時刻", "10:00", "重なりを見つける"], ["おわりの時刻", "12:00", "重なりを見つける"], ["団体の名前", "歌の会", "来た人を案内する"], ["電話番号", "000-0000-0001", "中止を知らせる"]].map(r => `<tr>${r.map(t => `<td>${t}</td>`).join("")}</tr>`));

const spec = '<div class="paper"><h3>設計書（部品どうしで渡すもの）</h3><ul><li><b>部屋</b>：文字。例「和室」</li><li><b>時刻</b>：0:00 から何分たったかの<b>数</b>。例：9:00 は 540、10:30 は 630</li></ul></div>';
function unitBox(p) {
  const f = RUN.form(p.form, "和室", "9:00", "11:00").start, show = v => typeof v === "string" ? `文字の「${v}」` : `数の ${v}`, b = [{ room: "和室", start: 600, end: 720 }];
  const c1 = RUN.check(p.check, b, { room: "和室", start: 540, end: 660 }), c2 = RUN.check(p.check, b, { room: "和室", start: 720, end: 780 }), n = RUN.ledger([], {});
  const want = p.form === "fix" ? 540 : "9:00", row = (file, what, w, g, ok) => `<tr><td><b>${file}</b>　${what}</td><td>${w}</td>${cell(ok, ok ? "成功" : "失敗：" + g)}</tr>`, free = v => v ? "空いている" : "重なる";
  return table("部品ごとのテスト", ["部品と、試すこと", "正しい答え", "結果"], [row("form.py", "9:00 からの予約を作り、はじまりの時刻を見る", show(want), show(f), f === want),
    row("check.py", "600〜720 がある所へ、540〜660", "重なる", free(c1), !c1), row("check.py", "600〜720 がある所へ、720〜780", "空いている", free(c2), c2), row("ledger.py", "空の一覧に、1つ足す", "1件", n + "件", n === 1)]);
}
function joinBox(p) {
  const got = joined(p), change = s.m[1].plan === "expect";
  return table("つないだテスト（和室に 10:00〜12:00 の予約がある）", ["入れる予約", "結果"], JOINED.map(([a, b, w], i) => { const want = change ? got[i] : w; return `<tr><td>${a}〜${b}</td>${cell(got[i] === want, got[i] + (change && w !== got[i] ? "<small>（正しい答えを書き換えた）</small>" : ""), want)}</tr>`; }));
}
function wholeBox(p) {
  const r = joined(p), two = r[1] === OK || r[3] === OK, wrong = r[2] === NG;
  return table("公民館で1日使ってみる", ["困りごと", "結果"], [`<tr><td>同じ部屋に、2つの団体が来ないか</td>${cell(!two, two ? "来てしまった" : "来なかった")}</tr>`, `<tr><td>空いている時間に、予約できるか</td>${cell(!wrong, wrong ? "断られた" : "予約できた")}</tr>`]);
}
function codeBox() {
  const p = PLANS[s.m[1].plan], src = (f, q) => SOURCE[f](q[f]), lines = src(view, p), old = src(view, PLANS.before);
  return `<div class="files">${FILES.map(f => `<button type="button" id="v-${f}" data-view="${f}" aria-pressed="${f === view}">${f}.py</button>`).join("")}</div><div id="code" class="code" tabindex="0">${codeHtml([`// ◆ ${view}.py（${LABELS[view]}）`, ...lines], t => t && !t.startsWith("// ◆") && !old.includes(t)).replace(/<span class="no">(\d+)</g, (x, n) => `<span class="no">${n - 1}<`)}</div>`;
}
function planBox() {
  const m = s.m[2], r = schedule(m.order, m.show), end = Math.max(25, Math.ceil(r.day / 5) * 5), pc = d => d / end * 100 + "%", n = end / 5;
  return `<h3>20日の進み方</h3><div class="plan" style="--w:${100 / n}%;--open:${pc(LIMIT)}"><div class="weeks"><b></b><div style="grid-template-columns:repeat(${n},1fr)">${Array.from({ length: n }, (_, i) => `<span>${i + 1}週</span>`).join("")}</div></div>
${r.bars.map(b => `<div class="lane"><span>${b.name}（${b.days}日）</span><div class="track"><i class="${r.late.includes(b.key) ? "late" : b.key === "fix" ? "fix" : ""}" style="left:${pc(b.from)};width:${pc(b.days)}"></i></div></div>`).join("")}<p class="openday">赤い線が開館日（20日目の終わり）</p></div>
${table("開館日のようす", ["確かめること", "結果"], [...MUST.map(k => `<tr><td>${JOBS[k].name}</td>${cell(!r.missing.includes(k), r.missing.includes(k) ? (m.order.includes(k) ? "間に合わなかった。" : "作っていない。") + MISS[k] : "使える")}</tr>`),
    `<tr><td>職員の思いと合っているか</td>${m.order.includes("book") ? cell(!r.late.includes("fix"), r.late.includes("fix") ? "違いが分かったが、直し終わらなかった" : `${r.seen}日目に見せて、${r.fixDays}日で直した`) : cell(false, "見せるものがなかった")}</tr>`])}`;
}
const MISS = { book: "紙のノートのまま、開館した", clash: "同じ部屋に、2つの団体が来た", list: "職員が、今日の予約を見られない", cancel: "中止になった部屋が、空かないままになった" };
const jobBox = () => table("作りたい機能の一覧", ["機能", "かかる日数", "先に要る機能"], Object.values(JOBS).map(j => `<tr><td>${j.name}</td><td>${j.days}日</td><td>${j.on ? JOBS[j.on].name : "なし"}</td></tr>`))
  + '<div class="paper"><h3>練習用の決めごと</h3><p>1人で、上から順に作ります。「予約を入れる」を職員に見せると、思い違いが1つ見つかります。直すには、「予約を入れる」に2日と、その上に作り終えた機能1つごとに2日かかります。</p></div>';

function bench() {
  const t = s.now, m = cur(), over = s.done[t]; let html;
  if (t === 0) html = over ? designBox() + dayBox() : m.step === 0 ? appBox() : note + (m.step === 2 ? dayBox() : "");
  else if (t === 1) {
    const p = PLANS[m.plan], run = word => `<div class="bar"><button type="button" class="main" id="run">${word}</button></div>`;
    html = over ? spec + unitBox(p) + joinBox(p) + wholeBox(p) + codeBox()
      : m.step === 0 ? run("部品ごとのテストを動かす") + codeBox()
      : m.step === 1 ? run("つないだテストを動かす") + unitBox(p) + codeBox()
      : m.step < 4 ? spec + joinBox(p) + unitBox(p) + codeBox()
      : m.ran ? wholeBox(p) + joinBox(p) + unitBox(p) + codeBox() : run("全部のテストを動かす") + codeBox();
  } else html = over || m.ran || m.step === 3 ? planBox() : jobBox();
  $("bench").innerHTML = html;
}
function body(t, m) {
  const pick = list => optionsHtml(list.map(x => x[0]), "pick");
  if (t === 0) return [`<p>右のアプリで、2つのことを試します。</p><ul class="checks"><li class="${m.refused ? "y" : "n"}"><b>${m.refused ? "できた" : "まだ"}</b>　重なる時間を予約して、断られる</li><li class="${m.added ? "y" : "n"}"><b>${m.added ? "できた" : "まだ"}</b>　空いている時間に予約する</li></ul>${m.refused && m.added ? '<button type="button" class="main" id="next">作る前に戻る</button>' : ""}`,
    `<p>ここからは、アプリがまだない時の話です。右のノートを読み、1つの予約に記録する項目を、全部選びます。</p><ul class="tick">${Object.entries(ITEMS).map(([k, t]) => `<li><label><input type="checkbox" id="i-${k}" data-item="${k}" ${m.items.includes(k) ? "checked" : ""}>${t}</label></li>`).join("")}</ul><button type="button" class="main" id="try" ${m.items.length ? "" : "disabled"}>この項目で1日動かす</button>`,
    '<p>右の表の赤い所を見てから、選び直します。</p><button type="button" class="main" id="back">項目を選び直す</button>'][m.step];
  if (t === 1) return ["<p>右の「部品ごとのテストを動かす」を押します。</p>", "<p>次は、3つの部品をつないだ reserve.py を試します。右の「つないだテストを動かす」を押します。</p>",
    `<p>右の設計書と、部品のテスト、コードをくらべます。設計書と違っているのは、どの部品ですか。</p>${pick(CAUSE)}`, `<p>どのように直しますか。</p>${pick(FIX)}`,
    m.ran ? '<p>右の表の結果を見てから、別の直し方を選びます。</p><button type="button" class="main" id="back">直し方を選び直す</button>' : "<p>右の「全部のテストを動かす」を押します。</p>"][m.step];
  return [`<p>作る順に押します。全部を選ばなくてもかまいません。</p><div class="opts">${Object.entries(JOBS).filter(([k]) => !m.order.includes(k)).map(([k, j]) => `<button type="button" id="j-${k}" data-job="${k}">${j.name}（${j.days}日）</button>`).join("")}</div>${m.order.length ? `<h3>作る順番（合計 ${m.order.reduce((n, k) => n + JOBS[k].days, 0)}日）</h3><ol class="order">${m.order.map(k => `<li>${JOBS[k].name}</li>`).join("")}</ol><div class="bar"><button type="button" id="undo">1つ戻す</button><button type="button" class="main" id="fixorder">この順番に決める</button></div>` : ""}`,
    `<p>できたものを、いつ職員に見せますか。</p>${pick(SHOW)}`,
    m.ran ? '<p>右の予定と、開館日のようすを見てから、選び直します。</p><button type="button" class="main" id="back">順番から選び直す</button>' : '<button type="button" class="main" id="go">4週間を進める</button>',
    `<p>次の3つの仕事のうち、「最初に全部を決めて、順番に1回で作る」進め方が合うのはどれですか。</p>${pick(FIT)}`][m.step];
}
function task() {
  const t = s.now, m = cur();
  $("task").innerHTML = `<h2>課題${t + 1}　${NAMES[t]}</h2><p class="story">${STORY[t]}</p>` + (s.done[t]
    ? `<div class="fb ok" role="status"><b>この課題は完了です。</b>${DONE[t]}</div>${t < 2 ? `<button type="button" class="main" data-task="${t + 1}">次の課題へ</button>` : '<a class="button main" href="index.html">体験ラボの一覧へ</a>'}`
    : stepsHtml(STEPS[t], m.step, messageHtml(m) + body(t, m)) + hintsHtml(HINTS[t], s.hint[t]));
}
function draw() {
  $("tabs").innerHTML = tabsHtml(NAMES, s.now, i => s.done[i]);
  $("flow").innerHTML = FLOW.map((f, i) => `<li class="${FLOW_ON[s.now].includes(i) ? "on" : ""}">${f}</li>`).join("");
  task(); bench(); saveState(KEY, s);
}
function reserve() {
  const m = s.m[0], [room, start, end, group] = m.form, list = m.booked.map(b => RUN.form("fix", b.room, b.start, b.end));
  if (toMinutes(start) >= toMinutes(end)) { m.note = "おわりは、はじまりより後の時刻にしてください"; return; }
  m.note = RUN.reserve(PLANS.fix, list, room, start, end);
  if (m.note === OK) { m.booked.push({ room, start, end, group }); m.added = 1; } else m.refused = 1;
}
function tryItems() {
  const m = cur();
  if (dayRows(m.items).every(r => r[1])) { s.done[0] = 1; return; }
  say(m, 0, `困ったことが ${dayRows(m.items).filter(r => !r[1]).length}つ起きました。`, 2);
}
function run() {
  const m = cur();
  if (m.step === 0) return say(m, 1, "部品のテストは、全部成功しました。", 1);
  if (m.step === 1) return say(m, 0, "部品のテストは成功していたのに、つなぐと 2つ失敗しました。重なっている予約を、受け付けています。", 2);
  m.ran = 1; const why = FIX.find(f => f[1] === m.plan)[2];
  if (why) say(m, 0, why); else s.done[1] = 1;
}
function fixOrder() {
  const m = cur(), bad = m.order.find((k, i) => JOBS[k].on && !m.order.slice(0, i).includes(JOBS[k].on));
  if (bad) return say(m, 0, `「${JOBS[bad].name}」を作るには、先に「予約を入れる」が要ります。順番を変えましょう。`);
  say(m, 1, "", 1);
}
function go() {
  const m = cur(), r = schedule(m.order, m.show); m.ran = 1;
  if (r.ok) return say(m, 1, `開館日に間に合いました。${r.seen}日目に見せたので、${r.fixDays}日で直せました。`, 3);
  const never = MUST.filter(k => !m.order.includes(k)), fun = m.order.some(k => !MUST.includes(k));
  say(m, 0, never.length ? "開館日に要る機能が、入っていませんでした。「開館日のようす」の赤い所を見ましょう。"
    : m.show === "last" ? `全部できてから見せたので、思い違いに気づいたのは ${r.seen}日目でした。上に作った機能も直すことになり、${r.fixDays}日かかります。`
    : fun ? `なくても困らない機能に日数を使い、全部は終わりませんでした。${r.fixDays > 2 ? "見せるのも遅くなり、直す所が増えました。" : ""}` : "間に合いませんでした。");
}
function picked(i) {
  const m = cur();
  if (s.now === 1 && m.step === 2) return say(m, CAUSE[i][1], CAUSE[i][2], CAUSE[i][1] ? 3 : 2);
  if (s.now === 1) { m.plan = FIX[i][1]; m.ran = 0; view = m.plan === "fix" ? "form" : m.plan === "patch" ? "check" : view; return say(m, 1, "", 4); }
  if (m.step === 1) { m.show = SHOW[i][1]; m.ran = 0; return say(m, 1, "", 2); }
  if (FIT[i][1]) s.done[2] = 1; else say(m, 0, FIT[i][2]);
}
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || b.id === "reserve") return; const d = b.dataset, m = cur();
  if (d.task) { s.now = Number(d.task); view = "form"; draw(); scrollTo(0, 0); return; }
  if (d.view) { view = d.view; bench(); }
  else {
    if (b.id === "hint") s.hint[s.now]++;
    else if (b.id === "next") say(m, 1, "", 1);
    else if (b.id === "try") tryItems();
    else if (b.id === "run") run();
    else if (b.id === "undo") { m.order.pop(); say(m, 0, ""); }
    else if (b.id === "fixorder") fixOrder();
    else if (b.id === "go") go();
    else if (b.id === "back") { if (s.now === 1) m.plan = "before"; m.ran = 0; say(m, 0, "", [1, 3, 0][s.now]); }
    else if (d.job) { m.order.push(d.job); say(m, 0, ""); }
    else if (d.pick) picked(Number(d.pick));
    else return;
    draw();
  }
  if (b.id) $(b.id)?.focus({ preventScroll: true });
});
document.addEventListener("change", e => {
  const d = e.target.dataset, m = s.m[0];
  if (d.item) { m.items = m.items.includes(d.item) ? m.items.filter(x => x !== d.item) : [...m.items, d.item]; $("try").disabled = !m.items.length; }
  else if (d.f) m.form[d.f] = e.target.value;
  else return;
  saveState(KEY, s);
});
document.addEventListener("submit", e => { e.preventDefault(); reserve(); draw(); $("reserve")?.focus({ preventScroll: true }); });
draw();
}
