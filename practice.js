// 練習ページ共通の部品（TDD・オブジェクト指向で使用）
"use strict";
const $ = id => document.getElementById(id);
const esc = text => String(text).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
// 進み具合は、同じタブを開いている間だけ残す
function loadState(key, first) {
  try { const old = JSON.parse(sessionStorage.getItem(key)); if (old && old.v === first.v) return old; } catch {}
  return first;
}
function saveState(key, state) { try { sessionStorage.setItem(key, JSON.stringify(state)); } catch {} }
function tabsHtml(names, now, done) {
  return names.map((n, i) => `<button type="button" data-task="${i}" aria-pressed="${i === now}">課題${i + 1}　${n}${done(i) ? "（完了）" : ""}</button>`).join("");
}
// 手順の一覧。いまの手順だけ中身を出す
function stepsHtml(names, step, body) {
  return '<ol class="steps">' + names.map((n, i) => {
    const [cls, word] = step > i ? ["done", "できた"] : step === i ? ["now", "いま"] : ["wait", "この後"];
    return `<li class="${cls}"><h3><span>${word}</span>${n}</h3>${step === i ? body : ""}</li>`;
  }).join("") + "</ol>";
}
const messageHtml = m => m.msg ? `<div class="fb ${m.ok ? "ok" : ""}" role="status">${esc(m.msg)}</div>` : "";
const optionsHtml = (list, name) => `<div class="opts">${list.map((t, i) => `<button type="button" data-${name}="${i}">${esc(t)}</button>`).join("")}</div>`;
const hintsHtml = (hints, n) => hints.slice(0, n).map((h, i) => `<p class="hint"><b>ヒント${i + 1}</b>　${esc(h)}</p>`).join("")
  + (n < hints.length ? `<p style="margin-top:14px"><button type="button" id="hint">ヒントを見る（${n + 1}/${hints.length}）</button></p>` : "");
// 行番号付きのコード。mark(行, 番号) が真なら色を付ける
const codeHtml = (lines, mark = () => false) => lines.map((t, i) => t.startsWith("// ◆")
  ? `<div class="row two file"><span class="no"></span><span class="tx">${esc(t.slice(4))}</span></div>`
  : `<div class="row two ${mark(t, i) ? "added" : ""}"><span class="no">${i + 1}</span><span class="tx">${esc(t) || " "}</span></div>`).join("");
