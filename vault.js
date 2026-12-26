let activeCat = "all";
let lastDeleted = null;

function saveAndRender() {
  save();
  renderDashboard();
  renderChips();
  renderLibrary();
}


function renderDashboard() {
  const total = certs.length;
  const year = String(new Date().getFullYear());
  const thisYear = certs.filter((c) => c.date.startsWith(year)).length;
  const percent = Math.min(100, Math.round((total / goal) * 100));
  const left = Math.max(0, goal - total);

  const counts = {};
  let topName = "—";
  let topCount = 0;
  CATEGORIES.forEach((c) => {
    counts[c.id] = certs.filter((x) => x.category === c.id).length;
    if (counts[c.id] > topCount) {
      topCount = counts[c.id];
      topName = c.name;
    }
  });

  $("big-total").textContent = total;
  $("st-year").textContent = thisYear;
  $("st-percent").textContent = percent + "%";
  $("st-left").textContent = left;
  $("st-top").textContent = topName;
  $("goal-fill").style.width = percent + "%";
  $("goal-text").textContent = total + " / " + goal + " ใบ (" + percent + "%)";

  let msg = "";
  if (total === 0) {
    msg = "ยังว่างอยู่ เริ่มเก็บเกียรติบัตรใบแรกของคุณได้เลย";
  } else if (percent >= 100) {
    msg = "ครบเป้าหมายแล้ว! ตั้งเป้าใหม่ให้ท้าทายขึ้นได้เลย 🎉";
  } else if (percent >= 50) {
    msg = "เกินครึ่งทางแล้ว เหลืออีก " + left + " ใบถึงเป้าหมาย";
  } else {
    msg = "เริ่มต้นได้ดี ไปต่ออีกนิดนะ";
  }
  $("hero-msg").textContent = msg;

  $("cat-bars").innerHTML = "";
  CATEGORIES.forEach((c) => {
    const pct = total === 0 ? 0 : Math.round((counts[c.id] / total) * 100);
    const row = document.createElement("div");
    row.className = "cat-row";
    row.innerHTML =
      "<div>"+ c.name + "</div>" +
      '<div class="bar"><div class="bar-fill" style="width:' + pct + "%;background:" + c.accent + '"></div></div>' +
      '<div class="cat-n">' + counts[c.id] + "</div>";
    $("cat-bars").appendChild(row);
  });
}

$("goal-btn").addEventListener("click", () => {
  const raw = $("goal-input").value.trim();
  const n = Number(raw);
  if (raw === "" || isNaN(n)) {
    toast("กรุณากรอกเป้าหมายเป็นตัวเลข", "error");
  } else if (!Number.isInteger(n) || n < 1 || n > 500) {
    toast("เป้าหมายต้องเป็นจำนวนเต็ม 1–500", "error");
  } else {
    goal = n;
    localStorage.setItem(KEY_GOAL, goal);
    $("goal-input").value = "";
    renderDashboard();
    toast("ตั้งเป้าหมาย " + n + " ใบเรียบร้อย");
  }
});

function renderChips() {
  const box = $("chips");
  box.innerHTML = "";
  [{ id: "all", name: "ทั้งหมด", icon: "" }].concat(CATEGORIES).forEach((c) => {
    const n = c.id === "all" ? certs.length : certs.filter((x) => x.category === c.id).length;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip" + (activeCat === c.id ? " active" : "");
    b.textContent = (c.icon ? c.icon + " " : "") + c.name + " (" + n + ")";
    b.addEventListener("click", () => {
      activeCat = c.id;
      renderChips();
      renderLibrary();
    });
    box.appendChild(b);
  });
}

function renderLibrary() {
  const q = $("search").value.trim().toLowerCase();
  const found = certs
    .filter((c) => {
      const okCat = activeCat === "all" || c.category === activeCat;
      const okText = (c.title + " " + c.issuer + " " + c.note).toLowerCase().includes(q);
      return okCat && okText;
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  $("grid").innerHTML = "";
  found.forEach((c) => {
    const col = document.createElement("div");
    col.className = "col-4 col-s-12";
    col.innerHTML = cardHTML(c, true);
    $("grid").appendChild(col);
  });

  $("result-count").textContent = "แสดง " + found.length + " จาก " + certs.length + " ใบ";
  $("empty").textContent = certs.length === 0 ? "ยังไม่มีเกียรติบัตร ไปที่หน้า “เพิ่มเกียรติบัตร” เพื่อเริ่มเก็บใบแรกได้เลย" : "ไม่พบเกียรติบัตรที่ค้นหา";
  $("empty").classList.toggle("show", found.length === 0);
}

$("search").addEventListener("input", renderLibrary);

function undoDelete() {
  if (lastDeleted) {
    certs.splice(lastDeleted.index, 0, lastDeleted.item);
    lastDeleted = null;
    saveAndRender();
  }
}

$("grid").addEventListener("click", (e) => {
  const id = Number(e.target.dataset.del);
  if (!id) return;
  const index = certs.findIndex((c) => c.id === id);
  lastDeleted = { item: certs[index], index: index };
  certs.splice(index, 1);
  saveAndRender();
  toast("ลบเกียรติบัตรแล้ว", "", { label: "เลิกทำ", run: undoDelete });
});

saveAndRender();
