const LEVELS = ["13+及以下", "14-14+", "15及以上"];
const DIFFICULTIES = ["EXPERT", "MASTER", "ULTIMA"];

const state = {
  level: "全部",
  difficulties: new Set(DIFFICULTIES),
  query: ""
};

let cards = [];

const gallery = document.querySelector("#gallery");
const resultCount = document.querySelector("#resultCount");
const searchInput = document.querySelector("#searchInput");
const clearSearch = document.querySelector("#clearSearch");
const levelFilters = document.querySelector("#levelFilters");
const difficultyFilters = document.querySelector("#difficultyFilters");
const modal = document.querySelector("#modal");
const modalImage = document.querySelector("#modalImage");
const modalCaption = document.querySelector("#modalCaption");
const modalClose = document.querySelector(".modal-close");

function makeLevelFilters() {
  ["全部", ...LEVELS].forEach(level => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = level;
    button.dataset.level = level;
    button.addEventListener("click", () => {
      state.level = level;
      render();
    });
    levelFilters.appendChild(button);
  });
}

function makeDifficultyFilters() {
  DIFFICULTIES.forEach(diff => {
    const label = document.createElement("label");
    label.className = diff;
    label.innerHTML = `<input type="checkbox" value="${diff}" checked> ${diff}`;
    label.querySelector("input").addEventListener("change", event => {
      if (event.target.checked) state.difficulties.add(diff);
      else state.difficulties.delete(diff);
      render();
    });
    difficultyFilters.appendChild(label);
  });
}

function matches(card) {
  if (state.level !== "全部" && card.category !== state.level) return false;
  if (!state.difficulties.has(card.difficulty)) return false;
  const q = state.query.trim().toLocaleLowerCase();
  if (!q) return true;
  return [card.title, card.artist, card.genre, card.version, card.level, card.difficulty]
    .filter(Boolean)
    .some(value => String(value).toLocaleLowerCase().includes(q));
}

function cardNode(card) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "song-card";
  button.dataset.seq = card.seq;
  button.innerHTML = `
    <img class="thumb" src="${card.image}" alt="${escapeHtml(card.title)}" loading="lazy">
    <span class="caption">
      <b title="${escapeHtml(card.title)}">${escapeHtml(card.title)}</b>
      <span class="meta"><span>${card.difficulty} ${card.level}</span><span>${card.genre || ""}</span></span>
    </span>
  `;
  button.addEventListener("click", () => openModal(card));
  return button;
}

function render() {
  state.query = searchInput.value || "";
  document.querySelectorAll("#levelFilters button").forEach(button => {
    button.classList.toggle("active", button.dataset.level === state.level);
  });

  const filtered = cards.filter(matches);
  resultCount.textContent = `${filtered.length} / ${cards.length}`;
  gallery.replaceChildren();

  if (!filtered.length) {
    const empty = document.createElement("div");
    empty.className = "empty";
    empty.textContent = "没有匹配的曲目";
    gallery.appendChild(empty);
    return;
  }

  LEVELS.forEach(level => {
    const items = filtered.filter(card => card.category === level);
    if (!items.length) return;
    const section = document.createElement("section");
    section.className = "level-section";

    const title = document.createElement("h2");
    title.className = "section-title";
    title.innerHTML = `<strong>${level}</strong><span>${items.length} 首</span>`;
    section.appendChild(title);

    const grid = document.createElement("div");
    grid.className = "grid";
    items.forEach(card => grid.appendChild(cardNode(card)));
    section.appendChild(grid);
    gallery.appendChild(section);
  });
}

function openModal(card) {
  modalImage.src = card.image;
  modalImage.alt = card.title;
  modalCaption.textContent = `${card.title} · ${card.difficulty} ${card.level}`;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  modalImage.src = "";
  document.body.style.overflow = "";
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[char]));
}

searchInput.addEventListener("input", event => {
  state.query = event.target.value;
  render();
});
searchInput.addEventListener("search", event => {
  state.query = event.target.value;
  render();
});
searchInput.addEventListener("change", event => {
  state.query = event.target.value;
  render();
});
clearSearch.addEventListener("click", () => {
  searchInput.value = "";
  state.query = "";
  searchInput.focus();
  render();
});

modal.addEventListener("click", event => {
  if (event.target === modal) closeModal();
});
modalClose.addEventListener("click", closeModal);
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && modal.classList.contains("open")) closeModal();
});

makeLevelFilters();
makeDifficultyFilters();

cards = window.CARD_DATA || [];
render();
