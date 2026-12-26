# Nawaf's STEM Portal

Private Grade 3 STEM learning app for Nawaf. Single-file web app, installable on iPad, with progress saved to a Google Sheet in Google Drive.

## A. Publish (GitHub Pages)
1. Push this folder to the `nawaf-stem` repo (main branch).
2. Repo → Settings → Pages → Source: *Deploy from a branch* → Branch: `main` / `(root)` → Save.
3. After a minute the app is live at `https://<your-username>.github.io/nawaf-stem/`.

## B. Install on Nawaf's iPad
1. Open the URL in **Safari** on the iPad.
2. Tap Share → **Add to Home Screen** → Add.
3. Open it from the home-screen icon. It runs full-screen and works offline after the first load.

## C. Save progress to Google Drive (one-time, about 5 minutes)
1. In Google Drive: New → Google Sheets. Name it `Nawaf STEM Progress`.
2. In the sheet: Extensions → **Apps Script**. Delete the sample code, paste the contents of `Code.gs`.
3. In Apps Script Project Settings → Script properties, configure `SYNC_SECRET` with your existing sync key. The code reads this property and rejects requests when it is missing. Never commit keys.
4. Deploy → **New deployment** → type: **Web app** → Execute as: **Me** → Who has access: **Anyone** → Deploy. Authorise when asked (Advanced → Go to project).
5. Copy the **Web app URL** (ends in `/exec`).
6. In the app: **Parent view** → *Cloud sync* → paste the URL and your SECRET → **Save & connect**. Do this once on the iPad and once on any device you use for the Parent view.

From then on every lesson, quiz answer and completed mission is written to the sheet (tabs: `state`, `activity`, `summary`), and the Parent view on your phone or Mac loads the same progress. The `activity` tab is a full timestamped log you can filter in Sheets.

## Updating the app
Edit `index.html`, push to `main`. The iPad picks up the new version the next time it opens the app online.

## D. Update the Google Sheet script (weekly email and large progress files)
1. Open the sheet → Extensions → Apps Script. Select all, delete, paste the new `Code.gs` (retain the existing key in the `SYNC_SECRET` Script property).
2. Save. Then **Deploy → Manage deployments → ✏️ (edit) → Version: New version → Deploy**. The URL stays the same.
3. For the weekly email: in the editor choose the function **setupWeeklyTrigger** in the dropdown next to Run, click **Run**, and authorise (it needs email and spreadsheet access). You get the first report at once, then every Friday 08:00 Riyadh time.

## Features
- 80 missions in seven tracks: STEM 27, Math 13, English 14, Social Studies 8, Health 4, Arabic 8, Islamic Studies 6. English/Arabic toggle (English track stays English; Arabic and Islamic tracks are native Arabic with English explanations). (عربي button top-right; labs stay in English).
- 🔊 on every card and question reads it aloud with the device voice.
- Today's Challenge: 5 questions a day from completed missions, with a streak.
- Photo uploads, galleries, quiz-set cover images and camera capture are disabled. Learning records, existing Drive files and stored historical photo metadata are retained.
- Track Tests: 20 questions per track, 80% earns a Certified badge; results in Parent view.
- Parent view: progress, track tests, activity log, custom questions, cloud-sync status.

## Family follow page
`https://malmajed.github.io/nawaf-stem/follow.html` is a read-only page (Arabic) showing Nawaf's progress, badges, activity and tests. Configure the existing sync settings in Parent view on each authorized device first; the follow page uses those local settings. It cannot change progress.

## Sync design (v41)

- The web-app URL is built into the app and the family page; it is not a secret. The **key** is never in the source: it is entered once per device in Parent view (`nawaf-sync` in localStorage) and once per device on `follow.html` (`?k=KEY` link or the on-page prompt).
- Keys live in Apps Script **Script properties**: `SYNC_SECRET` (read/write, for the app) and optional `READ_SECRET` (read-only, for the family page). Rotate by changing the property and re-entering the key on devices.
- Every state write is **merged** on the server (`mergeState` in `Code.gs`, same rules as in `index.html`): completed status, best scores, XP, attempts, time, logs, tests, Spelling Bee boxes, Arena tokens/blooks and streaks are kept at their maximum, so a fresh or offline device can never erase progress. Only the Parent-view **Reset** (which stamps `resetAt`) replaces the stored state.
- A device never pushes before its first successful pull (`nawaf-pulled`), which was the race that wiped the cloud state on 11 Oct 2026.
- The append-only `activity` tab in the sheet and Google Sheets **version history** are the recovery sources if the `state` tab is ever damaged.

## Photo-feature removal deployment

1. Before updating Apps Script, retain its existing sync key privately in the `SYNC_SECRET` Script property. The old key was publicly exposed: moving it is not rotation or security containment. Saving credential configuration requires action-time confirmation; do not put it in source control.
2. Replace the deployed script with `Code.gs`, save, and update the existing web-app deployment to a new version. GitHub Pages does not deploy Apps Script.
3. Deploy the web files together, including `photo-free.js` and `sw.js`. Version 40 refreshes the offline cache. Reopen installed apps online to obtain the update.
4. Existing locally saved `nawaf-sync` settings are reused. Devices previously relying only on embedded defaults must enter the existing URL/key in Parent view. No new credentials are created.
5. Verify a non-photo progress save/load and game room. Legacy photo upload requests must return `photo uploads disabled` without changing learning state. Sync responses and weekly reports omit historical photo data.

Existing Drive files and their permissions are not modified by this code. Previously installed offline clients and an older Apps Script deployment remain unchanged until updated. Historic source revisions may still contain the previous embedded configuration. Credential rotation requires separate authorization.

Run regression checks with `node --test tests/photo-removal.test.js`.

## NWEA MAP-style practice module (v56)

Independent practice. Not affiliated with NWEA; no NWEA items, logos or scales are used.

- Code: `map.js` (item bank, adaptive engine, interface). Hooks into `index.html` through one script tag and one Parent-view section. Tests: `tests/map-engine.test.js`.
- Entry: "NWEA MAP" tile after Mathematics. Two subjects (Reading, Mathematics), four modes each: Quick Check 8-12, Diagnostic 20-25, Comprehensive 43, Learning Mission 5-10 (practice pool, with explanations).
- Engine: own Rasch/1PL. Ability grid -4..+4 step 0.05, prior Normal(0, 1.5), log-likelihood updates, log-sum-exp normalisation, posterior mean and SD. Item choice: domain with the largest blueprint shortfall, then highest information P(1-P), seeded choice among the top few. Reading passages are kept whole; one item per maths family per test. Items used in an assessment are not reused until a parent releases them.
- Scale: NAS = 500 + 100 x theta. Internal and experimental. Not RIT, not a percentile, not a grade equivalent. Item difficulties are author estimates and are not calibrated.
- Storage: browser localStorage entry `nawaf-map` on the device only. Nothing from this module is written to the synced app state, the Google Sheet or `follow.html`. Official external results are entered or imported in Parent view on the device and are never stored in this repository.
- Rollback: branch `backup-pre-map-v55` holds the app as it was before this module. To roll back: `git checkout backup-pre-map-v55 -- index.html sw.js follow.html`, delete `map.js`, bump the cache name in `sw.js`, commit and push. Device records in `nawaf-map` are untouched by a rollback.

## Space Engineer (v57)

A 3D rocket building and flying game in the spirit of Kerbal Space Program. Independent and original: no Kerbal names, characters, artwork or code.

- Files: `space.js` (missions, hangar, flight controls, map, logbook, parent section), `space-sim.js` (physics, no page code), `space-view.js` (3D drawing, sound), `three.min.js` (three.js r160, MIT licence). The last three load only when the track is opened, and the service worker caches them for offline use.
- Six missions: hop, straight flight, space, orbit, satellite, Moon landing. Stars: 1 = goal, 2 = safe return (or a round orbit), 3 = prediction before launch plus logbook after. 50 XP per star.
- Synced: `progress.spc1`-`spc6`, `time.spc`, activity log lines, and the parent's stories (`custom["spst-<mission>-<time>"]`). On the device only (`nawaf-space`): saved rockets and the full flight logbook.
- Physics: real gravity, thrust, drag, stability, staging and orbits on a small planet, in one flight plane. Planets do not spin. Tests in `tests/space-sim.test.js` fly every mission.
- Rollback: remove the `space.js` script tag from `index.html` and bump the cache name in `sw.js`.

### Realistic launchers and Mission Control (v58)

- New parts: escape tower, nose cone, launcher tank, nine-engine cluster. Separators under an engine draw an interstage. Five ready-made launchers in Free Build; missions 4 to 6 use them as blueprints. Designs are generic: no real manufacturer's rocket, logo or livery.
- Launch flow: GO/NO-GO poll (one reading may be outside its limit), 10-second countdown with HOLD, ignition against hold-down clamps, lift-off. "Fly again" uses a short countdown.
- Console: mission clock, station lights, planned path against real path, key numbers, radio log. The radio voice uses the device's own speech (menu switch).
- ABORT (press twice) pulls the crew capsule away up to 40 km. Optional surprise drills: heat sensor, guidance drift, engine power loss.
- Device-only settings in `nawaf-space`: `con`, `voice`, `drill`.

### Space School (v58)

- `space-learn.js`: ten lessons (working model, three facts, three questions), English and Arabic. Lessons 1 to 6 match missions 1 to 6 and open from the mission page. 10 XP per correct first answer. Synced as `progress.sps1` to `sps10`.
- Twelve discoveries unlock by flying (device only, `nawaf-space.disc`) and appear as a card, in the radio log and in Space School.

### Help for Nawaf (v59)

- One-time "What is new" card, a seven-step "How to play" guide, numbered steps on every mission page, and tours that point at the real buttons (hangar and flight; the flight waits). Tours open by themselves once and again from any ? button. Read-aloud uses the device's own voice. English and Arabic.

### Design Room (v60)

- Five tabs: Mission, Build, Systems, Test, Blueprint (`space-room.js`; rules and test stand in `space-sim.js`). The red button always leads to the next step. A launch needs a complete checklist, four passed tests and a signed blueprint; any change to the design clears the tests and the signature.
- Parts go to the only place that works (`place`, `tidy`); anything that does not fit is refused with a reason.
- Choices: fuel type and fill per stage, engine tilt, fins (none, 3 or 4, three sizes), flight computers, batteries, solar panels, steering jets, autopilot reaction. All of them change the physics.
- Tests: wind tunnel, engine, control step response, and a full computer flight (`prove`).
- Own missions replace Free Build: job, destination, name. Results go to the logbook; XP comes only from the numbered missions.
- Device only: `cm`, `room`, `designs`.

### My ideas (v61)

- Nawaf sends ideas from the 💡 button: type, what, why, how much. Baba answers in Parent view with a status and a message.
- Synced in `custom["spid-<time>"]` and `custom["spia-<idea>-<time>"]`; every entry is a new key, so devices never overwrite each other. The text is also logged (type `space`, mission `ideas`) and lands in the sheet's `activity` tab. It is never stored in this repository.
