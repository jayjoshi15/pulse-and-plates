# Release verification

| Flow | Evidence |
| --- | --- |
| App startup | Reproduced the former blank screen in Chromium. The browser rejected a declaration named `top` before any tabs could render. The corrected build renders the navigation and the four meals for the selected day. |
| Meal plan and recipes | All 28 menu days and 22 recipes passed data checks. Chromium verified changing weeks and days, recipe search, and scaling serving quantities. |
| Grocery checklist | Chromium verified changing the list length and checking ingredients. Programmatic checks verified saved grocery entries at a fresh initialization. |
| Strength routine | Checked all seven schedule days and referenced exercises. Chromium verified the Monday chest session, Wednesday maintenance session, Friday back and biceps session, and expandable form cues. |
| Supplement guide | Verified access from the gym and the main navigation at mobile width. Checked that creatine guidance and nutrient references render. |
| Calendar | Marked a meal done and a workout missed, restored the saved values in a fresh Chromium page, and cleared a status. Programmatic checks covered month rollover and leap day. |
| Profile and responsive layout | Saved optional profile values in Chromium and verified the calendar at a 390 px viewport. The published files contain only generic examples. |
| iPhone acceptance | The standalone web app manifest and Apple touch icon are provided. The manual steps below are for a physical iPhone. |

## Repeat the checks

Run `node qa/check.cjs` from the repository root. With Chromium and Playwright Core available, run `node qa/browser.cjs` to repeat the browser interactions and refresh the README images. The browser check loads the authored files into a real Chromium document and supplies a small storage fixture so it can test a return visit without recording data in a personal browser. Set `PULSE_PLATES_CHROMIUM` and `PULSE_PLATES_PLAYWRIGHT` for custom executable and module paths.

## iPhone acceptance steps

1. Open the published app in Safari and verify the meal plan, recipes, workout, and calendar open.
2. Use **Share**, **Add to Home Screen**, and **Add**. Enable **Open as Web App** if offered.
3. Open Pulse & Plates from the new icon. Mark an item done, close the app, then reopen and verify that the mark persists.
4. After the first online load, turn on Airplane Mode and reopen the app. Check that a recipe and the gym schedule still open from the installed cache.
