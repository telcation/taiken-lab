// Excel VBA と生成AI の画面。コードとその動きは vba-code.js にある
"use strict";
{
const KEY = "vba-v1", NAMES = ["頼み方で結果が変わる", "エラーは出ないのに違う", "消す前に備える"];
const STORY = ["あなたは市民マラソン大会の係です。申込名簿から、コースごとの人数と参加費の合計を表にします。Excel の作業を自動で行うプログラムを「マクロ」、マクロを書く言葉を「VBA」と呼びます。コードは AI に書いてもらいます。",
  "課題1の表を見て、大会の当日に配る記念品を用意します。キャンセルした人には配りません。マクロはエラーなしで動きました。この人数で注文してよいでしょうか。",
  "名簿からキャンセルの人を外して、当日に使う「出場者」の一覧を作ります。キャンセルした人には、後で電話をして参加費を返します。「キャンセルの行を消して」と AI に頼むと、右のコードが返ってきました。"];
const STEPS = [["「集計して」とだけ頼む", "伝えることを選ぶ", "返ってきたコードを動かす"], ["マクロを動かす", "確かめ方を選ぶ", "自分で数える", "頼み直す", "次の日の名簿でも動かす"], ["どこで動かすかを決める", "控えで動かす", "残った理由を探す", "頼み直す", "もう一度、控えで動かす"]];
const TELL = [["sheet", "シートの名前", "「申込名簿」シートに、申込が入っています。"], ["cols", "どの列に何があるか", "D列がコース、E列が参加費です。1行目は見出しです。"],
  ["proc", "してほしい処理", "5km・10km・ハーフ のコースごとに、人数と参加費の合計を出してください。"], ["out", "結果を書く場所", "結果は「集計」シートの2行目から、A列から順に書いてください。"],
  ["paste", "名簿の中身をそのまま貼る", "名簿の中身です。\n1　青木 はる　000-0000-0001　5km …（10人分）"], ["fluff", "「世界一の技術者として書いて」と足す", "あなたは世界一の技術者です。最高のコードを書いてください。"]];
const CHECK = [["エラーが出なかったので、正しいと考える", 0, "エラーが出ないのは、「コードを最後まで動かせた」という意味です。数え方が正しいかは分かりません。"],
  ["AI に「この結果は合っていますか」と聞く", 0, "AI は「はい、合っています」と答えました。でも、この AI は、あなたの名簿を見ていません。返事だけでは確かめたことになりません。"],
  ["名簿を自分で数えて、表とくらべる", 1, "10人なら、自分で数えられます。右の名簿の「状態」の列も見ましょう。"]];
const FIX = [["「違います。直してください」と頼む", "vague", "何が違うのかが伝わっていません。AI は合計の行を足しましたが、人数は変わりません。", "違います。直してください。", "失礼しました。合計の行がなかったので、足しました。"],
  ["「5km は2人、10km は3人、ハーフは2人と出るようにして」と頼む", "fixed", "今日の表は合いました。でも、コードに答えの数字がそのまま書いてあります。次の日に1人増えても、表は変わりません。", "5km は2人、10km は3人、ハーフは2人と出るようにしてください。", "その数字が出るように直しました。"],
  ["コードは直さず、「集計」シートの数字を手で書きかえる", "hand", "今日の表は合いました。でも、コードは直っていません。次の日にマクロを動かすと、キャンセルの人がまた入りました。", "", ""],
  ["「ハーフは2人のはずが、3人と出ます。F列が『キャンセル』の人は入れないで」と頼む", "good", "", "ハーフは2人のはずが、3人と出ます。F列が「キャンセル」の人は、人数と合計に入れないでください。", "F列が「キャンセル」ではない人だけを数えるように直しました。"]];
const PLACE = [["控えのファイルを作り、控えで動かす", 1, "「名前を付けて保存」で控えを作りました。控えなら、失敗しても元の名簿は残ります。"],
  ["本物の名簿で、そのまま動かす", 0, "行が消えた後で、間違いに気づきました。マクロで変えた所は、Ctrl＋Z では元に戻せません。キャンセルした人の電話番号も消えてしまいました。（練習なので、動かす前に戻します）"],
  ["本物の名簿で動かし、失敗したら Ctrl＋Z で戻す", 0, "Excel では、マクロで変えた所は Ctrl＋Z で元に戻せません。手で消したときとは違います。（練習なので、動かす前に戻します）"]];
const WHY = [["4番の人の「状態」の文字が、ほかと違うから", 0, "4番の人も、ほかの人と同じ「キャンセル」です。文字は合っています。"],
  ["1行消すと下の行が上に詰まり、次の人を調べずに進むから", 1, "そのとおりです。3番の人を消すと、4番の人が4行目に上がります。マクロは5行目へ進むので、4番の人を調べません。"],
  ["名簿のいちばん下まで調べていないから", 0, "マクロは、いちばん下の行まで進んでいます。残ったのは途中の人です。右で、1行ずつ動かしてみましょう。"]];
const AGAIN = [["コードは変えず、残った行が消えるまで何度も動かす", "first", "2回目で消えました。でも、何回動かせばよいかは、名簿によって変わります。続けてキャンセルした人が多いと、また残ります。控えからは、キャンセルの人の電話番号も消えました。", "", ""],
  ["「続いた行が残るので、下の行から順に消して」と頼む", "bottom", "消し残しはなくなりました。正しい直し方の1つです。でも、キャンセルの人の電話番号も消えるので、このコードを本物の名簿で使うと、参加費を返す連絡ができません。", "キャンセルの行が2つ続くと、片方が残ります。下の行から順に消してください。", "いちばん下の行から、上へ向かって調べるように直しました。"],
  ["「名簿は変えず、キャンセル以外の人を『出場者』シートに書き出して」と頼む", "copy", "", "「申込名簿」シートは変えないでください。F列が「キャンセル」ではない人の行を、「出場者」シートの2行目から書き出してください。", "「申込名簿」は変えずに、「出場者」シートへ書き出すコードにしました。"]];
const DONE = ["AI への頼みの文を<b>プロンプト</b>と呼びます。<b>元のデータ</b>（シートと列）、<b>処理</b>、<b>出力先</b>の3つをそろえると、使えるコードが返りやすくなります。文だけで頼むとき、AI はあなたの Excel を見ていません。個人情報は貼らず、見出しと列の説明で伝えます。ただし、この表の人数が正しいかは、まだ確かめていません。課題2で確かめます。",
  "AI のコードは、頼んだとおりに動いても、ほしい結果と違うことがあります。「キャンセルの人は入れない」と伝えていなかったからです。少ない件数を自分で数えてくらべ、<b>どこが、いくつのはずか</b>と、<b>理由になる決まり</b>を伝えます。直した後は、別のデータでも動かします。",
  "マクロで変えた所は、Ctrl＋Z で元に戻せません。動かす前に<b>控え（バックアップ）</b>を作ります。そして、<b>元のデータは変えず、別のシートに書き出す</b>ように頼むと、間違えてもやり直せます。控えで確かめたので、本物の名簿でも使えます。"];
const HINTS = [["AI は、あなたの Excel を見ていません。電話で人に頼むつもりで考えましょう。", "「どこにあるデータを」「どうして」「どこに書くか」の3つがそろっていますか。", "名前や電話番号は、人数を数えるために必要でしょうか。"],
  ["「状態」の列が「キャンセル」の人は、大会に来ません。", "ハーフは3人が申し込み、そのうち1人がキャンセルしました。", "次の日に申込が増えても、正しく数えられる頼み方を選びます。"],
  ["失敗したときに、元に戻せるのはどの方法でしょうか。", "右の「次の行へ」を押し、3番の人が消えた後に、4番の人がどこへ動くかを見ます。", "キャンセルした人には、後で電話をします。電話番号は残っていますか。"]];
const m0 = () => ({ step: 0, msg: "", ok: 0 });
let s = loadState(KEY, { v: 1, now: 0, hint: [0, 0, 0], done: [0, 0, 0], m: [{ ...m0(), tell: [], ran: 0 }, { ...m0(), fix: "first", ran: 0, n: ["", "", ""] }, { ...m0(), fix: "first", ran: 0, r: 1 }] });
const cur = () => s.m[s.now], say = (m, ok, msg, step) => { m.ok = ok; m.msg = msg; if (step !== undefined) m.step = step; };

const chat = list => `<div class="chat">${list.map(([who, t]) => `<p class="${who}"><b>${who === "me" ? "あなた" : "AI（練習用）"}</b>${esc(t)}</p>`).join("")}</div>`;
// Excel のシート。rows は2行目から、cls(行, 番号) で行に色を付ける
function xl(name, heads, rows, cls = () => "") {
  const td = v => `<td class="${typeof v === "number" ? "num" : ""}">${esc(v)}</td>`;
  return `<div class="xl"><h3>${name}</h3><div tabindex="0" role="region" aria-label="${name}シート"><table><thead><tr><th></th>${heads.map((h, i) => `<th>${"ABCDEF"[i]}</th>`).join("")}</tr></thead><tbody><tr class="head"><th>1</th>${heads.map(td).join("")}</tr>${rows.map((r, i) => `<tr class="${cls(r, i)}"><th>${i + 2}</th>${r.map(td).join("")}</tr>`).join("")}</tbody></table></div></div>`;
}
const SUM = ["コース", "人数", "参加費の合計"], off = r => r[5] === CANCEL ? "off" : "";
const plain = () => "";
const roster = (rows = ROSTER, cls = off, name = "申込名簿") => xl(name, HEADS, rows, cls);
const total = (rows, name = "集計") => xl(name, SUM, rows.length ? rows : [["", "", ""]]);
const code = (lines, old) => `<p class="cap">AI が書いた VBA のコード${old ? "（色の所が変わった行）" : ""}</p><div id="code" class="code" tabindex="0" role="region" aria-label="VBA のコード">${codeHtml(lines, t => old && !old.includes(t))}</div>`;
const table = (cap, rows) => `<table class="sheet"><caption>${cap}</caption><thead><tr><th>確かめること</th><th>結果</th></tr></thead><tbody>${rows.map(([a, ok, b]) => `<tr><td>${a}</td><td class="${ok ? "y" : "n"}">${b}</td></tr>`).join("")}</tbody></table>`;
const box = (title, text) => `<div class="dialog"><h3>${title}</h3><p>${esc(text)}</p></div>`;
const ERROR9 = box("Excel のエラー", "実行時エラー '9':\nインデックスが有効範囲にありません。") + "<p>「Sheet1」という名前のシートが見つからない、という意味です。このブックにあるのは「申込名簿」と「集計」です。</p>";

const ask = () => TELL.filter(t => s.m[0].tell.includes(t[0])).map(t => t[2]).join("\n");
function makeRows() {
  const t = s.m[0].tell, on = k => t.includes(k), r = runMake(t, ROSTER), stop = "エラーで止まったので、分からない";
  return [["名簿のシートを見つけたか", !r.error, r.error ? "見つからない。シートの名前を伝えていない" : "見つけた"],
    ["正しい列を読んだか", !r.error && on("cols"), r.error ? stop : on("cols") ? "D列と E列を読んだ" : "関係のない列を読んで、0 になった"],
    ["コースごとに分けたか", !r.error && on("proc"), r.error ? stop : on("proc") ? "3つのコースに分けた" : "分けずに、全員の合計だけを出した"],
    ["「集計」シートに書いたか", !r.error && on("out"), r.error ? stop : on("out") ? "書いた" : "画面にメッセージが出ただけ。シートは空のまま"],
    ["個人情報を守ったか", !on("paste"), on("paste") ? "10人分の名前と電話番号を、外のサービスへ送ってしまった" : "送っていない"]];
}
function benchMake() {
  const m = s.m[0], r = runMake(m.tell, ROSTER), c = makeCode(m.tell);
  if (!s.done[0] && m.step === 0) return chat([["me", "申込を集計して"], ["ai", "集計するコードを書きました。"]]) + code(makeCode([])) + roster(ROSTER, plain);
  if (!s.done[0] && m.step === 1) return `<p class="cap">いまの頼みの文</p>${chat([["me", ask() || "申込を集計して"]])}` + (m.msg && !m.ok && !m.ran ? ERROR9 : "") + roster(ROSTER, plain);
  const talk = chat([["me", ask()], ["ai", "コードを書きました。"]]);
  if (!m.ran) return talk + code(c, makeCode([]));
  return (r.error ? ERROR9 : "") + (r.msg ? box("Excel のメッセージ", r.msg) : "") + (r.error ? "" : total(r.sheet)) + table("頼んだことと、結果", makeRows()) + talk + code(c, makeCode([])) + roster(ROSTER, plain);
}
function benchCount() {
  const m = s.m[1], f = FIX.find(x => x[1] === m.fix), first = total(runCount("first", ROSTER));
  if (!s.done[1] && m.step === 0) return code(COUNT.first) + roster(ROSTER, plain);
  if (!s.done[1] && m.step < 4) return first + roster(ROSTER, m.step === 3 ? off : plain) + (m.step === 3 ? code(COUNT.first) : "");
  const hand = m.fix === "hand", kind = hand ? "first" : m.fix, show = hand ? "" : chat([["me", f[3]], ["ai", f[4]]]) + code(COUNT[kind], COUNT.first);
  if (!m.ran) return total(hand ? runCount("good", ROSTER) : runCount(kind, ROSTER), "集計（今日）") + show;
  const want = rows => runCount("good", rows), same = (a, b) => JSON.stringify(a.slice(0, 3)) === JSON.stringify(b);
  const today = hand ? want(ROSTER) : runCount(kind, ROSTER), next = runCount(kind, NEXT_DAY), line = rows => rows.slice(0, 3).map(r => `${r[0]} ${r[1]}人`).join("、");
  const row = (name, got, rows) => [name, same(got, want(rows)), same(got, want(rows)) ? line(got) : `${line(got)}<br>正しくは ${line(want(rows))}`];
  return table("2日分でくらべる", [row("今日の名簿（10人）", today, ROSTER), row("次の日の名簿（5km の人が1人増えた）", next, NEXT_DAY)]) + total(next, "集計（次の日）") + show + roster(NEXT_DAY, r => r[0] === 11 ? "at" : off(r), "申込名簿（次の日）");
}
function traceBox() {
  const m = s.m[2], last = ROSTER.length + 1, t = traceRemove(ROSTER, m.r), now = t.steps.at(-1);
  const word = !now ? "まだ動かしていません。" : !now.row ? `${now.r}行目：空の行なので、何もしません。` : now.del ? `${now.r}行目：${now.row[0]}番の人はキャンセルなので、行を消しました。下の行が1つずつ上に詰まりました。` : `${now.r}行目：${now.row[0]}番の人は受付なので、残しました。`;
  return `<p class="cap">1行ずつ動かす</p><p role="status">${word}</p><div class="bar"><button type="button" id="stepr" ${m.r >= last ? "disabled" : ""}>次の行へ</button><button type="button" id="resetr" ${m.r < 2 ? "disabled" : ""}>最初から</button></div>`
    + roster(t.list, (r, i) => i + 2 < m.r + 1 && r[5] === CANCEL ? "skip" : now && i + 2 === now.r ? "at" : off(r), "申込名簿（控え）") + "<p>色の付いた行が、いま調べた場所です。赤い背景は、調べずに通りすぎた人です。</p>";
}
function benchRemove() {
  const m = s.m[2], f = AGAIN.find(x => x[1] === m.fix), first = runRemove("first", ROSTER);
  if (!s.done[2] && m.step < 2) return code(REMOVE.first) + roster(ROSTER, off, m.step ? "申込名簿（控え）" : "申込名簿");
  if (!s.done[2] && m.step === 2) return traceBox() + code(REMOVE.first);
  if (!s.done[2] && m.step === 3) return roster(first.list, r => r[5] === CANCEL ? "skip" : "", "申込名簿（控え・動かした後）") + code(REMOVE.first);
  const show = (f[3] ? chat([["me", f[3]], ["ai", f[4]]]) : "") + code(REMOVE[m.fix], m.fix === "first" ? undefined : REMOVE.first);
  if (!m.ran) return show + roster(ROSTER, off, "申込名簿（新しい控え）");
  const r = m.fix === "first" ? runRemove("first", first.list) : runRemove(m.fix, ROSTER), copy = m.fix === "copy";
  return table("動かした結果", [["出場する7人だけの一覧ができたか", 1, "できた"], ["1回動かすだけで済むか", m.fix !== "first", m.fix !== "first" ? "1回で済んだ" : "2回動かした。名簿によって回数が変わる"], ["キャンセルした3人に、電話ができるか", copy, copy ? "元の名簿に番号が残っている" : "番号も一緒に消えた"]])
    + (copy ? xl("出場者", HEADS, r.out) : "") + roster(r.list, off, copy ? "申込名簿（控え・変わっていない）" : "申込名簿（控え・動かした後）") + show;
}
function body(t, m) {
  const pick = list => optionsHtml(list.map(x => x[0]), "pick"), run = w => `<button type="button" class="main" id="run">${w}</button>`, back = (a, w) => `<p>${a}</p><button type="button" class="main" id="back">${w}</button>`;
  if (t === 0) return [`<p>右の会話のように頼むと、コードが返ってきました。動かしてみます。</p>${run("コードを動かす")}`,
    `<p>AI に伝えることを、全部選びます。選ぶと、右の頼みの文が変わります。</p><ul class="tick">${TELL.map(([k, w]) => `<li><label><input type="checkbox" id="i-${k}" data-tell="${k}" ${m.tell.includes(k) ? "checked" : ""}>${w}</label></li>`).join("")}</ul><button type="button" class="main" id="ask" ${m.tell.length ? "" : "disabled"}>この文で AI に頼む</button>`,
    m.ran ? back("右の表の赤い所を見てから、選び直します。", "伝えることを選び直す") : `<p>前のコードと変わった行に、色が付いています。</p>${run("コードを動かす")}`][m.step];
  if (t === 1) return [`<p>課題1で作ったコードです。</p>${run("マクロを動かす")}`, `<p>この人数が正しいかを、どうやって確かめますか。</p>${pick(CHECK)}`,
    `<p>大会に来る人だけを数えます。コースごとの人数を入れてください。</p><form id="count"><div class="counts">${COURSES.map((c, i) => `<label for="n-${i}">${c}<input id="n-${i}" data-n="${i}" inputmode="numeric" autocomplete="off" value="${esc(m.n[i])}"></label>`).join("")}</div><button class="main" id="same">表とくらべる</button></form>`,
    `<p>どのように直しますか。</p>${pick(FIX)}`, m.ran ? back("右の表を見てから、別の方法を選びます。", "直し方を選び直す") : `<p>今日の表は、右のようになりました。次の日、5km の申込が1人増えます。その名簿でも動かします。</p>${run("次の日の名簿で動かす")}`][m.step];
  return [`<p>このマクロを、どこで動かしますか。</p>${pick(PLACE)}`, run("控えで動かす"), `<p>右の「次の行へ」を押して、マクロの動きを1行ずつ見ます。4番の人が残ったのは、なぜですか。</p>${pick(WHY)}`,
    `<p>控えを作り直しました。次は、どうしますか。</p>${pick(AGAIN)}`, m.ran ? back("右の表を見てから、別の方法を選びます。", "頼み方を選び直す") : run("新しい控えで動かす")][m.step];
}
function draw() {
  const t = s.now, m = cur();
  $("tabs").innerHTML = tabsHtml(NAMES, t, i => s.done[i]);
  $("task").innerHTML = `<h2>課題${t + 1}　${NAMES[t]}</h2><p class="story">${STORY[t]}</p>` + (s.done[t]
    ? `<div class="fb ok" role="status"><b>この課題は完了です。</b>${DONE[t]}</div>${t < 2 ? `<button type="button" class="main" data-task="${t + 1}">次の課題へ</button>` : '<a class="button main" href="index.html">体験ラボの一覧へ</a>'}`
    : stepsHtml(STEPS[t], m.step, messageHtml(m) + body(t, m)) + hintsHtml(HINTS[t], s.hint[t]));
  $("bench").innerHTML = [benchMake, benchCount, benchRemove][t]();
  saveState(KEY, s);
}
function run() {
  const m = cur(), t = s.now;
  if (t === 0 && m.step === 0) return say(m, 0, "エラーで止まりました。「集計して」だけでは、どのシートの何を集計するのかが伝わりません。AI は「Sheet1」だろうと考えて書きました。", 1);
  if (t === 1 && m.step === 0) return say(m, 1, "エラーは出ず、「集計」シートに表ができました。", 1);
  if (t === 2 && m.step === 1) return say(m, 0, "3人がキャンセルしたのに、4番の人だけ残りました。エラーは出ていません。", 2);
  m.ran = 1;
  if (t === 0) { const bad = makeRows().filter(r => !r[1]).length; if (!bad) s.done[0] = 1; else say(m, 0, m.tell.includes("paste") && bad === 1 ? "表はできました。でも、名前と電話番号は送ってはいけない情報でした。人数を数えるために必要ではありません。" : `うまくいかなかったことが、${bad}つあります。`); return; }
  const why = (t === 1 ? FIX : AGAIN).find(x => x[1] === m.fix)[2];
  if (why) say(m, 0, why); else s.done[t] = 1;
}
function compare() {
  const m = s.m[1], n = m.n.map(v => Number(v.normalize("NFKC").trim() || NaN)), want = runCount("good", ROSTER).map(r => r[1]), all = runCount("first", ROSTER).map(r => r[1]);
  if (n.some(v => !Number.isInteger(v))) return say(m, 0, "3つとも、数字で入れてください。");
  if (n.every((v, i) => v === want[i])) return say(m, 1, "数えた人数は 2人・3人・2人、表は 3人・4人・3人です。キャンセルした人まで、表に入っていました。", 3);
  if (n.every((v, i) => v === all[i])) return say(m, 0, "キャンセルした人も数えています。「状態」の列を見て、もう一度数えましょう。");
  say(m, 0, `${COURSES.filter((c, i) => n[i] !== want[i]).join("と")}の人数が違います。「状態」が「受付」の人だけを数えます。`);
}
function picked(i) {
  const m = cur(), t = s.now;
  if (t === 1 && m.step === 1) return say(m, CHECK[i][1], CHECK[i][2], CHECK[i][1] ? 2 : 1);
  if (t === 2 && m.step === 0) return say(m, PLACE[i][1], PLACE[i][2], PLACE[i][1] ? 1 : 0);
  if (t === 2 && m.step === 2) return say(m, WHY[i][1], WHY[i][2], WHY[i][1] ? 3 : 2);
  m.fix = (t === 1 ? FIX : AGAIN)[i][1]; m.ran = 0; say(m, 1, "", 4);
}
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || b.id === "same") return; const d = b.dataset, m = cur();
  if (d.task) { s.now = Number(d.task); draw(); scrollTo(0, 0); return; }
  if (b.id === "hint") s.hint[s.now]++;
  else if (b.id === "run") run();
  else if (b.id === "ask") { m.ran = 0; say(m, 1, "", 2); }
  else if (b.id === "stepr") m.r++;
  else if (b.id === "resetr") m.r = 1;
  else if (b.id === "back") { if (s.now) { m.fix = "first"; m.ran = 0; } say(m, 1, "", s.now ? 3 : 1); }
  else if (d.pick) picked(Number(d.pick));
  else return;
  draw();
  if (b.id) $(b.id)?.focus({ preventScroll: true });
});
document.addEventListener("input", e => { const d = e.target.dataset; if (d.n) { s.m[1].n[d.n] = e.target.value; saveState(KEY, s); } });
document.addEventListener("change", e => {
  const k = e.target.dataset.tell, m = s.m[0]; if (!k) return;
  m.tell = m.tell.includes(k) ? m.tell.filter(x => x !== k) : [...m.tell, k];
  draw(); $("i-" + k)?.focus({ preventScroll: true });
});
document.addEventListener("submit", e => { e.preventDefault(); compare(); draw(); $("same")?.focus({ preventScroll: true }); });
draw();
}
