// 画面に出す VBA のコードと、その動きの再現。コードを変えたら、下の run… も同じ動きに直す
"use strict";
const COURSES = ["5km", "10km", "ハーフ"], CANCEL = "キャンセル";
// 申込名簿の1行：番号、名前、電話番号、コース、参加費、状態（すべて作りもの）
const ROSTER = [
  [1, "青木 はる", "000-0000-0001", "5km", 2000, "受付"],
  [2, "石川 そら", "000-0000-0002", "10km", 3000, "受付"],
  [3, "上田 みお", "000-0000-0003", "ハーフ", 5000, CANCEL],
  [4, "江口 りく", "000-0000-0004", "10km", 3000, CANCEL],
  [5, "大森 ゆい", "000-0000-0005", "5km", 2000, "受付"],
  [6, "加藤 じん", "000-0000-0006", "ハーフ", 5000, "受付"],
  [7, "木村 あん", "000-0000-0007", "10km", 3000, "受付"],
  [8, "久保 れん", "000-0000-0008", "5km", 2000, CANCEL],
  [9, "小林 なお", "000-0000-0009", "ハーフ", 5000, "受付"],
  [10, "佐野 こう", "000-0000-0010", "10km", 3000, "受付"]];
const NEXT_DAY = [...ROSTER, [11, "清水 まお", "000-0000-0011", "5km", 2000, "受付"]];
const HEADS = ["番号", "名前", "電話番号", "コース", "参加費", "状態"];

// 課題1：伝えたこと（sheet・cols・proc・out）によって、返ってくるコードが変わる
function makeCode(tell) {
  const on = k => tell.includes(k), key = on("cols") ? "D:D" : "A:A", fee = on("cols") ? "E:E" : "B:B";
  // 長い行は「 _」で折り返す
  const count = ["WorksheetFunction.CountIf( _", `ws.Range("${key}"), courses(i))`], sum = ["WorksheetFunction.SumIf( _", `ws.Range("${key}"), courses(i), ws.Range("${fee}"))`], all = `WorksheetFunction.Sum(ws.Range("${fee}"))`;
  const head = ["Sub 集計する()", "    Dim ws As Worksheet", `    Set ws = Worksheets("${on("sheet") ? "申込名簿" : "Sheet1"}")`];
  if (!on("proc")) return [...head, ...(on("out") ? ['    Worksheets("集計").Cells(2, 1).Value = "合計"', `    Worksheets("集計").Cells(2, 2).Value = ${all}`] : [`    MsgBox "合計：" & ${all}`]), "End Sub"];
  const list = ["    Dim courses As Variant, i As Long", '    courses = Array("5km", "10km", "ハーフ")'];
  if (on("out")) return [...head, ...list, "    For i = 0 To 2", '        With Worksheets("集計")', "            .Cells(i + 2, 1).Value = courses(i)", `            .Cells(i + 2, 2).Value = ${count[0]}`, "                " + count[1], `            .Cells(i + 2, 3).Value = ${sum[0]}`, "                " + sum[1], "        End With", "    Next", "End Sub"];
  return [...head, ...list, "    Dim n As Long, yen As Long, text As String", "    For i = 0 To 2", `        n = ${count[0]}`, "            " + count[1], `        yen = ${sum[0]}`, "            " + sum[1], '        text = text & courses(i) & "：" & n & "人 " & yen & "円" & vbCrLf', "    Next", "    MsgBox text", "End Sub"];
}
const plus = list => list.reduce((a, b) => a + b, 0);
const countBy = (rows, use) => COURSES.map(c => { const r = rows.filter(x => x[3] === c && use(x)); return [c, r.length, plus(r.map(x => x[4]))]; });
// 結果：error（エラー番号）、msg（メッセージ）、sheet（「集計」シートの2行目から）
function runMake(tell, rows) {
  const on = k => tell.includes(k);
  if (!on("sheet")) return { error: 9, msg: "", sheet: [] };
  if (!on("proc")) { const n = on("cols") ? plus(rows.map(r => r[4])) : 0; return { error: 0, msg: on("out") ? "" : "合計：" + n, sheet: on("out") ? [["合計", n, ""]] : [] }; }
  const t = on("cols") ? countBy(rows, () => true) : COURSES.map(c => [c, 0, 0]);
  return { error: 0, msg: on("out") ? "" : t.map(r => `${r[0]}：${r[1]}人 ${r[2]}円`).join("\n"), sheet: on("out") ? t : [] };
}

// 課題2：頼み直し方によって返ってくるコード
const FULL = ["sheet", "cols", "proc", "out"];
const COUNT = {
  first: makeCode(FULL),
  vague: [...makeCode(FULL).slice(0, -1), '    With Worksheets("集計")', '        .Cells(5, 1).Value = "合計"', '        .Cells(5, 2).Value = WorksheetFunction.Sum(.Range("B2:B4"))', '        .Cells(5, 3).Value = WorksheetFunction.Sum(.Range("C2:C4"))', "    End With", "End Sub"],
  fixed: ["Sub 集計する()", '    With Worksheets("集計")', ...countBy(ROSTER, r => r[5] !== CANCEL).flatMap((r, i) => [`        .Cells(${i + 2}, 1).Value = "${r[0]}"`, `        .Cells(${i + 2}, 2).Value = ${r[1]}`, `        .Cells(${i + 2}, 3).Value = ${r[2]}`]), "    End With", "End Sub"],
  good: makeCode(FULL).map(t => t.replace("CountIf(", "CountIfs(").replace("SumIf(", "SumIfs(").replace('ws.Range("D:D"), courses(i), ws.Range("E:E"))', 'ws.Range("E:E"), ws.Range("D:D"), courses(i), _').replace('ws.Range("D:D"), courses(i))', 'ws.Range("D:D"), courses(i), _'))
    .flatMap(t => t.endsWith("courses(i), _") ? [t, '                ws.Range("F:F"), "<>キャンセル")'] : [t])
};
function runCount(kind, rows) {
  if (kind === "good") return countBy(rows, r => r[5] !== CANCEL);
  if (kind === "fixed") return countBy(ROSTER, r => r[5] !== CANCEL);
  const t = countBy(rows, () => true);
  return kind === "vague" ? [...t, ["合計", plus(t.map(r => r[1])), plus(t.map(r => r[2]))]] : t;
}

// 課題3：キャンセルの行を消す
const LAST = "    last = ws.Cells(ws.Rows.Count, 1).End(xlUp).Row";
const REMOVE = {
  first: ["Sub キャンセルを消す()", "    Dim ws As Worksheet, r As Long, last As Long", '    Set ws = Worksheets("申込名簿")', LAST, "    For r = 2 To last", '        If ws.Cells(r, 6).Value = "キャンセル" Then', "            ws.Rows(r).Delete", "        End If", "    Next", "End Sub"],
  copy: ["Sub 出場者を書き出す()", "    Dim ws As Worksheet, r As Long, last As Long, n As Long", '    Set ws = Worksheets("申込名簿")', LAST, "    n = 2", "    For r = 2 To last", '        If ws.Cells(r, 6).Value <> "キャンセル" Then', '            ws.Rows(r).Copy Worksheets("出場者").Rows(n)', "            n = n + 1", "        End If", "    Next", "End Sub"]
};
REMOVE.bottom = REMOVE.first.map(t => t.replace("For r = 2 To last", "For r = last To 2 Step -1"));
// 上から順に消す動きを、1行ずつ。until は、どの r まで進めたか
function traceRemove(rows, until) {
  const list = rows.map(r => r), last = rows.length + 1, steps = [];
  for (let r = 2; r <= Math.min(last, until); r++) {
    const row = list[r - 2], del = !!row && row[5] === CANCEL;
    if (del) list.splice(r - 2, 1);
    steps.push({ r, row, del });
  }
  return { list, steps };
}
function runRemove(kind, rows) {
  if (kind === "first") return { list: traceRemove(rows, rows.length + 1).list, out: [] };
  const stay = rows.filter(r => r[5] !== CANCEL);
  return kind === "bottom" ? { list: stay, out: [] } : { list: rows, out: stay };
}
if (typeof module !== "undefined") module.exports = { ROSTER, NEXT_DAY, HEADS, FULL, COUNT, REMOVE, makeCode, runMake, runCount, runRemove };
