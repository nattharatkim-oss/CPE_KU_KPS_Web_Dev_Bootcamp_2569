function readForm() {
  return {
    title: $("f-title").value.trim(),
    issuer: $("f-issuer").value.trim(),
    category: $("f-cat").value,
    date: $("f-date").value,
    rank: $("f-rank").value,
    link: $("f-link").value.trim(),
    note: $("f-note").value.trim()
  };
}

function checkForm(d) {
  if (d.title === "") {
    return "กรุณากรอกชื่อเกียรติบัตร";
  } else if (d.issuer === "") {
    return "กรุณากรอกหน่วยงานที่ออกให้";
  } else if (d.category === "") {
    return "กรุณาเลือกหมวดหมู่";
  } else if (d.date === "") {
    return "กรุณาเลือกวันที่ได้รับ";
  } else if (d.date > todayStr()) {
    return "วันที่ต้องไม่เกินวันนี้";
  } else if (d.link !== "" && !/^https?:\/\//i.test(d.link)) {
    return "ลิงก์ต้องขึ้นต้นด้วย http:// หรือ https://";
  } else if (certs.some((c) => c.title === d.title && c.date === d.date)) {
    return "มีเกียรติบัตรชื่อและวันที่นี้อยู่แล้ว";
  }
  return "";
}

function updatePreview() {
  const d = readForm();
  d.title = d.title || "ชื่อเกียรติบัตรของคุณ";
  d.issuer = d.issuer || "หน่วยงานที่ออกให้";
  d.date = d.date || todayStr();
  $("preview").innerHTML = cardHTML(d, false);
}

function renderRecent() {
  const box = $("recent");
  box.innerHTML = "";
  const latest = certs.slice().sort((a, b) => b.id - a.id).slice(0, 3);
  latest.forEach((c) => {
    const col = document.createElement("div");
    col.className = "col-4 col-s-12";
    col.innerHTML = cardHTML(c, false);
    box.appendChild(col);
  });
  $("recent-empty").classList.toggle("show", latest.length === 0);
  $("hero-count").textContent = certs.length;
}

function resetForm() {
  document.querySelectorAll("#form input, #form textarea").forEach((el) => (el.value = ""));
  $("f-cat").value = "";
  $("f-rank").value = "";
  $("f-date").value = todayStr();
  $("form-msg").textContent = "";
  updatePreview();
}

function addCert() {
  const data = readForm();
  const error = checkForm(data);
  if (error !== "") {
    $("form-msg").textContent = error;
    toast(error, "error");
    return;
  }
  data.id = Date.now();
  certs.push(data);
  save();
  renderRecent();
  resetForm();
  toast("บันทึกเกียรติบัตรเรียบร้อย ✓", "", { label: "ดูในคลัง", run: () => (location.href = "vault.html") });
}

$("save-btn").addEventListener("click", addCert);

document.querySelectorAll("#form input, #form select, #form textarea").forEach((el) => {
  el.addEventListener("input", () => {
    $("form-msg").textContent = "";
    updatePreview();
  });
});

CATEGORIES.forEach((c) => {
  const opt = document.createElement("option");
  opt.value = c.id;
  opt.textContent = c.name;
  $("f-cat").appendChild(opt);
});

$("f-date").max = todayStr();
$("f-date").value = todayStr();
renderRecent();
updatePreview();
