// 図書貸出システム（練習用）の Java コードと、その動きをブラウザで再現する部分。
// Java そのものは動かしていない。コードを直すと、行番号も実物と同じようにずれる。
"use strict";

const JAVA_SOURCE = String.raw`package lab.library;

import java.io.FileWriter;
import java.io.IOException;
import java.io.PrintWriter;
import java.io.StringWriter;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Properties;
import java.util.Scanner;

/** 図書貸出システム（練習用） */
public class LibraryApp {

    static Map<String, Book> books = new LinkedHashMap<>();
    static int openDays = -1; // 開館日数。config.properties から読み込む

    static class Book {
        String id;
        String title;
        int loanCount = 0;

        Book(String id, String title) {
            this.id = id;
            this.title = title;
        }
    }

    public static void main(String[] args) {
        books.put("B001", new Book("B001", "はじめてのJava"));
        books.put("B002", new Book("B002", "やさしいPython"));
        books.put("B003", new Book("B003", "図解ネットワーク"));

        log("INFO", "システムを起動しました。");
        loadConfig();

        Scanner scanner = new Scanner(System.in);
        boolean running = true;
        System.out.println("=== 図書貸出システム ===");
        while (running) {
            printMenu();
            String choice = scanner.nextLine().trim();
            switch (choice) {
                case "1":
                    lendBook(scanner);
                    break;
                case "2":
                    showBooks();
                    break;
                case "3":
                    showLoanRate(scanner);
                    break;
                case "4":
                    exportReport();
                    break;
                case "5":
                    running = false;
                    System.out.println("終了します。");
                    break;
                default:
                    System.out.println("1〜5 の番号を入力してください。");
            }
        }
    }

    static void printMenu() {
        System.out.println();
        System.out.println("1: 貸出登録  2: 本の一覧  3: 貸出率");
        System.out.println("4: 月次レポート出力  5: 終了");
        System.out.print("番号を選んでください: ");
    }

    // 1: 貸出登録
    static void lendBook(Scanner scanner) {
        System.out.print("本のIDを入力してください: ");
        String id = scanner.nextLine().trim();
        Book book = books.get(id);
        book.loanCount++;
        System.out.println("「" + book.title + "」を貸し出しました。");
        log("INFO", id + " を貸し出しました。");
    }

    // 2: 本の一覧
    static void showBooks() {
        for (Book book : books.values()) {
            System.out.println(book.id + " " + book.title
                    + "（貸出 " + book.loanCount + " 回）");
        }
    }

    // 3: 貸出率（貸出回数 ÷ 開館日数）
    static void showLoanRate(Scanner scanner) {
        System.out.print("本のIDを入力してください: ");
        String id = scanner.nextLine().trim();
        Book book = books.get(id);
        if (book == null) {
            System.out.println("その本は登録されていません。");
            return;
        }
        int rate = book.loanCount * 100 / openDays;
        System.out.println("「" + book.title + "」の貸出率: " + rate + "%");
    }

    // 4: 月次レポート出力
    static void exportReport() {
        StringBuilder text = new StringBuilder();
        for (Book book : books.values()) {
            text.append(book.id + "," + book.loanCount + "\n");
        }
        try {
            FileWriter writer = new FileWriter("report/monthly.csv");
            writer.write(text.toString());
            writer.close();
            System.out.println("レポートを出力しました。");
            log("INFO", "月次レポートを出力しました。");
        } catch (IOException e) {
            System.out.println("レポート出力で問題が発生しました。処理を続けます。");
            log("ERROR", "月次レポートの出力に失敗しました: " + stackTrace(e));
        }
    }

    // 設定ファイルの読み込み
    static void loadConfig() {
        Properties props = new Properties();
        try {
            props.load(Files.newBufferedReader(Paths.get("config.properties")));
            openDays = Integer.parseInt(props.getProperty("open_days"));
            log("INFO", "設定を読み込みました。開館日数=" + openDays);
        } catch (Exception e) {
            openDays = 0;
            System.out.println("設定の読み込みに失敗しました。初期値を使います。");
        }
    }

    static void log(String level, String message) {
        String now = LocalDateTime.now()
                .format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss"));
        try (PrintWriter out = new PrintWriter(new FileWriter("app.log", true))) {
            out.println("[" + now + "] [" + level + "] " + message);
        } catch (IOException e) {
            System.out.println("ログを書き込めませんでした。");
        }
    }

    static String stackTrace(Exception e) {
        StringWriter text = new StringWriter();
        e.printStackTrace(new PrintWriter(text));
        return text.toString();
    }
}`.split("\n");

// 行の目印。もとの Java コードの中で1か所だけに現れる文字で探す。
const MARK = {
  mLog: 'log("INFO", "システムを起動', mConfig: "        loadConfig();", mTitle: "=== 図書貸出システム",
  mMenu: "            printMenu();", mChoice: "String choice", mLend: "lendBook(scanner);", mList: "showBooks();",
  mRate: "showLoanRate(scanner);", mExport: "exportReport();", mEnd: "running = false",
  lAsk: ["static void lendBook", 1], lId: ["static void lendBook", 2], lGet: ["static void lendBook", 3],
  lCount: "book.loanCount++;", lPrint: "」を貸し出しました。", lLog: "を貸し出しました。\");",
  rAsk: ["static void showLoanRate", 1], rId: ["static void showLoanRate", 2], rGet: ["static void showLoanRate", 3],
  rIf: ["static void showLoanRate", 4], rNone: ["static void showLoanRate", 5], rRet: ["static void showLoanRate", 6],
  rCalc: "int rate =", rPrint: "」の貸出率: ",
  xOpen: "FileWriter writer =", xWrite: "writer.write(", xClose: "writer.close()", xDone: '"レポートを出力しました。"',
  xLog: '"月次レポートを出力', xCatch: ["static void exportReport", 12], xMsg: "レポート出力で問題が", xErr: "出力に失敗しました: ",
  cLoad: "props.load(", cParse: "openDays = Integer.parseInt", cLog: "設定を読み込みました", cCatch: "catch (Exception e)",
  cZero: "openDays = 0;", cMsg: "設定の読み込みに失敗"
};
const ID = {};
for (const [key, mark] of Object.entries(MARK)) {
  const [text, plus] = Array.isArray(mark) ? mark : [mark, 0];
  const hits = JAVA_SOURCE.flatMap((line, i) => line.includes(text) ? [i] : []);
  // lLog の文字は lPrint の行にも含まれるので、log( で始まる行だけに絞る
  const list = key === "lLog" ? hits.filter(i => JAVA_SOURCE[i].includes("log(")) : hits;
  if (list.length !== 1) throw new Error("目印が1か所に決まりません: " + key + " " + list.length);
  ID[key] = list[0] + plus;
}

const CONFIG_BAD = ["# 図書貸出システムの設定", "library_name=ひまわり図書室", "open_days=二十"];

// 直し方の候補。after / before は行を足す、replace は行を置き換える。
const FIXES = {
  lend: {
    guard: [{ after: "lGet", add: ["        if (book == null) {",
      '            System.out.println("その本は登録されていません。");', "            return;", "        }"] }],
    swallow: [{ before: "lCount", add: ["        try {"] }, { after: "lLog", add: ["        } catch (Exception e) {", "        }"] }],
    dummy: [{ replace: "lGet", add: ['        Book book = books.getOrDefault(id, new Book(id, "不明"));'] }]
  },
  report: {
    mkdir: [{ before: "xOpen", add: ['            Files.createDirectories(Paths.get("report"));'] }],
    message: [{ replace: "xMsg", add: ['            System.out.println("レポートを出力しました。");'] }],
    nolog: [{ replace: "xErr", add: [] }]
  },
  rate: {
    config: [{ after: "cMsg", add: ['            log("ERROR", "設定の読み込みに失敗しました: " + stackTrace(e));'] }],
    one: [{ replace: "cZero", add: ["            openDays = 1;"] }],
    hide: [{ before: "rCalc", add: ["        if (openDays == 0) {", '            System.out.println("計算できません。");',
      "            return;", "        }"] }]
  }
};

// 直した後のコード。id は、もとの行なら番号、足した行なら "目印+番号"
function buildCode(fix) {
  let code = JAVA_SOURCE.map((text, id) => ({ id, text }));
  for (const [group, name] of Object.entries(fix)) {
    if (!name) continue;
    for (const edit of FIXES[group][name]) {
      const key = edit.after || edit.before || edit.replace;
      const added = edit.add.map((text, i) => ({ id: key + "+" + i, text, added: true }));
      const at = code.findIndex(line => line.id === ID[key]);
      if (edit.replace) {
        if (added.length) added[0].id = ID[key];
        code.splice(at, 1, ...added);
      } else code.splice(edit.after ? at + 1 : at, 0, ...added);
    }
  }
  return code;
}
const buildConfig = fix => fix.rate === "config" ? [...CONFIG_BAD.slice(0, 2), "open_days=20"] : CONFIG_BAD;

class JavaError extends Error {
  constructor(type, message, frames, note) { super(message); Object.assign(this, { type, frames, note }); }
}

// アプリ本体。1行ごとに {line, vars, depth} を渡し、入力が要るときは {input:true} を渡して待つ。
function* runLibrary({ fix, out, log }) {
  const code = buildCode(fix), no = id => code.findIndex(line => line.id === id) + 1;
  const frame = (method, id) => ({ method, line: no(id) });
  const books = new Map([["B001", "はじめてのJava"], ["B002", "やさしいPython"], ["B003", "図解ネットワーク"]]
    .map(([id, title]) => [id, { id, title, loanCount: 0 }]));
  let openDays = -1, folder = false;
  const quote = text => text === undefined ? undefined : '"' + text + '"';
  const show = book => book === undefined ? undefined : book === null ? "null"
    : `Book（id="${book.id}", title="${book.title}", loanCount=${book.loanCount}）`;
  const at = (key, vars = {}, depth = 1) => ({ line: ID[key] ?? key, vars, depth });

  yield at("mLog", {}, 0); log("INFO", "システムを起動しました。");
  yield at("mConfig", { openDays }, 0);
  yield at("cLoad", { openDays }); yield at("cParse", { openDays });
  const value = buildConfig(fix)[2].split("=")[1];
  if (/^\d+$/.test(value)) {
    openDays = Number(value);
    yield at("cLog", { openDays }); log("INFO", "設定を読み込みました。開館日数=" + openDays);
  } else {
    const e = `NumberFormatException: For input string: "${value}"`;
    yield at("cZero", { openDays, e }); openDays = fix.rate === "one" ? 1 : 0;
    yield at("cMsg", { openDays, e }); out("設定の読み込みに失敗しました。初期値を使います。\n");
  }
  yield at("mTitle", { openDays }, 0); out("=== 図書貸出システム ===\n");

  for (;;) {
    yield at("mMenu", { openDays }, 0);
    out("\n1: 貸出登録  2: 本の一覧  3: 貸出率\n4: 月次レポート出力  5: 終了\n番号を選んでください: ");
    yield at("mChoice", { openDays }, 0);
    const choice = yield { input: true };
    if (choice === "1") {
      yield at("mLend", { choice: quote(choice), openDays }, 0);
      yield at("lAsk"); out("本のIDを入力してください: ");
      yield at("lId"); const id = yield { input: true };
      yield at("lGet", { id: quote(id) });
      let book = books.get(id) ?? null;
      if (!book && fix.lend === "dummy") book = { id, title: "不明", loanCount: 0 };
      const vars = () => ({ id: quote(id), book: show(book) });
      if (fix.lend === "guard") {
        yield at("lGet+0", vars());
        if (!book) { yield at("lGet+1", vars()); out("その本は登録されていません。\n"); yield at("lGet+2", vars()); continue; }
      }
      yield at("lCount", vars());
      if (!book) {
        if (fix.lend === "swallow") continue;
        throw new JavaError("java.lang.NullPointerException", 'Cannot read field "loanCount" because "book" is null',
          [frame("lendBook", ID.lCount), frame("main", ID.mLend)]);
      }
      book.loanCount++;
      yield at("lPrint", vars()); out(`「${book.title}」を貸し出しました。\n`);
      yield at("lLog", vars()); log("INFO", id + " を貸し出しました。");
    } else if (choice === "2") {
      yield at("mList", { choice: quote(choice), openDays }, 0);
      for (const book of books.values()) out(`${book.id} ${book.title}（貸出 ${book.loanCount} 回）\n`);
    } else if (choice === "3") {
      yield at("mRate", { choice: quote(choice), openDays }, 0);
      yield at("rAsk", { openDays }); out("本のIDを入力してください: ");
      yield at("rId", { openDays }); const id = yield { input: true };
      yield at("rGet", { id: quote(id), openDays });
      const book = books.get(id) ?? null, vars = { id: quote(id), book: show(book), openDays };
      yield at("rIf", vars);
      if (!book) { yield at("rNone", vars); out("その本は登録されていません。\n"); yield at("rRet", vars); continue; }
      if (fix.rate === "hide") {
        yield at("rCalc+0", vars);
        if (openDays === 0) { yield at("rCalc+1", vars); out("計算できません。\n"); yield at("rCalc+2", vars); continue; }
      }
      yield at("rCalc", vars);
      if (openDays === 0) throw new JavaError("java.lang.ArithmeticException", "/ by zero",
        [frame("showLoanRate", ID.rCalc), frame("main", ID.mRate)]);
      const rate = Math.trunc(book.loanCount * 100 / openDays);
      yield at("rPrint", { ...vars, rate }); out(`「${book.title}」の貸出率: ${rate}%\n`);
    } else if (choice === "4") {
      yield at("mExport", { choice: quote(choice), openDays }, 0);
      if (fix.report === "mkdir") { yield at("xOpen+0"); folder = true; }
      yield at("xOpen");
      if (folder) {
        yield at("xWrite"); yield at("xClose"); yield at("xDone"); out("レポートを出力しました。\n");
        yield at("xLog"); log("INFO", "月次レポートを出力しました。");
      } else {
        const reason = "report\\monthly.csv (指定されたパスが見つかりません。)", e = "FileNotFoundException: " + reason;
        yield at("xMsg", { e });
        out(fix.report === "message" ? "レポートを出力しました。\n" : "レポート出力で問題が発生しました。処理を続けます。\n");
        if (fix.report !== "nolog") {
          yield at("xErr", { e });
          log("ERROR", "月次レポートの出力に失敗しました: java.io.FileNotFoundException: " + reason,
            [frame("exportReport", ID.xOpen), frame("main", ID.mExport)], "（Java の内部の行は省略しています）");
        }
      }
    } else if (choice === "5") {
      yield at("mEnd", { choice: quote(choice), openDays }, 0); out("終了します。\n"); return;
    } else out("1〜5 の番号を入力してください。\n");
  }
}

// ブレークポイントを置ける行（動きを再現している行）
const STOPPABLE = new Set([...Object.keys(ID).filter(k => k !== "xCatch" && k !== "cCatch").map(k => ID[k]),
  "lGet+0", "lGet+1", "lGet+2", "rCalc+0", "rCalc+1", "rCalc+2", "xOpen+0"]);

if (typeof module !== "undefined") module.exports = { buildCode, buildConfig, runLibrary, JavaError, FIXES, ID, STOPPABLE };
