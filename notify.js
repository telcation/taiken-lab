// 通知プログラムの画面。コードと動きは notify-code.js にある。
"use strict";
{
const KEY = "notify-v1", NAMES = ["何回も届くのを直す", "宛先を正しくする", "鍵を守る"];
const WHY = [["メールサーバーが、同じメールを何度も配っているから", 0, "送信の記録を見てください。プログラムが、見回りのたびに送っています。"],
  ["送ったことを覚えていないので、見回りのたびに送るから", 1, "そのとおりです。「焼けた時刻を過ぎたか」だけを見ているので、過ぎた後は毎回当てはまります。"],
  ["同じ注文が2つ登録されているから", 0, "orders を見ると、佐藤さんの注文は1つだけです。"]];
const WATCH_FIX = [["見回りを、1時間に1回に減らす", "hourly", "鈴木さんには、まだ届いていません。次の見回りは 11:00 で、そのときは佐藤さんにもう1回届きます。回数を減らしても、原因は残っています。"],
  ["送る前に「送った」と印を付ける", "before", "佐藤さんは1通になりました。でも、鈴木さんには1通も届きません。10:10 の送信は失敗したのに、「送った」と印が付いたからです。"],
  ["送信が成功したら「送った」と印を付ける", "after", ""]];
const MAIL_FIX = [["To を店のアドレスに変えて、全員に届ける", "shop", "ほかの人のアドレスは見えなくなりました。でも、本文には全員の注文が書かれたままです。"],
  ["件名に「ほかの人の分は見ないでください」と書く", "please", "お願いを書いても、アドレスと注文は見えたままです。"],
  ["1人ずつ、別のメールを作って送る", "each", ""]];
const FIRST = [["コードから鍵を消して、もう一度プッシュする", "erase", "店からは送れなくなり、知らない人は送れるままです。GitHub には前の版（履歴）が残り、そこから鍵を読めます。"],
  ["リポジトリを非公開に変える", "hide", "公開していた間に、鍵はもう写されていました。後から隠しても、写された鍵は使えます。"],
  ["LINE の管理画面で鍵を使えなくして、新しい鍵を作る", "revoke", ""]];
const PLACE = [["コードに書き、「使わないでください」とコメントを付ける", "comment", "新しい鍵も、すぐに使われました。コメントは、鍵を守ってくれません。"],
  ["secret.txt に分けて、コードと一緒にプッシュする", "file", "ファイルを分けても、一緒にプッシュすれば公開されます。"],
  ["secret.txt に分けて、.gitignore に書いてからプッシュする", "ignore", ""]];
const HINTS = [["「送信の記録」で、同じ人への送信が何回あるかを数えます。", "コードの if の行を見ます。10:00 に焼けたパンは、10:05 にも 10:10 にも条件に当てはまります。", "10:10 はメールサーバーが返事をしません。失敗したときに、後でもう一度送れる直し方を選びます。"],
  ["届いたメールの「宛先」と「本文」に、だれの情報があるかを見ます。", "全員分を1通にまとめている限り、本文には全員の注文が入ります。", "for の中でメールを作ると、1人に1通ずつ、別の内容にできます。"],
  ["鍵（トークン）は、店の代わりに LINE へ送れる合言葉です。知っている人は、だれでも送れます。", "一度公開した鍵は、写されたと考えます。隠すより先に、使えなくします。", ".gitignore に書いた名前のファイルは、まだコミットしていなければ、Git の記録に入りません。"]];
let s = loadState(KEY, { v: 1, now: 0, hint: [0, 0, 0], done: [0, 0, 0], a: { step: 0, code: "bug", n: 0, msg: "", ok: 0 },
  b: { step: 0, code: "all", ran: 0, msg: "", ok: 0 }, c: { step: 0, code: "start", ran: 0, msg: "", ok: 0 } });
let file = "main";
const cur = () => [s.a, s.b, s.c][s.now];

const mark = ok => `<b class="${ok ? "good" : "bad"}">${ok ? "成功" : "失敗"}</b>`;
const risk = sent => `<b class="${sent ? "bad" : "good"}">${sent ? "送れてしまう" : "送れない"}</b>`;
const flow = list => `<ol class="flow">${list.map(([a, b, c]) => `<li class="${c || ""}"><b>${a}</b>${b}</li>`).join("")}</ol>`;
function bench() {
  const m = cur(); let html, files;
  if (s.now === 0) {
    const log = runWatch(m.code, m.n), now = TIMES[m.n - 1], last = log.filter(l => l.now === now);
    html = flow([["パン屋のプログラム", now ? `${now} に見回った` : "まだ動いていない", now && "on"],
      ["メールサーバー", !last.length ? "送信を待っている" : last[0].ok ? `${last.length}通を受け取った` : "返事がない", last.length && (last[0].ok ? "on" : "ng")],
      ["お客さんの受信箱", last.some(l => l.ok) ? "メールが届いた" : "変化なし", last.some(l => l.ok) && "on"]])
      + `<div class="bar"><button type="button" class="main" id="step" ${m.n > 4 ? "disabled" : ""}>5分進める</button><button type="button" id="all" ${m.n > 4 ? "disabled" : ""}>10:20 まで進める</button><button type="button" id="zero" ${m.n ? "" : "disabled"}>最初に戻す</button></div>`
      + `<div class="boxes">${PEOPLE.slice(0, 2).map(p => { const got = log.filter(l => l.to === p.to && l.ok);
        return `<section><h3>${p.name}さんの受信箱　${got.length}通</h3><p>${p.ready} に焼き上がり</p><ul>${got.map(l => `<li>${l.now}　${l.text}</li>`).join("") || "<li>まだ届いていません。</li>"}</ul></section>`; }).join("")}</div>`
      + `<h3>送信の記録</h3><ul class="log" tabindex="0">${log.map(l => `<li>${l.now}　${PEOPLE.find(p => p.to === l.to).name}さんへ　${mark(l.ok)}${l.ok ? "" : "（サーバーから返事がない）"}</li>`).join("") || "<li>まだありません。</li>"}</ul>`;
    files = [["main", "bakery.py", WATCH[m.code]]];
  } else if (s.now === 1) {
    const got = m.ran ? runMails(m.code) : [];
    html = flow([["パン屋のプログラム", m.ran ? (m.code === "each" ? "3通を作った" : "1通にまとめた") : "まだ動いていない", m.ran && "on"], ["メールサーバー", m.ran ? "3人に配った" : "送信を待っている", m.ran && "on"], ["お客さんの受信箱", m.ran ? "1人に1通ずつ届いた" : "変化なし", m.ran && "on"]])
      + `<div class="bar"><button type="button" class="main" id="send">3人に送る</button></div><div class="boxes three">${PEOPLE.map((p, i) => { const g = got[i];
        const others = t => PEOPLE.reduce((x, q) => q === p ? x : x.replaceAll(esc(q.to), `<mark>${esc(q.to)}</mark>`).replaceAll(`${q.name}さん　${q.item}`, `<mark>${q.name}さん　${q.item}</mark>`), esc(t));
        return `<section><h3>${p.name}さんの受信箱</h3>${g ? `<p><b>件名</b>${g.subject}</p><p><b>宛先</b>${others(g.to)}</p><p><b>本文</b><span class="body">${others(g.text.trim())}</span></p>` : "<p>まだ届いていません。</p>"}</section>`; }).join("")}</div>`
      + (m.ran ? "<p>色の付いた部分は、ほかの人の情報です。</p>" : "");
    files = [["main", "bakery.py", MAILS[m.code]]];
  } else {
    const k = KEYS[m.code], r = m.ran ? runKeys(m.code) : null;
    html = flow([["鍵を持つプログラム", "店のもの・知らない人のもの", r && "on"], ["LINE のサーバー", r ? (r.shop || r.stranger ? "鍵が合ったので受け付けた" : "鍵が合わないので断った") : "鍵が正しいかを調べる", r && (r.shop || r.stranger ? "on" : "ng")], ["お客さんのスマートフォン", r ? (r.stranger ? "知らない人の文が届いた" : r.shop ? "店のお知らせだけが届いた" : "何も届かない") : "変化なし", r && (r.stranger ? "ng" : r.shop ? "on" : "")]])
      + `<div class="bar"><button type="button" class="main" id="try">両方から送ってみる</button></div><div class="boxes"><section><h3>パン屋から送る</h3><p>${r ? `${mark(r.shop)}　${r.shop ? "「食パンが焼けました」が届いた" : k.mine ? "この鍵は使えないと断られた（401）" : "鍵が空なので断られた（401）"}` : "まだ送っていません。"}</p></section>`
      + `<section><h3>知らない人が送る</h3><p>${r ? `<b>GitHub で見つけた鍵</b>${k.where}</p><p>${risk(r.stranger)}　${r.stranger ? "「当たりました！ここを押してください」が届いた" : "この鍵は使えないと断られた（401）"}` : "まだ送っていません。"}</p></section></div>`;
    files = [["main", "notify_line.py", LINE[k.code]]];
    if (k.secret) files.push(["secret", "secret.txt", [NEW]]);
    if (k.ignore) files.push(["ignore", ".gitignore", ["secret.txt"]]);
    files.push(["hub", "GitHub から見えるもの", m.code === "hide" ? ["いまは非公開です。", "公開していた間の内容は、写した人の手元に残っています。"]
      : ["【いまの版】notify_line.py", LINE[k.code][2], ...(k.secret ? k.ignore ? ["", "【いまの版】.gitignore", "secret.txt"] : ["", "【いまの版】secret.txt", NEW] : []), ...(m.code === "start" ? [] : ["", "【前の版（履歴）】notify_line.py", LINE.old[2]])]]);
  }
  if (!files.some(f => f[0] === file)) file = "main";
  const base = s.now === 0 ? WATCH.bug : s.now === 1 ? MAILS.all : LINE.old, lines = files.find(f => f[0] === file)[2];
  $("bench").innerHTML = html + `<div class="files">${files.map(f => `<button type="button" data-file="${f[0]}" aria-pressed="${f[0] === file}">${f[1]}</button>`).join("")}</div><div id="code" class="code" tabindex="0">${codeHtml(lines, t => file === "main" && t && !base.includes(t))}</div>`;
}
const finish = (text, next) => `<div class="fb ok" role="status"><b>この課題は完了です。</b>${text}</div>${next ? `<button type="button" class="main" data-task="${next}">次の課題へ</button>` : '<a class="button main" href="index.html">体験ラボの一覧へ</a>'}`;
function task() {
  const t = s.now, m = cur(), pick = list => optionsHtml(list.map(x => x[0]), "pick"); let html = `<h2>課題${t + 1}　${NAMES[t]}</h2>`;
  if (t === 0) {
    html += '<p class="story">予約のパンが焼けたら、お客さんへメールで知らせるプログラムです。佐藤さんから「同じメールが何回も届く」と連絡が来ました。</p>';
    html += s.done[0] ? finish("2人とも、ちょうど1通ずつ届きました。10:10 の失敗も、次の見回りで送り直しています。「送った記録を残す」「成功してから記録する」の2つが大切です。", 1)
      : stepsHtml(["動かして、何が起きるかを見る", "原因を考える", "直し方を選ぶ", "最初から動かして確かめる"], m.step, messageHtml(m) + ["<p>右の「5分進める」を押して、10:20 まで進めます。</p>", `<p>佐藤さんに何回も届くのは、なぜでしょう。</p>${pick(WHY)}`, pick(WATCH_FIX), "<p>コードが書き換わりました。もう一度 10:20 まで進めます。</p>"][m.step]);
  } else if (t === 1) {
    html += '<p class="story">3人のパンが焼けたので、まとめてお知らせを送ります。すると「ほかのお客さんのメールアドレスが見えています」と電話がかかってきました。</p>';
    html += s.done[1] ? finish("自分のアドレスと自分の注文だけが見えます。一度送ったメールは取り戻せません。本番の前に、練習用の宛先へ送って確かめましょう。", 2)
      : stepsHtml(["送って、届いたメールを見る", "直し方を選ぶ", "もう一度送って確かめる"], m.step, messageHtml(m) + ["<p>右の「3人に送る」を押します。</p>", pick(MAIL_FIX), "<p>コードが書き換わりました。もう一度「3人に送る」を押します。</p>"][m.step]);
  } else {
    html += '<p class="story">LINE にも送れるようにして、コードを GitHub の公開リポジトリへプッシュしました。次の日、お客さんのスマートフォンに、店が送っていない知らせが届きました。</p>';
    html += s.done[2] ? finish("店からは送れて、知らない人は送れません。鍵はコードに書かず、公開してしまったら、まず使えなくします。メールのパスワードも同じです。")
      : stepsHtml(["何が起きているかを見る", "公開してはいけない行を選ぶ", "最初にすることを選ぶ", "両方から送って確かめる", "新しい鍵の置き場所を選ぶ", "もう一度、両方から送る"], m.step, messageHtml(m) + ["<p>右の「両方から送ってみる」を押します。</p>", optionsHtml(LINE.old.filter(x => x), "row"), pick(FIRST), "<p>右の「両方から送ってみる」を押します。</p>", `<p>新しい鍵を、どこに書きますか。</p>${pick(PLACE)}`, "<p>「GitHub から見えるもの」も開いてから、「両方から送ってみる」を押します。</p>"][m.step]);
  }
  $("task").innerHTML = html + (s.done[t] ? "" : hintsHtml(HINTS[t], s.hint[t]));
}
function draw() { $("tabs").innerHTML = tabsHtml(NAMES, s.now, i => s.done[i]); task(); bench(); saveState(KEY, s); }
const say = (m, ok, msg, step) => { m.ok = ok; m.msg = msg; if (step !== undefined) m.step = step; };

// 右の欄で動かした後に、手順を進める
function ran() {
  const m = cur(); if (s.done[s.now]) return;
  if (s.now === 0 && m.n === 5) {
    if (m.step === 0) say(m, 1, "佐藤さんに4通、鈴木さんに2通届きました。10:10 だけは、サーバーから返事がなく失敗しています。", 1);
    else if (m.step === 3) { const note = WATCH_FIX.find(f => f[1] === m.code)[2]; if (note) say(m, 0, note + "別の直し方も試しましょう。", 2); else s.done[0] = 1; }
  } else if (s.now === 1) {
    if (m.step === 0) say(m, 1, "3人とも、ほかの2人のアドレスと注文が見えています。1通のメールを全員に送ったためです。", 1);
    else if (m.step === 2) { const note = MAIL_FIX.find(f => f[1] === m.code)[2]; if (note) say(m, 0, note + "別の直し方も試しましょう。", 1); else s.done[1] = 1; }
  } else if (s.now === 2) {
    if (m.step === 0) say(m, 1, "知らない人からも送れてしまいました。コードの中の何かが、使われています。", 1);
    else if (m.step === 3) { const note = FIRST.find(f => f[1] === m.code)[2]; if (note) say(m, 0, note, 2); else say(m, 1, "知らない人は送れなくなりました。店からも送れませんが、新しい鍵を入れれば元に戻ります。", 4); }
    else if (m.step === 5) { const note = PLACE.find(f => f[1] === m.code)[2]; if (note) say(m, 0, note + "この鍵も使えなくして、作り直します。置き場所を選び直しましょう。", 4); else s.done[2] = 1; }
  }
}
function picked(i) {
  const m = cur();
  if (s.now === 0 && m.step === 1) return say(m, WHY[i][1], WHY[i][2], WHY[i][1] ? 2 : 1);
  m.code = (s.now === 0 ? WATCH_FIX : s.now === 1 ? MAIL_FIX : m.step === 2 ? FIRST : PLACE)[i][1];
  m.n = 0; m.ran = 0; file = "main"; say(m, 0, "", m.step + 1);
}
function row(i) {
  const text = LINE.old.filter(x => x)[i];
  if (text.startsWith("TOKEN")) say(s.c, 1, "そのとおりです。TOKEN は LINE に送るための鍵です。公開リポジトリは、だれでも読めます。", 2);
  else say(s.c, 0, "この行は、読まれても LINE には送れません。店だけが知っているはずの値を探しましょう。");
}
document.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset, m = cur();
  if (d.task) { s.now = Number(d.task); file = "main"; draw(); scrollTo(0, 0); return; }
  if (d.file) { file = d.file; bench(); $("bench").querySelector(`[data-file="${file}"]`).focus(); return; }
  if (b.id === "hint") s.hint[s.now]++;
  else if (b.id === "step") { m.n++; ran(); }
  else if (b.id === "all") { m.n = 5; ran(); }
  else if (b.id === "zero") m.n = 0;
  else if (b.id === "send" || b.id === "try") { m.ran = 1; ran(); }
  else if (d.pick) picked(Number(d.pick));
  else if (d.row) row(Number(d.row));
  else return;
  draw(); if (b.id) $(b.id)?.focus({ preventScroll: true });
});
draw();
}
