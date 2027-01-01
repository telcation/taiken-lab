// Linux のコマンドの画面。黒い窓の動きは linux-code.js にある
"use strict";
{
const KEY = "linux-v1", RESET = "\u0000reset", NAMES = ["記録を書き足す", "大量の記録から探す", "「許可がありません」を直す"];
const STORY = ["島の気象観測所には、記録をためるサーバーがあります。マウスも画面のボタンもないので、コマンドを打って操作します。今日、8月8日の12時の天気を、記録に書き足します。",
  "昨日、8月7日に、気温のセンサーの調子が悪くなりました。記録は1分に1行で、1日分です。修理の人に、「返事がなかったのは何回か」を伝えます。",
  "記録を本土へ送るプログラム send.sh を、新しく置きました。自動で送る仕組みは、./send.sh と打つのと同じ方法で、このプログラムを動かします。ところが、動きません。"];
const STEPS = [["いまいる場所を確かめる", "何があるかを見る", "今日の記録を読む", "12時の天気を書き足す", "書けたかを確かめる"], ["記録を出してみる", "行の数を数える", "ERROR の行だけを出す", "センサーの異常の回数を答える"],
  ["プログラムを動かしてみる", "権限を見る", "権限を直して、もう一度動かす", "だれが何をできるかを読む"]];
const FLAGS = [["pwd", "ls", "read", "write", "check"], ["cat", "count", "error", "answer"], ["denied", "perm", "run", "quiz"]];
const DATAFILE = HOME + "/data/0808.txt", LOGFILE = HOME + "/0807.log", SEND = "/srv/weather/send.sh";
const QUIZ = ["読むこと、書き換えること、動かすこと", "読むことと、動かすこと", "読むことだけ", "何もできない"];
const DONE = ["記録に1行増えました。「>>」は後ろに書き足し、「>」は中身を空にしてから書きます。1文字の違いで、朝からの記録が全部消えます。Linux は「消してよいですか」と聞かないので、打つ前に見直し、打った後に <code>cat</code> で確かめます。",
  "センサーの異常は37回でした。<code>grep</code> は行を選ぶ、<code>wc -l</code> は行を数える、と1つずつは小さな道具です。「|」（パイプ）でつなぐと、1,440行からでもすぐに答えが出ます。grep の結果を見ると、異常は13時7分から15時31分に集まっています。修理の人には、この時刻も伝えると役に立ちます。",
  "送信プログラムが動きました。Linux では、ファイルごとに「自分」「グループ」「ほかの人」の権限が決まっています。「動かないから、とりあえず 777」ではなく、要る権限だけを付けます。"];
const HINTS = [["ls の結果に data が出ます。data はフォルダーです。cd data で、その中に移れます。", "0808.txt は data の中にあります。data に移らずに >> で書くと、いまいる場所に新しいファイルができます。", "書き足す形は「echo \"書きたい文字\" >> ファイルの名前」です。時刻と sunny の間、sunny と数字の間は、半角の空白1つです。"],
  ["cat の後ろに、読むファイルの名前を書きます。名前を途中まで打って Tab キーを押すと、続きが入ります。", "grep の結果を、もう一度 grep に渡せます。「|」は、多くのキーボードで、Shift を押しながら「¥」のキーです。", "1つ目で ERROR の行を選び、2つ目で sensor の行を選び、最後に wc -l で数えます。つなぐ「|」は2つです。"],
  ["ls -l の左の「rw-r--r--」は、3文字ずつ、自分・グループ・ほかの人の順です。x がどこにもありません。", "chmod は「chmod 付けたい権限 ファイルの名前」の形です。+x は「動かす権限を付ける」という意味です。", "数字なら、読む4・書く2・動かす1を足して、自分・グループ・ほかの人の順に並べます。7は全部、5は読むと動かす、4は読むだけです。"]];
const WORDS = [[["pwd", "いまいる場所を出す"], ["ls", "いまいる場所にあるものを出す"], ["cd data", "data に移る。cd .. で1つ上、cd だけで最初の場所"], ["cat 名前", "ファイルの中身を出す"], ["echo \"文字\"", "文字を出す"], [">　>>", "出したものを、画面ではなくファイルに書く"]],
  [["cat 名前", "ファイルの中身を出す"], ["grep 言葉 名前", "その言葉がある行だけを出す"], ["wc -l 名前", "行の数を数える"], ["A | B", "A の結果を、画面に出さずに B へ渡す"], ["clear", "窓の表示を消す（ファイルは消えない）"]],
  [["./send.sh", "いまいる場所の send.sh を動かす"], ["ls -l", "権限や大きさも付けて、一覧を出す"], ["cat 名前", "ファイルの中身を出す"], ["chmod +x 名前", "動かす権限を付ける"], ["chmod 755 名前", "権限を数字で決める"]]];

let s = loadState(KEY, { v: 1, now: 0, hint: [0, 0, 0], cmds: [[], [], []], answer: 0, quiz: 0, msg: ["", "", ""] });
const live = [0, 1, 2].map(start); let pos = -1;
const esc2 = t => esc(t).replace(/`([^`]+)`/g, "<code>$1</code>");
const norm = t => t.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\u00a0/g, " ");

function start(t) {
  const x = { sh: createShell(WORLD[t]), flags: {}, log: [], said: null, flow: null };
  s.cmds[t].forEach(c => step(x, t, c)); return x;
}
// 1つ打つ。画面の表示、できたこと、説明をまとめて進める
function step(x, t, c) {
  if (c === RESET) { x.sh.reset(); x.log.push({ sys: "ファイルを、はじめの状態に戻しました（練習用の機能です）" }); x.said = ["ファイルを戻しました", "いまいる場所は変わっていません。続きから打てます。"]; delete x.flags.check; delete x.flags.run; if (t === 0) delete x.flags.write; return; }
  const prompt = x.sh.prompt(), r = x.sh.run(c);
  if (r.clear) x.log = []; else x.log.push({ prompt, cmd: c, out: r.out, sys: r.stopped && "（この練習では動かしません）" });
  x.said = explain(r, c, x.sh);
  if (r.stages.length > 1 || (t === 1 && r.stages.length)) x.flow = r.stages.map((g, i) => ({ text: g.text, lines: g.lines, out: g.out, from: i ? "" : g.from }));
  judge(x, t, r);
}
function judge(x, t, r) {
  const f = x.flags, st = r.stages[r.stages.length - 1], ok = !r.stopped && !r.errors.length, one = r.stages.length === 1 && !r.wrote;
  if (!st) return;
  if (t === 0) {
    const text = x.sh.get(DATAFILE).text, good = text === TODAY + NEWLINE;
    if (ok && one && st.name === "pwd") f.pwd = 1;
    if (ok && one && st.name === "ls") f.ls = 1;
    const seen = ok && st.name === "cat" && !r.wrote && r.reads.includes(DATAFILE);
    if (seen) f.read = 1;
    if (good) { if (!f.write) f.check = 0; f.write = 1; if (seen) f.check = 1; } else { f.write = 0; f.check = 0; }
    if (seen && !text.startsWith(TODAY)) x.said = ["朝の記録がありません", "6時と9時の記録が消えています。下のボタンでファイルを戻して、もう1つの記号を試しましょう。", 1];
    const w = r.wrote; if (!w) return;
    if (w.made) x.said = ["新しいファイルができました", `\`${w.path}\` は、いままでなかったファイルです。名前が違うか、いる場所が違います。今日の記録は data の中の 0808.txt です。`, 1];
    else if (w.path !== DATAFILE) x.said = ["別のファイルに書きました", `書いた先は \`${w.path}\` です。今日の記録は data の中の 0808.txt です。下のボタンで戻して、やり直せます。`, 1];
    else if (!good) x.said = !w.add ? ["朝の記録が消えました", "「>」は、ファイルの中身を空にしてから書きます。6時と9時の記録は、もうありません。本物では、元に戻すボタンはありません。下のボタンで戻して、もう1つの記号を試しましょう。", 1]
      : ["頼まれた内容と違います", "書き足す行は `12:00 sunny 31.2` です。`cat` で中身を見て、違う所を探しましょう。下のボタンで、書く前に戻せます。", 1];
    else x.said = ["何も出ないのは、うまくいった印です", "出したものがファイルに書かれたので、画面には何も出ません。`cat` で中身を確かめましょう。"];
  }
  if (t === 1) {
    if (ok && one && st.name === "cat" && r.reads.includes(LOGFILE)) f.cat = 1;
    const onLog = r.stages.some(g => g.from === LOGFILE), lines = r.out.split("\n").filter(Boolean);
    if (ok && onLog && st.name === "wc" && /^1440\b/.test(r.out.trim())) f.count = 1;
    if (ok && onLog && lines.length === 56 && lines.every(l => l.includes("ERROR"))) f.error = 1;
  }
  if (t === 2) {
    if (r.errors.some(e => e.includes("send.sh: Permission denied"))) f.denied = 1;
    if (ok && st.name === "ls" && st.args.some(a => /^-.*l/.test(a)) && r.seen.includes(SEND)) f.perm = 1;
    const mode = x.sh.get(SEND).mode, ran = r.ran.find(p => p.path === SEND);
    if (f.run && f.run !== mode) delete f.run;
    if (!ran) return;
    if (mode & 0o022) x.said = ["動きました。でも、危ない権限です", `${mode & 2 ? "ほかの人" : "グループの人"}も send.sh を書き換えられます。見学に来た人の番号でも、記録の送り先を変えられてしまいます。書く権限（w）を自分だけにして、もう一度動かしましょう。`, 1];
    else if (!ran.direct && !(mode & 0o100)) x.said = ["bash に読ませると動きます", "`bash send.sh` は、bash がファイルを読んで動かすので、動かす権限が要りません。でも、自動で送る仕組みは `./send.sh` で動かします。権限を直しましょう。", 1];
    else if (ok && ran.direct) { f.run = mode; x.said = ["送信できました", "send.sh の中の命令が、上から順に動きました。"]; }
  }
}
// 結果の意味を、日本語で説明する。[見出し, 文, 注意かどうか]
function explain(r, c, sh) {
  if (/[！-～　]/.test(c)) return ["全角の文字が入っています", "コマンドも空白も、半角で打ちます。キーボードの「半角/全角」キーで切り替えます。", 1];
  if (r.stopped) return ["この練習では動かしません", r.stopped, 1];
  const e = r.errors[0] || "", st = r.stages[r.stages.length - 1], n = (e.match(/^(?:bash: )?(?:\w+: )?(?:cannot \w+ (?:\w+ )?)?'?([^':]+)'?:/) || [])[1];
  if (/command not found/.test(e)) {
    const w = e.replace(/^bash: /, "").split(":")[0];
    if (sh.get(w) && !sh.get(w).dir) return ["コマンドが見つかりません", `いまいる場所のプログラムを動かすときは、前に「./」を付けて \`./${w}\` と打ちます。`, 1];
    return ["コマンドが見つかりません", /[A-Z]/.test(w) && ["pwd", "ls", "cd", "cat", "echo", "grep", "wc", "chmod"].includes(w.toLowerCase()) ? `Linux では、大文字と小文字は別の文字です。\`${w.toLowerCase()}\` と小文字で打ちます。` : "つづりが違うか、コマンドと次の言葉の間に空白がありません。", 1];
  }
  if (/syntax error/.test(e)) return ["書き方が途中です", "「>」や「|」の前か後ろに、要るものがありません。", 1];
  if (/No such file/.test(e)) return ["その名前のものがありません", "つづりが違うか、いまいる場所にありません。`pwd` で場所を、`ls` で名前を確かめます。大文字と小文字も区別します。", 1];
  if (/Is a directory/.test(e)) return ["それはフォルダーです", "フォルダーの中を見るときは `ls`、中に移るときは `cd` を使います。", 1];
  if (/Not a directory/.test(e)) return ["それはフォルダーではありません", "`cd` で移れるのは、フォルダーだけです。ファイルの中身は `cat` で見ます。", 1];
  if (/too many arguments/.test(e)) return ["行き先が2つ以上あります", "`cd` の後ろに書くのは、1つだけです。", 1];
  if (/Permission denied/.test(e)) return ["許可がありません", r.stages.some(g => g.name.includes("/")) ? "ファイルはありますが、動かす権限がありません。`ls -l` で権限を見ます。" : "そのファイルやフォルダーを、読んだり書いたりする権限がありません。", 1];
  if (/Operation not permitted/.test(e)) return ["権限を変えられません", "権限を変えられるのは、そのファイルの持ち主だけです。", 1];
  if (/invalid mode/.test(e)) return ["権限の書き方が違います", "`chmod 755 send.sh` や `chmod +x send.sh` のように、権限を先に、ファイルの名前を後に書きます。", 1];
  if (/missing operand|Usage: grep/.test(e)) return ["書くものが足りません", "コマンドの後ろに、要るものを空白で区切って書きます。下の表に書き方があります。", 1];
  if (e) return ["うまくいかなかった所があります", "英語の文に、コマンドの名前と、うまくいかなかったものの名前が出ています。", 1];
  if (!st) return ["何も打たずに Enter を押しました", "次のコマンドを打てます。"];
  if (r.miss) return ["当てはまる行がありません", "`grep` は、見つからないと何も出しません。大文字と小文字も区別します。", 1];
  if (r.wrote) return ["何も出ないのは、うまくいった印です", "出したものは、画面ではなくファイルに書かれました。"];
  if (r.stages.length > 1) return ["コマンドがつながりました", "左のコマンドが出したものを、右のコマンドが受け取りました。画面に出るのは、最後の結果だけです。"];
  return { pwd: ["いまいる場所です", "「/」で区切って、外側のフォルダーから順に書いてあります。"], ls: st.args.some(a => /^-.*l/.test(a)) ? ["くわしい一覧です", "左から、権限、数、持ち主、グループ、大きさ、日時、名前です。"] : ["いまいる場所にあるものです", "`ls` の後ろにフォルダーの名前を書くと、その中を出します。"],
    cd: ["場所を移りました", `\`cd\` は、うまくいくと何も出しません。入力する所の左の表示が、いまいる場所に変わります。`], cat: ["ファイルの中身です", r.out.length > 9999 ? "1440行が一気に流れました。上に戻ると、始めのほうも見られます。目で数えるのは大変です。" : "`cat` は、見るだけです。ファイルは変わりません。"],
    echo: ["文字を出しました", "画面に出ただけで、ファイルには書いていません。"], grep: ["当てはまる行だけが出ました", "ファイルの中身は変わっていません。"], wc: ["数えた結果です", st.args.includes("-l") ? "左の数が、行の数です。" : "左から、行の数、言葉の数、大きさです。行の数だけなら `wc -l` です。"],
    chmod: ["権限を変えました", "何も出ないのは、うまくいった印です。`ls -l` で確かめられます。"], clear: ["窓の表示を消しました", "消えたのは表示だけです。ファイルは残っています。"] }[st.name] || ["動きました", "結果が、黒い窓に出ています。"];
}
const flagsOf = t => t === 1 ? { ...live[1].flags, answer: s.answer } : t === 2 ? { ...live[2].flags, quiz: s.quiz } : live[0].flags;
const stepOf = t => { const f = flagsOf(t), i = FLAGS[t].findIndex(k => !f[k]); return i < 0 ? 9 : i; };
function body(t, i) {
  const C = x => `<code>${x}</code>`;
  if (t === 0) return [`<p>右の黒い窓の下の欄に ${C("pwd")} と打って、Enter キーを押します。</p>`, `<p>${C("ls")} と打ちます。「エル・エス」です。</p>`,
    `<p>${C("cd data")} で data に移ります。次に ${C("ls")} で名前を見て、${C("cat")} で今日（8月8日）の記録を出します。</p>`,
    `<p>書き足すのは、次の1行です。</p><p>${C("12:00 sunny 31.2")}</p><p>${C('echo "文字" 記号 ファイルの名前')} の形で書きます。ファイルに書く記号は ${C("&gt;")} と ${C("&gt;&gt;")} の2つがあります。どちらかを選んで試します。</p>`,
    `<p>何も表示されなくても、書けています。${C("cat")} で、もう一度中身を出します。</p>`][i];
  if (t === 1) return [`<p>${C("ls")} で名前を見て、${C("cat")} で中身を出します。</p>`, `<p>目で数えるのは大変です。${C("wc -l 0807.log")} で、行の数を出します。</p>`,
    `<p>異常の行には「ERROR」という言葉があります。${C("grep ERROR 0807.log")} で、その行だけを出します。</p>`,
    `<p>ERROR には、センサー（sensor）と通信（network）の2種類があります。</p><p>「|」（パイプ）を使うと、結果を次のコマンドに渡せます。たとえば ${C("grep ERROR 0807.log | wc -l")} は、ERROR の行を数えます。</p><p>センサーの異常だけを数えるには、何をつなぎますか。</p>${messageHtml({ msg: s.msg[1], ok: 0 })}<form class="ans" id="ans"><label for="num">センサーの異常</label><input id="num" inputmode="numeric" autocomplete="off"><span>回</span><button class="main">答える</button></form>`][i];
  const mode = live[2].sh.get(SEND).mode;
  return [`<p>${C("./send.sh")} と打ちます。「./」は「いまいる場所の」という意味です。</p>`, `<p>「Permission denied」は「許可がありません」です。${C("ls -l")} で、くわしい一覧を出します。</p>`,
    `<p>左の ${C("-rw-r--r--")} が権限です。r は読む、w は書く、x は動かす権限です。</p><p>${C("chmod")} で権限を変えて、もう一度 ${C("./send.sh")} を動かします。よく見かける ${C("chmod 777 send.sh")} と、${C("chmod +x send.sh")} の、どちらにしますか。</p>`,
    `<p>いまの send.sh の権限は ${C(rwx(mode))} です。</p><p>「ほかの人」が send.sh にできることは、どれですか。</p>${messageHtml({ msg: s.msg[2], ok: 0 })}${optionsHtml(QUIZ, "quiz")}`][i];
}
function task() {
  const t = s.now, i = stepOf(t);
  $("task").innerHTML = `<h2>課題${t + 1}　${NAMES[t]}</h2><p class="story">${STORY[t]}</p>` + (i === 9
    ? `<div class="fb ok" role="status"><b>この課題は完了です。</b>${DONE[t]}</div>${t < 2 ? `<button type="button" class="main" data-task="${t + 1}">次の課題へ</button>` : '<a class="button main" href="index.html">体験ラボの一覧へ</a>'}`
    : stepsHtml(STEPS[t], i, body(t, i)) + hintsHtml(HINTS[t], s.hint[t]));
}
function figure() {
  const t = s.now, x = live[t], sh = x.sh;
  if (t === 0) {
    const here = p => p === sh.cwd, tag = p => here(p) ? "<em>いまここ</em>" : "";
    const node = (n, p, name) => `<li><span class="${n.dir ? "d" : ""} ${here(p) ? "here" : ""} ${p === DATAFILE && !n.text.startsWith(TODAY) ? "bad" : ""}">${esc(name)}${n.dir ? "（フォルダー）" : `　${(n.text.match(/\n/g) || []).length}行`}${tag(p)}</span>${n.dir ? `<ul>${Object.keys(n.kids).sort().map(k => node(n.kids[k], p + "/" + k, k)).join("")}</ul>` : ""}</li>`;
    const out = sh.cwd.startsWith(HOME) ? "" : `<p>いまは、この図より外側の <code>${esc(sh.cwd)}</code> にいます。<code>cd</code> だけを打つと、student に戻ります。</p>`;
    return `<p class="cap">フォルダーの図</p>${out}<ul class="tree">${node(sh.get(HOME), HOME, "student")}</ul>`;
  }
  if (t === 1) {
    if (!x.flow) return "";
    const f = x.flow, from = f[0].from && f[0].from.split("/").pop();
    return `<p class="cap">いま打ったコマンドの流れ</p><ol class="flow">${from ? `<li><code>${esc(from)}</code><strong>${(sh.get(f[0].from).text.match(/\n/g) || []).length}行</strong></li>` : ""}${f.map(g => `<li><code>${esc(g.text)}</code>${/^wc /.test(g.text) ? `答えは <strong>${esc(g.out.trim().split(" ")[0])}</strong>` : `<strong>${g.lines}行</strong>`}</li>`).join("")}</ol>`;
  }
  const mode = sh.get(SEND).mode, cell = (sft, bit) => { const on = mode >> sft & bit, bad = on && bit === 2 && sft < 6; return `<td class="${bad ? "x" : on ? "y" : "n"}">${on ? bad ? "できる（危ない）" : "できる" : "できない"}</td>`; };
  return `<p class="cap">send.sh の権限　<code>${rwx(mode)}</code></p><table class="perm"><thead><tr><th>だれが</th><th>読む r</th><th>書く w</th><th>動かす x</th></tr></thead><tbody>${[["自分", 6], ["グループ", 3], ["ほかの人", 0]].map(([n, k]) => `<tr><th>${n}</th>${cell(k, 4)}${cell(k, 2)}${cell(k, 1)}</tr>`).join("")}</tbody></table>`;
}
function draw() {
  const t = s.now, x = live[t];
  $("tabs").innerHTML = tabsHtml(NAMES, t, i => stepOf(i) === 9); task();
  $("prompt").textContent = x.sh.prompt();
  $("screen").innerHTML = x.log.map(l => (l.cmd === undefined ? "" : `<span class="cmd">${esc(l.prompt)} ${esc(l.cmd)}</span>\n${esc(l.out)}`) + (l.sys ? `<span class="sys">${esc(l.sys)}</span>\n` : "")).join("") || '<span class="sys">下の欄にコマンドを打って、Enter キーを押します。</span>';
  const [a, b, bad] = x.said || ["ここに、結果の意味が出ます", "黒い窓の表示は、本物と同じ英語です。意味は、この欄に日本語で出ます。"];
  $("say").className = "say" + (bad ? " bad" : ""); $("say").innerHTML = `<b>${esc(a)}</b><p>${esc2(b)}</p>`;
  $("figure").innerHTML = figure();
  $("words").innerHTML = `<p class="cap">この課題で使うコマンド</p><table class="words"><tbody>${WORDS[t].map(([c, d]) => `<tr><td><code>${esc(c)}</code></td><td>${esc(d)}</td></tr>`).join("")}</tbody></table><p style="margin-top:12px">上矢印キーで前に打ったコマンドが出ます。Tab キーで名前の続きが入ります。</p>`;
  $("screen").scrollTop = $("screen").scrollHeight; saveState(KEY, s);
}
function enter(c) { s.cmds[s.now].push(c); step(live[s.now], s.now, c); pos = -1; draw(); }
$("form").addEventListener("submit", e => { e.preventDefault(); const c = norm($("cmd").value); $("cmd").value = ""; if (c.trim()) enter(c); $("cmd").focus({ preventScroll: true }); });
$("cmd").addEventListener("keydown", e => {
  if (e.isComposing) return; const el = e.target, old = s.cmds[s.now].filter(c => c !== RESET);
  if (e.key === "Tab" && !e.shiftKey && el.value.trim()) { e.preventDefault(); el.value = live[s.now].sh.complete(el.value); }
  else if (e.key === "ArrowUp" && old.length) { e.preventDefault(); pos = Math.min(pos + 1, old.length - 1); el.value = old[old.length - 1 - pos]; }
  else if (e.key === "ArrowDown" && pos >= 0) { e.preventDefault(); pos--; el.value = pos < 0 ? "" : old[old.length - 1 - pos]; }
  else if (e.key === "c" && e.ctrlKey && el.selectionStart === el.selectionEnd) { e.preventDefault(); el.value = ""; pos = -1; }
});
$("screen").addEventListener("click", () => { if (!String(getSelection())) $("cmd").focus({ preventScroll: true }); });
$("task").addEventListener("submit", e => {
  e.preventDefault(); const v = $("num").value.replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 65248)).replace(/[^\d]/g, "");
  if (v === "37") { s.answer = 1; s.msg[1] = ""; } else s.msg[1] = { "": "数字で答えます。", 1440: "1440は、全部の行の数です。異常ではない行も入っています。", 56: "56は、ERROR の行の数です。通信（network）の異常も入っています。", 61: "61は、sensor の行の数です。1時間ごとの「sensor check」は、異常ではありません。", 19: "19は、通信（network）の異常の数です。", 24: "24は、1時間ごとの「sensor check」の数です。これは異常ではありません。" }[v] || "数が違います。つないだコマンドの最後に出た数を答えます。";
  draw(); $("num")?.focus({ preventScroll: true });
});
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.task) { s.now = Number(d.task); pos = -1; $("cmd").value = ""; draw(); scrollTo(0, 0); return; }
  if (b.id === "reset") return enter(RESET);
  if (b.id === "hint") s.hint[s.now]++;
  else if (d.quiz) {
    const o = live[2].sh.get(SEND).mode & 7, right = (o & 5) === 5 ? 1 : o & 4 ? 2 : 3;
    if (Number(d.quiz) === right) { s.quiz = 1; s.msg[2] = ""; } else s.msg[2] = `権限は、先頭の「-」の後から3文字ずつ、自分・グループ・ほかの人の順です。ほかの人は、最後の3文字です。`;
  } else return;
  draw(); if (b.id) $(b.id)?.focus({ preventScroll: true });
});
draw();
}
