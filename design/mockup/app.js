// === Переключение видов ===
const tabs = document.querySelectorAll("#tabs .tab");
tabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    tabs.forEach((t) => t.classList.toggle("is-active", t === tab));
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("is-active"));
    document.getElementById("view-" + tab.dataset.view).classList.add("is-active");
  });
});

// === Шторка задачи ===
const sheet = document.getElementById("sheet");
const backdrop = document.getElementById("sheet-backdrop");
document.querySelectorAll("[data-task]").forEach((card) => {
  card.addEventListener("click", () => {
    sheet.classList.add("is-open");
    backdrop.classList.add("is-open");
  });
});
const closeSheet = () => {
  sheet.classList.remove("is-open");
  backdrop.classList.remove("is-open");
};
document.getElementById("sheet-close").addEventListener("click", closeSheet);
backdrop.addEventListener("click", closeSheet);

// === Фильтры таблицы + пересчёт суммы ===
const chips = document.querySelectorAll("#filters .chip");
const rows = document.querySelectorAll("#task-table tbody tr");
const sumCell = document.getElementById("sum-budget");

const fmt = (n) => n.toLocaleString("ru-RU") + " ₽";

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((c) => c.classList.toggle("is-active", c === chip));
    const f = chip.dataset.filter;
    let sum = 0;
    rows.forEach((row) => {
      const show = f === "all" || row.dataset.status.split(" ").includes(f);
      row.style.display = show ? "" : "none";
      if (show) {
        const num = parseInt(row.querySelector(".num").textContent.replace(/\D/g, ""), 10);
        if (!isNaN(num)) sum += num;
      }
    });
    sumCell.textContent = fmt(sum);
  });
});

// === Список: чекбоксы ===
document.querySelectorAll(".list-row input").forEach((cb) => {
  cb.addEventListener("change", () => {
    cb.closest(".list-row").classList.toggle("is-checked", cb.checked);
  });
});

// === Канбан: drag-and-drop ===
let dragged = null;
document.querySelectorAll(".card[draggable]").forEach((card) => {
  card.addEventListener("dragstart", () => {
    dragged = card;
    card.classList.add("dragging");
  });
  card.addEventListener("dragend", () => {
    card.classList.remove("dragging");
    dragged = null;
    document.querySelectorAll(".column").forEach((c) => c.classList.remove("drag-over"));
  });
});
document.querySelectorAll(".column").forEach((col) => {
  col.addEventListener("dragover", (e) => {
    e.preventDefault();
    col.classList.add("drag-over");
  });
  col.addEventListener("dragleave", () => col.classList.remove("drag-over"));
  col.addEventListener("drop", (e) => {
    e.preventDefault();
    if (dragged) {
      col.querySelector(".cards").appendChild(dragged);
      updateCounts();
    }
  });
});
function updateCounts() {
  document.querySelectorAll(".column").forEach((col) => {
    col.querySelector(".column-count").textContent =
      col.querySelectorAll(".card").length;
  });
}

// === Календарь: декабрь 2026 (1 дек — вторник) ===
const calGrid = document.getElementById("cal-grid");
const daysWithTasks = { 1: 1, 2: 1, 3: 1, 5: 1, 8: 1, 12: 1, 15: 1 };
// неделя с понедельника: 30 ноя (пн), 1 дек (вт)
const cells = ["30", ...Array.from({ length: 31 }, (_, i) => String(i + 1))];
cells.forEach((d, i) => {
  const el = document.createElement("div");
  el.className = "cal-day";
  if (i === 0 || i > 31) el.classList.add("is-other");
  if (d === "1" && i !== 0) el.classList.add("is-today");
  el.textContent = d;
  if (daysWithTasks[d] && i !== 0) {
    const dot = document.createElement("span");
    dot.className = "dot";
    el.appendChild(dot);
  }
  calGrid.appendChild(el);
});
