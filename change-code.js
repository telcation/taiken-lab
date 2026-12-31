// 水族館の5つの Java ファイル（画面に出す行）と、同じ動きをする関数の組
"use strict";
const I1 = "    ", I2 = I1 + I1, I3 = I2 + I1;
const wrap = (name, note, head, body) => [`public class ${name} {`, `${I1}// ${note}`, `${I1}public static ${head} {`, ...body.map(t => I2 + t), `${I1}}`, "}"];
const LABELS = { TicketMachine: "券売機", Receipt: "領収書", SalesReport: "売上の集計", ShowGuide: "ショーの案内", Parking: "駐車場", Price: "料金の決まり" };
// 版：old = 変更の前、n60・n65 = その年齢から 1500円、call = Price.java を使う
const senior = (v, text) => v === "old" ? [] : [text(v === "n60" ? 60 : 65)];
const SOURCE = {
  TicketMachine: v => wrap("TicketMachine", "年齢から、券売機に出す料金を返す", "int show(int age)", v === "call" ? ["return Price.of(age);"]
    : ["if (age < 13) { return 1000; }", ...senior(v, n => `if (age >= ${n}) { return 1500; }`), "return 2000;"]),
  Receipt: v => wrap("Receipt", "年齢から、領収書に印刷する文字を返す", "String print(int age)", v === "call" ? ["return \"入館料 \" + Price.of(age) + \"円\";"]
    : ["int yen = 2000;", "if (age <= 12) { yen = 1000; }", ...senior(v, n => `if (age >= ${n}) { yen = 1500; }`), "return \"入館料 \" + yen + \"円\";"]),
  SalesReport: v => wrap("SalesReport", "入館した人の年齢の一覧から、売上の合計を返す", "int total(int[] ages)", ["int sum = 0;", "for (int age : ages) {",
    ...(v === "call" ? [I1 + "sum += Price.of(age);"] : [I1 + "if (age < 13) { sum += 1000; }", ...senior(v, n => `${I1}else if (age >= ${n}) { sum += 1500; }`), I1 + "else { sum += 2000; }"]), "}", "return sum;"]),
  ShowGuide: () => wrap("ShowGuide", "いまの時刻（時）から、次のショーを返す", "String next(int hour)", ["if (hour < 13) { return \"次は 13時のイルカショー\"; }", "return \"今日のショーは終わりました\";"]),
  Parking: v => wrap("Parking", "停めた時間（分）から、駐車料金を返す。1時間ごとに300円", "int fee(int minutes)", [`int hours = minutes / ${v === "n65" ? 65 : 60};`, "return Math.min(hours * 300, 1000); // 1日 1000円まで"]),
  Price: () => wrap("Price", "年齢から、入館料を返す。料金の決まりは、ここだけに書く", "int of(int age)", ["if (age < 13) { return 1000; }", "if (age >= 65) { return 1500; }", "return 2000;"])
};
const yenOf = (v, age) => age < 13 ? 1000 : v !== "old" && age >= (v === "n60" ? 60 : 65) ? 1500 : 2000;
const RUN = {
  TicketMachine: (v, age) => yenOf(v, age),
  Receipt: (v, age) => `入館料 ${yenOf(v, age)}円`,
  SalesReport: (v, ages) => ages.reduce((sum, age) => sum + yenOf(v, age), 0),
  ShowGuide: (v, hour) => hour < 13 ? "次は 13時のイルカショー" : "今日のショーは終わりました",
  Parking: (v, minutes) => Math.min(Math.floor(minutes / (v === "n65" ? 65 : 60)) * 300, 1000)
};
const FILES = ["TicketMachine", "Receipt", "SalesReport", "ShowGuide", "Parking"], TARGETS = FILES.slice(0, 3);
const versions = (three, rest = "old") => Object.fromEntries(FILES.map((f, i) => [f, i < 3 ? three : rest]));
// 課題3の直し方。Parking の n65 は、割り算の 60 まで 65 になった版
const PLANS = { before: versions("n60"), all: { ...versions("n65"), Parking: "n65" }, each: versions("n65"), one: { ...versions("call"), Price: "call" } };
if (typeof module !== "undefined") module.exports = { SOURCE, RUN, FILES, TARGETS, PLANS, versions };
