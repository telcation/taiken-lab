// 喫茶店の表示板の Python コード（画面に出す行）と、同じ動きをする関数の組
"use strict";
const STOP = "1024", BAD_STOP = "9999", BUS_KEY = "renshu-bus-1234", BAD_KEY = "renshu-bus-1243";
const REPLY = { stop: "市役所前", buses: [{ line: "3番", to: "駅前", minutes: 4 }, { line: "7番", to: "大学前", minutes: 12 }] };
const REPLY_TEXT = JSON.stringify(REPLY, null, 2).split("\n");
const REASON = { 200: "成功", 401: "鍵が違う", 404: "見つからない", 429: "回数が多すぎる" };
const HEAD = ["import requests", "", 'URL = "https://bus.example.com/arrivals"'];
const WITH_KEY = [...HEAD, 'KEY = open("secret.txt", encoding="utf-8").read().strip()', ""];
const minutes = n => `次のバスは あと${n}分`;
// ---- 課題1：返事から値を取り出す ----
const read = expr => [...WITH_KEY, "def next_bus(stop):", '    response = requests.get(URL, params={"stop": stop},', '                            headers={"X-API-Key": KEY}, timeout=3)',
  "    data = response.json()  # 返事を、Python の辞書とリストに変える", `    minutes = ${expr}`, '    return "次のバスは あと" + str(minutes) + "分"', "", `print(next_bus("${STOP}"))`];
const READ = { bug: read('data["minutes"]'), zero: read('data.get("minutes", 0)'), list: read('data["buses"]["minutes"]'), second: read('data["buses"][1]["minutes"]'), first: read('data["buses"][0]["minutes"]') };
const runRead = key => ({ bug: { error: "KeyError: 'minutes'" }, zero: { text: minutes(0) }, list: { error: "TypeError: list indices must be integers or slices, not str" },
  second: { text: minutes(REPLY.buses[1].minutes) }, first: { text: minutes(REPLY.buses[0].minutes) } })[key];
// ---- 課題2：断られた理由を見分ける ----
const GET = ['    response = requests.get(URL, params={"stop": stop},', '                            headers={"X-API-Key": key}, timeout=3)'];
const status = (before, body) => [...HEAD, ...before, "", "def next_bus(stop, key):", ...GET, ...body,
  "    data = response.json()", '    return "次のバスは あと" + str(data["buses"][0]["minutes"]) + "分"'];
const FAILED = "    if response.status_code != 200:";
const STATUS = {
  none: status([], [FAILED, '        return "バスはありません"']),
  error: status([], [FAILED, '        return "エラーです"']),
  retry: status([], ["    while response.status_code != 200:  # 成功するまで、すぐに聞き直す", '        response = requests.get(URL, params={"stop": stop},', '                                headers={"X-API-Key": key}, timeout=3)']),
  split: status(["MESSAGES = {", '    401: "店の人へ：鍵を確かめてください",', '    404: "店の人へ：停留所の番号を確かめてください",', '    429: "混み合っています。少し待ってください",', "}"],
    [FAILED, '        return MESSAGES.get(response.status_code, "バスの情報を取れません")'])
};
const MESSAGES = { 401: "店の人へ：鍵を確かめてください", 404: "店の人へ：停留所の番号を確かめてください", 429: "混み合っています。少し待ってください" };
const CASES = { ok: { name: "いつもどおり聞く", stop: STOP, key: BUS_KEY, code: 200 }, key: { name: "鍵を間違えて聞く", stop: STOP, key: BAD_KEY, code: 401 },
  stop: { name: "停留所の番号を間違えて聞く", stop: BAD_STOP, key: BUS_KEY, code: 404 }, many: { name: "続けて4回聞く", stop: STOP, key: BUS_KEY, code: 429, times: 4 } };
// 表示板の文。null は、いつまでも終わらないことを表す
function runStatus(key, name) {
  const c = CASES[name].code;
  if (c === 200) return minutes(REPLY.buses[0].minutes);
  return { none: "バスはありません", error: "エラーです", retry: null, split: MESSAGES[c] }[key];
}
// ---- 課題3：返事が来ないとき ----
const MENU = "今日のおすすめ　ナポリタン", UNKNOWN = "バスの時刻は いま分かりません";
const ASK = (pad, wait) => [`${pad}response = requests.get(URL, params={"stop": stop},`, `${pad}                        headers={"X-API-Key": KEY}${wait})`];
const TEXT = 'str(response.json()["buses"][0]["minutes"])', T3 = ", timeout=3";
const board = bus => [...WITH_KEY, ...bus, "", "# 10分ごとに呼ばれ、返した行が表示板に出る", "def board():", `    lines = ["${MENU}"]`, `    lines.append(next_bus("${STOP}"))`, "    return lines"];
const BOARD = {
  forever: board(["def next_bus(stop):", ...ASK("    ", ""), `    return "次のバスは あと" + ${TEXT} + "分"`]),
  timeout: board(["def next_bus(stop):", ...ASK("    ", T3), `    return "次のバスは あと" + ${TEXT} + "分"`]),
  last: board(['last = ""  # 前に出した文', "", "def next_bus(stop):", "    global last", "    try:", ...ASK("        ", T3), `        last = "次のバスは あと" + ${TEXT} + "分"`,
    "    except requests.exceptions.RequestException:", "        pass  # 何もしない（前の文のまま）", "    return last"]),
  tell: board(["def next_bus(stop):", "    try:", ...ASK("        ", T3), `        return "次のバスは あと" + ${TEXT} + "分"`,
    "    except requests.exceptions.RequestException:", `        return "${UNKNOWN}"`])
};
// 10:00 は返事が来る。10:10 は返事が来ない。lines が null なら、表示板に何も出ない
function runBoard(key) {
  const good = [MENU, minutes(REPLY.buses[0].minutes)];
  return [{ now: "10:00", lines: good, wait: "返事はすぐに来た" }, { now: "10:10", ...{
    forever: { lines: null, wait: "いつまでも返事を待っている" }, timeout: { lines: null, wait: "3秒待って、返事をあきらめた", error: "ReadTimeout" },
    last: { lines: good, wait: "3秒待って、返事をあきらめた" }, tell: { lines: [MENU, UNKNOWN], wait: "3秒待って、返事をあきらめた" } }[key] }];
}
if (typeof module !== "undefined") module.exports = { STOP, BAD_STOP, BUS_KEY, BAD_KEY, REPLY, REPLY_TEXT, READ, runRead, STATUS, CASES, runStatus, BOARD, runBoard };
