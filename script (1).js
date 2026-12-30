const pages = [["today","🏠 Today"],["calendar","📅 Calendar"],["week","🗓️ Weekly plan"],["habits","✅ Habits"],["fitness","💪 Fitness"],["chef","🍲 Meals"],["study","📚 Study"],["skin","🧴 Skincare"],["care","🌷 Self-care"],["period","🌙 Wellbeing"],["money","💰 Money"],["vision","✨ Vision board"]];
let data = {};
try { data = JSON.parse(localStorage.getItem("glow")) || {}; } catch (e) {}
const save = () => { try { localStorage.setItem("glow", JSON.stringify(data)); } catch (e) {} };
const local = d => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const today = local(new Date());
let month = new Date(), picked = today;
month.setDate(1);

function el(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
}
const card = (title, ...kids) => el("div", { className: "card" }, el("h2", { textContent: title }), ...kids);

function notes(key, hint) {
  return el("textarea", { rows: 4, placeholder: hint, value: (data[key] || {}).notes || "",
    oninput: e => { (data[key] = data[key] || { tasks: [] }).notes = e.target.value; save(); } });
}

function list(key, title, hint) {
  const d = data[key] = data[key] || { tasks: [], notes: "" };
  d.tasks = d.tasks || [];
  const rows = el("div");
  const draw = () => rows.replaceChildren(...d.tasks.map((t, i) => {
    const daily = key === "habits";
    return el("div", { className: "row" },
      el("input", { type: "checkbox", checked: daily ? t.day === today : t.done,
        onchange: e => { if (daily) t.day = e.target.checked ? today : ""; else t.done = e.target.checked; save(); } }),
      el("span", { textContent: t.text }),
      el("button", { textContent: "✕", ariaLabel: "Delete", onclick: () => { d.tasks.splice(i, 1); save(); draw(); } }));
  }));
  const input = el("input", { placeholder: hint, ariaLabel: hint });
  const form = el("form", { className: "row", onsubmit: e => {
    e.preventDefault();
    if (!input.value.trim()) return;
    d.tasks.push({ text: input.value.trim(), done: false });
    input.value = "";
    save(); draw();
  } }, input, el("button", { className: "main-btn", textContent: "Add" }));
  draw();
  return card(title, rows, form);
}

function chips(title, key, options) {
  const box = el("div", { className: "chips" });
  const draw = () => box.replaceChildren(...options.map(o => el("button", {
    textContent: o, className: data[key] === o ? "main-btn" : "",
    onclick: () => { data[key] = o; save(); draw(); } })));
  draw();
  return card(title, box);
}

function calendar() {
  const y = month.getFullYear(), m = month.getMonth();
  const move = n => { month = new Date(y, m + n, 1); show("calendar"); };
  const grid = el("div", { className: "cal" }, ..."SMTWTFS".split("").map(x => el("b", { textContent: x })));
  for (let i = 0; i < new Date(y, m, 1).getDay(); i++) grid.append(el("i"));
  for (let n = 1; n <= new Date(y, m + 1, 0).getDate(); n++) {
    const k = local(new Date(y, m, n));
    grid.append(el("button", { textContent: n,
      className: k === picked ? "on" : data["day" + k]?.notes ? "has" : "",
      onclick: () => { picked = k; show("calendar"); } }));
  }
  const top = el("div", { className: "row" },
    el("button", { textContent: "‹", ariaLabel: "Previous month", onclick: () => move(-1) }),
    el("span", { textContent: month.toLocaleDateString("en", { month: "long", year: "numeric" }) }),
    el("button", { textContent: "›", ariaLabel: "Next month", onclick: () => move(1) }));
  const [a, b, c] = picked.split("-");
  return [card("Calendar", top, grid), card(`Plans for ${c}/${b}/${a}`, notes("day" + picked, "Write your plan"))];
}

function wheel() {
  data.wheel = data.wheel || {};
  return card("Wheel of life", ...["Health", "Study", "Money", "Family", "Friends", "Fun"].map(name => {
    const score = el("b", { textContent: data.wheel[name] || 5 });
    return el("div", { className: "row" }, el("span", { textContent: name }),
      el("input", { type: "range", min: 1, max: 10, value: data.wheel[name] || 5, ariaLabel: name,
        oninput: e => { data.wheel[name] = score.textContent = e.target.value; save(); } }), score);
  }));
}

function show(id) {
  const title = pages.find(p => p[0] === id)[1];
  const hero = el("div", { className: "hero" }, el("img", { src: "icon-192.png", alt: "" }),
    el("div", {}, el("h1", { textContent: id === "today" ? "My 2027" : title }),
      el("p", { textContent: new Date().toLocaleDateString("en", { weekday: "long", day: "numeric", month: "long" }) })));
  let cards;
  if (id === "today") cards = [
    chips("Mood today", "mood" + today, ["😊 Happy", "😌 Calm", "😴 Tired", "😔 Low"]),
    chips("Glasses of water", "water" + today, ["1", "2", "3", "4", "5", "6", "7", "8"]),
    list("top" + today, "Top 3 today", "Add a priority"),
    list("habits", "My habits", "Add a habit"),
    card("Journal", notes("day" + today, "How was your day?"))];
  else if (id === "calendar") cards = calendar();
  else if (id === "vision") cards = [list("vision", "My 2027 goals", "Add a dream"), wheel()];
  else cards = [list(id, "To do", id === "money" ? "Add a goal or bill" : "Add a task"), card("My notes", notes(id, "Write here"))];
  document.getElementById("main").replaceChildren(hero, ...cards);
  [...document.querySelectorAll("nav button")].forEach(b => b.classList.toggle("on", b.dataset.id === id));
}

const nav = document.getElementById("nav");
nav.append(el("b", { textContent: "GLOW 2027" }));
pages.forEach(([id, title]) => {
  const b = el("button", { textContent: title, onclick: () => show(id) });
  b.dataset.id = id;
  nav.append(b);
});
show("today");
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js");
