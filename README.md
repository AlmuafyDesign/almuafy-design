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
3. `firebase-config.js` contains the Firebase Web SDK public client config for this project. It is expected to be visible to website visitors; never put a service-account key or other private credential in frontend code.
4. **Authentication → Sign-in method → Email/Password** is enabled. Create the administrator user in Authentication, then create an `admins` document whose document ID exactly matches that user's Authentication UID. Do this manually in the Firebase Console. The app deliberately cannot grant itself admin access.
5. `firestore.rules` has been published in Firestore Rules. It uses an admin document allowlist, permits public reads of published notices, and denies all other collection access.
6. Serve the project from a local web server or GitHub Pages. ES modules and Firebase Auth do not work reliably from `file://`.

No Firebase Storage is used. Public content images in a future release should use optimized assets committed to the repository unless a free storage option is separately confirmed.

## Run locally

Use any static HTTP server, for example VS Code Live Server. The Firebase Web SDK config is public client configuration in `firebase-config.js`; the public tools run in the browser and the notice board/admin use Firebase Authentication and Firestore.

## Deploy with GitHub Pages

After pushing to GitHub, open repository **Settings → Pages**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save. Wait for the Pages deployment to complete and open the published URL. This is static hosting; the Firebase web config is needed for admin sign-in and Firestore.

## Scope and next work

This is a working first release foundation, not the full platform described in the project brief. Membership payments, user profiles, portfolio CMS, the full 50–60 tool library, SEO management, testimonials and resource management remain to be implemented. Do not advertise unavailable features as working.
