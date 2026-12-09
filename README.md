# Almuafy Design

A bilingual, responsive design portfolio and browser tools platform for Almuafy Design. The first release includes a public site, twelve working browser-side tools, and a Firebase backed notice administration module.

## Current features

- Bangla and English interface with language preference saved in the browser.
- Light and dark themes, responsive navigation, portfolio showcase and contact links.
- Text counter, case converter, whitespace cleaner and text reverser.
- Image compressor, resizer and Base64 converter. Images are processed in the browser.
- HEX/RGB conversion, contrast ratio, CSS gradient and box shadow generators.
- Admin email/password sign-in and bilingual notice create, list and delete workflows.
- Public notice board reads published bilingual notices from Firestore when a local Firebase config is present.
- Firestore rules deny access by default and protect admin writes.

The portfolio art in this initial release is illustrative sample artwork. Replace it with supplied, authorized brand assets and real portfolio work before publishing as a finished portfolio. Font files and reference images were not present in the project folder; the first page currently uses Inter and Noto Sans Bengali web fonts.

## Firebase setup (Spark plan)

1. In Firebase Console, open the existing **Almuafy-Design** project. Keep it on the Spark plan; do not enable billing.
2. Register a Web app in Project settings if one is not already registered.
3. Copy `firebase-config.example.js` to `firebase-config.js`, then fill in the Web app config from Firebase Console. Firebase web config is public client configuration; do not put service account keys or private credentials in this file.
4. Enable **Authentication → Sign-in method → Email/Password**. Create your admin account in Authentication.
5. In Firestore, create an `admins` document whose document ID is the admin user's Authentication UID. Do this manually in the console. The app deliberately cannot grant itself admin access.
6. Publish `firestore.rules` in Firestore Rules. The rules use an admin document allowlist and deny all unspecified collections.
7. Serve the project from a local web server or GitHub Pages. ES modules and Firebase Auth do not work reliably from `file://`.

No Firebase Storage is used. Public content images in a future release should use optimized assets committed to the repository unless a free storage option is separately confirmed.

## Run locally

Use any static HTTP server, for example VS Code Live Server. Keep `firebase-config.js` local and untracked. The public tools work without Firebase; Firebase is currently used by `admin.html` for notices.

## Deploy with GitHub Pages

After pushing to GitHub, open repository **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save. Wait for the Pages deployment to complete and open the published URL. This is static hosting; the Firebase web config is needed for admin sign-in and Firestore.

## Scope and next work

This is a working first release foundation, not the full platform described in the project brief. Membership payments, user profiles, portfolio CMS, the full 50–60 tool library, SEO management, testimonials and resource management remain to be implemented. Do not advertise unavailable features as working.
