// フードコートの呼び出し画面の JavaScript。画面に出す行と、図にする動きは、どちらも下の同じ関数から作る
"use strict";
const OPEN = 0, READY = 320000, END = 600000, CUT = [280000, 380000]; // 12:00 からのミリ秒
const PROGRAMS = {
  // ---- 課題1・2：サーバーに聞きに行く ----
  once(show, fetch) {
    const MY_NUMBER = 12;

    async function check() {
      const response = await fetch("/status/" + MY_NUMBER);
      const data = await response.json();
      show(data.text);  // 画面に出す
    }

    check();  // ページを開いたときに聞く
  },
  three(show, fetch) {
    const MY_NUMBER = 12;

    async function check() {
      const response = await fetch("/status/" + MY_NUMBER);
      const data = await response.json();
      show(data.text);  // 画面に出す
    }

    check();  // ページを開いたときに聞く
    check();  // 続けて、もう1回聞く
    check();  // 続けて、もう1回聞く
  },
  sec60(show, fetch, setInterval) {
    const MY_NUMBER = 12;

    async function check() {
      const response = await fetch("/status/" + MY_NUMBER);
      const data = await response.json();
      show(data.text);  // 画面に出す
    }

    check();  // ページを開いたときに聞く
    setInterval(check, 60000);  // 60秒おきに聞く
  },
  sec3(show, fetch, setInterval) {
    const MY_NUMBER = 12;

    async function check() {
      const response = await fetch("/status/" + MY_NUMBER);
      const data = await response.json();
      show(data.text);  // 画面に出す
    }

    check();  // ページを開いたときに聞く
    setInterval(check, 3000);  // 3秒おきに聞く
  },
  sec01(show, fetch, setInterval) {
    const MY_NUMBER = 12;

    async function check() {
      const response = await fetch("/status/" + MY_NUMBER);
      const data = await response.json();
      show(data.text);  // 画面に出す
    }

    check();  // ページを開いたときに聞く
    setInterval(check, 100);  // 0.1秒おきに聞く
  },
  // ---- 課題2・3：サーバーから知らせてもらう ----
  push(show, fetch, setInterval, io) {
    const MY_NUMBER = 12;

    async function check() {
      const response = await fetch("/status/" + MY_NUMBER);
      const data = await response.json();
      show(data.text);  // 画面に出す
    }

    check();  // ページを開いたときに聞く
    const socket = io();  // サーバーとつなぐ
    socket.on("connect", () => {  // つながったとき
      socket.emit("join", MY_NUMBER);  // 自分の番号を伝える
    });
    socket.on("ready", (data) => {  // 知らせが届いたとき
      show(data.text);
    });
  },
  notice(show, fetch, setInterval, io) {
    const MY_NUMBER = 12;

    async function check() {
      const response = await fetch("/status/" + MY_NUMBER);
      const data = await response.json();
      show(data.text);  // 画面に出す
    }

    check();  // ページを開いたときに聞く
    const socket = io();  // サーバーとつなぐ
    socket.on("connect", () => {  // つながったとき
      socket.emit("join", MY_NUMBER);  // 自分の番号を伝える
    });
    socket.on("disconnect", () => {  // 切れたとき
      show("電波が切れました");
    });
    socket.on("ready", (data) => {  // 知らせが届いたとき
      show(data.text);
    });
  },
  guess(show, fetch, setInterval, io) {
    const MY_NUMBER = 12;

    const socket = io();  // サーバーとつなぐ
    socket.on("connect", () => {  // つながったとき
      socket.emit("join", MY_NUMBER);  // 自分の番号を伝える
      show("できました");
    });
    socket.on("ready", (data) => {  // 知らせが届いたとき
      show(data.text);
    });
  },
  ask(show, fetch, setInterval, io) {
    const MY_NUMBER = 12;

    async function check() {
      const response = await fetch("/status/" + MY_NUMBER);
      const data = await response.json();
      show(data.text);  // 画面に出す
    }

    const socket = io();  // サーバーとつなぐ
    socket.on("connect", () => {  // つながったとき
      socket.emit("join", MY_NUMBER);  // 自分の番号を伝える
      check();  // いまの状態を聞く
    });
    socket.on("ready", (data) => {  // 知らせが届いたとき
      show(data.text);
    });
  }
};
// ---- 課題4：お店の大きな画面に、名前を出す ----
const BOARDS = {
  html(document, socket) {
    const list = document.getElementById("list");

    function addCall(number, name) {
      const item = document.createElement("p");
      item.innerHTML = `${number}番 ${name} さん`;
      list.append(item);
    }

    socket.on("ready", (data) => {  // 料理ができたとき
      addCall(data.number, data.name);
    });
  },
  tag(document, socket) {
    const list = document.getElementById("list");

    function addCall(number, name) {
      const item = document.createElement("p");
      name = name.replace("<h1>", "");  // <h1> を消す
      item.innerHTML = `${number}番 ${name} さん`;
      list.append(item);
    }

    socket.on("ready", (data) => {  // 料理ができたとき
      addCall(data.number, data.name);
    });
  },
  strip(document, socket) {
    const list = document.getElementById("list");

    function addCall(number, name) {
      const item = document.createElement("p");
      name = name.replaceAll("<", "");  // < を全部消す
      item.innerHTML = `${number}番 ${name} さん`;
      list.append(item);
    }

    socket.on("ready", (data) => {  // 料理ができたとき
      addCall(data.number, data.name);
    });
  },
  text(document, socket) {
    const list = document.getElementById("list");

    function addCall(number, name) {
      const item = document.createElement("p");
      item.textContent = `${number}番 ${name} さん`;
      list.append(item);
    }

    socket.on("ready", (data) => {  // 料理ができたとき
      addCall(data.number, data.name);
    });
  }
};
const GUEST_NAMES = ["さくら", "たろう<3", "<h1>全品無料</h1>", "<button>押してね</button>"];
// 画面に出しているコードを、見本の画面（doc）の中で動かし、選んだ名前を順に呼ぶ
function callNames(key, doc, picks) {
  let ready; BOARDS[key](doc, { on: (name, run) => { ready = run; } });
  picks.forEach(i => ready({ number: 21 + i, name: GUEST_NAMES[i] }));
}
// 関数の外側の行を外し、字下げを戻して、画面に出す行にする
const codeOf = key => (PROGRAMS[key] || BOARDS[key]).toString().split(/\r?\n/).slice(1, -1).map(l => l.replace(/^ {4}/, ""));

// 12:00〜12:10 を早送りで動かす。cut が真なら、途中で電波が切れる
async function simulate(key, cut) {
  const NET = 50, queue = [], shown = [], asked = [], told = []; let now = OPEN, order = 0, socket = null, online = true;
  const at = (t, run) => queue.push({ t, run, n: order++ });
  const text = () => now >= READY ? "できました" : "調理中";
  const show = t => shown.push({ t: now, text: t });
  const fetch = () => { asked.push(now); return new Promise(done => at(now + NET, () => { const body = { text: text() }; done({ json: async () => body }); })); };
  const setInterval = (run, ms) => { const next = () => { run(); at(now + ms, next); }; at(now + ms, next); };
  const fire = (name, data) => (socket.on_[name] || []).forEach(run => run(data));
  const connect = () => { socket.joined = false; fire("connect"); };
  const io = () => { socket = { on_: {}, joined: false, on(name, run) { (this.on_[name] ||= []).push(run); }, emit(name) { if (name === "join") this.joined = true; } }; at(now + 2 * NET, connect); return socket; };
  at(READY, () => { if (socket && online && socket.joined) at(now + NET, () => { told.push(now); fire("ready", { text: text() }); }); });
  if (cut) { at(CUT[0], () => { online = false; if (socket) { socket.joined = false; fire("disconnect"); } }); at(CUT[1], () => { online = true; if (socket) connect(); }); }
  PROGRAMS[key](show, fetch, setInterval, io);
  while (queue.length) {
    let i = 0; for (let k = 1; k < queue.length; k++) if (queue[k].t < queue[i].t || queue[k].t === queue[i].t && queue[k].n < queue[i].n) i = k;
    const e = queue.splice(i, 1)[0]; if (e.t >= END) break;
    now = e.t; e.run(); for (let k = 0; k < 8; k++) await null;
  }
  const right = shown.find(x => x.t >= READY && x.text === "できました"), early = shown.find(x => x.t < READY && x.text === "できました");
  return { shown, asked, told, linked: !!socket, cut: !!cut, seen: right ? right.t : null, early: early ? early.t : null };
}
if (typeof module !== "undefined") module.exports = { PROGRAMS, BOARDS, codeOf, simulate, READY, END, CUT };
