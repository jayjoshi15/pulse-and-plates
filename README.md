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
- Choose a goal in **Settings**. **Hold weight steady** keeps the full portions and lets you add a measured top-up of nuts, fruit or milk. **Lean out** trims the cooked quinoa, rice and oil, adds a jeera dahi protein bowl, raises the protein target to about 1.9 g per kg, and aims for about 500 kcal below your recent daily burn, which is roughly 0.5 kg a week.
- Replace the generic dahi, paneer, tofu, milk and roasted edamame values with the ones on your own labels.
- Log calories eaten and your total daily burn on the Progress calendar. Compare completed days and see which add-on brings a planned day closest to your goal's calorie target. Use your weight trend to guide portion changes.
- Cook with ordinary ingredients, make thick dahi in a yogurt strainer, and crisp tofu in an air fryer or stir-fry.
- Tap **Start today** on Today, or **Start week 1 today** in Settings, to begin the program on your device’s date. The program is ongoing: the week count keeps going and prompts a progress review every 12 weeks. If you start on a Tuesday and haven’t logged Monday’s workout, Upper A moves to that Tuesday and Wednesday keeps its arm sets light.
- Train three days a week. Monday’s Upper A focuses on chest and arms, adds push-ups and ends with lying leg raises. Wednesday covers legs, arms and abs: two steady leg sets, overhead triceps extensions, cable curls, lateral raises and weighted crunches. Friday’s Upper B starts with assisted pull-ups, focuses on back and shoulders and adds rear delt flies. Weeks 1 and 2 use two sets per lift; from week 3 most upper-body lifts use three. If week 1 felt easy, choose **Full sets start: Week 2** in Settings.
- Build up to pull-ups with an assisted machine or a band. The goal starts at 3–4 reps per set and rises by 1–2 reps each week from your last session. At 10 reps on every set, use less assistance and start again at 3–4. Log the assistance in the load field; Progress shows less assistance as the stronger set. Do push-ups on a bench until 15 clean reps feel steady, then lower the support.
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
