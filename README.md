# Pulse & Plates

Pulse & Plates is a vegetarian meal prep and strength training app for people who enjoy Indian food and want a practical weekly routine. Plan your meals, scale recipes, check off groceries, and track what you did each day.

Five tabs keep each screen short: **Today**, **Meals** (Plan, Recipes and Groceries), **Gym**, **Progress** (Trends and Calendar) and **More** (Ask Claude, Supplements and Settings). How-to notes, portion details and longer guides stay folded until you open them.

<p>
  <img src="screenshots/today.png" alt="Today dashboard with meals, protein and activity progress in light mode" width="300">
  <img src="screenshots/today-dark.png" alt="Today view in dark mode" width="300">
</p>

## What you can do

- Open **Today** to check off meals, add-ons and workouts. See estimated protein from checked items and count active minutes from your check-ins.
- Log weight, waist, chest and both upper arms in a check-in. **Progress** compares measurements over 4 or 12 weeks and shows each lift's working sets, reps, best logged set and load × reps.
- See a progression hint based on your recent working sets. Add reps first, then use the smallest load step after two sessions with at least two top-of-range sets at the same load. The load field starts with your last weight.
- Rotate four high-protein vegetarian menus with one ready-to-eat meal and two cooked meals each day. Swap breakfast to update the day's nutrition totals and the grocery list.
- Add an optional measured top-up of nuts, fruit or milk when you want to hold your weight steady, and replace the generic dahi, paneer, tofu, milk and roasted edamame values with the ones on your own labels.
- Log calories eaten and your total daily burn on the Progress calendar. Compare completed days and see which meal add-on brings a planned day closest to your recent average burn. Use your weight trend to guide portion changes.
- Cook with ordinary ingredients, make thick dahi in a yogurt strainer, and crisp tofu in an air fryer or stir-fry.
- Tap **Start today** on Today to begin the 12-week plan on your device’s date. If you start Tuesday and have yet to log Monday’s workout, Upper A lands on that Tuesday. The regular schedule puts cable triceps pushdowns in Monday’s Upper A, dumbbell lateral raises in Friday’s Upper B, and legs and core maintenance on Wednesday.
- Record reps and load for each lift and time your rest between sets. Open **How to do it** on a lift to play, scrub and rotate a 3D movement preview and see illustrated form references. The rest timer shows a ring, can add 15 seconds and chimes when rest ends.
- Read about optional creatine and ways to cover nutrients in a vegetarian diet, with links to NIH guidance.
- Open the matching workout from a date on the calendar. Your profile, meal swaps, grocery checks, set logs, and calendar entries stay in your browser or installed web app. Save a backup file from Settings and restore it on another device or browser.
- Open **Ask Claude** from More to share a summary of your recent records with the Claude app you already use. Preview the summary first, choose 7, 14 or 28 days, then share it or copy it. You can also write a change request for Claude Code to make in this repository. Nothing leaves your device until you tap **Share** or **Copy**, and the app uses no API key.
- Use it like an iPhone app: a floating tab bar, light and dark appearance that follows your device, and system fonts instead of downloaded ones, so every screen works offline.

![Pulse & Plates meal plan on desktop](screenshots/meal-plan.png)

![Upper-body gym routine with sets and exercise form](screenshots/gym-routine.png)

## Install on iPhone

The repository owner publishes the app from **Settings → Pages**. Set **Source** to **Deploy from a branch**, select **`main`** and **`/docs`**, then select **Save**. GitHub displays the site URL once deployment finishes. [GitHub Pages setup guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

Once GitHub Pages shows the deployment is live, open the app in Safari. Tap **Share**, then **Add to Home Screen**. If you see **Open as Web App**, turn it on, and tap **Add**. After the app has loaded online and installed its offline cache, you can open the core screens without an internet connection. [Pulse & Plates on GitHub Pages](https://jayjoshi15.github.io/pulse-and-plates/)

## Contribute

Recipe contributions, exercise descriptions, accessibility fixes, and iPhone testing are welcome. Open an issue with the change you’d like to make, or submit a pull request with the affected screen and steps to verify it.

The static app lives in `docs/`. Run `python3 -m http.server 3000 --directory docs` from the repository root and open `http://localhost:3000` for local development. GitHub Pages can publish `main` from `/docs` directly.

- Add recipes and update weekly rotations in `docs/data.js`. Include ingredient quantities, cooking steps, and serving information.
- Add exercise methods and weekly schedules in `docs/training.js`. Keep 3D movement previews in `docs/motion.js` and check the exercise cards and dated calendar entry together.
- When you change an offline asset, bump `version` in `docs/sw.js` and the matching `?v=` query strings in `docs/index.html`. `node qa/check.cjs` fails if they differ.

The 3D previews illustrate each movement path. The exercise cards link to form guides and include separate credited reference images. [Exercise image credits](docs/assets/exercises/CREDITS.md)

Run `node qa/check.cjs` for the content and app-flow checks. `node qa/browser.cjs` repeats the interactions in Chromium, and `node qa/pages.cjs` serves `docs/` at the GitHub Pages path to check the service worker, offline use and backup restore. `node qa/upgrade.cjs` installs the build from `origin/main`, saves records with it, then deploys your working tree at the same address and checks that every record survives. See [QA notes](qa/results.md) for browser coverage and the iPhone acceptance steps.
