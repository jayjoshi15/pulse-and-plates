# Release verification

| Flow | Evidence |
| --- | --- |
| App startup | A fresh load with empty storage over HTTP at `/pulse-and-plates/` rendered the meal plan with three meals and no page errors. This guards against the earlier logo-only startup bug. |
| Meal plan and recipes | Checked 31 recipes: 3 ready-to-eat breakfasts, 2 optional add-ons and the cooked meals. Checked all 28 menu days. The default Monday totals 1,958 kcal, 119 g protein and 344 mg sodium before added salt. Swapping breakfast and choosing an add-on update the totals. |
| Food label values | Replacing the paneer values with 280 kcal and 18 g protein per 100 g changes the Monday lunch to 781 kcal and 39 g protein. Restoring the generic values returns it to 716 kcal and 42 g. |
| Grocery checklist | A meal swap and the daily add-on update the computed list. The strained dahi line shows the approximate curd needed. Checks persist. |
| Strength routine | Checked all seven workout dates. Monday's six prescribed lifts include cable triceps pushdowns, Wednesday has four maintenance lifts, and Friday's six prescribed lifts include dumbbell lateral raises. Starting the program in App settings sets week 1 independently of the menu rotation. The counter reaches week 12 on day 84. Each prescribed lift has a movement model, credited images and a reference link. |
| Exercise viewer | In Chromium, scrubbing and rotating changed the rendered image for the press, pushdown and lateral raise. Playback advanced the rep. The linked reference frames decoded. |
| Set log and rest | Recorded reps and load, started and dismissed rest, undid one set, and restored the remaining set in a fresh page. |
| Calendar | Opened the calendar from a workout, verified the date and completion, and returned to the workout. Checks also covered legacy snack marks, breakfast snapshots, month rollover and leap day. |
| Calorie balance | Saved actual intake and daily total burn. A 2,100 kcal intake against a 2,200 kcal burn shows a 100 kcal gap. The seven-day comparison excludes today's partial reading. The plan changes from 1,958 to 2,199 kcal when the nuts and banana are selected. Calorie data survived backup and restore, and a log saved offline persisted after reload. |
| Date rollover | An installed app that resumes on a later day moves Today, the selected calendar date and the menu day forward. |
| Backup and restore | Exported a backup with profile, calendar and set records. Rejected invalid nested values before changing storage. A simulated quota error preserved the existing records. A valid restore updated both open tabs, kept an unrelated storage key and supported later program-date saves. |
| Upgrade and offline use | Upgraded a local replica of the previously published GitHub Pages build. Profile, calendar and set records survived. The app replaced its cache and reopened offline with images for all three lifting days. `qa/check.cjs` confirms that the `?v=` values in `index.html` match the service worker version. |
| Responsive layout | All seven views fit 320, 375, 390 and 430 px Chromium viewports. |
| iPhone acceptance | A physical iPhone is needed to verify Home Screen installation, touch behavior and the **Save to Files** share action. |

## Repeat the checks

Run `node qa/check.cjs`. With Chromium and Playwright Core available, run `node qa/browser.cjs` to repeat the interaction tests and refresh the README screenshots. That test loads the authored scripts into Chromium with an isolated storage fixture. Run `node qa/pages.cjs` to serve `docs/` at the GitHub Pages path and test the service worker, offline use and backup restore with real browser storage. Set `PULSE_PLATES_CHROMIUM` and `PULSE_PLATES_PLAYWRIGHT` for custom executable and module paths.

## iPhone acceptance

1. Open the GitHub Pages app in Safari. Use **Share**, then **Add to Home Screen**. Enable **Open as Web App** if it appears.
2. Open a lifting day. Play one rep, drag the preview horizontally and scrub the rep position. Open the form images.
3. Save a set and check the rest timer. Mark the workout done and open its calendar date.
4. Return to the meal plan, swap the ready-to-eat breakfast and choose an add-on. Check the day's protein and the grocery list.
5. In App settings, save a backup and confirm the share sheet offers **Save to Files**.
6. After an online load, turn on Airplane Mode and reopen the app. Check the saved set, the movement previews and the form images.
7. Leave the app in the background overnight, reopen it and tap **Today** on the gym and calendar views.
