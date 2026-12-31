// テスト駆動開発の画面
"use strict";
{
const KEY = "tdd-v1";
// 課題1：1つの周期 = テストを足す → 赤 → コードを書く → 緑
const CYCLES = [
  { test: [500, 800], say: "いちばん簡単な例から始めます。500円の買い物の送料は 800円です。",
    pick: [["return 500;", "r500", ""], ["return 800;", "r800", "good"], ["きまりを全部まとめて書く", "all", "全部緑ですが、まだテストのない動きまで書いています。その部分が正しいかは、確かめられていません。もっと小さい書き方を選びましょう。"]],
    praise: "緑になりました。いつも 800 を返すだけですが、いまのテストには十分です。次のテストで育てます。" },
  { test: [1000, 500], say: "次は、送料が変わる境目です。1000円の買い物の送料は 500円です。",
    pick: [["1000 より大きければ 500（>）", "twoGt", ""], ["いつも 500 を返す", "r500", ""], ["1000 以上なら 500（>=）", "two", "good"]],
    praise: "2件とも緑です。前に作った部分が壊れていないことも、同時に確かめられました。" },
  { test: [3000, 0], say: "最後の境目です。3000円の買い物の送料は 0円です。",
    pick: [["3000 と等しければ 0 を返す（==）", "equal", "全部緑ですが、5000円の買い物は 500円になってしまいます。緑でも、テストにない値は確かめられていません。"], ["3000 以上の if を、1000 の if の後に足す", "after", ""], ["3000 以上の if を、1000 の if の前に足す", "all", "good"]],
    praise: "3件とも緑です。" }
];
const BUGS = ["bug1", "bug2", "bug3", "bug4"], SAFE = [[0, 800], [999, 800], [1000, 500], [2999, 500], [3000, 0], [5000, 0]];
const REWRITES = [
  ["「より大きい（>）」で書き直す", "gt", "全部緑で、動きは同じです。でも、きまりの「3000円以上」と見比べにくく、読み間違えやすい書き方です。"],
  ["1000 の if を先に、3000 の if を後に並べる", "after", ""],
  ["大きい金額から順に「以上（>=）」で並べる", "all", "good"]];
const HINTS = [["先にテストを足して、必ず一度「赤」を見ます。テストが本当に働いているか分かるからです。", "いまあるテストを通す、いちばん短い書き方を選びます。", "if は上から順に調べます。先に当てはまった return で終わります。"],
  ["2000円のような真ん中の値では、間違いを見つけにくくなります。", "送料が変わる境目は、1000円と 3000円です。", "境目の値だけでなく、その1円手前も試します。"],
  ["まず、書き直した後にテストを実行します。", "きまりの表と同じ言葉で書かれているコードは、読みやすくなります。"]];
const NAMES = ["赤から緑へ進める", "試す値を選ぶ", "緑のまま整理する"];
let s = loadState(KEY, { v: 1, now: 0, hint: [0, 0, 0], done: [0, 0, 0], a: { c: 0, step: 0, code: "zero", msg: "", ok: 0 }, b: { tests: [[2000, 500]], ran: 0, msg: "", ok: 0 }, c: { step: 0, code: "messy", msg: "", ok: 0, note: "" } });
let view = "test", last = null;

const run = (key, tests) => tests.map(([a, f]) => ({ a, f, was: CODES[key][1](a) })).map(t => ({ ...t, ok: t.was === t.f }));
const shownTests = () => s.now === 0 ? CYCLES.slice(0, s.a.c + (s.a.step > 0 || s.done[0] ? 1 : 0)).map(c => c.test) : s.now === 1 ? s.b.tests : SAFE;
const shownCode = () => s.now === 0 ? s.a.code : s.now === 1 ? "all" : s.c.code;

function resultHtml() {
  if (!last) return '<div id="result"><h3>テストの結果</h3><ul><li>まだ実行していません。</li></ul></div>';
  if (!last.length) return '<div id="result"><h3>テストが1件もありません</h3></div>';
  const ng = last.filter(t => !t.ok).length;
  return `<div id="result" class="${ng ? "red" : "green"}" role="status"><h3>${ng ? `赤（失敗 ${ng}件、成功 ${last.length - ng}件）` : `緑（${last.length}件すべて成功）`}</h3><ul>`
    + last.map(t => `<li class="${t.ok ? "y" : "n"}"><b>${t.ok ? "成功" : "失敗"}</b>金額${t.a}円の送料は${t.f}円${t.ok ? "" : `<code>expected: &lt;${t.f}&gt; but was: &lt;${t.was}&gt;</code>${t.f}円のはずが、${t.was}円だった`}</li>`).join("") + "</ul></div>";
}
function bench() {
  const n = shownTests().length, newest = s.now === 0 && s.a.step === 1 ? 5 : 0;
  const lines = view === "test" ? javaTests(shownTests()) : javaCode(shownCode());
  const code = (s.now === 1 ? "" : `<div class="bar"><button type="button" class="main" id="run" ${n ? "" : "disabled"}>テストを実行</button></div>${resultHtml()}`)
    + (s.now === 1 ? bugs() : "")
    + `<div class="files"><button type="button" data-view="test" aria-pressed="${view === "test"}">ShippingFeeTest.java</button><button type="button" data-view="code" aria-pressed="${view === "code"}">ShippingFee.java</button></div>`
    + `<div id="code" class="code" tabindex="0">${codeHtml(lines, (t, i) => view === "test" ? newest && i >= lines.length - 1 - newest && i < lines.length - 1 && t : s.now !== 1 && i >= 4 && i < lines.length - 2 && shownCode() !== "zero" && shownCode() !== "messy")}</div>`;
  $("bench").innerHTML = code;
}
// 課題2：自分のテストで、わざと間違えた4つのコードを見つける
function bugs() {
  const b = s.b, wrong = run("all", b.tests).filter(t => !t.ok);
  const found = BUGS.map(k => b.ran && run(k, b.tests).some(t => !t.ok));
  return `<h3>自分のテスト</h3><ul class="mine">${b.tests.map(([a, f], i) => `<li><span>${a}円の買い物 → 送料 ${f}円</span><button type="button" data-del="${i}" aria-label="${a}円のテストを消す">消す</button></li>`).join("") || "<li>まだありません。</li>"}</ul>
<form id="make"><label for="amount">金額（円）<input id="amount" type="number" min="0" max="99999" step="1" inputmode="numeric" required></label><label for="fee">送料のはずの値<select id="fee"><option>800</option><option>500</option><option>0</option></select></label><button id="add">テストを足す</button></form>
<div class="bar"><button type="button" class="main" id="run" ${b.tests.length ? "" : "disabled"}>4つのコードに実行</button></div>
${b.ran && wrong.length ? `<div class="fb" role="status">${wrong.map(t => `${t.a}円の送料は、きまりでは ${t.was}円です。`).join("")}テストのほうを直しましょう。</div>` : ""}
<h3>間違いの入ったコード</h3><div class="bugs">${BUGS.map((k, i) => found[i] && !wrong.length ? `<div class="y"><b>コード${i + 1}：見つけた</b><code>${esc(CODES[k][0].find(t => !CODES.all[0].includes(t)))}</code></div>` : `<div><b>コード${i + 1}：${b.ran && !wrong.length ? "見逃した" : "まだ分からない"}</b>${b.ran && !wrong.length ? "いまのテストは全部緑です。" : "テストを実行すると分かります。"}</div>`).join("")}</div><h3>正しいコードと、自分のテスト</h3>`;
}
function task() {
  const t = s.now; let html = `<h2>課題${t + 1}　${NAMES[t]}</h2>`;
  if (t === 0) {
    const a = s.a, c = CYCLES[a.c];
    html += `<p class="story">送料を計算するコードを作ります。コードより先に、テストを1つ書くのが TDD です。</p>`;
    if (s.done[0]) html += `<div class="fb ok"><b>この課題は完了です。</b>${CYCLES[2].praise}赤 → 緑を3回くり返して、きまりどおりのコードができました。</div><button type="button" class="main" data-task="1">次の課題へ</button>`;
    else html += `<h3>${a.c + 1}回目（全3回）</h3>` + stepsHtml(["テストを1つ足す", "実行して、赤を確かめる", "緑になるコードを選ぶ", "実行して、緑を確かめる"], a.step, messageHtml(a) + [
      `<p>${c.say}</p><button type="button" class="main" id="addTest">このテストを足す</button>`, "<p>まだコードを直していないので、失敗するはずです。「テストを実行」を押します。</p>",
      `<p>いまのテストを通すだけの、小さい書き方を選びます。</p>${optionsHtml(c.pick.map(p => p[0]), "pick")}`, "<p>コードが書き換わりました。「テストを実行」を押します。</p>"][a.step]);
  } else if (t === 1) {
    html += `<p class="story">同じ送料のコードを4人が書きましたが、4つとも1か所だけ間違っています。テストの値を工夫して、全部見つけてください。</p><p>右の欄で、金額と「送料のはずの値」を入れてテストを足します。最初にある 2000円のテストだけでは、1つも見つかりません。</p>`;
    if (s.done[1]) html += `<div class="fb ok"><b>この課題は完了です。</b>境目の値と、その1円手前を試すと、間違いを見つけやすくなります。これを境界値のテストといいます。</div><button type="button" class="main" data-task="2">次の課題へ</button>`;
  } else {
    const c = s.c;
    html += `<p class="story">正しく動くけれど、読みにくいコードがあります。動きを変えずに、読みやすく整えます。これをリファクタリングといいます。</p>`;
    if (s.done[2]) html += `<div class="fb ok"><b>この課題は完了です。</b>緑のままで、きまりの表と同じ順に読めるコードになりました。テストがあるので、安心して書き直せます。</div><a class="button main" href="index.html">体験ラボの一覧へ</a>`;
    else html += stepsHtml(["書き直す前に、緑を確かめる", "書き直し方を選ぶ", "実行して、緑のままか確かめる"], c.step, messageHtml(c) + ["<p>ShippingFee.java を読んでから、「テストを実行」を押します。</p>", optionsHtml(REWRITES.map(r => r[0]), "pick"), "<p>コードが書き換わりました。「テストを実行」を押します。</p>"][c.step]);
  }
  if (!s.done[t]) html += hintsHtml(HINTS[t], s.hint[t]);
  $("task").innerHTML = html;
}
function draw() { $("tabs").innerHTML = tabsHtml(NAMES, s.now, i => s.done[i]); task(); bench(); saveState(KEY, s); }

function pressRun() {
  if (s.now === 1) {
    s.b.ran = 1; const ok = run("all", s.b.tests).every(t => t.ok);
    if (ok && BUGS.every(k => run(k, s.b.tests).some(t => !t.ok))) s.done[1] = 1;
    return draw();
  }
  last = run(shownCode(), shownTests()); const green = last.every(t => t.ok);
  if (s.now === 0 && !s.done[0]) {
    const a = s.a, c = CYCLES[a.c];
    if (a.step === 1) { a.step = 2; a.ok = 1; a.msg = "赤になりました。次にすることが、はっきりしました。"; view = "code"; }
    else if (a.step === 3) {
      const note = c.pick.find(p => p[1] === a.code)[2];
      if (green && note === "good") { if (a.c === 2) s.done[0] = 1; else { a.c++; a.step = 0; } a.ok = 1; a.msg = c.praise; }
      else { a.step = 2; a.ok = 0; a.msg = green ? note : "まだ赤があります。「○○円のはずが」の行を読んで、別の書き方を選びましょう。"; }
    }
  } else if (s.now === 2 && !s.done[2]) {
    const c = s.c;
    if (c.step === 0) { c.step = 1; c.ok = 1; c.msg = "6件とも緑です。これで、書き直して動きが変わったら気づけます。"; }
    else if (c.step === 2) {
      const note = REWRITES.find(r => r[1] === c.code)[2];
      if (green && note === "good") s.done[2] = 1;
      else { c.step = 1; c.ok = 0; c.msg = green ? note + "別の書き方も試しましょう。" : "赤になりました。書き直したときに、動きが変わっています。テストがすぐに教えてくれました。"; }
    }
  }
  draw();
}
function go(i) { s.now = i; last = null; view = i === 2 ? "code" : "test"; draw(); }
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.task) { go(Number(d.task)); scrollTo(0, 0); }
  else if (d.view) { view = d.view; bench(); }
  else if (b.id === "run") pressRun();
  else if (b.id === "hint") { s.hint[s.now]++; draw(); }
  else if (b.id === "addTest") { s.a.step = 1; s.a.msg = ""; last = null; view = "test"; draw(); $("code").scrollTop = 9999; }
  else if (d.pick) { const m = s.now === 0 ? s.a : s.c; m.code = (s.now === 0 ? CYCLES[s.a.c].pick : REWRITES)[d.pick][1]; m.step = s.now === 0 ? 3 : 2; m.msg = ""; last = null; view = "code"; draw(); }
  else if (d.del) { s.b.tests.splice(d.del, 1); s.b.ran = 0; draw(); }
});
document.addEventListener("submit", e => {
  e.preventDefault(); const a = Number($("amount").value), f = Number($("fee").value);
  if (!s.b.tests.some(t => t[0] === a)) s.b.tests.push([a, f]); else s.b.tests.find(t => t[0] === a)[1] = f;
  s.b.ran = 0; draw(); $("amount").focus();
});
view = s.now === 2 ? "code" : "test"; draw();
}
