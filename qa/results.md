# Release verification

| Flow | Evidence |
| --- | --- |
| App startup | Chromium loaded the entry point with all seven navigation links and three meals on the selected day. |
| Meal plan and recipes | Checked 29 recipes and all 28 menu days. Chromium changed the ready-to-eat meal, opened the roasted edamame recipe, and doubled the ingredients. |
| Grocery checklist | Verified that a meal swap updates the computed grocery list and that checks persist. |
| Strength routine | Checked all seven workout dates, the two upper-body sessions, and the four-exercise maintenance session. Every scheduled lift has a movement model, source images, and a reference link. |
| Exercise viewer | Chromium checked that scrubbing the rep and rotating the camera changed the rendered image. Playback advanced the rep. The linked reference frames decoded and displayed. |
| Set log and rest | Recorded reps and load, started and dismissed rest, undid one set, and restored the remaining set in a fresh page. |
| Calendar | Opened the calendar from a workout, verified the date and completion, and returned to the workout. Checks also covered legacy snack marks, breakfast snapshots, month rollover, and leap day. |
| Profile and responsive layout | Saved optional profile values and verified calendar and workout views at a 390 px viewport. |
| Offline assets | Verified that the service worker lists all exercise images and versioned scripts under the GitHub Pages subdirectory. |
| iPhone acceptance | Full installation and touch behavior are for a physical iPhone check. |

## Repeat the checks

Run `node qa/check.cjs`. With Chromium and Playwright Core available, run `node qa/browser.cjs` to repeat the interaction tests and refresh the README screenshots. The browser test loads the authored scripts into Chromium and uses an isolated storage fixture. Set `PULSE_PLATES_CHROMIUM` and `PULSE_PLATES_PLAYWRIGHT` for custom executable and module paths.

## iPhone acceptance

1. Open the GitHub Pages app in Safari. Use **Share**, then **Add to Home Screen**. Enable **Open as Web App** if it appears.
2. Open a lifting day. Play one rep, drag the preview horizontally, and scrub the rep position. Open the form images.
3. Save a set and check the rest timer. Mark the workout done and open its calendar date.
4. Return to the meal plan and swap the ready-to-eat breakfast. Check the day’s protein and grocery list.
5. After an online load, use Airplane Mode and reopen the app to check the saved set and movement previews.
