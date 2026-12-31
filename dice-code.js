// サイコロ対決の Java コードを、CPU の人数と書き方に合わせて組み立てる
"use strict";
// 書き方A：1つの main に全部書く
function codeA(n) {
  const each = f => Array.from({ length: n }, (_, i) => f("cpu" + (i + 1), "CPU" + (i + 1)));
  return ["import java.util.Random;", "", "public class Main {", "    public static void main(String[] args) {", "        Random random = new Random();",
    "        int youWin = 0;", ...each(v => `        int ${v}Win = 0;`), "", "        for (int round = 1; round <= 3; round++) {", "            // サイコロを振る",
    "            int you = random.nextInt(6) + 1;", ...each(v => `            int ${v} = random.nextInt(6) + 1;`), "", "            // いちばん大きい目を探す",
    "            int max = you;", ...each(v => `            if (${v} > max) { max = ${v}; }`), "", "            // 勝った人の回数を増やす",
    "            if (you == max) { youWin++; }", ...each(v => `            if (${v} == max) { ${v}Win++; }`), "", '            System.out.println("あなた " + you);',
    ...each((v, name) => `            System.out.println("${name} " + ${v});`), "        }", '        System.out.println("あなた " + youWin + "勝");',
    ...each((v, name) => `        System.out.println("${name} " + ${v}Win + "勝");`), "    }", "}"];
}
// 書き方B：役割ごとにクラスを分ける。extra は課題3で選んだ直し方
function codeB(n, extra = "") {
  const reroll = ["        if (number == 1) {", "            number = random.nextInt(6) + 1;", "        }"];
  return ["import java.util.ArrayList;", "import java.util.List;", "import java.util.Random;", "",
    "// ◆ Main：始める係", "public class Main {", "    public static void main(String[] args) {", "        new DiceGame().start();", "    }", "}", "",
    "// ◆ DiceGame：進行役", "class DiceGame {", `    static final int CPU_COUNT = ${n};`, "    List<Player> players = new ArrayList<>();", "    Random random = new Random();", "",
    "    DiceGame() {", '        players.add(new Player("あなた"));', "        for (int i = 1; i <= CPU_COUNT; i++) {", '            players.add(new Player("CPU" + i));', "        }",
    ...(extra ? [`        players.add(new ${extra === "child" ? "RetryPlayer" : "Player"}("ねばり屋"));`] : []), "    }", "",
    "    void start() {", "        for (int round = 1; round <= 3; round++) {", "            int max = 0;", "            for (Player p : players) {", "                p.roll(random);",
    ...(extra === "name" ? ['                if (p.name.equals("ねばり屋") && p.number == 1) {', "                    p.roll(random);", "                }"] : []),
    "                if (p.number > max) { max = p.number; }", "            }",
    "            for (Player p : players) {", "                if (p.number == max) { p.win++; }", '                System.out.println(p.name + " " + p.number);', "            }", "        }",
    "        for (Player p : players) {", '            System.out.println(p.name + " " + p.win + "勝");', "        }", "    }", "}", "",
    "// ◆ Player：参加者1人", "class Player {", "    String name;", "    int number; // 出た目", "    int win = 0; // 勝った回数", "",
    "    Player(String name) {", "        this.name = name;", "    }", "", "    void roll(Random random) {", "        number = random.nextInt(6) + 1;", ...(extra === "parent" ? reroll : []), "    }", "}",
    ...(extra === "child" ? ["", "// ◆ RetryPlayer：1が出たら1回だけ振り直す参加者", "class RetryPlayer extends Player {", "    RetryPlayer(String name) {", "        super(name);", "    }", "",
      "    @Override", "    void roll(Random random) {", "        super.roll(random);", "        if (number == 1) { super.roll(random); }", "    }", "}"] : [])];
}
// 前のコードと比べて、足したり変えたりした行の番号
function changedLines(before, after) {
  const w = after.length, t = Array.from({ length: before.length + 1 }, () => new Array(w + 1).fill(0));
  for (let i = before.length - 1; i >= 0; i--) for (let j = w - 1; j >= 0; j--) t[i][j] = before[i] === after[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
  const out = new Set(); let i = 0, j = 0;
  while (j < w) { if (i < before.length && before[i] === after[j]) { i++; j++; } else if (i < before.length && t[i + 1][j] >= t[i][j + 1]) i++; else out.add(j++); }
  return out;
}
if (typeof module !== "undefined") module.exports = { codeA, codeB, changedLines };
