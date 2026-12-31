// 夏まつりの案内ページと、Git の動き。画面と確認用のプログラムの両方で使う
"use strict";
const PLACE = p => `<p>場所：${p}</p>`, TIME = (a, b) => `<p>時間：${a}時から${b}時まで</p>`;
const page = (...rest) => ["<h1>さくら町 夏まつり</h1>", "<p>日にち：8月7日（土）</p>", ...rest];
const last = list => list[list.length - 1];
const commit = (by, title, file) => ({ by, title, file });
// 課題1：場所の行を直す。file = 保存したファイル、edit = 画面で書き換えただけの内容
const OLD = page(PLACE("駅前広場"), TIME(18, 20)), NEW = page(PLACE("さくら公園"), TIME(18, 20));
const C0 = commit("石田", "案内ページを作る", OLD), C1 = commit("あなた", "場所をさくら公園に変更", NEW);
const start1 = () => ({ edit: OLD, file: OLD, local: [C0], hub: [C0], mate: [C0] });
const same = (a, b) => a.join("\n") === b.join("\n");
// 操作すると、変わったかどうかを返す
const OPS = {
  edit: g => { if (same(g.edit, NEW)) return false; g.edit = NEW; return true; },
  save: g => { if (same(g.file, g.edit)) return false; g.file = g.edit; return true; },
  commit: g => { if (same(g.file, last(g.local).file)) return false; g.local = [...g.local, C1]; return true; },
  push: g => { if (g.hub.length === g.local.length) return false; g.hub = [...g.local]; return true; },
  pull: g => { if (g.mate.length === g.hub.length) return false; g.mate = [...g.hub]; return true; }
};
// 課題2：同じ行を2人が直した
const MINE = page(PLACE("さくら公園"), TIME(17, 20)), HERS = page(PLACE("さくら公園"), TIME(18, 21)), BOTH = page(PLACE("さくら公園"), TIME(17, 21));
const CM = commit("あなた", "開始を17時に変更", MINE), CH = commit("石田", "終わりを21時に変更", HERS), CB = commit("あなた", "2人の時間を合わせる", BOTH);
const BASE2 = [C0, C1];
const HERS_LINE = TIME(18, 21), MINE_LINE = TIME(17, 20);
const CONFLICT = page(PLACE("さくら公園"), "<<<<<<< HEAD", MINE_LINE, "=======", HERS_LINE, ">>>>>>> 石田さんの変更");
const MERGES = { mine: MINE, hers: HERS, two: page(PLACE("さくら公園"), MINE_LINE, HERS_LINE), marks: CONFLICT, both: BOTH };
const REPO2 = {
  start: { local: [...BASE2, CM], hub: [...BASE2, CH], mate: [...BASE2, CH] },
  force: { local: [...BASE2, CM], hub: [...BASE2, CM], mate: [...BASE2, CH] },
  give: { local: [...BASE2, CH], hub: [...BASE2, CH], mate: [...BASE2, CH] },
  done: { local: [...BASE2, CM, CH, CB], hub: [...BASE2, CM, CH, CB], mate: [...BASE2, CH] }
};
// 課題3：main に入ると、すぐに公開される
const RAIN = d => `<p>雨のとき：${d}に行います</p>`;
const BADRAIN = [...BOTH, RAIN("8月9日（日）")], MAIN3 = [...BOTH, RAIN("8月8日（日）")];
const FISH = "<p>金魚すくい：1回 300円</p>", ICE = y => `<p>かき氷：1杯 ${y}円</p>`;
const BRANCH_BAD = [...MAIN3.filter(t => !t.includes("場所")), FISH, ICE(2000)], BRANCH_OK = [...MAIN3, FISH, ICE(200)];
const CR = commit("あなた", "雨の日の予定を足す", BADRAIN), CF = commit("あなた", "雨の日の日付を直す", MAIN3);
const CS = commit("石田", "屋台の値段を足す", BRANCH_BAD), CS2 = commit("石田", "場所の行と、かき氷の値段を直す", BRANCH_OK), CG = commit("あなた", "石田さんの変更を合わせる", BRANCH_OK);
// 2つの内容の違い。[印, 文字]。このページで使う形（行を足す・消す）だけに対応する
function diff(a, b) {
  const out = []; let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { out.push([" ", a[i++]]); j++; }
    else if (i < a.length && !b.includes(a[i])) out.push(["-", a[i++]]);
    else out.push(["+", b[j++]]);
  }
  return out;
}
if (typeof module !== "undefined") module.exports = { OLD, NEW, C0, C1, start1, OPS, CONFLICT, MERGES, MINE, HERS, BOTH, REPO2, BADRAIN, MAIN3, BRANCH_BAD, BRANCH_OK, diff, last };
