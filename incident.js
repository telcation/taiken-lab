// 障害対応・ログ調査の画面。アプリの動きは library-app.js にある。
"use strict";
{
const $ = id => document.getElementById(id);
const esc = text => String(text).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");

const TASKS = [
  { id: "lend", tab: "課題1　エラー表示を読む", file: "java",
    story: "「貸出登録で B999 と入力したら、赤い文字が出てアプリが止まりました」と連絡が来ました。",
    again: "「実行」を押し、番号 1（貸出登録）を選んで、本のIDに B999 と入力します。",
    find: "赤いエラー表示の「LibraryApp.java:」の行を押すと、コードの場所へ移動します。エラーが起きた行を選んでください。",
    pick: id => id === ID.lCount ? [1, "そのとおりです。エラー表示の一番上の「at …」が、エラーの起きた場所です。"]
      : id === ID.mLend ? [0, "ここは lendBook を呼び出した行です。エラー表示では、上の行ほど、実際に起きた場所に近くなります。"]
      : id === ID.lGet ? [0, "おしい行です。ここで null が入りますが、エラーが起きたのは別の行です。エラー表示の行番号を見てください。"]
      : [0, "エラー表示にある行番号と、この行の番号は同じですか。"],
    ask: "なぜ、この行でエラーになったのでしょう。",
    why: [["本のIDに英字が入っているから", 0, "B001 も英字から始まりますが、エラーになりません。"],
      ["登録されていない本なので、book が null だから", 1, "正解です。null は「何も入っていない」状態です。デバッグ実行で止めると、book の値を目で確かめられます。"],
      ["loanCount の回数が多すぎるから", 0, 'エラー表示の「because "book" is null」に注目してください。']],
    hints: ["エラー表示の1行目には、エラーの種類と理由が書かれています。", '「because "book" is null」は「book が null だから」という意味です。',
      "行番号の左の丸を押して印（ブレークポイント）を付け、「デバッグ実行」で B999 を入力します。止まったら、book の値を見ます。"],
    fix: [["エラーが起きても無視する（空の catch で囲む）", "swallow"], ["book が null なら、メッセージを出して戻る", "guard"], ["見つからないときは「不明」という本を作る", "dummy"]],
    good: "guard",
    checks: [["B999 で「登録されていません」と出る", s => s.lendMissing === "guard"], ["B001 は今までどおり貸し出せる", s => s.lendOk]],
    bad: { swallow: [s => s.lendMissing === "swallow", "止まらなくなりましたが、画面に何も出ません。利用者は、貸し出せたのかどうか分かりません。"],
      dummy: [s => s.lendMissing === "dummy", "存在しない本を「貸し出しました」と表示しました。間違った記録が残ってしまいます。"] } },
  { id: "report", tab: "課題2　ログから探す", file: "java",
    story: "「月次レポートを出力すると、問題が発生したと出ます。でも、理由が分かりません」と連絡が来ました。",
    again: "「実行」を押し、番号 4（月次レポート出力）を選びます。",
    find: "画面だけでは原因が分かりません。app.log を開いて ERROR の行を探し、失敗した行をコードで選んでください。",
    pick: id => id === ID.xOpen ? [1, "そのとおりです。ログの「at …」から、ファイルを開くところで失敗したと分かります。"]
      : id === ID.xErr || id === ID.xMsg ? [0, "ここは、失敗した後に動く場所です。その前の、失敗した行を探してください。"]
      : id === ID.mExport ? [0, "ここは呼び出した行です。ログでは、上の行ほど、実際に起きた場所に近くなります。"]
      : [0, "app.log の ERROR のすぐ下に、行番号が書かれています。"],
    ask: "ログの「指定されたパスが見つかりません」は、何が無いという意味でしょう。",
    why: [["本のデータが1冊も無い", 0, "本は3冊登録されています。番号 2 で確かめられます。"], ["app.log が無い", 0, "app.log には、いまの記録が書き込まれています。"],
      ["保存先の report フォルダが無い", 1, "正解です。フォルダが無いと、その中にファイルを作れません。"]],
    hints: ["ログの [INFO] は正常な記録、[ERROR] は失敗の記録です。", "ERROR の行に「report\\monthly.csv」とあります。これは「report フォルダの中の monthly.csv」という意味です。",
      "ERROR のすぐ下の「exportReport(LibraryApp.java:…)」が、失敗した場所です。"],
    fix: [["出力の前に、report フォルダを作る", "mkdir"], ["画面のメッセージを「出力しました」に変える", "message"], ["ERROR をログに書かないようにする", "nolog"]],
    good: "mkdir",
    checks: [["番号 4 で「レポートを出力しました」と出る", s => s.reportOk], ["app.log に、出力した記録（INFO）がある", s => s.reportOk && s.logSeen]],
    bad: { message: [s => s.reportFail === "message", "画面は成功に見えますが、レポートはできていません。app.log には ERROR が残っています。"],
      nolog: [s => s.reportFail === "nolog", "ログからも手がかりが消えました。次に調べる人は、原因にたどり着けません。"] } },
  { id: "rate", tab: "課題3　本当の原因を探す", file: "java",
    story: "「貸出率を見ようとすると、アプリが止まります」と連絡が来ました。昨日、設定ファイルを書き換えたそうです。",
    again: "「実行」を押し、番号 3（貸出率）を選んで、本のIDに B001 と入力します。",
    find: "エラーが出た場所と、本当の原因の場所は、違うことがあります。openDays が 0 になった原因を探し、その行を選んでください。config.properties の行も選べます。",
    pick: id => id === "config:2" ? [1, "そのとおりです。数字のはずの開館日数が「二十」と書かれています。"]
      : id === ID.cParse || id === ID.cZero ? [1, "よく見つけました。ここで読み込みに失敗し、openDays が 0 になっています。config.properties の3行目も見てください。"]
      : id === ID.rCalc ? [0, "ここはエラーが出た場所です。「/ by zero」は「0 で割った」という意味です。では、なぜ openDays は 0 なのでしょう。"]
      : id === ID.cMsg ? [0, "失敗したことを知らせる行です。失敗したのは、もう少し上の行です。"]
      : [0, "起動した直後の、アプリの画面のメッセージを読み直してください。"],
    ask: "なぜ、原因を見つけにくかったのでしょう。",
    why: [["読み込みの失敗が、ログに残っていなかったから", 1, "正解です。失敗の理由が残らないと、後から別の場所でエラーが出て、調べるのに時間がかかります。"],
      ["割り算の書き方が間違っていたから", 0, "割り算の式は正しい形です。割る数が 0 だったことが問題でした。"],
      ["B001 の本が登録されていなかったから", 0, "B001 は登録されています。登録がなければ、別のメッセージが出ます。"]],
    hints: ["「/ by zero」は「0 で割った」という意味です。割る数に使われている変数を見てください。", "起動した直後に「設定の読み込みに失敗しました」と出ています。",
      "config.properties を開き、open_days の値が数字かどうかを見てください。"],
    fix: [["読み込めないときは、開館日数を 1 にする", "one"], ["0 のときは「計算できません」と出す", "hide"], ["設定を 20 に直し、失敗したらログに残す", "config"]],
    good: "config",
    checks: [["B001 を貸し出してから、貸出率が出る", s => s.rateOk], ["app.log に「開館日数=20」がある", s => s.rateOk && s.logSeen]],
    bad: { one: [s => s.rateBad === "one", "止まらなくなりましたが、1回の貸出で貸出率が 100% になります。間違った数字は、エラーより気づきにくい不具合です。"],
      hide: [s => s.rateBad === "hide", "止まらなくなりましたが、開館日数は 0 のままです。貸出率を見られない問題は残っています。"] } }
];

// ---- 状態。ページを読み直しても、同じタブの間だけ進み具合を残す ----
const fresh = () => ({ step: 0, hint: 0, fix: "", msg: "", ok: 0, seen: {} });
let state = { now: 0, tasks: TASKS.map(fresh), report: ["", "", "", ""] };
try { const old = JSON.parse(sessionStorage.getItem("incident-v1")); if (old && old.tasks.length === TASKS.length) state = old; } catch {}
const save = () => { try { sessionStorage.setItem("incident-v1", JSON.stringify(state)); } catch {} };

let file = "java", picked = null, logs = [], breaks = new Set();
let app = null, waiting = false, stopped = null, mode = "run", stepDepth = 0, inputs = [], runFix = {}, current = null;
const task = () => TASKS[state.now], mine = () => state.tasks[state.now];
const fixes = () => Object.fromEntries(TASKS.map((t, i) => [t.id, state.tasks[i].fix]));

// ---- アプリの実行 ----
function print(text, kind = "") {
  const box = $("console"), span = document.createElement("span");
  span.className = kind; span.innerHTML = linkLines(text);
  box.append(span); box.scrollTop = box.scrollHeight;
}
const linkLines = text => esc(text).replace(/\(LibraryApp\.java:(\d+)\)/g, '(<button type="button" class="jump" data-go="$1">LibraryApp.java:$1</button>)');
const stamp = () => { const d = new Date(), p = n => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`; };
const trace = frames => frames.map(f => `    at lab.library.LibraryApp.${f.method}(LibraryApp.java:${f.line})`);

function start(debug) {
  $("console").textContent = ""; stopped = null; waiting = false; inputs = []; current = null;
  mode = debug ? "debug" : "run"; runFix = fixes(); mine().seen.logSeen = false;
  if (debug && !breaks.size) print("［ブレークポイントがありません。行番号の左の丸を押すと、その行で止められます］\n", "sys");
  app = runLibrary({ fix: runFix, out: print, log(level, text, frames, note) {
    logs.push({ text: `[${stamp()}] [${level}] ${text}`, bad: level === "ERROR" });
    if (frames) for (const line of [...trace(frames), "    " + note]) logs.push({ text: line, bad: true });
  } });
  go();
}
// 次に止まる所（入力待ち・ブレークポイント・終了）まで進める
function go(value) {
  let step;
  try {
    for (step = app.next(value); !step.done; step = app.next()) {
      if (step.value.input) { waiting = true; break; }
      const { line, depth } = step.value;
      if (mode !== "run" && (breaks.has(line) || (mode === "step" && depth <= stepDepth))) { stopped = step.value; break; }
    }
    if (step.done) finish(0);
  } catch (e) {
    if (!(e instanceof JavaError)) throw e;
    print(`\nException in thread "main" ${e.type}: ${e.message}\n${trace(e.frames).join("\n")}\n`, "err");
    note({ crash: e.type }); finish(1);
  }
  if (stopped) { file = "java"; draw(); show(stopped.line); $("paused").scrollIntoView({ block: "start" }); } else draw();
  if (waiting) $("line").focus({ preventScroll: true });
}
function finish(code) { app = null; print(`\n［アプリは終了しました。終了コード ${code}］\n`, "sys"); }

function enter(text) {
  if (!waiting) return;
  text = text.trim(); waiting = false; print(text + "\n", "in"); $("line").value = "";
  if (!current) { current = /^[1345]$/.test(text) ? { menu: text } : null; if (text === "4" || text === "5") { const c = current; current = null; pending = c; } }
  else { pending = { ...current, id: text }; current = null; }
  go(text);
  if (pending && !stopped) settle();
}
// 操作の結果を、課題の条件と照らし合わせる
let pending = null;
function note(extra) { pending = { ...(pending || {}), ...extra }; }
function settle() {
  const p = pending, known = /^B00[123]$/.test(p.id || ""), crash = p.crash; pending = null;
  const seen = {};
  if (p.menu === "1" && known && !crash) { seen.lendOk = true; seen["loan" + p.id] = true; }
  if (p.menu === "1" && p.id && !known) { if (crash) seen.again = "lend"; else seen.lendMissing = runFix.lend; }
  if (p.menu === "4") {
    if (runFix.report === "mkdir") seen.reportOk = true;
    else { if (!runFix.report) seen.again = "report"; seen.reportFail = runFix.report; }
  }
  if (p.menu === "3" && known) {
    if (crash) seen.again = "rate";
    else if (runFix.rate === "config") { if (mine().seen["loan" + p.id]) seen.rateOk = true; }
    else seen.rateBad = runFix.rate;
  }
  const m = mine(), t = task();
  if (m.step === 0 && seen.again === t.id) m.step = 1;
  delete seen.again; Object.assign(m.seen, seen);
  if (m.step === 4) judge();
  draw();
}
function judge() {
  const m = mine(), t = task();
  if (m.fix !== t.good) {
    const [hit, why] = t.bad[m.fix];
    if (hit(m.seen)) { m.msg = why + " 別の直し方を選びましょう。"; m.ok = 0; m.fix = ""; m.step = 3; m.seen = {}; }
  } else if (t.checks.every(([, test]) => test(m.seen))) { m.step = 5; m.msg = ""; }
}

// ---- 表示 ----
function show(id) {
  const row = $("code").querySelector(`[data-id="${id}"]`);
  if (row) $("code").scrollTop = row.offsetTop - $("code").clientHeight / 2.6;
}
function drawCode() {
  const top = $("code").scrollTop, left = $("code").scrollLeft;
  const code = app ? buildCode(runFix) : buildCode(fixes());
  let rows;
  if (file === "java") rows = code;
  else if (file === "log") rows = logs.map((l, i) => ({ id: "log:" + i, text: l.text, bad: l.bad }));
  else rows = buildConfig(fixes()).map((text, i) => ({ id: "config:" + i, text, added: i === 2 && mine().fix === "config" }));
  $("code").innerHTML = rows.map((r, i) => {
    const can = file === "java" && STOPPABLE.has(r.id), cls = ["row"];
    if (file === "log") cls.push("wide");
    if (r.added) cls.push("added"); if (r.bad) cls.push("bad"); if (picked === r.id) cls.push("pick"); if (stopped && stopped.line === r.id && file === "java") cls.push("stop");
    return `<div class="${cls.join(" ")}" data-id="${r.id}">` + (can ? `<button type="button" class="bp" aria-pressed="${breaks.has(r.id)}" aria-label="${i + 1}行目のブレークポイント"></button>` : "<span></span>")
      + `<button type="button" class="no" aria-label="${i + 1}行目を選ぶ">${i + 1}</button><span class="tx">${file === "log" ? linkLines(r.text) : esc(r.text) || " "}</span></div>`;
  }).join("") || '<p class="empty">まだ記録がありません。「実行」を押すと、ここにログが増えていきます。</p>';
  $("code").scrollTop = top; $("code").scrollLeft = left;
  $("files").innerHTML = [["java", "LibraryApp.java"], ["log", "app.log"], ["config", "config.properties"]]
    .map(([k, n]) => `<button type="button" data-file="${k}" aria-pressed="${file === k}">${n}</button>`).join("");
  $("tip").textContent = { java: "行番号か文字を押すと、その行を選べます。左の丸は、デバッグ実行で止める印です。",
    log: "アプリの記録です。新しい記録ほど下にあります。", config: "アプリが起動したときに読み込む設定です。" }[file];
}
function drawTask() {
  const t = task(), m = mine(), lineNo = picked === null ? "" : pickedName();
  const status = i => m.step > i ? ["done", "できた"] : m.step === i ? ["now", "いま"] : ["wait", "この後"];
  const fb = m.msg ? `<div class="fb ${m.ok ? "ok" : ""}" role="status">${esc(m.msg)}</div>` : "";
  const body = [
    `<p>${t.again}</p>`,
    `<p>${t.find}</p><p>選んでいる行：<b>${lineNo || "まだありません"}</b></p><button type="button" class="main" id="decide" ${lineNo ? "" : "disabled"}>この行に決める</button>`,
    `<p>${t.ask}</p><div class="opts">${t.why.map((w, i) => `<button type="button" data-why="${i}">${esc(w[0])}</button>`).join("")}</div>`,
    `<p>直し方を1つ選ぶと、コードが書き換わります。違う直し方を選んで、結果を比べてもかまいません。</p><div class="opts">${t.fix.map((f, i) => `<button type="button" data-fix="${i}">${esc(f[0])}</button>`).join("")}</div>`,
    `<p>もう一度「実行」を押して、エラーになった操作と、正常だった操作の両方を試します。</p><ul class="checks">${t.checks.map(([text, test]) => test(m.seen) ? `<li class="y"><b>確認済</b>${text}</li>` : `<li class="n"><b>未確認</b>${text}</li>`).join("")}</ul><button type="button" id="refix">直し方を選び直す</button>`];
  const names = ["もう一度起こす", "場所を見つける", "原因を考える", "直す", "確かめる"];
  $("task").innerHTML = `<h2>${t.tab}</h2><p class="story">${t.story}</p><ol class="steps">` + names.map((n, i) => {
    const [cls, word] = status(i), here = m.step === i;
    return `<li class="${cls}"><h3><span>${word}</span>${n}</h3>${here ? fb + body[i] : ""}</li>`;
  }).join("") + "</ol>" + (m.step === 5
    ? `<div class="fb ok"><b>この課題は完了です。</b>「もう一度起こす → 見つける → 考える → 直す → 確かめる」の順で調べられました。</div>${state.now < 2 ? '<button type="button" class="main" id="nextTask">次の課題へ</button>' : '<a class="button main" href="#report">報告書を書く</a>'}`
    : (m.hint ? t.hints.slice(0, m.hint).map((h, i) => `<p class="hint"><b>ヒント${i + 1}</b>　${esc(h)}</p>`).join("") : "")
      + (m.hint < 3 ? `<p style="margin-top:14px"><button type="button" id="hint">ヒントを見る（${m.hint + 1}/3）</button></p>` : ""));
  $("tabs").innerHTML = TASKS.map((x, i) => `<button type="button" data-task="${i}" aria-pressed="${i === state.now}">${x.tab}${state.tasks[i].step === 5 ? "（完了）" : ""}</button>`).join("");
}
function pickedName() {
  if (String(picked).startsWith("config:")) return "config.properties の " + (Number(picked.slice(7)) + 1) + " 行目";
  if (String(picked).startsWith("log:")) return "";
  const n = buildCode(fixes()).findIndex(l => l.id === picked) + 1;
  return n ? `LibraryApp.java の ${n} 行目` : "";
}
function draw() {
  drawTask(); drawCode();
  $("line").disabled = $("send").disabled = !waiting; $("stop").disabled = !app;
  $("quick").innerHTML = !waiting ? (app ? "" : "<span>「実行」を押すと、アプリが始まります。</span>")
    : (current ? ["B001", "B002", "B999"] : ["1", "2", "3", "4", "5"]).map(v => `<button type="button" data-in="${v}">${v}</button>`).join("");
  $("paused").hidden = !stopped;
  if (stopped) {
    $("where").textContent = buildCode(runFix).findIndex(l => l.id === stopped.line) + 1 + " 行目を実行する直前";
    const list = Object.entries(stopped.vars).filter(([, v]) => v !== undefined);
    $("vars").innerHTML = list.length ? list.map(([k, v]) => `<div><b>${esc(k)}</b><span>${esc(v)}</span></div>`).join("") : "この行では、見られる変数はまだありません。";
  }
  save();
}

// ---- 操作 ----
$("run").onclick = () => { pending = null; start(false); };
$("debug").onclick = () => { pending = null; start(true); };
$("stop").onclick = () => { app = null; waiting = false; stopped = null; pending = null; print("\n［停止しました］\n", "sys"); draw(); };
$("reset").onclick = () => { state.tasks[state.now] = fresh(); app = null; waiting = false; stopped = null; pending = null; picked = null; logs = []; breaks = new Set(); file = "java"; $("console").textContent = ""; $("code").scrollTop = 0; draw(); };
$("over").onclick = () => { stepDepth = stopped.depth; mode = "step"; stopped = null; go(); if (pending && !stopped) settle(); };
$("resume").onclick = () => { mode = "debug"; stopped = null; go(); if (pending && !stopped) settle(); };
$("form").onsubmit = e => { e.preventDefault(); if ($("line").value.trim()) enter($("line").value); };
$("quick").onclick = e => { const b = e.target.closest("[data-in]"); if (b) enter(b.dataset.in); };
$("files").onclick = e => { const b = e.target.closest("[data-file]"); if (!b) return; file = b.dataset.file;
  if (file === "log") { mine().seen.logSeen = true; if (mine().step === 4) judge(); }
  draw(); $("code").scrollTop = file === "log" ? $("code").scrollHeight : 0; };
$("code").onclick = e => {
  if (e.target.closest("[data-go]")) return;
  const row = e.target.closest(".row"); if (!row || file === "log") return;
  const raw = row.dataset.id, id = /^\d+$/.test(raw) ? Number(raw) : raw;
  if (e.target.closest("button.bp")) breaks.has(id) ? breaks.delete(id) : breaks.add(id); else picked = id;
  draw();
};
document.addEventListener("click", e => {
  const b = e.target.closest("[data-go]"); if (!b) return;
  const line = buildCode(app ? runFix : fixes())[b.dataset.go - 1]; if (!line) return;
  file = "java"; picked = line.id; draw(); show(line.id);
});
$("tabs").onclick = e => { const b = e.target.closest("[data-task]"); if (b) change(Number(b.dataset.task)); };
function change(i) { state.now = i; app = null; waiting = false; stopped = null; pending = null; picked = null; file = "java"; $("console").textContent = ""; $("code").scrollTop = 0; draw(); }
$("task").onclick = e => {
  const b = e.target.closest("button"); if (!b) return; const t = task(), m = mine();
  if (b.id === "decide") { const [ok, msg] = t.pick(picked); m.msg = msg; m.ok = ok; if (ok) m.step = 2; }
  else if (b.dataset.why) { const [, ok, msg] = t.why[b.dataset.why]; m.msg = msg; m.ok = ok; if (ok) m.step = 3; }
  else if (b.dataset.fix) { m.fix = t.fix[b.dataset.fix][1]; m.step = 4; m.seen = {}; m.ok = 1; m.msg = m.fix === "config" ? "コードと config.properties を書き換えました。緑色の行を見てください。" : "コードを書き換えました。" + (m.fix === "nolog" ? "ログに書く行を消しています。" : "緑色の行を見てください。");
    app = null; waiting = false; stopped = null; pending = null; file = "java"; $("console").textContent = ""; draw(); const a = $("code").querySelector(".added") || $("code").querySelector(`[data-id="${ID.xMsg}"]`); if (a) show(a.dataset.id); return; }
  else if (b.id === "refix") { m.fix = ""; m.step = 3; m.msg = ""; m.seen = {}; app = null; waiting = false; stopped = null; }
  else if (b.id === "hint") m.hint++;
  else if (b.id === "nextTask") { change(state.now + 1); scrollTo(0, 0); return; }
  draw();
};
["r1", "r2", "r3", "r4"].forEach((id, i) => { $(id).value = state.report[i]; $(id).oninput = () => { state.report[i] = $(id).value; save(); }; });
$("copy").onclick = async () => {
  const text = ["起きたこと", "原因", "対応したこと", "確かめたこと"].map((h, i) => `【${h}】\n${state.report[i] || "（未記入）"}`).join("\n\n");
  try { await navigator.clipboard.writeText(text); $("copied").textContent = "コピーしました。"; } catch { $("copied").textContent = "コピーできませんでした。文字を選んでコピーしてください。"; }
};
draw();
}
