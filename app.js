"use strict";

// 1. Every application is a small object. These six examples are fictional.
const key = "rolebook.jobs.v1";
const stages = ["Applied", "Interview", "Offer", "Closed"];
const icons = ["all", "sent", "chat", "star", "archive"];
const get = id => document.getElementById(id);
const form = get("form");
const city = get("location");
const search = get("search");
let selected = "All roles";
let editing = null;

function localDate(daysAgo = 0) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  const two = n => String(n).padStart(2, "0");
  return [date.getFullYear(), two(date.getMonth() + 1), two(date.getDate())].join("-");
}

function samples() {
  const examples = [
    ["Frontend Developer", "Northwave", "Mumbai", "Interview"],
    ["Web Developer Intern", "Orbit Labs", "Remote", "Applied"],
    ["Junior UI Developer", "Bluegrove", "Navi Mumbai", "Applied"],
    ["Full-Stack Intern", "Pixelmint", "Thane", "Offer"],
    ["JavaScript Developer", "Leafbase", "Remote", "Interview"],
    ["Software Trainee", "Studio Coral", "Pune", "Closed"]
  ];
  return examples.map(([role, company, city, stage], index) => ({
    id: index + 1, role, company, city, stage, date: localDate(index * 2), sample: true
  }));
}

// 2. Only the browser stores changes. Keep a temporary list if storage is blocked.
let readFailed = false;
function loadJobs() {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return samples();
    const data = JSON.parse(raw);
    if (Array.isArray(data) && data.every(job => job && stages.includes(job.stage)
      && ["company", "role", "city", "date"].every(field => typeof job[field] === "string")
      && Number.isFinite(job.id) && !isNaN(Date.parse(job.date + "T12:00:00")))) return data;
    throw new Error("Unexpected saved data");
  } catch {
    readFailed = true;
    return [];
  }
}
let jobs = loadJobs();
let timer;
function notify(text) {
  get("message").textContent = text;
  clearTimeout(timer);
  timer = setTimeout(() => get("message").textContent = "", 3000);
}

function save(message) {
  try {
    if (readFailed) throw new Error("Storage unavailable");
    localStorage.setItem(key, JSON.stringify(jobs));
    notify(message);
  } catch {
    get("saveState").textContent = "Temporary session";
    document.querySelector("footer").textContent = "Storage unavailable. Export a CSV before closing this tab.";
    notify("Changes are temporary. Export a CSV to keep a copy.");
  }
  render();
}

// 3. Build the stage buttons once, then update their counts in render().
const filters = ["All roles", ...stages];
filters.forEach((stage, i) => {
  const button = document.createElement("button");
  button.className = "metric";
  button.dataset.stage = stage;
  // All text in this template comes from the fixed lists above.
  button.innerHTML = `<span><svg aria-hidden="true"><use href="#${icons[i]}"/></svg>${stage}</span><b></b>`;
  button.onclick = () => {
    selected = stage;
    render();
  };
  get("summary").append(button);
});

function addStages(select) {
  stages.forEach(stage => select.add(new Option(stage, stage)));
}
addStages(form.elements.stage);

// 4. Clone the HTML template. User text stays plain text, even if it contains HTML.
function makeRow(job) {
  const row = get("row").content.cloneNode(true);
  const mark = row.querySelector(".mark");
  mark.textContent = Array.from(job.company)[0]?.toUpperCase() || "?";
  mark.dataset.color = (job.id - 1) % 6;
  row.querySelector("strong").textContent = job.role;
  row.querySelector("small").textContent = job.company;
  row.querySelector(".place span").textContent = job.city;
  const time = row.querySelector("time");
  time.dateTime = job.date;
  time.textContent = new Date(job.date + "T12:00:00").toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric"
  });

  const stage = row.querySelector(".stage");
  addStages(stage);
  stage.value = job.stage;
  stage.dataset.stage = job.stage;
  stage.setAttribute("aria-label", "Stage for " + job.role + " at " + job.company);
  stage.onchange = () => {
    job.stage = stage.value;
    save("Stage updated");
  };
  const edit = row.querySelector(".edit");
  const remove = row.querySelector(".delete");
  edit.setAttribute("aria-label", "Edit " + job.role + " at " + job.company);
  remove.setAttribute("aria-label", "Delete " + job.role + " at " + job.company);
  edit.onclick = () => openEditor(job);
  remove.onclick = () => confirmRemoval(
    'Remove “' + job.role + '” at ' + job.company + '?', item => item.id === job.id
  );
  return row;
}

function render() {
  // The summary counts always refer to the full list.
  for (const button of get("summary").children) {
    const stage = button.dataset.stage;
    const total = stage === "All roles" ? jobs.length : jobs.filter(job => stage === job.stage).length;
    button.querySelector("b").textContent = total;
    button.setAttribute("aria-pressed", stage === selected);
  }
  const oldCity = city.value;
  const cities = [...new Set(jobs.map(job => job.city))].sort();
  city.replaceChildren(new Option("All locations", ""));
  cities.forEach(name => city.add(new Option(name, name)));
  if (cities.includes(oldCity)) city.value = oldCity;

  const query = search.value.toLowerCase().trim();
  const visible = jobs.filter(job =>
    (selected === "All roles" || job.stage === selected) &&
    (!city.value || city.value === job.city) &&
    (job.role + " " + job.company).toLowerCase().includes(query)
  );
  visible.sort((a, b) => {
    if (get("sort").value === "az") return a.company.localeCompare(b.company);
    const byDate = a.date.localeCompare(b.date) || a.id - b.id;
    return get("sort").value === "new" ? -byDate : byDate;
  });
  get("jobs").replaceChildren(...visible.map(makeRow));
  get("count").textContent = "Showing " + visible.length + " of " + jobs.length;
  get("empty").hidden = visible.length > 0;
  get("emptyTitle").textContent = jobs.length ? "No matching roles" : "Add your first application";
  get("reset").hidden = !jobs.length;
  get("clear").hidden = !jobs.some(job => job.sample);
  get("export").disabled = !jobs.length;
}

function resetFilters() {
  selected = "All roles";
  search.value = "";
  city.value = "";
}
search.oninput = render;
city.onchange = render;
get("sort").onchange = render;
get("reset").onclick = () => { resetFilters(); render(); };

// 5. The same form handles both adding and editing an application.
function openEditor(job) {
  editing = job || null;
  form.reset();
  get("dialogTitle").textContent = editing ? "Edit application" : "Add application";
  form.elements.date.max = localDate();
  form.elements.date.value = localDate();
  if (editing) {
    for (const field of ["role", "company", "city", "stage", "date"]) {
      form.elements[field].value = editing[field];
    }
  }
  get("editor").showModal();
  form.elements.role.focus();
}
get("add").onclick = () => openEditor();
get("cancel").onclick = get("closeEditor").onclick = () => get("editor").close();
form.onsubmit = event => {
  event.preventDefault();
  const job = Object.fromEntries(new FormData(form));
  for (const field of ["role", "company", "city"]) job[field] = job[field].trim();
  if (editing) {
    Object.assign(editing, job, { sample: false });
  } else {
    const id = jobs.reduce((max, entry) => Math.max(max, entry.id), 0) + 1;
    jobs.push({ ...job, id, sample: false });
  }
  get("editor").close();
  resetFilters();
  save(editing ? "Application updated" : "Application added");
};

function confirmRemoval(question, shouldRemove) {
  const box = get("confirmBox");
  get("question").textContent = question;
  box.returnValue = "no";
  box.onclose = () => {
    if (box.returnValue !== "yes") return;
    jobs = jobs.filter(job => !shouldRemove(job));
    resetFilters();
    save("List updated");
  };
  box.showModal();
}
get("clear").onclick = () => confirmRemoval(
  "Remove all sample roles? Your added roles and samples saved through Edit will stay.",
  job => job.sample
);

// 6. Export the full list, keeping quotes, commas and non-English text intact.
function csvCell(value) {
  let text = String(value);
  if (/^\s*[=+@-]/.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}
get("export").onclick = () => {
  const rows = [
    ["Role", "Company", "Location", "Date applied", "Stage", "Sample"],
    ...jobs.map(j => [j.role, j.company, j.city, j.date, j.stage, j.sample ? "Yes" : "No"])
  ];
  const csv = rows.map(row => row.map(csvCell).join(",")).join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  link.download = "rolebook-" + localDate() + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 3000);
};

if (readFailed) document.querySelector("footer").textContent = "Cannot read browser storage. Changes are temporary.";
render();
