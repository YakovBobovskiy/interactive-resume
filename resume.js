"use strict";

const profile = window.resumeProfile;
const get = id => document.getElementById(id);
function node(tag, value, className) {
  const element = document.createElement(tag);
  if (value) element.textContent = value;
  if (className) element.className = className;
  return element;
}

function link(label, target, classes) {
  const element = node("a", label, classes);
  const url = new URL(target, document.baseURI);
  if (!["https:", "http:", "mailto:"].includes(url.protocol)) throw new Error("Unsupported link");
  element.href = url.href;
  return element;
}

function render(person) {
  document.title = person.name + " — резюме";
  get("name").textContent = person.name;
  get("summary").textContent = person.summary;
  get("university").textContent = person.university;
  get("program").textContent = [person.program, person.year].filter(Boolean).join(" · ");

  if (person.photo) {
    const portrait = node("img");
    portrait.src = person.photo;
    portrait.alt = person.photoAlt || "Фото для резюме";
    get("portrait").append(portrait);
  } else {
    const initials = person.name.split(/\s+/).slice(0, 2).map(word => word[0]).join("");
    get("portrait").append(node("span", initials));
    get("portrait").setAttribute("aria-label", "Аватар с инициалами");
  }

  for (const [label, items] of Object.entries(person.skills)) {
    const group = node("div");
    const list = node("ul");
    for (const skill of items) list.append(node("li", skill));
    group.append(node("h3", label), list);
    get("skill-groups").append(group);
  }
  for (const item of person.projects) {
    const project = node("article", "", "project");
    const details = node("details");
    const description = node("dl");
    for (const [label, value] of [["Цель", item.goal], ["Инструменты", item.tools], ["Результат", item.result]]) {
      description.append(node("dt", label), node("dd", value));
    }
    details.append(node("summary", "Подробнее о проекте"), description);
    const actions = node("div", "", "actions");
    actions.append(link(item.linkLabel, item.url, "button secondary"));
    project.append(node("h3", item.title), node("p", item.description), details, actions);
    get("project-list").append(project);
  }
  for (const item of person.contacts) {
    get("contact-list").append(link(item.label, item.url));
  }
  const email = person.contacts.find(item => item.url.startsWith("mailto:"));
  if (email && navigator.clipboard) {
    const copy = node("button", "Скопировать почту", "button secondary copy-email");
    copy.type = "button";
    const status = node("span", "", "copy-status");
    status.setAttribute("role", "status");
    copy.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(email.url.slice(7));
        status.textContent = "Почта скопирована.";
      } catch {
        status.textContent = "Выделите адрес рядом с кнопкой, чтобы скопировать его.";
      }
    });
    get("contact-list").append(copy, status);
  }
}

if (profile) render(profile);
else get("name").textContent = "Черновик резюме";
