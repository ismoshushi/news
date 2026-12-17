"use strict";

const TRACKS = {
  ai: "AI 快讯",
  tech: "技术深度",
  invest: "投资简报",
  side: "副业与创作",
};

const state = { briefings: [], dateIdx: 0, track: "all", query: "" };

const $ = (id) => document.getElementById(id);

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function fmtDate(d) {
  const [y, m, day] = d.split("-").map(Number);
  const week = "日一二三四五六"[new Date(Date.UTC(y, m - 1, day)).getUTCDay()];
  return `${y} 年 ${m} 月 ${day} 日 · 星期${week}`;
}

function current() {
  return state.briefings[state.dateIdx];
}

function render() {
  const b = current();
  if (!b) return;
  const q = state.query.trim().toLowerCase();
  const items = b.items.filter((it) => {
    if (state.track !== "all" && it.track !== state.track) return false;
    if (!q) return true;
    return (it.title + " " + it.summary + " " + (it.extra || "")).toLowerCase().includes(q);
  });

  const c = b.counts || {};
  $("daySummary").innerHTML = `
    <div class="date">${esc(fmtDate(b.date))}</div>
    <p class="summary">${esc(b.summary || "")}</p>
    <div class="counts">AI ${c.ai ?? 0} · 技术 ${c.tech ?? 0} · 投资 ${c.invest ?? 0} · 副业 ${c.side ?? 0}，共 ${c.total ?? b.items.length} 条${q ? `，搜索命中 ${items.length} 条` : ""}</div>`;

  $("items").innerHTML = items.map((it) => `
    <article class="card">
      <div class="meta">
        <span class="badge ${esc(it.track)}">${esc(TRACKS[it.track] || it.track)}</span>
        <span class="score">${esc(it.score)} 分</span>
        <span>${esc(it.source || "")}</span>
      </div>
      <h2><a href="${esc(it.sourceUrl)}" target="_blank" rel="noopener">${esc(it.title)}</a></h2>
      <p>${esc(it.summary)}</p>
      ${it.extra ? `<p class="extra">${esc(it.extra)}</p>` : ""}
      <p class="source">原文：<a href="${esc(it.sourceUrl)}" target="_blank" rel="noopener">${esc(it.source || "打开原文")}</a></p>
    </article>`).join("");

  $("empty").hidden = items.length > 0;
  $("dateSelect").value = b.date;
  $("prevDay").disabled = state.dateIdx >= state.briefings.length - 1;
  $("nextDay").disabled = state.dateIdx <= 0;
  history.replaceState(null, "", `#${b.date}${state.track !== "all" ? "/" + state.track : ""}`);
}

function applyHash() {
  const [date, track] = location.hash.replace("#", "").split("/");
  const idx = state.briefings.findIndex((b) => b.date === date);
  if (idx >= 0) state.dateIdx = idx;
  if (track && TRACKS[track]) {
    state.track = track;
    document.querySelectorAll("#trackNav button").forEach((btn) =>
      btn.classList.toggle("active", btn.dataset.track === track));
  }
}

async function init() {
  const res = await fetch("data/briefings.json");
  const data = await res.json();
  state.briefings = data.briefings || [];
  $("dateSelect").innerHTML = state.briefings
    .map((b) => `<option value="${esc(b.date)}">${esc(b.date)}</option>`).join("");
  applyHash();
  render();
}

$("trackNav").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  state.track = btn.dataset.track;
  document.querySelectorAll("#trackNav button").forEach((b) =>
    b.classList.toggle("active", b === btn));
  render();
});
$("dateSelect").addEventListener("change", (e) => {
  const idx = state.briefings.findIndex((b) => b.date === e.target.value);
  if (idx >= 0) { state.dateIdx = idx; render(); }
});
$("searchInput").addEventListener("input", (e) => { state.query = e.target.value; render(); });
$("prevDay").addEventListener("click", () => {
  if (state.dateIdx < state.briefings.length - 1) { state.dateIdx++; render(); }
});
$("nextDay").addEventListener("click", () => {
  if (state.dateIdx > 0) { state.dateIdx--; render(); }
});

init().catch(() => {
  $("items").innerHTML = `<p class="empty">简报数据加载失败，请稍后刷新。</p>`;
});
