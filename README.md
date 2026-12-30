# Upward

Love God. Love yourself. Love others. A calm, simple goal-setting app for individuals and couples.

Upward is one web page (`index.html`). It needs no server or build step, and each person's answers are saved in their own browser on their own device.

## Put it online with GitHub Pages

1. Upload every file in this folder to a GitHub repository (for example `rooted`).
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)`, and save.
4. After a minute, the app is live at `https://YOUR-USERNAME.github.io/rooted/`.

## Add it to a phone's home screen

- **iPhone:** open the link in Safari, tap **Share**, then **Add to Home Screen**.
- **Android:** open the link in Chrome, tap **⋮**, then **Add to Home screen** (or **Install app**).

Each device keeps its own data. Inside the app, **My why → Back up or move your data** copies a backup that can be restored on another device. On iPhone, the home screen app keeps its data separate from Safari, so start from the home screen icon.

## Apple Calendar (optional, smoother on iPhone)

Without this step, "Add to Apple Calendar" downloads a calendar file, which works on most devices. To make iPhones jump straight to the Add to Calendar screen:

1. In Supabase, deploy `supabase/functions/upward-calendar` with **JWT verification turned off**. The function only builds a calendar file from the link and saves nothing.
   - CLI: `supabase functions deploy upward-calendar --no-verify-jwt`
2. Copy the function's URL, for example `https://YOUR-PROJECT.supabase.co/functions/v1/upward-calendar`.
3. In `index.html`, find `const ICS_URL='';` and paste the URL between the quotes.
4. Commit the change. GitHub Pages updates in about a minute.

## Disclaimer

Upward is educational only and is not therapy, counseling, medical, legal or financial advice. See the full disclaimer in the app under **My why**.
