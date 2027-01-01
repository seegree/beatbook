# Beatbook

Beatbook is a drum practice app with 40 playable lessons and a grid for building your own beats. Listen, play along, or take turns with the app.

[Play Beatbook](https://seegree.github.io/beatbook/) · [Open BeatLab](https://seegree.github.io/beatbook/#beatlab) · [Desktop preview](./previews/desktop.png) · [Phone preview](./previews/phone.png) · [Take turns](./previews/take-turns.png)

## Install on iPad

1. Open [Beatbook](https://seegree.github.io/beatbook/) in Safari while connected to the internet.
2. Tap **Share** and choose **Add to Home Screen**. Look under **More** if needed. Enable **Open as Web App** if shown, then tap **Add**.
3. Open the yellow drum icon once while online. Wait for **Ready offline**. You can check that status again under **How to play**.

All 40 lessons, the drum sounds, favorites and BeatLab work offline. Keep using the Home Screen icon for your saved beats. Browser and installed copies can have separate storage. If site data gets cleared, reopen online to download the app again. [Apple’s iPad instructions](https://support.apple.com/guide/ipad/ipad8f1f7a29/ipados)

## Try one round

Start with **The Backbeat**. Listen together twice. Look away while your partner adds a kick anywhere on the blue row. Try to copy the new beat by ear, then switch roles.

For solo practice, choose **Take turns** and press **Play**. The yellow bar is for listening. When the banner turns green, there are four beats to play anything back. The dots keep count. A good round can be very short.

To practice keeping time, try the same exchange with **Click** on. The click keeps going during the answer bar. Try switching it off again after a couple of rounds. There are no scores, practice quotas or locked chapters.

## At the kit

- For offline use, download [index.html](./index.html) and open it in your browser. The app, fonts, illustration and drum sounds are in that file. It works offline.
- For a local preview on a phone or tablet, run `npm ci` on the Mac and connect both devices to the same home network. Double-click **Play on phone.command** in Finder and scan the code in Terminal, or type the displayed address into the phone browser. Keep the Mac awake. Press Control-C in that window when done. The shortcut needs Node and the installed dependencies in this folder.
- Use the shortcut only on a trusted network. While it runs, people on the network can load the practice book. The server only serves the app, manifest, icons and offline worker. It does not provide access to other files.
- Favorites, edits, tempo and the last open beat use browser storage. They stay in that browser at that address. They do not sync between devices or move with a copied HTML file. Changes may disappear in private browsing or if browser storage is cleared.
- The app runs in your browser. It has no account system, microphone access, analytics or uploads. Loading the hosted version requests the page from GitHub Pages. Playback stops when the page goes into the background.

## The controls

| Control | What it does |
| --- | --- |
| Play | Repeats a bar. Press Stop to return to the beginning. |
| Tempo | Use the minus and plus buttons, or type 40–180 BPM. |
| Drum picture or name | Plays that sound once. |
| Speaker | Mutes one part. Try playing the missing part. |
| Colored square | Toggles a hit. Hold or Shift-click to cycle through the available sounds. A circled cross opens the hi-hat. A smaller snare dot is a ghost note. |
| Reset | Returns that beat to the book version, keeping your tempo. |
| Heart | Saves the beat in Favorites. |
| Circular arrows beside Try this | Gives another idea to try alone or with a partner. |

## BeatLab

Open **BeatLab** for a blank bar. Tap the kick on 1, put a snare on 3 and press **Play**. Add a hi-hat pattern and try playing it on the kit. Use **Take turns** with any of your creations.

- **New beat** starts an empty grid. **Copy a lesson** brings in the current version of a pattern, including any edits and tempo changes. Changes in BeatLab stay separate from the book.
- **8ths**, **Triplets** and **16ths** give you two, three or four steps per count. Switching grids moves hits to nearby squares. Two hits can merge on a smaller grid. **Undo** can bring back the previous version.
- Name your creation and tap **Save beat**. The **My beats** section holds your saved versions. Open one to edit, then use **Update** to replace it. The copy button makes a separate remix. Delete asks for confirmation.
- The current draft stays in this browser even if you leave BeatLab. Save the ones you want to keep before starting the next one. Undo history lasts until you reload.

## Exploring the library

There are 40 beats across ten chapters. Choose **Beat library → Beginner**, then use **Surprise me** to shuffle through all 24 beginner patterns. Each comes up once per round. Choose **All beats** to mix levels again. The arrows always follow the book in order.

| Beginner chapter | What to listen for |
| --- | --- |
| 01–04 · First beats | A steady backbeat, a four-on-the-floor pulse and a half-time feel |
| 05–08 · Moving the kick | Extra bass drum hits between the counts |
| 09–12 · Stop and go | Spaces between sounds, including a full count of silence in Freeze Frame |
| 13–16 · Hand patterns | Short hi-hat bursts and snare echoes |
| 17–20 · First fills | Endings to borrow for any beat, starting with two snare hits |
| 21–24 · Band practice | A crowd response, a quiet soul groove and a linked rock beat and fill |

### Band practice

The four new patterns are original exercises. In **Crowd Reply**, use the snare row as a cue to clap. In **Easy Soul**, give the kick room to breathe while someone hums a bass line.

**Amp Check** and **Stick Shift** form a pair. Choose **Beat only** for the steady groove or **Fill bar** to repeat the bar with the ending. Then select **3 bars + fill** to put them together. The banner gives a full bar of warning before the fill. With **Take turns** on, each example gets a silent reply before moving on.

Beats 25–32 cover hi-hat variations, triplets and shuffles. Beats 33–40 cover sixteenths and funk. For a challenge, try **37 · Deep Pocket** with the snare muted, then add the ghost notes back at a slower tempo.

## Working on the app

The source is in `src/`. The patterns and teaching cues live in `src/beats.js`. Each pattern has a permanent numeric ID for browser saves. Assign a fresh ID when adding a pattern and keep existing IDs when reordering the book. Each row contains four groups of equal subdivisions. A period means silence, x is a hit, o opens the hat, and g is a quiet snare. The playback scheduler uses the Web Audio clock.

After source edits, run `npm run build` to regenerate the portable file and versioned offline worker. Commit both index.html and sw.js for Pages. The offline worker runs on HTTPS or localhost. To refresh icons from the SVG logo, run `node icons.mjs` before building. Run `node tests/offline.mjs` with Chrome, or add `--webkit` with Playwright WebKit installed, to test a cold launch after the server shuts down.

 Use `npm start` for a loopback-only preview at [localhost](http://127.0.0.1:4180/). Run `npm test` for pattern and server tests, then `npm run test:ui` for the installed Chrome tests. The browser test checks timing, answers, muting, touch edits, saved state, navigation and layout. Run `npm ci` first if restoring the project on another Mac.

See [art and sound notes](./ASSETS.md) for the artwork prompt, sources and licenses.
