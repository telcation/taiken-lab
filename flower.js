// HTML/CSS フレームワークの画面。見本に出すコードは flower-code.js にある。
"use strict";
{
const KEY = "flower-v1", NAMES = ["クラスで見た目を変える", "スマートフォン対応", "店の色に変える"];
const LOAD_FIX = [["ボタンに、大きくするクラス btn-lg も足す", "big", "クラスを足しても、変わりません。クラスは名前を書いただけで、「その名前なら、こう見せる」という決まりがまだどこにもありません。"],
  ['<script src="bootstrap.min.css"> で読み込む', "script", "変わりません。script は JavaScript を読み込むタグです。Bootstrap の見た目の決まりは、CSS のファイルに書かれています。"],
  ['<link rel="stylesheet" href="bootstrap.min.css"> で読み込む', "link", "3つとも、見た目が変わりました。"]];
const WHY_GRID = [["col-3 は「横に3つ並べる」という意味だから", 0, "いまは、横に4つ並んでいます。Bootstrap は横幅を12に分けて考えます。col-3 は、そのうちいくつ分でしょう。"],
  ["col-3 は、画面が狭くても「幅の 12分の3」のままだから", 1, "そのとおりです。スマートフォンでも4つ並ぶので、1つ分がとても狭くなります。"],
  ["スマートフォンでは、Bootstrap が使えないから", 0, "ボタンは、スマートフォンでも緑です。Bootstrap は効いています。"]];
const GRID_FIX = [['外側の幅を決める（style="width: 700px"）', "fixed", "パソコンでは今までどおりです。でも、スマートフォンでは右のほうが画面の外に出ました。横に動かさないと、残りの花束に気付けません。"],
  ["col-3 を col-12 に変える", "col12", "スマートフォンでは読めます。でも、パソコンでも縦に1列になり、右側が大きく空きました。花束が増えると、とても長いページになります。"],
  ["col-3 を col-6 col-md-3 に変える", "both", ""]];
const WHY_COLOR = [["色の番号 #c2185b が間違っているから", 0, "#c2185b は、濃いピンクの正しい番号です。"],
  ["ボタンの色は、Bootstrap では変えられないから", 0, "変えられます。index.html で、2つの CSS を読み込む順番を見てみましょう。"],
  ["後から読み込んだ Bootstrap の色が使われたから", 1, "そのとおりです。同じ強さの決まりがぶつかると、後に書いたほうが使われます。"]];
const COLOR_FIX = [["bootstrap.min.css の中の緑を、ピンクに書き換える", "edit", "ピンクが消えて、緑に戻りました。もらったファイルは、新しい版に入れ替えると、書き換えたところも消えます。"],
  ["style.css で、.btn に !important を付けてピンクにする", "all", "「予約する」はピンクです。でも、「やめる」までピンクになり、文字も読みにくくなりました。.btn は、すべてのボタンに付くクラスです。"],
  ["style.css を後に読み込み、自分のクラス btn-shop を作る", "own", ""]];
const HINTS = [["クラスを付けたのに変わらないときは、クラスの名前より前に、確かめることがあります。", "index.html の <head> の中を見ます。Bootstrap のファイルの名前は、どこかに出てきますか。", "CSS のファイルは、link というタグで読み込みます。"],
  ["Bootstrap は、横幅を12に分けて考えます。col-3 は3つ分なので、横に4つ並びます。", "パソコンでは4つ、スマートフォンでは2つ並ぶと、どちらも読みやすくなります。", "col-md-3 のように md が付くと、「幅が 768px 以上のときだけ」という意味になります。"],
  ["index.html の <head> で、style.css と bootstrap.min.css のどちらが後かを見ます。", "もらったファイルは書き換えず、自分のファイルに書くと、後で困りません。", "変えたいのは「予約する」だけです。すべてのボタンに付くクラスと、自分で付けたクラスの違いを考えます。"]];
const FILES = ["index.html", "style.css", "bootstrap.min.css"];
let s = loadState(KEY, { v: 1, now: 0, hint: [0, 0, 0], done: [0, 0, 0], a: { step: 0, load: "none", on: [0, 0, 0], seen: [], msg: "", ok: 0 },
  b: { step: 0, code: "col3", wide: 1, seen: [], msg: "", ok: 0 }, c: { step: 0, code: "before", file: 0, seen: [0], fresh: 0, msg: "", ok: 0 } });
const cur = () => [s.a, s.b, s.c][s.now];
const press = (id, data, on, text) => `<button type="button" id="${id}" ${data} aria-pressed="${!!on}">${text}</button>`;

// 見本の表示。中身が同じなら読み込み直さない
let shown = "";
function fit() {
  const f = $("sample"), phone = s.now === 1 && !s.b.wide, room = $("stage").clientWidth - (phone ? 20 : 0);
  const wide = phone ? 340 : s.now === 1 ? 800 : Math.max(room, 320), rate = Math.min(1, room / wide);
  f.style.width = wide + "px"; f.style.transform = rate < 1 ? `scale(${rate})` : "";
  let high = 420; f.style.height = "10px";
  try { high = Math.max(120, f.contentDocument.documentElement.scrollHeight); } catch {}
  f.style.height = high + "px"; $("fit").style.width = wide * rate + "px"; $("fit").style.height = high * rate + "px";
}
function sample(page) {
  $("stage").className = s.now === 1 && !s.b.wide ? "phone" : "";
  $("cap").textContent = s.now === 1 ? (s.b.wide ? "パソコンの画面（幅 800px）" : "スマートフォンの画面（幅 340px）") : "ブラウザでの見え方";
  if (page !== shown) { shown = page; $("sample").srcdoc = page; } else fit();
}
$("sample").addEventListener("load", fit); addEventListener("resize", fit);

function bench() {
  const m = cur(); let tools, files = ["index.html"], file = 0, lines, base, page;
  if (s.now === 0) {
    tools = `<p>押すと、クラスを付けたり外したりできます。</p><div class="bar">${PARTS.map((p, i) => press("part-" + i, `data-part="${i}"`, m.on[i], `${p[0]}：${m.on[i] ? "付いている" : "付いていない"}`)).join("")}</div>`;
    lines = classCode(m.load, m.on); base = classCode("none", [0, 0, 0]); page = toPage(lines);
  } else if (s.now === 1) {
    tools = `<div class="bar">${[["パソコンで見る", 1], ["スマートフォンで見る", 0]].map(([t, w]) => press("wide-" + w, `data-wide="${w}"`, m.seen.length && m.wide === w, t + (m.seen.includes(w) ? "　✓" : ""))).join("")}</div>`;
    lines = GRID[m.code]; base = GRID.col3; page = toPage(lines);
  } else {
    const c = COLOR[m.code], edited = c.edit && !m.fresh; files = FILES; file = m.file;
    tools = m.step === 3 || s.done[2] ? `<div class="bar"><button type="button" class="main" id="fresh">Bootstrap を新しい版に入れ替える</button></div><p>${m.fresh ? "新しい版に入れ替えた後の画面です。" : "入れ替える前の画面です。"}</p>` : "";
    lines = [c.html, c.css || ["/* まだ何も書いていない */"], bsPart(edited)][file]; base = [COLOR.before.html, COLOR.before.css, bsPart(false)][file]; page = toPage(c.html, c.css, edited);
  }
  $("tools").innerHTML = tools;
  $("bench").innerHTML = `<div class="files">${files.map((n, i) => press("file-" + i, `data-file="${i}"`, i === file, n)).join("")}</div><div id="code" class="code" tabindex="0">${codeHtml(lines, t => !base.includes(t))}</div>`;
  sample(page);
}
const finish = (text, next) => `<div class="fb ok" role="status"><b>この課題は完了です。</b>${text}</div>${next ? `<button type="button" class="main" data-task="${next}">次の課題へ</button>` : '<a class="button main" href="index.html">体験ラボの一覧へ</a>'}`;
function task() {
  const t = s.now, m = cur(), pick = list => optionsHtml(list.map(x => x[0]), "pick"); let html = `<h2>課題${t + 1}　${NAMES[t]}</h2>`;
  if (t === 0) {
    html += '<p class="story">花店のページを作りました。文字だけでさびしいので、<b>Bootstrap</b> を使って見た目を整えます。Bootstrap は、ボタンや表などの見た目を先に用意してくれている CSS です。このようなものを <b>CSS フレームワーク</b> と呼びます。</p>';
    html += s.done[0] ? finish("見た目が変わるには、「CSS を読み込む」と「クラスを付ける」の両方が必要です。右のボタンで、付けたり外したりを続けて試せます。", 1)
      : stepsHtml(["3つのクラスを付ける", "見た目が変わるようにする", "クラスを外して比べる"], m.step, messageHtml(m) + ["<p>右の3つのボタンを押して、お知らせ・表・ボタンにクラスを付けます。</p>", `<p>クラスは付いているのに、見た目が変わりません。どうすればよいでしょう。</p>${pick(LOAD_FIX)}`,
        `<p>右のボタンで3つのクラスを1回ずつ外して、どこが変わるかを見ます。（${m.seen.length}/3）</p><p>見終わったら、3つとも付けた形に戻します。</p>`][m.step]);
  } else if (t === 1) {
    html += '<p class="story">花束を4つ、横に並べました。パソコンではきれいです。ところが、お客さんから「スマートフォンだと読めない」と電話がありました。</p>';
    html += s.done[1] ? finish("ふだんは横に2つ（col-6）、幅が 768px 以上なら横に4つ（col-md-3）になりました。画面の幅に合わせて並べ方を変えることを、レスポンシブデザインと呼びます。作ったら、必ず両方の幅で確かめます。", 2)
      : stepsHtml(["2つの画面で見る", "原因を考える", "直し方を選ぶ", "2つの画面で、もう一度見る"], m.step, messageHtml(m) + ["<p>右の「パソコンで見る」と「スマートフォンで見る」を、両方押します。</p>", `<p>スマートフォンで読めないのは、なぜでしょう。</p>${pick(WHY_GRID)}`, pick(GRID_FIX), "<p>コードが書き換わりました。右の2つのボタンを、もう一度両方押します。</p>"][m.step]);
  } else {
    html += '<p class="story">店長から「予約するボタンを、店の色のピンクにして」と頼まれました。自分の CSS（style.css）にピンクと書いたのに、ボタンは緑のままです。</p>';
    html += s.done[2] ? finish("入れ替えても、「予約する」だけがピンクのままです。フレームワークのファイルは書き換えず、自分の CSS を後から読み込み、自分のクラスで変えます。")
      : stepsHtml(["3つのファイルを見る", "原因を考える", "直し方を選ぶ", "新しい版に入れ替えて確かめる"], m.step, messageHtml(m) + [`<p>右のコードの上にあるファイル名を押して、3つとも開きます。（${m.seen.length}/3）</p>`, `<p>ピンクと書いたのに緑のままなのは、なぜでしょう。</p>${pick(WHY_COLOR)}`, pick(COLOR_FIX),
        "<p>コードが書き換わりました。まず、右の見本で2つのボタンの色を見ます。</p><p>次に「Bootstrap を新しい版に入れ替える」を押して、色が残るかを確かめます。</p>"][m.step]);
  }
  $("task").innerHTML = html + (s.done[t] ? "" : hintsHtml(HINTS[t], s.hint[t]));
}
function draw() { $("tabs").innerHTML = tabsHtml(NAMES, s.now, i => s.done[i]); task(); bench(); saveState(KEY, s); }
const say = (m, ok, msg, step) => { m.ok = ok; m.msg = msg; if (step !== undefined) m.step = step; };
// 直した後に確かめたとき。悪い直し方なら、困ることを伝えて選び直しへ戻す
function judge(m, list) {
  const note = list.find(f => f[1] === m.code)[2];
  if (note) say(m, 0, note + "別の直し方も試しましょう。", 2); else s.done[s.now] = 1;
}
function part(i) {
  const m = s.a; m.on[i] = m.on[i] ? 0 : 1; if (s.done[0]) return;
  const all = m.on.every(Boolean);
  if (m.step === 0 && all) say(m, 0, "3つとも付けましたが、見た目は変わりません。", 1);
  else if (m.step === 2) { m.msg = ""; if (!m.on[i] && !m.seen.includes(i)) m.seen.push(i); if (all && m.seen.length === 3) s.done[0] = 1; }
}
function view(w) {
  const m = s.b; m.wide = w; if (!m.seen.includes(w)) m.seen.push(w);
  if (s.done[1] || m.seen.length < 2) return;
  if (m.step === 0) say(m, 1, "スマートフォンでは1つ分がとても狭く、文字が1〜2文字ずつ折り返して読みにくくなりました。", 1); else if (m.step === 3) judge(m, GRID_FIX);
}
function open(i) {
  const m = s.c; m.file = i; if (!m.seen.includes(i)) m.seen.push(i);
  if (m.step === 0 && m.seen.length === 3) say(m, 1, "style.css にはピンク、bootstrap.min.css には緑（#198754）が書いてあります。", 1);
}
function picked(i) {
  const m = cur(), why = [null, WHY_GRID, WHY_COLOR][s.now];
  if (s.now === 0) { m.load = LOAD_FIX[i][1]; m.on = [1, 1, 1]; m.seen = []; return say(m, i === 2, LOAD_FIX[i][2], i === 2 ? 2 : 1); }
  if (m.step === 1) return say(m, why[i][1], why[i][2], why[i][1] ? 2 : 1);
  m.code = [GRID_FIX, COLOR_FIX][s.now - 1][i][1]; say(m, 0, "", 3);
  if (s.now === 1) m.seen = []; else { m.fresh = 0; m.file = m.code === "edit" ? 2 : 1; }
}
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.task) { s.now = Number(d.task); draw(); scrollTo(0, 0); return; }
  if (b.id === "hint") s.hint[s.now]++;
  else if (d.part) part(Number(d.part));
  else if (d.wide) view(Number(d.wide));
  else if (d.file) { if (s.now === 2) open(Number(d.file)); }
  else if (b.id === "fresh") { s.c.fresh = 1; if (!s.done[2]) judge(s.c, COLOR_FIX); }
  else if (d.pick) picked(Number(d.pick));
  else return;
  draw(); if (b.id) $(b.id)?.focus({ preventScroll: true });
});
draw();
}
