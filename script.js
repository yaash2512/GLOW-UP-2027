const sections = [
  ["week", "📅 Weekly plan", "Write one line for each day in your notes.", "#c9b3ff"],
  ["fitness", "💪 Fitness coach", "Add your workouts.", "#a8e6cf"],
  ["chef", "🍲 Chef coach", "Plan meals and shopping.", "#f7b8d4"],
  ["study", "📚 Study coach", "Add what you want to learn.", "#c0c0d0"],
  ["skin", "🧴 Skincare coach", "List your morning and night routine.", "#f7b8d4"],
  ["care", "🌷 Self-care coach", "Add small kind things to do for yourself.", "#c9b3ff"],
  ["period", "🌙 Period and wellbeing", "Write dates and how you feel in your notes.", "#c0c0d0"],
  ["money", "💰 Money and motivation", "Add savings goals and bills.", "#a8e6cf"]
];
const $ = id => document.getElementById(id);
let data = {};
try { data = JSON.parse(localStorage.getItem("glow")) || {}; } catch (e) {}
let current;

function save() {
  try { localStorage.setItem("glow", JSON.stringify(data)); } catch (e) {}
}

function show(id) {
  current = id;
  $("home").hidden = !!id;
  $("page").hidden = !id;
  if (!id) return;
  const [, title, hint] = sections.find(s => s[0] === id);
  $("pageTitle").textContent = title;
  $("hint").textContent = hint;
  data[id] = data[id] || { tasks: [], notes: "" };
  $("notes").value = data[id].notes;
  drawTasks();
}

function drawTasks() {
  $("list").innerHTML = "";
  data[current].tasks.forEach((task, i) => {
    const li = document.createElement("li");
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = task.done;
    box.onchange = () => { task.done = box.checked; save(); };
    const text = document.createElement("span");
    text.textContent = task.text;
    const del = document.createElement("button");
    del.textContent = "Delete";
    del.onclick = () => { data[current].tasks.splice(i, 1); save(); drawTasks(); };
    li.append(box, text, del);
    $("list").append(li);
  });
}

sections.forEach(([id, title, , color]) => {
  const b = document.createElement("button");
  b.textContent = title;
  b.style.borderLeftColor = color;
  b.onclick = () => show(id);
  $("menu").append(b);
});

$("back").onclick = () => show();
$("form").onsubmit = e => {
  e.preventDefault();
  const text = $("input").value.trim();
  if (!text) return;
  data[current].tasks.push({ text, done: false });
  $("input").value = "";
  save();
  drawTasks();
};
$("notes").oninput = () => { data[current].notes = $("notes").value; save(); };

if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
