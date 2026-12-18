// Change this value before sharing the best-friend page.
const BEST_FRIEND_PASSWORD = "takoyakidapit711";

const passwordForm = document.querySelector("#password-form");
const passwordInput = document.querySelector("#bestfriend-password");
const passwordError = document.querySelector("#password-error");
const passwordGate = document.querySelector("#password-gate");
const surpriseSite = document.querySelector("#surprise-site");
const photoGrid = document.querySelector("#photo-grid");
const photoStatus = document.querySelector("#photo-status");
const noteList = document.querySelector("#note-list");
const openLetterButton = document.querySelector("#open-letter");
const letterModal = document.querySelector("#letter-modal");
const letterContent = document.querySelector("#letter-content");
const closeLetterButtons = document.querySelectorAll("[data-close-letter]");

function renderPhotos() {
  const photos = window.BEST_FRIEND_PHOTOS;
  if (!Array.isArray(photos)) {
    throw new Error("Photo list is missing. Check photos/photo-list.js.");
  }

  if (photos.length === 0) {
    photoStatus.textContent =
      "Your photo memories will appear here when you add them to the photos folder.";
    return;
  }

  let loadedPhotos = 0;
  let failedPhotos = 0;
  photos.forEach((source) => {
    const card = document.createElement("figure");
    card.className = "photo-card";
    const image = document.createElement("img");
    image.alt = "A favorite memory together";
    image.loading = "lazy";
    image.onload = () => {
      loadedPhotos += 1;
      if (loadedPhotos + failedPhotos === photos.length && failedPhotos === 0) {
        photoStatus.textContent = "";
      }
    };
    image.onerror = () => {
      failedPhotos += 1;
      card.remove();
      if (loadedPhotos + failedPhotos === photos.length) {
        photoStatus.textContent = failedPhotos === photos.length
          ? "No photos could be loaded. Check the filenames in photos/photo-list.js."
          : "Some photos could not be loaded. Check the filenames in photos/photo-list.js.";
      }
    };
    image.src = `photos/${source}`;
    card.append(image);
    photoGrid.append(card);
  });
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

passwordForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (passwordInput.value !== BEST_FRIEND_PASSWORD) {
    passwordError.textContent = "That is not quite it. Try our password again.";
    passwordInput.value = "";
    passwordInput.focus();
    return;
  }

  renderPhotos();
  renderMessages();
  renderLetter();
  passwordError.textContent = "";
  passwordGate.hidden = true;
  surpriseSite.hidden = false;
  document.querySelector("#home h1").setAttribute("tabindex", "-1");
  document.querySelector("#home h1").focus();
});
