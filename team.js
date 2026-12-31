// GitHub の共同作業の画面。ページの内容と Git の動きは team-code.js にある
"use strict";
{
const KEY = "team-v1", NAMES = ["変更を届ける", "2人の変更を合わせる", "公開の前に見てもらう"];
const STORY = ["商店街の夏まつりの案内ページを、石田さんと2人で作っています。会場が、駅前広場からさくら公園に変わりました。あなたが直して、石田さんの PC にも届けます。",
  "会長に頼まれて、あなたは開始を17時に早めました。同じころ、石田さんは花火のために、終わりを21時に延ばしていました。2人が、同じ行を直していたのです。",
  "案内ページは、GitHub の main（メイン）に入ると、すぐに公開される仕組みになりました。会長から、雨の日の予定も載せてほしいと頼まれました。"];
const MEMO = ["会場は「さくら公園」に変わりました。案内ページを直してください。", "始まりは17時、終わりは花火のあとの21時です。",
  "雨のときは、次の日の8月8日（日）に行います。", "屋台の値段を足してください。金魚すくいは1回300円、かき氷は1杯200円です。ほかの行は、変えないでください。"];
const SAID = { edit: ["場所の行を書き換えました。まだ、画面の中だけです。", "場所の行は、もう書き換えてあります。"],
  save: ["ファイルに保存しました。", "新しく保存するものがありません。"],
  commit: ["あなたの PC の中に、変更を記録しました。", "記録する変更がありません。コミットで記録するのは、保存したファイルの変更です。"],
  push: ["あなたの記録を、GitHub に送りました。", "送る記録がありません。プッシュで送るのは、コミットした記録です。"],
  pull: ["石田さんが、GitHub から新しい記録を取り込みました。", "GitHub に、石田さんの知らない新しい記録はありません。"] };
const LOST = [["会場の変更も、持ち物の行も残っている", 0, "持ち物の行は、コミットしただけでした。コミットの記録は、壊れた PC の中にしかありません。"],
  ["会場の変更だけが残っている", 1, ""], ["何も残っていない", 0, "会場の変更は、プッシュしてあります。GitHub から取り直せます。"]];
const REJECT = [["強制的に送って、GitHub を自分の記録に置き換える", "force", "プッシュできました。ところが、石田さんの「終わりを21時に変更」が GitHub から消えました。石田さんから「花火の時間が消えています」と連絡が来ました。"],
  ["自分の変更をあきらめて、石田さんの記録に合わせる", "give", "GitHub とはそろいました。でも、開始が18時に戻っています。会長から「17時のはずです」と電話が来ました。"],
  ["プルして、石田さんの変更を取り込む", "pull", ""]];
const JOIN = [["自分の行だけを残す", "mine", "終わりが20時です。21時からの花火の前に、お客さんが帰ってしまいます。"], ["石田さんの行だけを残す", "hers", "開始が18時です。17時に始まることが伝わりません。"],
  ["印の3行だけを消して、2つの行を残す", "two", "時間が2つ出ています。お客さんは、どちらが正しいのか分かりません。"], ["このまま、何も直さない", "marks", "「<<<<<<<」や「=======」が、ページに出てしまいました。印は、Git が人に知らせるために書いたものです。"],
  ["印を消して、「17時から21時まで」の1行にする", "both", ""]];
const NEXT = [["急いで main を直して、もう一度プッシュする", "いまの間違いは直ります。でも、次に間違えたときも、また公開されてから気付きます。やり方を変えましょう。"],
  ["次からは、自分で3回読み直してからプッシュする", "読み直すのは良いことです。でも、「次の日は9日」と思い込んでいると、何回読んでも気付けません。"],
  ["main とは別の場所で直して、もう1人に見てもらってから main に入れる", ""]];
const LOOK = [["place", "場所の行を消している", 1], ["fish", "金魚すくいを 300円と書いている", 0], ["ice", "かき氷を 2000円と書いている", 1]];
const SAY = [["「間違いだらけです。ちゃんと見てください」", 0, "石田さんは、どこを直せばよいのか分かりません。気持ちよく続けられる書き方にしましょう。"],
  ["「直しておいてください」", 0, "どこを、どう直すのかが書いてありません。"],
  ["「場所の行が消えています。かき氷は、メモでは200円です。確かめてもらえますか」", 1, ""]];
const STEPS = [["変更を石田さんに届ける", "PC が壊れたときを考える"], ["プッシュする", "次にすることを選ぶ", "ファイルの直し方を選ぶ", "ページを確かめる", "コミットして、プッシュする"],
  ["main にプッシュする", "次からのやり方を選ぶ", "石田さんの変更を見る", "石田さんへのコメントを選ぶ", "main に合わせる"]];
const DONE = ["GitHub に送った変更だけが残りました。PC の中に記録するのが<b>コミット</b>、GitHub に送るのが<b>プッシュ</b>、GitHub から取り込むのが<b>プル</b>です。コミットには「場所をさくら公園に変更」のような説明を付けます。後から見た人にも、何を変えたのかが分かります。",
  "2人の変更が、どちらも GitHub に入りました。石田さんも、プルすれば同じ内容になります。同じ行を別々に直して、Git が決められなくなることを<b>コンフリクト</b>と呼びます。故障ではなく、「人が決めてください」という合図です。始める前にプルしておくと、起こりにくくなります。",
  "間違いは、公開される前に直りました。main とは別に作る場所を<b>ブランチ</b>、「この変更を main に入れてください」と頼むことを<b>プルリクエスト</b>、中身を見て確かめることを<b>レビュー</b>、main に合わせることを<b>マージ</b>と呼びます。"];
const HINTS = [["図の左から右へ、変更が1つずつ進みます。色の付いた箱は、新しい内容が届いた所です。", "保存しただけでは、GitHub には何も届きません。間に、あと2つの操作があります。", "GitHub に届いた後、石田さんの PC に入れるには、石田さんの側の操作も要ります。"],
  ["GitHub には、あなたの PC にない石田さんの記録があります。", "先に石田さんの変更を取り込みます。コンフリクトの印は、「=======」の上があなた、下が石田さんの行です。", "どちらか1つを選ぶのではなく、会長のメモに合う1行を考えます。"],
  ["間違いに気付いたのは、公開される前でしたか、後でしたか。", "赤い「-」の行は消した行、緑の「+」の行は足した行です。会長のメモと、1行ずつ比べます。", "コメントは、「どこが」「どう違うか」が分かるように書きます。"]];
let s = loadState(KEY, { v: 1, now: 0, hint: [0, 0, 0], done: [0, 0, 0], g: start1(), look: [], m: [{ step: 0, msg: "", ok: 0 }, { step: 0, msg: "", ok: 0, repo: "start", join: "" }, { step: 0, msg: "", ok: 0, slip: 0 }] });
const cur = () => s.m[s.now];
const say = (ok, msg, step) => { const m = cur(); m.ok = ok; m.msg = msg; if (step !== undefined) m.step = step; };
const memo = (i, title = "会長のメモ") => `<div class="memo"><h3>${title}</h3><p>${MEMO[i]}</p></div>`;
const chips = list => list.map(c => `<span class="${c.by === "あなた" ? "you" : "her"}"><small>${c.by}</small>${c.title}</span>`).join("");
const placesHtml = list => `<ol class="places ${list.length === 3 ? "three" : ""}">${list.map(p => `<li><em>${p.via || ""}</em><div class="box ${p.cls || ""}"><b>${p.name}</b>${p.html}</div></li>`).join("")}</ol>`;
const web = (title, file, bad) => `<div class="web ${bad ? "bad" : ""}"><h3>${title}</h3><div class="pg">${file.join("\n")}</div></div>`;
const codeBox = (title, rows) => `<p class="cap">${title}</p><div class="code diff" tabindex="0">${rows.map(([cls, no, t]) => `<div class="row two ${cls}"><span class="no">${no}</span><span class="tx">${esc(t)}</span></div>`).join("")}</div>`;
const four = (file, fileCls, r, news) => placesHtml([{ name: "手元のファイル", html: `<span>${file}</span>`, cls: fileCls },
  { via: "→ コミット", name: "あなたの PC の記録", html: chips(r.local), cls: news(r.local) }, { via: "→ プッシュ", name: "GitHub", html: chips(r.hub), cls: news(r.hub) }, { via: "→ プル", name: "石田さんの PC", html: chips(r.mate), cls: news(r.mate) }]);

function bench1() {
  const g = s.g, m = cur(), edited = same(g.edit, NEW), saved = same(g.file, NEW), play = m.step === 0 && !s.done[0];
  const ops = [["edit", "場所を書き換える"], ["save", "保存する"], ["commit", "コミットする"], ["push", "プッシュする"], ["pull", "石田さんがプルする"]];
  return memo(0) + (play ? `<div class="bar">${ops.map(([k, t]) => `<button type="button" id="op-${k}" data-op="${k}">${t}</button>`).join("")}<button type="button" class="main" id="ask">石田さんに「変わりましたか」と聞く</button></div>${messageHtml(m)}` : "")
    + four(saved ? "場所はさくら公園（保存した）" : edited ? "場所はさくら公園（まだ保存していない）" : "場所は駅前広場", saved ? "hot" : "", g, r => r.length > 1 ? "hot" : "")
    + `<div class="webs">${web("あなたの画面", g.file)}${web("石田さんの画面", last(g.mate).file)}</div>`;
}
function bench2() {
  const m = cur(), done = s.done[1], r = REPO2[done ? "done" : m.repo], open = !done && m.step >= 2;
  const file = done || (m.step >= 3 && m.join === "both") ? "17時から21時まで" : open ? m.step === 2 ? "コンフリクトの印がある" : "直した" : m.repo === "give" ? "18時から21時まで" : "17時から20時まで";
  const lost = m.repo === "force" && !done;
  let html = memo(1) + four(file, open && m.step === 2 ? "bad" : done ? "hot" : "", r, list => lost && list === r.hub ? "bad" : done && list.length > 3 ? "hot" : "");
  if (open && m.step === 2) html += codeBox("手元のファイル（index.html）", CONFLICT.map((t, i) => [/^[<=>]{7}/.test(t) ? "mark" : "", i + 1, t]));
  else if (open) html += (m.step === 3 ? '<div class="bar"><button type="button" class="main" id="check">ページを開いて確かめる</button></div>' : "") + codeBox("直したファイル（index.html）", MERGES[m.join].map((t, i) => ["", i + 1, t]));
  if (open && m.step === 2 && m.join) html += `<div class="webs one">${web("さっき選んだ直し方のページ", MERGES[m.join], 1)}</div>`;
  else if (m.step === 4 || done) html += `<div class="webs one">${web("直したページ", BOTH)}</div>`;
  else if (!open) html += `<div class="webs">${web("あなたの画面", last(r.local).file, m.repo === "give")}${web("GitHub に入っている内容", last(r.hub).file, lost)}</div>`;
  return html;
}
function bench3() {
  const m = cur(), done = s.done[2], late = done || m.step >= 2;
  if (!late) {
    const out = m.step === 1, before = [CB], after = [CB, CR];
    return memo(2) + placesHtml([{ name: "あなたの PC の記録", html: chips(after), cls: "hot" }, { via: "→ プッシュ", name: "GitHub の main", html: chips(out ? after : before), cls: out ? "bad" : "" }, { via: "→ すぐに公開", name: "公開ページ", html: `<span>${out ? "雨のときは 8月9日（日）" : "雨の日の予定は、まだない"}</span>`, cls: out ? "bad" : "" }])
      + `<div class="webs one">${web("公開ページ", out ? BADRAIN : BOTH, out)}</div>`;
  }
  const fixed = done || m.step === 4, slip = m.slip && !done, file = done ? BRANCH_OK : slip ? BRANCH_BAD : MAIN3, branch = fixed ? BRANCH_OK : BRANCH_BAD;
  let n = 0;
  const rows = diff(MAIN3, branch).map(([k, t]) => [k === "+" ? "plus" : k === "-" ? "minus" : "", k === "-" ? "" : ++n, `${k} ${t}`]);
  return memo(3, "会長から石田さんへのメモ") + placesHtml([{ name: "石田さんのブランチ", html: chips(fixed ? [CS, CS2] : [CS]), cls: fixed ? "hot" : "" }, { via: "→ 見てから合わせる", name: "GitHub の main", html: chips([CF, ...(done || slip ? [CG] : [])]), cls: done ? "hot" : slip ? "bad" : "" }, { via: "→ すぐに公開", name: "公開ページ", html: `<span>${done ? "屋台の値段が出た" : slip ? "場所が消え、かき氷が 2000円" : "屋台の値段は、まだない"}</span>`, cls: done ? "hot" : slip ? "bad" : "" }])
    + (done ? "" : codeBox(`石田さんの変更${fixed ? "（直した後）" : ""}　赤は消した行、緑は足した行`, rows)) + `<div class="webs one">${web("公開ページ", file, slip)}</div>`;
}
function body(t, m) {
  const pick = list => optionsHtml(list.map(x => x[0]), "pick"), btn = (id, text) => `<button type="button" class="main" id="${id}">${text}</button>`;
  if (t === 0) return ["<p>右のボタンを押すと、変更がどこまで進んだかが、図に出ます。届いたと思ったら、石田さんに聞きます。</p>",
    `<p>石田さんに届きました。この後、あなたは「持ち物」の行も足し、コミットだけして帰りました。その夜、あなたの PC が壊れました。</p><p>新しい PC で GitHub から取り直すと、何が残っていますか。</p>${pick(LOST)}`][m.step];
  if (t === 1) return [`<p>あなたは開始を17時に直し、コミットまで済ませました。</p>${btn("push2", "プッシュする")}`,
    `<p>図の「GitHub」には、あなたの PC にない記録があります。どうしますか。</p>${pick(REJECT)}`,
    `<p>同じ行を2人が直していたので、Git には、どちらが正しいか決められません。右のファイルに、印が付きました。</p><p>「=======」の上があなたの行、下が石田さんの行です。</p>${pick(JOIN)}`,
    "<p>ファイルを直しました。送る前に、右の「ページを開いて確かめる」を押します。</p>", `<p>会長のメモのとおりです。</p>${btn("finish2", "コミットして、プッシュする")}`][m.step];
  return [`<p>あなたは、雨の日の予定を足して、コミットまで済ませました。</p>${btn("push3", "main にプッシュする")}`,
    `<p>公開ページを見たお客さんから、「8月9日は月曜日ですよ」と電話が来ました。次からは、どうしますか。</p>${pick(NEXT)}`,
    `<p>雨の日の日付は直しました。今度は石田さんが、屋台の値段を足しました。main ではなく、別の場所（ブランチ）で直して、「見てください」と頼んできました。</p><p>メモと違う所を、全部選びます。</p><ul class="tick">${LOOK.map(([v, x]) => `<li><label><input type="checkbox" id="look-${v}" data-look="${v}" ${s.look.includes(v) ? "checked" : ""}>${x}</label></li>`).join("")}</ul><p>${btn("tell", "選んだ所を伝える").replace(">選", `${s.look.length ? "" : " disabled"}>選`)}</p><button type="button" id="skip">問題なさそうなので、main に合わせる</button>`,
    `<p>2か所、見つかりました。石田さんに、どう伝えますか。</p>${pick(SAY)}`,
    `<p>石田さんが直して、もう一度送ってきました。右の変更を見ます。足した2行だけになり、値段もメモのとおりです。</p>${btn("merge", "main に合わせる")}`][m.step];
}
function task() {
  const t = s.now, m = cur();
  $("task").innerHTML = `<h2>課題${t + 1}　${NAMES[t]}</h2><p class="story">${STORY[t]}</p>` + (s.done[t]
    ? `<div class="fb ok" role="status"><b>この課題は完了です。</b>${DONE[t]}</div>${t < 2 ? `<button type="button" class="main" data-task="${t + 1}">次の課題へ</button>` : '<a class="button main" href="index.html">体験ラボの一覧へ</a>'}`
    : stepsHtml(STEPS[t], m.step, (t === 0 && m.step === 0 ? "" : messageHtml(m)) + body(t, m)) + hintsHtml(HINTS[t], s.hint[t]));
}
function draw() { $("tabs").innerHTML = tabsHtml(NAMES, s.now, i => s.done[i]); task(); $("bench").innerHTML = [bench1, bench2, bench3][s.now](); saveState(KEY, s); }

function ask() {
  const g = s.g;
  if (g.mate.length > 1) return say(1, "石田さん「はい、さくら公園に変わりました」", 1);
  const at = g.hub.length > 1 ? "変更は GitHub まで届いています。でも、石田さんの PC には、まだ入っていません。" : g.local.length > 1 ? "変更は、あなたの PC の記録の中にあります。GitHub には、まだ届いていません。"
    : same(g.file, NEW) ? "変更は、手元のファイルの中だけにあります。" : same(g.edit, NEW) ? "変更は、まだ保存もしていません。" : "まだ、何も変えていません。";
  say(0, `石田さん「駅前広場のままですよ」　${at}`);
}
function picked(i) {
  const m = cur();
  if (s.now === 0) { if (LOST[i][1]) s.done[0] = 1; else say(0, LOST[i][2]); return; }
  if (s.now === 1) {
    if (m.step === 1) { const [, to, msg] = REJECT[i]; if (to === "pull") { m.repo = "start"; return say(0, "", 2); } m.repo = to; return say(0, msg + "元に戻して、選び直しましょう。"); }
    m.join = JOIN[i][1]; return say(0, "", 3);
  }
  if (m.step === 1) return say(0, NEXT[i][1], NEXT[i][1] ? 1 : 2);
  say(SAY[i][1], SAY[i][2], SAY[i][1] ? 4 : 3);
}
function check() {
  const msg = JOIN.find(j => j[1] === cur().join)[2];
  if (msg) say(0, msg + "選び直しましょう。", 2); else say(0, "", 4);
}
function tell() {
  cur().slip = 0;
  if (s.look.includes("fish")) return say(0, "金魚すくいは、メモでも1回300円です。合っている所まで直してもらうと、石田さんが困ります。");
  if (s.look.length < 2) return say(0, "メモと違う所が、まだあります。足した行だけでなく、消した行も見ましょう。");
  say(0, "", 3);
}
const ACT = { ask, check, tell, push2: () => say(0, "プッシュが断られました。GitHub に、あなたの PC にない石田さんの記録があるからです。", 1), finish2: () => { s.done[1] = 1; },
  push3: () => say(0, "すぐに公開されました。でも、日付が間違っています。会長のメモは 8月8日（日）です。", 1),
  skip: () => { cur().slip = 1; say(0, "公開ページから会場が消え、かき氷は 2000円と出ました。「見てください」と頼まれたら、中身を見ます。公開ページを元に戻して、もう一度確かめましょう。"); }, merge: () => { s.done[2] = 1; } };
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.task) { s.now = Number(d.task); draw(); scrollTo(0, 0); return; }
  if (b.id === "hint") s.hint[s.now]++;
  else if (d.op) { const ok = OPS[d.op](s.g); say(ok ? 1 : 0, SAID[d.op][ok ? 0 : 1]); }
  else if (d.pick) picked(Number(d.pick));
  else if (ACT[b.id]) ACT[b.id]();
  else return;
  draw();
  if (b.id) $(b.id)?.focus({ preventScroll: true });
});
document.addEventListener("change", e => {
  const v = e.target.dataset.look; if (!v) return;
  s.look = s.look.includes(v) ? s.look.filter(x => x !== v) : [...s.look, v]; $("tell").disabled = !s.look.length; saveState(KEY, s);
});
draw();
}
