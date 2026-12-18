window.BEST_FRIEND_PHOTOS = Array.from(
  { length: 46 },
  (_, index) => `photo-${String(index + 1).padStart(2, "0")}.jpg`,
);
