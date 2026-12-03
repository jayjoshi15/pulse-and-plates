# Pulse & Plates

Pulse & Plates is a vegetarian meal prep and strength training app for people who enjoy Indian food and want a practical weekly routine. Plan your meals, scale recipes, check off groceries, and track what you did each day.

![Pulse & Plates meal plan on desktop](screenshots/meal-plan.png)

## What you can do

- Rotate four high-protein vegetarian menus with 22 complete recipes, from paneer chilla to tamarind lobia chaat.
- Cook with ordinary ingredients, make thick dahi in a yogurt strainer, and crisp tofu in an air fryer or stir-fry.
- Follow a weekly lifting plan with two chest, back, and biceps sessions, one legs and core maintenance session, three walking days, and a recovery day.
- Read about optional creatine and ways to cover nutrients in a vegetarian diet, with links to NIH guidance.
- Mark meals and workouts done or missed on the calendar. Your profile, grocery checks, and calendar entries stay in your browser or installed web app.

![Upper-body gym routine with sets and exercise form](screenshots/gym-routine.png)

## Install on iPhone

The repository owner publishes the app from **Settings → Pages**. Set **Source** to **Deploy from a branch**, select **`main`** and **`/docs`**, then select **Save**. GitHub displays the site URL once deployment finishes. [GitHub Pages setup guide](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

Once GitHub Pages shows the deployment is live, open the app in Safari. Tap **Share**, then **Add to Home Screen**. If you see **Open as Web App**, turn it on, and tap **Add**. After the app has loaded online and installed its offline cache, you can open the core screens without an internet connection. [Pulse & Plates on GitHub Pages](https://jayjoshi15.github.io/pulse-and-plates/)

## Contribute

Recipe contributions, exercise descriptions, accessibility fixes, and iPhone testing are welcome. Open an issue with the change you’d like to make, or submit a pull request with the affected screen and steps to verify it.

The static app lives in `docs/`. Run `python3 -m http.server 3000 --directory docs` from the repository root and open `http://localhost:3000` for local development. GitHub Pages can publish `main` from `/docs` directly.

- Add recipes and update weekly rotations in `docs/data.js`. Include ingredient quantities, cooking steps, and serving information.
- Add exercise methods and weekly schedules in `docs/data.js`. Check the exercise cards and dated calendar entry together.
- Update versioned asset URLs and the cache version in `docs/sw.js` when changing offline assets.

Run `node qa/check.cjs` for the content and app-flow checks. See [QA notes](qa/results.md) for browser coverage and the iPhone acceptance steps.
