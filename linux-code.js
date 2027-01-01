// 黒い窓（シェル）の動きと、観測所のファイル。画面と確認用のプログラムの両方で使う
"use strict";
const HOME = "/home/student", NEWLINE = "12:00 sunny 31.2\n";
const dir = (mode, owner, time, kids) => ({ dir: 1, mode, owner, time, kids }), file = (mode, text, time) => ({ mode, owner: "student", time, text });
const TODAY = "06:00 cloudy 25.3\n09:00 sunny 28.9\n";
// 1日分の記録。1分に1行で、1440行
const LOG = (() => {
  const at = i => `${String(i / 60 | 0).padStart(2, "0")}:${String(i % 60).padStart(2, "0")}`, mark = {};
  for (let i = 0; i < 37; i++) mark[13 * 60 + 7 + i * 4] = "ERROR sensor no reply";
  for (let i = 131, n = 0; n < 19; i += 37) if (i % 60 && !mark[i]) { mark[i] = "ERROR network timeout"; n++; }
  let t = "";
  for (let i = 0; i < 1440; i++) t += `${at(i)} ${mark[i] || (i % 60 ? `INFO temp ${(27 - 4 * Math.cos((i - 120) / 1440 * 2 * Math.PI)).toFixed(1)}` : "INFO sensor check")}\n`;
  return t;
})();
const SCRIPT = '#!/bin/bash\necho "Sending weather.txt ..."\ncat weather.txt\necho "Done."\n';
const student = kids => dir(0o755, "root", "Aug  1 10:00", { home: dir(0o755, "root", "Aug  1 10:00", { student: dir(0o750, "student", "Aug  6 18:00", kids) }) });
const WORLD = [
  () => ({ cwd: HOME, root: student({
    data: dir(0o755, "student", "Aug  8 06:00", { "0806.txt": file(0o644, "06:00 sunny 24.8\n09:00 sunny 28.1\n12:00 sunny 31.0\n18:00 cloudy 27.7\n", "Aug  6 18:00"), "0807.txt": file(0o644, "06:00 rainy 23.9\n09:00 rainy 24.6\n12:00 cloudy 27.2\n18:00 cloudy 26.4\n", "Aug  7 18:00"), "0808.txt": file(0o644, TODAY, "Aug  8 09:00") }),
    "memo.txt": file(0o644, "今日は8月8日です。\n12時の天気を data の 0808.txt に書き足してください。\n", "Aug  8 09:10") }) }),
  () => ({ cwd: HOME, root: student({ "0807.log": file(0o644, LOG, "Aug  7 23:59") }) }),
  () => { const root = student({}); root.kids.srv = dir(0o755, "root", "Aug  1 10:00", { weather: dir(0o755, "student", "Aug  8 12:00", { "send.sh": file(0o644, SCRIPT, "Aug  8 11:30"), "weather.txt": file(0o644, TODAY + NEWLINE, "Aug  8 12:00") }) }); return { cwd: "/srv/weather", root }; }
];
const NOW = "Aug  8 12:05";
const KNOWN = "sudo su rm mv cp mkdir rmdir touch nano vi vim less more head tail man top ps kill exit logout python python3 apt ssh curl wget find sort uniq cut sed awk date history which file df du free chown ln tar bash sh source export alias help tree echo hostname uname id".split(" ");
const bytes = t => new TextEncoder().encode(t).length, lineCount = t => (t.match(/\n/g) || []).length;
const rwx = (n, d) => (d ? "d" : "-") + [6, 3, 0].map(s => "rwx".split("").map((c, i) => n >> s & 4 >> i ? c : "-").join("")).join("");
const NOENT = "No such file or directory", DENIED = "Permission denied", ISDIR = "Is a directory", NOTDIR = "Not a directory";
class Stop extends Error {}                    // この練習で扱わない書き方
const stop = m => { throw new Stop(m); };

// 文字の並びを、コマンドと記号に分ける
function split(line) {
  const out = []; let w = null, i = 0;
  const end = () => { if (w !== null) out.push({ w }); w = null; };
  for (; i < line.length; i++) {
    const c = line[i];
    if (c === "'" || c === '"') {
      const j = line.indexOf(c, i + 1); if (j < 0) stop("引用符（\" や '）が閉じていません。本物では、続きの入力を待って止まります。");
      const q = line.slice(i + 1, j); if (c === '"' && /[$`\\!]/.test(q)) stop("「$」「`」「\\」「!」は、この練習では使えません。");
      w = (w || "") + q; i = j;
    } else if (c === " " || c === "\t") end();
    else if (c === "|" || c === ">") {
      if (c === ">" && /^\d+$/.test(w || "")) stop("「2>」のような書き方は、この練習では使えません。");
      end(); const two = line[i + 1] === c; if (two && c === "|") stop("「||」は、この練習では使えません。「|」は1つだけ書きます。");
      out.push({ op: two ? ">>" : c }); if (two) i++;
    } else if (/[;&<$`\\*?(){}\[\]!]/.test(c)) stop(`「${c}」は、この練習では使えません。`);
    else if (c === "#" && w === null) break;
    else if (c === "~" && w === null && /^(\/|\s|$|[|>])/.test(line.slice(i + 1))) w = HOME;
    else w = (w || "") + c;
  }
  end(); return out;
}
function parse(line) {
  const list = [{ args: [], to: null }], t = split(line);
  for (let i = 0; i < t.length; i++) {
    const now = list[list.length - 1];
    if (t[i].op === "|") { if (!now.args.length && !now.to) return "|"; list.push({ args: [], to: null }); }
    else if (t[i].op) { const f = t[i + 1]; if (!f || f.op) return f ? f.op : "newline"; if (now.to) stop("「>」や「>>」は、1回だけ使えます。"); now.to = { add: t[i].op === ">>", name: f.w }; i++; }
    else now.args.push(t[i].w);
  }
  if (list.length > 1 && !list[list.length - 1].args.length) stop("「|」の後ろに、次のコマンドがありません。本物では、続きの入力を待って止まります。");
  return list;
}

function createShell(world) {
  const sh = { ...world(), reset() { sh.root = world().root; }, prompt: () => `student@shima:${sh.cwd === HOME || sh.cwd.startsWith(HOME + "/") ? "~" + sh.cwd.slice(HOME.length) : sh.cwd}$` };
  const full = p => { const a = []; for (const x of (p[0] === "/" ? p : sh.cwd + "/" + p).split("/")) { if (x === "..") a.pop(); else if (x && x !== ".") a.push(x); } return "/" + a.join("/"); };
  const can = (n, bit) => !!((n.owner === "student" ? n.mode >> 6 : n.mode) & bit);
  // 見つかれば { node, path }、なければ { err }
  const look = p => {
    if (p === "") return { err: NOENT };
    let node = sh.root; const at = []; 
    for (const x of (p[0] === "/" ? p : sh.cwd + "/" + p).split("/")) {
      if (!x) continue;
      if (!node.dir) return { err: NOTDIR }; if (!can(node, 1)) return { err: DENIED };
      if (x === ".") continue;
      if (x === "..") { at.pop(); node = at.reduce((n, k) => n.kids[k], sh.root); continue; }
      if (!Object.hasOwn(node.kids, x)) return { err: NOENT }; node = node.kids[x]; at.push(x);
    }
    if (p.endsWith("/") && !node.dir) return { err: NOTDIR };
    return { node, path: "/" + at.join("/") };
  };
  sh.get = p => look(p).node;
  const opts = (args, ok, name) => {            // 「-la」のような文字を読む
    const set = new Set(), rest = []; let only = false;
    for (const a of args) if (!only && a === "--") only = true; else if (!only && /^-./.test(a)) for (const c of a.slice(1)) ok.includes(c) ? set.add(c) : stop(`${name} の「${a}」は、この練習では使えません。`); else rest.push(a);
    return [set, rest];
  };
  const readAll = (names, c, name, dirToo) => names.map(n => {
    if (n === "-") stop("「-」だけの指定は、この練習では使えません。");
    const r = look(n); let err = r.err || (r.node.dir ? ISDIR : can(r.node, 4) ? "" : DENIED);
    if (err) { c.err(`${name}: ${n}: ${err}`); return dirToo && err === ISDIR ? { n, text: "" } : null; }
    c.reads.push(r.path); return { n, text: r.node.text, node: r.node };
  }).filter(Boolean);
  const wait = name => stop(`${name} に、読むファイルの名前がありません。本物では、キーボードの入力を待って止まります。そのときは、Ctrl キーを押しながら C を押すと戻れます。`);
  const CMD = {
    pwd: () => sh.cwd + "\n",
    whoami: () => "student\n",
    clear: (a, c) => { c.clear = 1; return ""; },
    echo: a => { if (/^-[neE]+$/.test(a[0] || "")) stop("echo の「-n」「-e」は、この練習では使えません。"); return a.join(" ") + "\n"; },
    cd(a, c) {
      if (a.length > 1) return c.err("bash: cd: too many arguments"), "";
      if (a[0] === "-" ) stop("「cd -」は、この練習では使えません。"); if (/^-./.test(a[0] || "")) stop("cd の「-」で始まる指定は、この練習では使えません。");
      const p = a.length ? a[0] : HOME; if (p === "") return "";
      const r = look(p), err = r.err || (!r.node.dir ? NOTDIR : can(r.node, 1) ? "" : DENIED);
      if (err) c.err(`bash: cd: ${p}: ${err}`); else if (!c.sub) sh.cwd = r.path;
      return "";
    },
    cat(a, c) {
      const [, f] = opts(a, "", "cat"); if (!f.length) return c.input ?? wait("cat");
      return readAll(f, c, "cat").map(x => x.node === c.target ? (x.text ? c.err(`cat: ${x.n}: input file is output file`) : 0, "") : x.text).join("");
    },
    grep(a, c) {
      const [o, r] = opts(a, "cinv", "grep"); if (!r.length) return c.err("Usage: grep [OPTION]... PATTERNS [FILE]...\nTry 'grep --help' for more information."), "";
      const [pat, ...f] = r; if (/[\[\]*^$\\]/.test(pat)) stop("探す言葉の中の「*」「^」「[ ]」などは、この練習では使えません。");
      const re = new RegExp(pat.replace(/[+?(){}|]/g, "\\$&"), (o.has("i") ? "i" : "") + "u");
      if (!f.length && c.input === null) wait("grep");
      const src = f.length ? readAll(f, c, "grep") : [{ n: "", text: c.input }]; let out = "", hit = 0;
      if (src.some(s => s.node && s.node === c.target)) stop("読むファイルと書き込むファイルが同じです。この練習では使えません。");
      for (const s of src) {
        const lines = s.text.split("\n"); if (lines[lines.length - 1] === "") lines.pop();
        const pre = f.length > 1 ? s.n + ":" : "", got = lines.map((t, i) => [t, i + 1]).filter(([t]) => re.test(t) !== o.has("v")); hit += got.length;
        out += o.has("c") ? `${pre}${got.length}\n` : got.map(([t, i]) => `${pre}${o.has("n") ? i + ":" : ""}${t}\n`).join("");
      }
      if (!hit) c.code = Math.max(c.code, 1); c.miss = !hit && !c.errors.length; return out;
    },
    wc(a, c) {
      const [o, f] = opts(a, "lwc", "wc"); if (!f.length && c.input === null) wait("wc");
      const keys = ["l", "w", "c"].filter(k => !o.size || o.has(k)), num = t => ({ l: lineCount(t), w: (t.match(/\S+/g) || []).length, c: bytes(t) });
      const rows = (f.length ? readAll(f, c, "wc", 1) : [{ n: "", text: c.input }]).map(s => [num(s.text), s.n]);
      if (f.length > 1) rows.push([rows.reduce((t, [x]) => ({ l: t.l + x.l, w: t.w + x.w, c: t.c + x.c }), { l: 0, w: 0, c: 0 }), "total"]);
      const odd = f.some(n => sh.get(n)?.dir), wide = f.length ? keys.length * f.length === 1 ? 1 : Math.max(odd ? 7 : 1, String(f.reduce((t, n) => t + bytes(sh.get(n)?.text || ""), 0)).length) : keys.length === 1 ? 1 : 7;
      return rows.map(([x, n]) => keys.map(k => String(x[k]).padStart(wide)).join(" ") + (n ? " " + n : "") + "\n").join("");
    },
    ls(a, c) {
      const [o, r] = opts(a, "la1", "ls"), long = o.has("l"), size = n => n.dir ? 4096 : bytes(n.text), blocks = n => n.dir ? 4 : Math.ceil(size(n) / 4096) * 4;
      const show = (list, more = []) => {
        if (!long) return list.length ? list.map(x => x[0]).join(c.tty && !o.has("1") ? "  " : "\n") + "\n" : "";
        const cells = ([n, x]) => [rwx(x.mode, x.dir), String(x.dir ? 2 + Object.values(x.kids).filter(k => k.dir).length : 1), x.owner, x.owner, String(size(x)), x.time, n], row = list.map(cells), all = [...row, ...more.map(cells)], w = i => Math.max(0, ...all.map(r => r[i].length));
        return row.map(r => [r[0], r[1].padStart(w(1)), r[2].padEnd(w(2)), r[3].padEnd(w(3)), r[4].padStart(w(4)), r[5], r[6]].join(" ") + "\n").join("");
      };
      const files = [], dirs = []; for (const n of (r.length ? r : ["."]).slice().sort()) { const x = look(n); if (x.err) c.err(`ls: cannot access '${n}': ${x.err}`, 2); else (x.node.dir ? dirs : files).push([n, x.node, x.path]); }
      c.seen.push(...files.map(x => x[2]));
      let out = show(files, dirs);
      for (const [n, d, p] of dirs) {
        if (!can(d, 4)) { c.err(`ls: cannot open directory '${n}': ${DENIED}`, 2); continue; }
        const up = look(p + "/..").node, list = [...(o.has("a") ? [[".", d], ["..", up]] : []), ...Object.keys(d.kids).sort().map(k => [k, d.kids[k]])];
        c.seen.push(...Object.keys(d.kids).map(k => full(p + "/" + k)));
        out += (out ? "\n" : "") + (r.length > 1 ? `${n}:\n` : "") + (long ? `total ${list.reduce((t, x) => t + blocks(x[1]), 0)}\n` : "") + show(list);
      }
      return out;
    },
    chmod(a, c) {
      const tip = "\nTry 'chmod --help' for more information."; if (/^-[^rwx]/.test(a[0] || "")) stop(`chmod の「${a[0]}」は、この練習では使えません。`);
      if (!a.length) return c.err("chmod: missing operand" + tip), ""; const [m, ...f] = a;
      if (!/^[0-7]{1,4}$/.test(m) && !/^[ugoa]*[-+=][rwx]*(,[ugoa]*[-+=][rwx]*)*$/.test(m)) return c.err(f.length ? `chmod: invalid mode: ‘${m}’${tip}` : `chmod: missing operand after ‘${m}’${tip}`), "";
      if (!f.length) return c.err(`chmod: missing operand after ‘${m}’${tip}`), "";
      if (/^[1-7][0-7]{3}$/.test(m)) stop("4けたの数字は、この練習では使えません。3けたで書きます。");
      for (const n of f) {
        const r = look(n); if (r.err) { c.err(`chmod: cannot access '${n}': ${r.err}`); continue; }
        if (r.node.owner !== "student") { c.err(`chmod: changing permissions of '${n}': Operation not permitted`); continue; }
        let mode = r.node.mode, want = mode;
        if (/^\d/.test(m)) mode = want = parseInt(m, 8);
        else for (const part of m.split(",")) {
          const [, who, op, bits] = part.match(/^([ugoa]*)([-+=])([rwx]*)$/), b = [..."rwx"].reduce((t, k, i) => t | (bits.includes(k) ? 4 >> i : 0), 0);
          const at = !who || who.includes("a") ? 0o777 : (who.includes("u") ? 0o700 : 0) | (who.includes("g") ? 0o070 : 0) | (who.includes("o") ? 7 : 0), all = b * 0o111 & at, v = who ? all : all & ~0o022;
          const go = (x, y) => op === "+" ? x | y : op === "-" ? x & ~y : x & ~at | y; mode = go(mode, v); want = go(want, all);
        }
        r.node.mode = mode; c.changed.push(r.path);
        if (/^-/.test(m) && mode & ~want) c.err(`chmod: ${n}: new permissions are ${rwx(mode).slice(1)}, not ${rwx(want).slice(1)}`);
      }
      return "";
    }
  };
  // 「./send.sh」のように、ファイルをプログラムとして動かす
  function program(name, c, direct) {
    const r = look(name), x = r.node, bad = m => (c.err(direct ? `bash: ${name}: ${m}` : `bash: ${name}: ${m}`, m === NOENT || !direct ? 127 : 126), "");
    if (r.err) return bad(r.err); if (x.dir) return direct ? bad(ISDIR) : (c.err(`${name}: ${name}: ${ISDIR}`, 126), "");
    if (direct && !can(x, 1)) return bad(DENIED);
    if (!can(x, 4)) return c.err(direct ? `/bin/bash: ${name}: ${DENIED}` : `bash: ${name}: ${DENIED}`, 126), "";
    if (c.depth > 2) stop("プログラムが自分自身を呼び出しています。この練習では止めます。");
    let out = ""; c.ran.push({ path: r.path, mode: x.mode, direct });
    x.text.split("\n").forEach((t, i) => {
      if (!t.trim()) return;
      const y = pipe(t, { tty: c.tty, sub: 1, depth: c.depth + 1, where: `${name}: line ${i + 1}: ` }); out += y.out; c.reads.push(...y.reads); c.code = y.code;
    });
    return out;
  }
  function pipe(line, { tty = true, sub = 0, depth = 0, where = "bash: " } = {}) {
    const r = { out: "", errors: [], stages: [], reads: [], seen: [], changed: [], ran: [], wrote: null, code: 0, clear: 0, miss: false }, list = parse(line);
    if (typeof list === "string") { r.errors.push(`bash: syntax error near unexpected token \`${list}'`); r.out = r.errors[0] + "\n"; r.code = 2; return r; }
    let input = null, screen = "";
    list.forEach((s, i) => {
      const end = i === list.length - 1, [name, ...args] = s.args; if (!name && !s.to) { if (s.args.length) throw new Stop("コマンドの名前が空です。"); return; }
      const c = { input, tty: end && tty && !s.to, sub: sub || list.length > 1, depth, code: 0, errors: [], reads: [], seen: [], changed: [], ran: [], target: null,
        err(m, code = 1) { m = m.replace(/^bash: /, where); this.errors.push(m); this.code = Math.max(this.code, code); screen += m + "\n"; } };
      let out = "", ok = true;
      if (s.to) {
        const cut = s.to.name.lastIndexOf("/"), base = s.to.name.slice(cut + 1), up = look(cut < 0 ? "." : s.to.name.slice(0, cut) || "/"), old = look(s.to.name);
        const err = up.err || (!up.node.dir ? NOTDIR : !base || old.node?.dir ? ISDIR : old.node ? can(old.node, 2) ? "" : DENIED : can(up.node, 2) ? "" : DENIED);
        if (err) { c.err(`bash: ${s.to.name}: ${err}`); ok = false; }
        else { c.target = old.node || (up.node.kids[base] = file(0o644, "", NOW)); if (!s.to.add) c.target.text = ""; r.wrote = { path: full(s.to.name), add: s.to.add, made: !old.node }; }
      }
      if (ok && name) {
        if (name.includes("/")) out = program(name, c, true);
        else if ((name === "bash" || name === "sh") && args.length === 1 && !/^-/.test(args[0])) out = name === "bash" ? program(args[0], c, false) : stop("sh の代わりに bash と書きます。");
        else if (Object.hasOwn(CMD, name)) out = CMD[name](args, c);
        else if (KNOWN.includes(name)) stop(name === "sudo" ? "sudo は、管理者の力でコマンドを動かすものです。この課題には要らないので、使えないようにしてあります。" : `「${name}」は本物の Linux にありますが、この練習では使えません。`);
        else c.err(`bash: ${name}: command not found`, 127);
      }
      if (s.to && ok) { c.target.text += out; c.target.time = NOW; out = ""; }
      r.stages.push({ text: s.args.join(" "), name, args, lines: lineCount(out), out, from: c.reads.length ? c.reads[0] : "" });
      for (const k of ["reads", "seen", "changed", "ran", "errors"]) r[k].push(...c[k]);
      r.code = c.code; r.miss = end && !!c.miss; if (c.clear) r.clear = 1;
      if (end) screen += out; else input = out;
    });
    r.out = screen; return r;
  }
  sh.run = line => {
    const back = structuredClone(sh.root), cwd = sh.cwd;
    try { return pipe(line); } catch (e) { if (!(e instanceof Stop)) throw e; sh.root = back; sh.cwd = cwd; return { stopped: e.message, out: "", errors: [], stages: [], reads: [], seen: [], changed: [], ran: [], wrote: null, code: 1 }; }
  };
  // Tab キーで、名前の続きを補う
  sh.complete = line => {
    const w = line.match(/[^\s|>"']*$/)[0], cut = w.lastIndexOf("/") + 1, d = look(w.slice(0, cut).replace(/^~/, HOME) || ".").node; if (!w || !d?.dir) return line;
    const hit = Object.keys(d.kids).filter(k => k.startsWith(w.slice(cut))); if (!hit.length) return line;
    let same = hit[0]; for (const k of hit) while (!k.startsWith(same)) same = same.slice(0, -1);
    return line.slice(0, line.length - w.length + cut) + same + (hit.length === 1 ? d.kids[same].dir ? "/" : " " : "");
  };
  return sh;
}
if (typeof module !== "undefined") module.exports = { createShell, WORLD, TODAY, NEWLINE, LOG, SCRIPT, rwx, HOME };
