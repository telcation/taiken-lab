// パン屋のお知らせの Python コード（画面に出す行）と、同じ動きをする関数の組
"use strict";
const TIMES = ["10:00", "10:05", "10:10", "10:15", "10:20"], DOWN = "10:10";
const PEOPLE = [
  { name: "佐藤", to: "sato@example.com", item: "食パン", ready: "10:00" },
  { name: "鈴木", to: "suzuki@example.com", item: "あんパン", ready: "10:10" },
  { name: "高橋", to: "takahashi@example.com", item: "クリームパン" }
];
// ---- 課題1：見回り ----
const watch = body => ["from mailer import send_mail  # 届いたら True、失敗したら False を返す", "", "orders = [",
  ...PEOPLE.slice(0, 2).flatMap(p => [`    {"name": "${p.name}", "to": "${p.to}", "item": "${p.item}",`, `     "ready": "${p.ready}", "sent": False},`]),
  "]", "", "# 5分ごとに呼ばれる。now は、いまの時刻（例：10:05）", "def check(now):", ...body];
const LOOP = "    for order in orders:", TEXT = 'order["item"] + "が焼けました"';
const WATCH = {
  bug: watch([LOOP, '        if order["ready"] <= now:', `            send_mail(order["to"], ${TEXT})`]),
  hourly: watch(['    if not now.endswith(":00"):', "        return  # 00分のときだけ見回る", LOOP, '        if order["ready"] <= now:', `            send_mail(order["to"], ${TEXT})`]),
  before: watch([LOOP, '        if order["ready"] <= now and not order["sent"]:', '            order["sent"] = True', `            send_mail(order["to"], ${TEXT})`]),
  after: watch([LOOP, '        if order["ready"] <= now and not order["sent"]:', `            if send_mail(order["to"], ${TEXT}):`, '                order["sent"] = True'])
};
// n 回見回ったときの、送信の記録
function runWatch(key, n) {
  const sent = {}, log = [];
  for (const now of TIMES.slice(0, n)) {
    if (key === "hourly" && !now.endsWith(":00")) continue;
    for (const p of PEOPLE.slice(0, 2)) {
      if (p.ready > now || sent[p.to]) continue;
      if (key === "before") sent[p.to] = true;
      const ok = now !== DOWN;
      log.push({ now, to: p.to, text: p.item + "が焼けました", ok });
      if (key === "after" && ok) sent[p.to] = true;
    }
  }
  return log;
}
// ---- 課題2：宛先 ----
const SUBJECT = "ご予約のパンが焼けました", QUIET = "（ほかの人の分は見ないでください）";
const mails = body => ["from email.message import EmailMessage", "from mailer import send  # send(メール, 届ける相手のリスト)", "", "orders = [",
  ...PEOPLE.map(p => `    {"name": "${p.name}", "to": "${p.to}", "item": "${p.item}"},`), "]", "", "def send_all():", ...body];
const together = (to, subject) => mails(["    everyone = []", '    text = ""', LOOP, '        everyone.append(order["to"])',
  '        text += order["name"] + "さん　" + order["item"] + "\\n"', "    msg = EmailMessage()", `    msg["To"] = ${to}`, `    msg["Subject"] = "${subject}"`,
  "    msg.set_content(text)", "    send(msg, everyone)"]);
const MAILS = {
  all: together('", ".join(everyone)', SUBJECT),
  shop: together('"shop@example.com"', SUBJECT),
  please: together('", ".join(everyone)', SUBJECT + QUIET),
  each: mails([LOOP, "        msg = EmailMessage()", '        msg["To"] = order["to"]', `        msg["Subject"] = "${SUBJECT}"`,
    '        msg.set_content(order["name"] + "さん　" + order["item"] + "\\n")', '        send(msg, [order["to"]])'])
};
const lineOf = p => `${p.name}さん　${p.item}\n`;
// 3人の受信箱に届くメール
const runMails = key => PEOPLE.map(p => ({
  box: p.to, to: key === "each" ? p.to : key === "shop" ? "shop@example.com" : PEOPLE.map(q => q.to).join(", "),
  subject: SUBJECT + (key === "please" ? QUIET : ""), text: key === "each" ? lineOf(p) : PEOPLE.map(lineOf).join("")
}));
// ---- 課題3：鍵 ----（どちらも、この練習だけの作りものの値）
const OLD = "renshu-A1B2", NEW = "renshu-X8Y9";
const line = token => ["from line_tool import push_line  # push_line(鍵, 宛先, 文)", "", token, "", "def tell(line_id, item):", '    push_line(TOKEN, line_id, item + "が焼けました")'];
const LINE = {
  old: line(`TOKEN = "${OLD}"`), erase: line('TOKEN = ""  # 消した'), comment: line(`TOKEN = "${NEW}"  # 大事な鍵。使わないでください`),
  file: line('TOKEN = open("secret.txt", encoding="utf-8").read().strip()')
};
// 選んだ対応ごとの状態：店のプログラムが使う鍵、LINE で使える鍵、GitHub から知られる鍵
const KEYS = {
  start: { code: "old", mine: OLD, valid: OLD, seen: [OLD], where: "notify_line.py に書いてある" },
  erase: { code: "erase", mine: "", valid: OLD, seen: [OLD], where: "前の版（履歴）に残っている" },
  hide: { code: "old", mine: OLD, valid: OLD, seen: [OLD], where: "公開していた間に、写されていた" },
  revoke: { code: "old", mine: OLD, valid: "", seen: [OLD], where: "見つかるが、もう使えない鍵" },
  comment: { code: "comment", mine: NEW, valid: NEW, seen: [OLD, NEW], where: "新しい鍵も notify_line.py に書いてある" },
  file: { code: "file", mine: NEW, valid: NEW, seen: [OLD, NEW], secret: 1, where: "新しい鍵が secret.txt ごと公開された" },
  ignore: { code: "file", mine: NEW, valid: NEW, seen: [OLD], secret: 1, ignore: 1, where: "見つかるのは、もう使えない古い鍵だけ" }
};
const runKeys = key => { const k = KEYS[key]; return { shop: !!k.mine && k.mine === k.valid, stranger: k.seen.includes(k.valid) }; };
if (typeof module !== "undefined") module.exports = { TIMES, DOWN, WATCH, runWatch, MAILS, runMails, LINE, KEYS, runKeys, NEW };
