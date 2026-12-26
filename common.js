const KEY_ITEMS = "cert_vault_items";
const KEY_GOAL = "cert_vault_goal";
const KEY_THEME = "cert_vault_theme";

const CATEGORIES = [
  { id: "award", name: "แข่งขัน / รางวัล", bg: "#fde68a", accent: "#f59e0b" },
  { id: "training", name: "อบรม", bg: "#bfdbfe", accent: "#3b82f6" },
  { id: "skill", name: "เรียนเพิ่มทักษะ", bg: "#bbf7d0", accent: "#22c55e" },
  { id: "activity", name: "กิจกรรม", bg: "#fbcfe8", accent: "#ec4899" },
  { id: "creative", name: "ผลงานสร้างสรรค์", bg: "#ddd6fe", accent: "#8b5cf6" }
];

const $ = (id) => document.getElementById(id);

let certs = JSON.parse(localStorage.getItem(KEY_ITEMS)) || [];
let goal = Number(localStorage.getItem(KEY_GOAL)) || 10;

function save() {
  localStorage.setItem(KEY_ITEMS, JSON.stringify(certs));
}

function catOf(id) {
  return CATEGORIES.find((c) => c.id === id);
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

function todayStr() {
  return new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function fmtDate(d) {
  return new Date(d).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "numeric" });
}

function cardHTML(c, canDelete) {
  const cat = catOf(c.category) || { icon: "▣", name: "หมวดหมู่", bg: "#e5e7eb" };
  return (
    '<article class="card" style="background:' + cat.bg + '">' +
    '<div class="tag">' + cat.name + "</div>" +
    "<h3>" + esc(c.title) + "</h3>" +
    '<div class="meta">' + esc(c.issuer) + "</div>" +
    '<div class="meta">' + fmtDate(c.date) + (c.rank ? " · <b>" + esc(c.rank) + "</b>" : "") + "</div>" +
    (c.note ? '<p class="note">' + esc(c.note) + "</p>" : "") +
    '<div class="card-actions">' +
    (c.link ? '<a class="btn btn-white btn-sm" href="' + esc(c.link) + '" target="_blank" rel="noopener">เปิดไฟล์</a>' : "") +
    (canDelete ? '<button type="button" class="btn btn-white btn-sm" data-del="' + c.id + '">ลบ</button>' : "") +
    "</div></article>"
  );
}

function toast(msg, type, action) {
  const t = document.createElement("div");
  t.className = "toast " + (type || "");
  t.textContent = msg;
  if (action) {
    const b = document.createElement("button");
    b.textContent = action.label;
    b.addEventListener("click", () => {
      action.run();
      t.remove();
    });
    t.append(b);
  }
  $("toasts").appendChild(t);
  setTimeout(() => t.classList.add("hide"), 3500);
  setTimeout(() => t.remove(), 4000);
}

function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  $("theme-btn").textContent = t === "dark" ? "☀" : "◐";
}

$("theme-btn").addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem(KEY_THEME, next);
  applyTheme(next);
});

applyTheme(localStorage.getItem(KEY_THEME) || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
