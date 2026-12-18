# Best-friend surprise

- Open `bestfriend-surprise/index.html` through your local web server.
- Change `BEST_FRIEND_PASSWORD` near the top of `script.js` before sharing.
- Add this page's pictures in `photos/` and list their filenames in
  `photos/photo-list.js`.
- The photos softly appear and change in the background after unlocking, like
  the animated photo stage on the other page.
- The existing photos are added to the gallery. Use the music controls to
  choose an audio file from your device, then start or pause playback. The
  selected file is only played locally in the browser and is not included in
  the site; add only music you have permission to share.
- The notes and full modal letter in `messages/messages.js` are a draft. Have
  the intended sender approve the wording before sharing the page.
- The page credits Haide's boyfriend as its builder.

The password is a simple browser-side gate, not secure access control. A static
page cannot keep its password secret from someone who can inspect its files.
