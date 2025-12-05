// === planner.js ===

let currentCategory = "all";
let categories = JSON.parse(localStorage.getItem("plannerData")) || {
  medicine: [],
  study: [],
  other: []
};
let doneTasks = JSON.parse(localStorage.getItem("doneTasks")) || [];

// سازگاری با داده‌های قدیمی (رشته‌ای)
doneTasks = doneTasks.map(item => 
  typeof item === 'string' 
    ? { text: item, fromCategory: "other", timestamp: Date.now() } 
    : item
);

const beep = document.getElementById("beep");

function saveData() {
  localStorage.setItem("plannerData", JSON.stringify(categories));
  localStorage.setItem("doneTasks", JSON.stringify(doneTasks));
}

function setCategory(cat) {
  currentCategory = cat;
  const title = document.getElementById("category-title");
  title.innerText = 
    cat === "all" ? "کل برنامه‌ها" :
    cat === "medicine" ? "داروها" :
    cat === "study" ? "درس" : "متفرقه";
  renderTasks();
}

function addTask() {
  const input = document.getElementById("task-input");
  const text = input.value.trim();
  if (text === "") return;

  if (currentCategory === "all") {
    alert("برای افزودن، یک دسته انتخاب کن");
    return;
  }

  categories[currentCategory].push(text);
  input.value = "";
  saveData();
  renderTasks();
}

function deleteTask(cat, index) {
  const el = event.target.closest('.task-box');
  if (el) el.classList.add('fade-out');
  setTimeout(() => {
    categories[cat].splice(index, 1);
    saveData();
    renderTasks();
  }, 300);
}

function deleteDone(index) {
  const el = event.target.closest('.completed');
  if (el) el.classList.add('fade-out');
  setTimeout(() => {
    doneTasks.splice(index, 1);
    saveData();
    renderDone();
  }, 300);
}

// ✅ برگشت از لیست انجام‌شده‌ها
function undoDone(index) {
  const item = doneTasks[index];
  categories[item.fromCategory].push(item.text);
  doneTasks.splice(index, 1);
  saveData();
  renderDone();
  renderTasks();
}

function completeTask(cat, index) {
  const task = categories[cat][index];
  categories[cat].splice(index, 1);
  doneTasks.push({
    text: task,
    fromCategory: cat,
    timestamp: Date.now()
  });
  saveData();

  if (beep) beep.play().catch(e => console.log("Audio play error:", e));

  renderTasks();
  renderDone();
}

function renderTasks() {
  const list = document.getElementById("task-list");
  list.innerHTML = "";

  let show = [];
  if (currentCategory === "all") {
    for (let cat in categories) {
      categories[cat].forEach((text, i) => show.push({ text, cat, i }));
    }
  } else {
    categories[currentCategory].forEach((text, i) => show.push({ text, cat: currentCategory, i }));
  }

  show.forEach(item => {
    const box = document.createElement("div");
    box.className = "task-box flex justify-between items-center";
    box.innerHTML = `
      <span class="font-medium">${item.text}</span>
      <div class="flex gap-2">
        <button onclick="completeTask('${item.cat}', ${item.i})" class="text-green-500 hover:text-green-700 text-lg">✔</button>
        <button onclick="deleteTask('${item.cat}', ${item.i})" class="text-red-500 hover:text-red-700 text-lg">🗑</button>
      </div>
    `;
    box.classList.add("rounded-xl", "px-3", "py-2");
    list.appendChild(box);
  });
}

function renderDone() {
  const done = document.getElementById("done-list");
  done.innerHTML = "";

  doneTasks.forEach((item, i) => {
    const d = document.createElement("div");
    d.className = "completed flex items-center justify-between rounded-xl px-3 py-2";
    d.innerHTML = `
      <div class="flex items-center gap-2">
        <span>✅</span>
        <span class="font-medium">${item.text}</span>
      </div>
      <div class="flex gap-2">
        <button onclick="undoDone(${i})" class="text-blue-400 hover:text-blue-300 text-lg">↺</button>
        <button onclick="deleteDone(${i})" class="text-red-500 hover:text-red-700 text-lg">🗑</button>
      </div>
    `;
    done.appendChild(d);
  });
}

function toggleDark() {
  const body = document.getElementById("body");
  const container = document.getElementById("container-box");
  const icon = document.getElementById("dark-icon");
  const isDark = body.classList.contains("dark-mode");

  if (isDark) {
    body.classList.remove("dark-mode");
    container.classList.remove("dark-mode");
    container.classList.add("light-mode");
    localStorage.setItem("darkMode", "false");
    icon.textContent = "☀️";
  } else {
    body.classList.add("dark-mode");
    container.classList.remove("light-mode");
    container.classList.add("dark-mode");
    localStorage.setItem("darkMode", "true");
    icon.textContent = "🌙";
  }

  renderTasks();
  renderDone();
}

// Initialize
window.addEventListener("load", () => {
  const saved = localStorage.getItem("darkMode") === "true";
  const body = document.getElementById("body");
  const container = document.getElementById("container-box");
  const icon = document.getElementById("dark-icon");

  if (saved) {
    body.classList.add("dark-mode");
    container.classList.add("dark-mode");
    icon.textContent = "🌙";
  } else {
    container.classList.add("light-mode");
    icon.textContent = "☀️";
  }

  renderTasks();
  renderDone();
});