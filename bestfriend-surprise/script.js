// Change this value before sharing the best-friend page.
const BEST_FRIEND_PASSWORD = "takoyakidapit711";

const passwordForm = document.querySelector("#password-form");
const passwordInput = document.querySelector("#bestfriend-password");
const passwordError = document.querySelector("#password-error");
const passwordGate = document.querySelector("#password-gate");
const surpriseSite = document.querySelector("#surprise-site");
const photoPopStage = document.querySelector("#photo-pop-stage");
const photoStatus = document.querySelector("#photo-status");
const noteList = document.querySelector("#note-list");
const openLetterButton = document.querySelector("#open-letter");
const letterModal = document.querySelector("#letter-modal");
const letterContent = document.querySelector("#letter-content");
const closeLetterButtons = document.querySelectorAll("[data-close-letter]");
const musicAudio = document.querySelector("#friend-song");
const musicToggle = document.querySelector("#music-toggle");
const musicStatus = document.querySelector("#music-status");
let photoPopSlots = [];
let photoChangeInProgress = false;

const PHOTO_CHANGE_MS = 1500;
const PHOTO_CROSSFADE_MS = 420;
const photoPopLayouts = {
  desktop: [
    [1, 6, 18, -7], [77, 7, 16, 6], [36, 16, 12, -5], [89, 29, 12, 8],
    [3, 43, 16, 3], [68, 39, 19, -8], [20, 70, 15, 6], [87, 75, 14, -4],
    [46, 88, 17, 5], [3, 87, 14, -6], [79, 55, 12, 6], [54, 4, 13, -5],
  ],
  mobile: [
    [0, 5, 39, -6], [66, 10, 32, 5], [2, 30, 31, 5], [70, 40, 28, -5],
    [0, 58, 33, -7], [67, 72, 31, 4], [28, 86, 39, 7], [34, 12, 26, -4],
  ],
};

function shuffle(items) {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const target = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[target]] = [shuffled[target], shuffled[index]];
  }
  return shuffled;
}

function createPhotoPopSlots() {
  const isMobile = window.matchMedia("(max-width: 760px)").matches;
  const layouts = isMobile ? photoPopLayouts.mobile : photoPopLayouts.desktop;
  layouts.forEach(([left, top, width, rotation]) => {
    const slot = document.createElement("div");
    slot.className = "photo-pop-slot";
    slot.style.left = `${left}%`;
    slot.style.top = `${top}%`;
    slot.style.width = `${width}vw`;
    slot.style.setProperty("--photo-rotation", `${rotation}deg`);
    photoPopStage.append(slot);
    photoPopSlots.push(slot);
  });
}

async function changePopPhotos(count = 2) {
  if (photoChangeInProgress) return;
  const photos = window.BEST_FRIEND_PHOTOS;
  if (!Array.isArray(photos) || photos.length === 0) return;

  photoChangeInProgress = true;
  try {
    const emptySlots = photoPopSlots.filter((slot) => !slot.dataset.photo);
    const activeSlots = photoPopSlots.filter((slot) => slot.dataset.photo);
    const slotsToFill = Math.min(count, emptySlots.length, photos.length - activeSlots.length);
    const slotsToRefresh = Math.min(count - slotsToFill, activeSlots.length);
    const selected = [
      ...shuffle(emptySlots).slice(0, slotsToFill),
      ...shuffle(activeSlots).slice(0, slotsToRefresh),
    ];
    const usedPhotos = new Set(
      photoPopSlots
        .filter((slot) => !selected.includes(slot))
        .map((slot) => slot.dataset.photo)
        .filter(Boolean),
    );

    await Promise.all(selected.map(async (slot) => {
      const previousImage = slot.querySelector("img");
      if (previousImage) {
        previousImage.classList.remove("is-visible");
        previousImage.classList.add("is-leaving");
        await new Promise((resolve) => window.setTimeout(resolve, PHOTO_CROSSFADE_MS));
        previousImage.remove();
      }

      const choices = shuffle(photos.filter((source) => !usedPhotos.has(source)));
      const source = choices[0];
      if (!source) return;
      usedPhotos.add(source);

      const image = new Image();
      image.className = "photo-pop";
      image.alt = "";
      image.decoding = "async";
      slot.dataset.photo = source;
      await new Promise((resolve) => {
        image.onload = () => {
          requestAnimationFrame(() => image.classList.add("is-visible"));
          resolve();
        };
        image.onerror = () => {
          slot.dataset.photo = "";
          image.remove();
          photoStatus.textContent = "Some photos could not be loaded. Check photos/photo-list.js.";
          resolve();
        };
        image.src = `photos/${encodeURIComponent(source)}`;
        slot.append(image);
      });
    }));
  } finally {
    photoChangeInProgress = false;
  }
}

function startPhotoPopAnimation() {
  const photos = window.BEST_FRIEND_PHOTOS;
  if (!Array.isArray(photos)) {
    throw new Error("Photo list is missing. Check photos/photo-list.js.");
  }
  if (photos.length === 0) {
    photoStatus.textContent = "Add photos to the photos folder to see the animated memories.";
    return;
  }

  createPhotoPopSlots();
  changePopPhotos(3);
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.setInterval(() => changePopPhotos(2), PHOTO_CHANGE_MS);
  }
}

function renderMessages() {
  const messages = window.BEST_FRIEND_MESSAGES;
  if (!Array.isArray(messages)) {
    throw new Error("Messages are missing. Check messages/messages.js.");
  }

  messages.forEach((message, index) => {
    const card = document.createElement("article");
    card.className = "note-card";
    const number = document.createElement("span");
    number.className = "note-card__number";
    number.textContent = String(index + 1).padStart(2, "0");
    const paragraph = document.createElement("p");
    paragraph.textContent = message;
    card.append(number, paragraph);
    noteList.append(card);
  });
}

function renderLetter() {
  const letter = window.BEST_FRIEND_LETTER;
  if (typeof letter !== "string" || !letter.trim()) {
    throw new Error("Letter is missing. Check messages/messages.js.");
  }

  letter.trim().split(/\n\s*\n/).forEach((text) => {
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    letterContent.append(paragraph);
  });
}

openLetterButton.addEventListener("click", () => letterModal.showModal());
closeLetterButtons.forEach((button) => {
  button.addEventListener("click", () => letterModal.close());
});
letterModal.addEventListener("click", (event) => {
  if (event.target === letterModal) letterModal.close();
});

musicToggle.addEventListener("click", async () => {
  if (!musicAudio.paused) {
    musicAudio.pause();
    return;
  }

  try {
    await musicAudio.play();
  } catch (error) {
    musicStatus.textContent = "Add a licensed MP3 as music/song.mp3.";
    console.warn("Local music could not be started:", error.message);
  }
});

musicAudio.addEventListener("play", () => {
  musicToggle.textContent = "Pause music";
  musicToggle.setAttribute("aria-pressed", "true");
  musicStatus.textContent = "Music is playing.";
});
musicAudio.addEventListener("pause", () => {
  musicToggle.textContent = "Tap to start";
  musicToggle.setAttribute("aria-pressed", "false");
  if (!musicAudio.error) musicStatus.textContent = "Music paused.";
});
musicAudio.addEventListener("error", () => {
  musicStatus.textContent = "Add a licensed MP3 as music/song.mp3.";
});

passwordForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (passwordInput.value !== BEST_FRIEND_PASSWORD) {
    passwordError.textContent = "That is not quite it. Try our password again.";
    passwordInput.value = "";
    passwordInput.focus();
    return;
  }

  renderMessages();
  renderLetter();
  passwordError.textContent = "";
  passwordGate.hidden = true;
  surpriseSite.hidden = false;
  document.querySelector("#home h1").setAttribute("tabindex", "-1");
  document.querySelector("#home h1").focus();
  startPhotoPopAnimation();
});
