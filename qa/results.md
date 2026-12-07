# Release verification

| Flow | Evidence |
| --- | --- |
| App startup | A fresh load with empty storage over HTTP at `/pulse-and-plates/` opened Today with three rings, three meals and the workout, the tab bar and no page errors. The page made no requests to other hosts. |
| Today | Ticking breakfast filled the meals ring and kept focus on the toggle. Protein counts only meals marked done, against 1.6 g/kg of the latest check-in weight or profile weight, or the day's planned protein when no weight is saved. Active minutes use the check-in, or the shortest planned session length when a workout is marked done. Tiles opened the workout, the check-in fields, yesterday's calendar date and the grocery list. |
| Daily check-in | Rejected a single blood pressure number, a top number below the bottom number, fractional minutes and out-of-range values. A saved check-in survived reload, backup and restore, showed on its calendar date and fed the weight, blood pressure and minutes charts. Invalid check-ins in a backup were rejected before any record changed. |
| Blood pressure limits | Readings are labelled with the AHA ranges as a range for one reading. Above 160/100 the lifting day shows a skip-lifting warning, above 180/110 every day shows a skip-exercise warning, and a reading above 180/120 adds the recheck and emergency guidance. |
| Weight trend | Seven-day averages compared with the previous seven days lead the portion advice. A change under 0.25 kg reads as steady. The wearable-burn comparison stays, with a note that wrist devices can misjudge burn by 20% or more. |
| Progression hints | Each lift shows the last session's sets and the next step: add reps, repeat a top-of-range session once more, or make the smallest load increase after two top-of-range sessions at the same load. The load field starts at the last load. |
| Charts | Each chart has one y-axis, 2 px lines, ringed end dots, a pointer and keyboard readout, and a table view. Ring and chart series colours passed colour-vision separation and contrast checks in light and dark mode. |
| Meal plan and recipes | Checked 31 recipes: 3 ready-to-eat breakfasts, 2 optional add-ons and the cooked meals. Checked all 28 menu days. The default Monday totals 1,958 kcal, 119 g protein and 344 mg sodium before added salt. Swapping breakfast and choosing an add-on update the totals. |
| Food label values | Replacing the paneer values with 280 kcal and 18 g protein per 100 g changes the Monday lunch to 781 kcal and 39 g protein. Restoring the generic values returns it to 716 kcal and 42 g. |
| Grocery checklist | A meal swap and the daily add-on update the computed list. The strained dahi line shows the approximate curd needed. Checks persist. |
| Strength routine | Checked all seven workout dates. Monday's six prescribed lifts include cable triceps pushdowns, Wednesday has four maintenance lifts, and Friday's six prescribed lifts include dumbbell lateral raises. Starting the program in App settings sets week 1 independently of the menu rotation. The counter reaches week 12 on day 84. Each prescribed lift has a movement model, credited images and a reference link. |
| Exercise viewer | In Chromium, scrubbing and rotating changed the rendered image for the press, pushdown and lateral raise. Playback advanced the rep. The linked reference frames decoded. |
| Set log and rest | Recorded reps and load, started rest, added 15 seconds, dismissed rest, undid one set, and restored the remaining set in a fresh page. The timer chimes when rest ends and vibrates where the device supports it. |
| Calendar | Opened the calendar from a workout, verified the date and completion, and returned to the workout. Checks also covered legacy snack marks, breakfast snapshots, month rollover and leap day. |
| Calorie balance | Saved actual intake and daily total burn. A 2,100 kcal intake against a 2,200 kcal burn shows a 100 kcal gap. The seven-day comparison excludes today's partial reading. The plan changes from 1,958 to 2,199 kcal when the nuts and banana are selected. Calorie data survived backup and restore, and a log saved offline persisted after reload. |
| Date rollover | An installed app that resumes on a later day moves Today, the selected calendar date and the menu day forward. |
| Backup and restore | Exported a backup with profile, calendar and set records. Rejected invalid nested values before changing storage. A simulated quota error preserved the existing records. A valid restore updated both open tabs, kept an unrelated storage key and supported later program-date saves. |
| Upgrade and offline use | `qa/upgrade.cjs` installed the published build (`origin/main`, cache 7), saved records in older shapes and logged a set through its interface, then deployed this build at the same address. Every stored record was byte-for-byte unchanged, cache 7 was replaced by cache 8, the legacy four-meal entry, label values, add-on, set history and program week displayed correctly, and the app reopened offline. `qa/check.cjs` confirms that the `?v=` values in `index.html` match the service worker version. |
| Responsive layout | All nine views fit 320, 375, 390, 430 and 820 px Chromium viewports, checked in both light and dark mode. Phones get a floating tab bar with Today, Meals, Gym, Calendar and More. Wider screens keep the sidebar. Inputs use 16 px text so iPhone Safari doesn't zoom into them. |
| iPhone acceptance | A physical iPhone is needed to verify Home Screen installation, touch behavior, the rest chime and the **Save to Files** share action. |

## Repeat the checks

Run `node qa/check.cjs`. With Chromium and Playwright Core available, run `node qa/browser.cjs` to repeat the interaction tests and refresh the README screenshots. That test loads the authored scripts into Chromium with an isolated storage fixture. Run `node qa/pages.cjs` to serve `docs/` at the GitHub Pages path and test the service worker, offline use and backup restore with real browser storage. Run `node qa/upgrade.cjs` to upgrade from the build on `origin/main` (or pass another git ref) and check that saved records survive. Set `PULSE_PLATES_CHROMIUM` and `PULSE_PLATES_PLAYWRIGHT` for custom executable and module paths.

## iPhone acceptance

1. Open the GitHub Pages app in Safari. Use **Share**, then **Add to Home Screen**. Enable **Open as Web App** if it appears.
2. On Today, tick a meal and watch the rings fill. Save a check-in and tap each tile. Switch the iPhone between Light and Dark appearance and check both.
3. Open a lifting day. Play one rep, drag the preview horizontally and scrub the rep position. Open the form images.
4. Save a set and check the rest timer. With the ringer on, the chime should sound when rest ends. Mark the workout done and open its calendar date.
5. Return to the meal plan, swap the ready-to-eat breakfast and choose an add-on. Check the day's protein and the grocery list.
6. In App settings, save a backup and confirm the share sheet offers **Save to Files**.
7. After an online load, turn on Airplane Mode and reopen the app. Check the saved set, the movement previews and the form images.
8. Leave the app in the background overnight, reopen it and check that Today shows the new date.
