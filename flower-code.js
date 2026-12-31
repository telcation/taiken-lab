// 花店のページの HTML と CSS（画面に出す行）。右の見本は、この行をそのままブラウザで表示している
"use strict";
const BS = '  <link rel="stylesheet" href="bootstrap.min.css">', OWN = '  <link rel="stylesheet" href="style.css">';
const pageCode = (links, body) => ["<!doctype html>", '<html lang="ja">', "<head>", '  <meta charset="utf-8">', '  <meta name="viewport" content="width=device-width, initial-scale=1">',
  "  <title>花店さくら</title>", ...links, "</head>", "<body>", ...body, "</body>", "</html>"];
const cls = name => name ? ` class="${name}"` : "";
// ---- 課題1：クラスを付けて、見た目を変える ----
const PARTS = [["お知らせ", "alert alert-warning"], ["値段の表", "table table-striped"], ["ボタン", "btn btn-success"]];
const LOADS = { none: [], big: [], script: ['  <script src="bootstrap.min.css"></script>'], link: [BS] };
function classCode(load, on) {
  const [a, t, b] = PARTS.map((p, i) => on[i] ? p[1] : "");
  return pageCode(LOADS[load], ["  <h1>花店さくら</h1>", `  <p${cls(a)}>母の日の花束は、5月8日まで予約できます。</p>`, `  <table${cls(t)}>`,
    "    <tr><th>花束</th><th>値段</th></tr>", "    <tr><td>カーネーション</td><td>2,500円</td></tr>", "    <tr><td>バラ</td><td>3,800円</td></tr>", "    <tr><td>ガーベラ</td><td>1,900円</td></tr>",
    "  </table>", `  <button${cls(b && load === "big" ? b + " btn-lg" : b)}>予約する</button>`]);
}
// ---- 課題2：スマートフォンでも読める並べ方 ----
const FLOWERS = [["ひまわり", "2,500円"], ["バラ", "3,800円"], ["ガーベラ", "1,900円"], ["ダリア", "1,600円"]];
const gridCode = (col, outer = "") => pageCode([BS], [`  <div class="container"${outer}>`, "    <h1>花店さくら</h1>", '    <div class="row">',
  ...FLOWERS.flatMap(([name, price]) => [`      <div class="${col}">`, `        <h2 class="h5">${name}</h2>`, `        <p>${price}</p>`, '        <button class="btn btn-success mb-4">予約</button>', "      </div>"]),
  "    </div>", "  </div>"]);
const GRID = { col3: gridCode("col-3"), fixed: gridCode("col-3", ' style="width: 700px"'), col12: gridCode("col-12"), both: gridCode("col-6 col-md-3") };
// ---- 課題3：店の色に変える ----
const colorHtml = (links, name) => pageCode(links, ['  <div class="container">', "    <h1>花店さくら</h1>", "    <p>カーネーションの花束を予約しますか。</p>",
  `    <button class="btn ${name}">予約する</button>`, '    <button class="btn btn-outline-secondary">やめる</button>', "  </div>"]);
const PINK = "#c2185b", GREEN = "#198754";
const COLOR = {
  before: { html: colorHtml([OWN, BS], "btn-success"), css: [".btn-success {", `  background-color: ${PINK};`, "}"] },
  edit: { html: colorHtml([BS], "btn-success"), css: null, edit: true },
  all: { html: colorHtml([OWN, BS], "btn-success"), css: [".btn {", `  background-color: ${PINK} !important;`, "}"] },
  own: { html: colorHtml([BS, OWN], "btn-shop"), css: [".btn-shop {", "  --bs-btn-color: #fff;", `  --bs-btn-bg: ${PINK};`, "  --bs-btn-hover-color: #fff;", "  --bs-btn-hover-bg: #96114a;",
    "  --bs-btn-active-color: #fff;", "  --bs-btn-active-bg: #96114a;", "}"] }
};
// bootstrap.min.css の、緑のボタンのところ（見やすいように改行した一部）
const bsPart = pink => ["/* ここより前にも、たくさんの行がある */", ".btn-success {", "  --bs-btn-color: #fff;", `  --bs-btn-bg: ${pink ? PINK : GREEN};`, "  --bs-btn-hover-color: #fff;", "  --bs-btn-hover-bg: #157347;", "  /* 以下は省略 */", "}"];
// 見本に渡す HTML。style.css はファイルを置かず、同じ位置に中身を入れる。edited は bootstrap.min.css を書き換えた状態
function toPage(lines, css, edited) {
  return lines.map(l => l === OWN ? `<style>${css.join("\n")}</style>` : l === BS && edited ? `${BS}<style>.btn-success{--bs-btn-bg:${PINK}}</style>` : l === "<head>" ? "<head><style>html{font-size:20px}body{margin:14px!important}</style>" : l).join("\n");
}
if (typeof module !== "undefined") module.exports = { PARTS, classCode, GRID, COLOR, bsPart, toPage };
