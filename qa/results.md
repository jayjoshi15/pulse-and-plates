# Release verification

| Flow | Evidence |
| --- | --- |
| App startup | A fresh load with empty storage over HTTP at `/pulse-and-plates/` opened Today with progress meters, three meals and the workout. The page reported zero script errors and made no requests to other hosts. |
| Today | Ticking breakfast updated meal and protein progress and kept focus on the toggle. Checking a nuts and banana add-on added 6 g to estimated protein. The activity meter counted logged minutes only. Tiles opened the workout, check-in fields, yesterday's calendar date and grocery list. |
| Daily check-in | Rejected incomplete readings, fractional minutes and out-of-range values. Saved measurements survived reload, backup and restore, and appeared on the calendar date. Invalid check-ins in a backup were rejected before any record changed. |
| Progress | Verified 4- and 12-week comparisons for waist, chest and each upper arm, including changes from the first reading in the selected range. Changed the selected lift, read the best logged set and verified that 14 kg × 9 reps displays 126 kg × reps of volume. The measurement button opened and focused the check-in. |
| Blood pressure limits | Readings are labelled with the AHA ranges as a range for one reading. Above 160/100 the lifting day shows a skip-lifting warning, above 180/110 every day shows a skip-exercise warning, and a reading above 180/120 adds the recheck and emergency guidance. |
| Weight trend | Seven-day averages compared with the previous seven days guide the portion advice. A change under 0.25 kg reads as steady. The app identifies wearable calorie burn as an estimate. |
| Progression hints | Two sessions with at least two top-of-range sets at the same load can suggest the smallest increase. Single-set and mixed-load histories never trigger that suggestion. Wednesday keeps a steady-load maintenance hint. The load field starts at the last load. |
| Charts | Verified pointer and keyboard readouts, table values and date ranges. Expanded progress tables fit the narrow 320 px layout. |
| Meal plan and recipes | Checked 31 recipes: 3 ready-to-eat breakfasts, 2 optional add-ons and the cooked meals. Checked all 28 menu days. The default Monday totals 1,958 kcal, 119 g protein and 344 mg sodium before added salt. Swapping breakfast and choosing an add-on update the totals. |
| Food label values | Replacing the paneer values with 280 kcal and 18 g protein per 100 g changes the Monday lunch to 781 kcal and 39 g protein. Restoring the generic values returns it to 716 kcal and 42 g. |
| Grocery checklist | A meal swap and the daily add-on update the computed list. The strained dahi line shows the approximate curd needed. Checks persist. |
| Strength routine | Checked all seven workout dates. Monday's six prescribed lifts include cable triceps pushdowns, Wednesday has four maintenance lifts, and Friday's six prescribed lifts include dumbbell lateral raises. Starting the program in App settings sets week 1 independently of the menu rotation. The counter reaches week 12 on day 84. Each prescribed lift has a movement model, credited images and a reference link. |
| Starting today | Opened Today on a simulated Tuesday, December 8 and tapped **Start today**. Upper A opened on Dec 8, its set and completion saved to that date, and Settings displayed the exact start date. The following Monday begins week 2. Tuesday retains its walk when Monday's workout has been logged. |
| Exercise viewer | In Chromium, scrubbing and rotating changed the rendered image for the press, pushdown and lateral raise. Playback advanced the rep. The linked reference frames decoded. |
| Set log and rest | Recorded reps and load, started rest, added 15 seconds, dismissed rest, undid one set, and restored the remaining set in a fresh page. The timer chimes when rest ends and vibrates where the device supports it. |
| Calendar | Opened the calendar from a workout, verified the date and completion, and returned to the workout. Checks also covered legacy snack marks, breakfast snapshots, month rollover and leap day. |
| Calorie balance | Saved actual intake and daily total burn. A 2,100 kcal intake against a 2,200 kcal burn shows a 100 kcal gap. The seven-day comparison excludes today's partial reading. The plan changes from 1,958 to 2,199 kcal when the nuts and banana are selected. Calorie data survived backup and restore, and a log saved offline persisted after reload. |
| Date rollover | An installed app that resumes on a later day moves Today, the selected calendar date and the menu day forward. |
| Backup and restore | Exported a backup with profile, calendar and set records. Rejected invalid nested values before changing storage. A simulated quota error preserved the existing records. A valid restore updated both open tabs, kept an unrelated storage key and supported later program-date saves. |
| Upgrade and offline use | Upgraded from `4e4912e` (cache 9) and `151d690` (cache 10) to cache 11. The browser retained all stored records, including the old program start date format, legacy meal marks, check-ins and workout sets. The app reopened offline. `qa/check.cjs` verifies that the asset versions match the service worker. |
| Ask Claude | The summary covers only the selected 7, 14 or 28 days. Verified weight, measurement and blood-pressure lines, meal, workout and minute counts, completed-day calories and the latest sets for each lift, including an empty-record summary. The preview matches the shared text exactly. Without a share sheet, **Share** copies instead. Cancelling the share sheet and a failed copy show a message. The page makes no network requests, escapes the change request text and keeps it through a re-render. |
| Responsive layout | Checked all eleven views at 320, 375, 390, 430, 820 and 1280 px in light and dark Chromium. Phones use the floating tab bar and wider screens use the sidebar. |
| iPhone acceptance | A physical iPhone is needed to verify Home Screen installation, touch behavior, the rest chime and the **Save to Files** share action. |

## Repeat the checks

Run `node qa/check.cjs`. With Chromium and Playwright Core available, run `node qa/browser.cjs` to repeat the interaction tests and refresh the README screenshots. That test loads the authored scripts into Chromium with an isolated storage fixture. Run `node qa/pages.cjs` to serve `docs/` at the GitHub Pages path and test the service worker, offline use and backup restore with real browser storage. Run `node qa/upgrade.cjs` to upgrade from the build on `origin/main` (or pass another git ref) and check that saved records survive. Set `PULSE_PLATES_CHROMIUM` and `PULSE_PLATES_PLAYWRIGHT` for custom executable and module paths.

## iPhone acceptance

1. Open the GitHub Pages app in Safari. Use **Share**, then **Add to Home Screen**. Enable **Open as Web App** if it appears.
2. On Today, tick a meal and check the progress meters. Save a check-in with measurements, open **Progress**, and switch between the 4- and 12-week views. Switch iPhone appearance between Light and Dark.
3. Open a lifting day. Play one rep, drag the preview horizontally and scrub the rep position. Open the form images.
4. Save a set and check the rest timer. With the ringer on, the chime should sound when rest ends. Mark the workout done and open its calendar date.
5. Return to the meal plan, swap the ready-to-eat breakfast and choose an add-on. Check the day's protein and the grocery list.
6. In App settings, save a backup and confirm the share sheet offers **Save to Files**.
7. Open **More → Ask Claude**, tap **Share with Claude** and confirm the share sheet lists the Claude app. Paste a copied summary into a new chat.
8. After an online load, turn on Airplane Mode and reopen the app. Check the saved set, the movement previews and the form images.
9. Leave the app in the background overnight, reopen it and check that Today shows the new date.
