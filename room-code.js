// 公民館の部屋の予約：画面に出す Python のコード、同じ動きをする関数、作る順番の計算
"use strict";
const FILES = ["form", "check", "ledger", "reserve"];
const LABELS = { form: "画面の入力を、予約の形にする部品", check: "予約の重なりを調べる部品", ledger: "予約を一覧に足す部品", reserve: "3つの部品をつないだもの" };
// 版：old = 設計書と違う、fix = 設計書のとおり、patch = 9:00 だけを特別に断る
const SOURCE = {
  form: v => v === "fix" ? [
    "def to_minutes(text):", "    hour, minute = text.split(\":\")", "    return int(hour) * 60 + int(minute)", "",
    "def to_booking(room, start, end):", "    return {", "        \"room\": room,", "        \"start\": to_minutes(start),", "        \"end\": to_minutes(end),", "    }"]
    : ["def to_booking(room, start, end):", "    return {", "        \"room\": room,", "        \"start\": start,", "        \"end\": end,", "    }"],
  check: v => ["def is_free(booked, new):", ...(v === "patch" ? ["    if new[\"start\"] == \"9:00\":", "        return False"] : []),
    "    for b in booked:", "        if b[\"room\"] != new[\"room\"]:", "            continue",
    "        if new[\"start\"] < b[\"end\"] and b[\"start\"] < new[\"end\"]:", "            return False", "    return True"],
  ledger: () => ["def add(booked, new):", "    booked.append(new)", "    return len(booked)"],
  reserve: () => ["from check import is_free", "from form import to_booking", "from ledger import add", "",
    "def reserve(booked, room, start, end):", "    new = to_booking(room, start, end)", "    if not is_free(booked, new):", "        return \"その時間は、予約があります\"", "    add(booked, new)", "    return \"予約しました\""]
};
const toMinutes = text => { const [h, m] = text.split(":"); return Number(h) * 60 + Number(m); };
const OK = "予約しました", NG = "その時間は、予約があります";
const RUN = {
  form: (v, room, start, end) => v === "fix" ? { room, start: toMinutes(start), end: toMinutes(end) } : { room, start, end },
  // 文字どうしの「<」は、Python と同じく、先頭の文字から順にくらべる
  check: (v, booked, now) => !(v === "patch" && now.start === "9:00") && !booked.some(b => b.room === now.room && now.start < b.end && b.start < now.end),
  ledger: (booked, now) => booked.push(now),
  reserve: (p, booked, room, start, end) => { const now = RUN.form(p.form, room, start, end); if (!RUN.check(p.check, booked, now)) return NG; RUN.ledger(booked, now); return OK; }
};
const PLANS = { before: { form: "old", check: "old" }, again: { form: "old", check: "old" }, expect: { form: "old", check: "old" }, patch: { form: "old", check: "patch" }, fix: { form: "fix", check: "old" } };
// 和室に 10:00〜12:00 の予約がある所へ入れる。want = 正しい答え
const JOINED = [["13:00", "14:00", OK], ["9:00", "11:00", NG], ["9:00", "10:00", OK], ["9:30", "10:30", NG]];
const joined = p => JOINED.map(([start, end]) => { const booked = []; RUN.reserve(p, booked, "和室", "10:00", "12:00"); return RUN.reserve(p, booked, "和室", start, end); });

// 課題1：記録した項目だけを使って、重なりを見分ける。返すのは「重なっていると判断したか」
const NEED = ["date", "room", "start", "end"];
function clash(items, a, b) {
  const has = k => items.includes(k);
  if (has("date") && a.date !== b.date) return false;
  if (has("room") && a.room !== b.room) return false;
  if (has("start") && has("end")) return a.start < b.end && b.start < a.end;
  if (has("start")) return a.start === b.start;
  if (has("end")) return a.end === b.end;
  return true;
}

// 課題3：日数。on = 先に要る機能
const JOBS = {
  book: { name: "予約を入れる", days: 5 }, clash: { name: "重なりを断る", days: 4, on: "book" }, list: { name: "予約の一覧を見る", days: 4, on: "book" },
  cancel: { name: "予約を取り消す", days: 3, on: "book" }, photo: { name: "部屋の写真を出す", days: 5 }, color: { name: "画面の色を選ぶ", days: 2 }
};
const MUST = ["book", "clash", "list", "cancel"], LIMIT = 20;
// order の順に作る。show：week = 5日ごとに見せる、last = 全部できてから見せる
// 直す日数 = 2日 ×（予約を入れる ＋ その上に作り終えた機能の数）
function schedule(order, show) {
  const bars = []; let day = 0, built = [], fixed = false, seen = 0;
  const fix = () => { const days = 2 * (1 + built.filter(k => JOBS[k].on === "book").length); bars.push({ key: "fix", name: "職員の話を聞いて直す", from: day, days }); day += days; fixed = true; };
  for (const k of order) {
    bars.push({ key: k, name: JOBS[k].name, from: day, days: JOBS[k].days }); day += JOBS[k].days; built.push(k);
    if (show === "week" && !fixed && built.includes("book")) {
      const ready = bars.find(b => b.key === "book"), meet = Math.ceil((ready.from + ready.days) / 5) * 5;
      if (day >= meet) { seen = meet; fix(); }
    }
  }
  if (!fixed && built.includes("book")) { seen = show === "week" ? Math.ceil(day / 5) * 5 : day; day = seen; fix(); }
  const late = bars.filter(b => b.from + b.days > LIMIT).map(b => b.key), done = order.filter(k => !late.includes(k));
  return { bars, day, seen, late, missing: MUST.filter(k => !done.includes(k)), fixDays: bars.find(b => b.key === "fix")?.days || 0, ok: MUST.every(k => done.includes(k)) && !late.includes("fix") };
}
if (typeof module !== "undefined") module.exports = { SOURCE, RUN, PLANS, JOINED, joined, FILES, clash, NEED, JOBS, MUST, schedule, toMinutes };
