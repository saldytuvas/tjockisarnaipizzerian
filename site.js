"use strict";

const films = Array.from(document.querySelectorAll(".film-card"), (card) => {
  const art = card.querySelector(".film-art");
  const image = art.querySelector("img");
  const synopsis = card.querySelector(".film-synopsis");
  return {
    id: card.id,
    title: card.querySelector("h3").textContent,
    story: synopsis.textContent,
    synopsis,
    art,
    imageSource: image.getAttribute("src"),
    imageAlt: image.alt,
  };
});

const people = [
  ["Stora Draken", "Devin", "Efter pizzeriaincidenten hamnar han på sjukhus. Äventyret för honom sedan till en mystisk trollkarl.", "#70452f"],
  ["Bonniers", "Theodore", "Stora Drakens vän. Han börjar undersöka mysteriet kring Amo Cheese och den gamla pizzerian.", "#81302b"],
  ["Amo Cheese", "Simas Suliakas", "Pizzabagaren som aldrig glömde de 20 obetalda pizzorna. I uppföljaren bygger han ett nytt pizzaimperium och letar efter det heliga mjölet.", "#913b26"],
  ["Amo Recept", "Theo Blomer", "Amo Cheeses lojala hjälpare. Han kliver in när pizzakonflikten blir allvarlig och hjälper Amo Cheese att träna.", "#6c3441", "Spelar även doktorn och flera andra roller."],
  ["Kerlus", "Kerlus", "Professionell springis och klivare. Han jobbade tidigare för Amo Cheese och möter Bonniers och Stora Draken i skogen.", "#374c65"],
  ["Linard", "Linard", "Smugglare och medarbetare till Kurdiska Kebab Kungen. Han har i uppdrag att hålla koll på de andra.", "#424c68"],
  ["Kurdiska Kebab Kungen", "Devran", "Ledaren för ett mäktigt kebabimperium. Han är en gammal bekant till Amo Cheese och spelar en central roll i kampen om det heliga mjölet.", "#91633b"]
];

const portraitSources = [
  "assets/stora-draken-portratt.webp",
  "assets/bonniers-billys.webp",
  "assets/amo-cheese-kock.webp",
  "assets/amo-recept-portratt.webp",
  null,
  null,
  "assets/kurdiska-kebab-kungen-mossa.webp"
];

const scenes = [
  ["Pizzerian", "#304762"],
  ["Den röda ladan", "#4b4662"],
  ["Sjukhuset", "#43536b"],
  ["I skogen", "#334e55"],
  ["Bakom kameran", "#3f4960"]
];

const byId = (id) => document.getElementById(id);
const storageKey = "tjockisarna-film-preview-v1";
const previewMode = true;
const siteContent = { films: [{}, {}], images: {} };
const countdownFilmIndex = 1;
const dateFormat = new Intl.DateTimeFormat("sv-SE", { dateStyle: "long", timeStyle: "short" });

function readDraft() {
  if (previewMode) {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved?.films?.length === films.length && saved.images) {
        // Older drafts could save the default example date without the user setting one.
        const sequel = saved.films[countdownFilmIndex];
        if (sequel?.date === "2027-09-18T18:00") delete sequel.date;
        return saved;
      }
    } catch {
      // The preview still works when browser storage is unavailable.
    }
  }
  return siteContent;
}

let draft = readDraft();
let galleryIndex = 0;

function addImage(container, slot, alt, fallback) {
  const source = draft.images[slot] ?? fallback;
  container.classList.toggle("has-image", Boolean(source));
  const current = container.querySelector("img");
  if (current && current.getAttribute("src") === source && current.alt === alt) return;
  current?.remove();
  if (!source) return;
  const image = document.createElement("img");
  image.src = source;
  image.alt = alt;
  if (!container.closest("dialog")) image.loading = "lazy";
  container.append(image);
}

const characterDialog = byId("character-dialog");
const portraitTiles = people.map(([name, actor, story, color, otherRoles], index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "cast-card";
  button.innerHTML = '<span class="portrait" aria-hidden="true"></span><span class="cast-meta"><strong></strong><small></small></span>';
  const portrait = button.querySelector(".portrait");
  portrait.style.setProperty("--portrait-color", color);
  if (!portraitSources[index]) {
    const placeholder = document.createElement("span");
    placeholder.className = "portrait-placeholder";
    const badgeName = document.createElement("span");
    badgeName.className = "portrait-badge-name";
    badgeName.textContent = name;
    placeholder.append(badgeName);
    portrait.append(placeholder);
  }
  button.querySelector("strong").textContent = name;
  button.querySelector("small").textContent = actor;
  button.addEventListener("click", () => {
    byId("character-name").textContent = name;
    byId("character-actor").textContent = "Spelas av " + actor;
    byId("character-story").textContent = story;
    byId("character-roles").textContent = otherRoles ?? "";
    const photo = byId("character-photo");
    addImage(photo, "portrait-" + index, name, portraitSources[index]);
    photo.hidden = !photo.classList.contains("has-image");
    characterDialog.showModal();
  });
  byId("cast-grid").append(button);
  return portrait;
});

const galleryDialog = byId("gallery-dialog");
const galleryTiles = scenes.map(([name, color], index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "gallery-card";
  button.innerHTML = '<span class="gallery-art" aria-hidden="true"></span><span><strong></strong><small></small></span><span class="arrow-up-right" aria-hidden="true"></span>';
  button.querySelector("strong").textContent = name;
  const art = button.querySelector(".gallery-art");
  art.style.setProperty("--scene-color", color);
  button.addEventListener("click", () => {
    showScene(index);
    galleryDialog.showModal();
  });
  byId("gallery-grid").append(button);
  return { art, status: button.querySelector("small") };
});

function showScene(index) {
  galleryIndex = (index + scenes.length) % scenes.length;
  const [name, color] = scenes[galleryIndex];
  const art = byId("gallery-large");
  const slot = "scene-" + galleryIndex;
  art.style.setProperty("--scene-color", color);
  addImage(art, slot, name);
  byId("gallery-title").textContent = name;
  byId("gallery-position").textContent = (galleryIndex + 1) + " av " + scenes.length + (draft.images[slot] ? "" : " · Plats för inspelningsbild");
}

byId("gallery-prev").addEventListener("click", () => showScene(galleryIndex - 1));
byId("gallery-next").addEventListener("click", () => showScene(galleryIndex + 1));
galleryDialog.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    showScene(galleryIndex + (event.key === "ArrowLeft" ? -1 : 1));
  }
});

document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});

const countdown = byId("countdown");
const countdownDate = byId("count-date");
const digits = ["days", "hours", "minutes", "seconds"].map(byId);

function updateCountdown() {
  const film = draft.films[countdownFilmIndex];
  const timestamp = Date.parse(film.previewDate ?? film.date ?? "");
  countdown.hidden = !Number.isFinite(timestamp);
  if (countdown.hidden) return;

  const remaining = Math.max(0, Math.ceil((timestamp - Date.now()) / 1000));
  const label = (previewMode ? "Testdatum · " : "") + dateFormat.format(timestamp) + (remaining === 0 ? " · Premiärtiden har passerat" : "");
  if (countdownDate.textContent !== label) countdownDate.textContent = label;
  const values = [Math.floor(remaining / 86400), Math.floor(remaining % 86400 / 3600), Math.floor(remaining % 3600 / 60), remaining % 60]
    .map((value) => String(value).padStart(2, "0"));
  digits.forEach((digit, i) => {
    if (digit.textContent !== values[i]) digit.textContent = values[i];
  });
}

setInterval(updateCountdown, 1000);

function renderDraft() {
  films.forEach((film, index) => {
    film.synopsis.textContent = draft.films[index].story ?? film.story;
    const slot = "poster-" + index;
    const alt = draft.images[slot] ? "Filmaffisch för " + film.title : film.imageAlt;
    addImage(film.art, slot, alt, film.imageSource);
  });
  galleryTiles.forEach(({ art, status }, index) => {
    const slot = "scene-" + index;
    addImage(art, slot, scenes[index][0]);
    status.textContent = draft.images[slot] ? "Visa bild" : "Plats för inspelningsbild";
  });
  portraitTiles.forEach((portrait, index) => addImage(portrait, "portrait-" + index, people[index][0], portraitSources[index]));
  updateCountdown();
}

const menuToggle = byId("menu-toggle");
const navigation = byId("navigation");

function setMenu(open) {
  navigation.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
}

menuToggle.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") === "false"));
navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigation.classList.contains("is-open")) {
    setMenu(false);
    menuToggle.focus();
  }
});
matchMedia("(max-width: 1000px)").addEventListener("change", () => setMenu(false));

if (previewMode) setupEditor();
else {
  document.querySelectorAll(".preview-control").forEach((control) => control.remove());
}
renderDraft();

function setupEditor() {
  const dialog = byId("editor-dialog");
  const form = byId("editor-form");
  const filmPicker = byId("edit-film");
  const story = byId("edit-story");
  const dateFields = byId("edit-date-fields");
  const date = byId("edit-date");
  const slotPicker = byId("edit-slot");
  const fileInput = byId("edit-image");
  const status = byId("editor-status");
  const saveButton = byId("save-draft");
  const removeButton = byId("remove-image");
  const downloadButton = byId("download-draft");
  let edits;
  let editingFilm;
  let busy = false;
  let dirty = false;

  const slots = [
    ["Inspelningsbilder", scenes.map(([name], index) => ["scene-" + index, name])],
    ["Filmaffischer", films.map(({ title }, index) => ["poster-" + index, title])],
    ["Porträtt", people.map(([name], index) => ["portrait-" + index, name])]
  ];
  slots.forEach(([label, options]) => {
    const group = document.createElement("optgroup");
    group.label = label;
    options.forEach(([value, name]) => group.append(new Option(name, value)));
    slotPicker.append(group);
  });

  function showFields(index) {
    editingFilm = index;
    const film = edits.films[index];
    story.value = film.story ?? films[index].story;
    dateFields.hidden = index !== countdownFilmIndex;
    date.value = dateFields.hidden ? "" : film.previewDate ?? film.date ?? "";
  }

  function rememberFields() {
    edits.films[editingFilm].story = story.value.trim();
    if (editingFilm === countdownFilmIndex) edits.films[editingFilm].previewDate = date.value;
  }

  function updateImageControls() {
    removeButton.disabled = busy || !edits.images[slotPicker.value];
  }

  function setBusy(value) {
    busy = value;
    for (const field of [filmPicker, story, date, slotPicker, fileInput, saveButton, downloadButton]) {
      field.disabled = value;
    }
    updateImageControls();
  }

  document.querySelectorAll("[data-open-editor]").forEach((button) => {
    button.addEventListener("click", () => {
      edits = structuredClone(draft);
      dirty = false;
      const mode = button.dataset.openEditor;
      const linkedFilm = films.findIndex((film) => "#" + film.id === location.hash);
      const index = mode === "dates" ? countdownFilmIndex : Math.max(0, linkedFilm);
      filmPicker.value = String(index);
      slotPicker.value = "scene-0";
      fileInput.value = "";
      status.textContent = "";
      showFields(index);
      updateImageControls();
      dialog.showModal();
      if (mode === "images") slotPicker.focus();
      if (mode === "dates") date.focus();
    });
  });

  dialog.addEventListener("cancel", (event) => {
    if (busy) event.preventDefault();
  });
  dialog.querySelector("[data-close]").addEventListener("click", (event) => {
    if (busy) event.stopImmediatePropagation();
  }, true);
  dialog.addEventListener("click", (event) => {
    if (busy && event.target === dialog) event.stopImmediatePropagation();
  }, true);

  form.addEventListener("input", (event) => {
    if (event.target === story || event.target === date || event.target === fileInput) dirty = true;
  });
  filmPicker.addEventListener("change", () => {
    rememberFields();
    showFields(Number(filmPicker.value));
  });
  slotPicker.addEventListener("change", () => {
    fileInput.value = "";
    updateImageControls();
  });
  removeButton.addEventListener("click", () => {
    delete edits.images[slotPicker.value];
    fileInput.value = "";
    dirty = true;
    status.textContent = "Bilden återställs när du sparar.";
    updateImageControls();
  });
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (busy) return;
    rememberFields();
    const emptyIndex = edits.films.findIndex((film) => film.story === "");
    if (emptyIndex !== -1) {
      filmPicker.value = String(emptyIndex);
      showFields(emptyIndex);
      story.focus();
      status.textContent = "Fyll i handlingen för " + films[emptyIndex].title + ".";
      return;
    }
    const file = fileInput.files[0];
    setBusy(true);
    try {
      if (file) {
        try {
          edits.images[slotPicker.value] = await prepareImage(file);
          fileInput.value = "";
        } catch {
          status.textContent = "Välj en bild som går att öppna och är högst 12 MB.";
          return;
        }
      }
      const nextDraft = structuredClone(edits);
      try {
        localStorage.setItem(storageKey, JSON.stringify(nextDraft));
        status.textContent = "Ändringarna är sparade i förhandsvisningen.";
      } catch {
        status.textContent = "Ändringarna visas nu. Hämta utkastet för att behålla dem om webbläsarens lagring är full eller avstängd.";
      }
      draft = nextDraft;
      dirty = false;
      renderDraft();
    } finally {
      setBusy(false);
    }
  });
  downloadButton.addEventListener("click", () => {
    if (dirty) {
      status.textContent = "Spara dina senaste ändringar först.";
      return;
    }
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "tjockisarna-utkast.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

async function prepareImage(file) {
  if (!file.type.startsWith("image/") || file.size > 12 * 1024 * 1024) throw new Error("Invalid image file");
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const scale = Math.min(1, 1150 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/webp", .77);
  } finally {
    URL.revokeObjectURL(url);
  }
}
