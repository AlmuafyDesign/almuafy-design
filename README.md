# Almuafy Design

An expandable Bangla and English design portfolio and browser tools platform. Firebase Hosting serves the public site. Firebase Authentication and Cloud Firestore connect the admin interface to notices and portfolio items. GitHub is the source repository only.

## Available now

- Responsive public page with the supplied Almuafy logo, banner, and portrait, plus light/dark mode.
- Bangla and English public interface and tool labels.
- Bornomala Regular/Bold through the Bangla Web Fonts hosted stylesheet, and Inter through Google Fonts. The Bornomala files were not present in the project assets, so the project links to the font provider rather than publishing copies of the font files.
- Twelve working browser tools for text, image, and color tasks. Image processing runs in the browser.
- Firebase admin email/password sign-in with the manually approved Firestore admin allowlist.
- Bilingual notices: create, list, publish/draft, and delete.
- Portfolio management: add, edit, publish/draft, feature, and delete portfolio items. Published items appear on the public page and can be filtered by category.
- Firestore rules deny access by default. Public visitors can read published notices and portfolio items; only an approved admin can write them.

Portfolio images must currently be supplied as an HTTPS image URL. The Spark project does not use Firebase Storage. Do not enter an image link unless you have permission to use that image.

## Not finished yet

This is still an early platform release, not the complete project brief. The admin currently manages notices and portfolio items. The larger admin modules, user profiles, membership requests/payments, resources, testimonials, settings, and most of the requested 50–60 tools remain to be built. There are no fake portfolio samples or fake analytics.

## Hosting

The live app is on Firebase Hosting. GitHub Pages has been unpublished and its source disabled. Keep the repository as source code; do not enable GitHub Pages or an automatic GitHub deployment workflow.

The project is linked to Firebase project `almuafy-design` through `.firebaserc`. After signing into Firebase CLI in `F:\Almuafy-Design`, publish the current site and Firestore rules with:

```powershell
firebase deploy --only hosting,firestore:rules --project almuafy-design
```

Firebase Hosting's Spark allowance currently includes 10 GB stored content and 360 MB/day data transfer. Reaching a Spark limit can stop deployments or temporarily disable site delivery until the quota resets. Do not enable billing or switch to Blaze.

`firebase-config.js` contains public web client configuration. It is not a service-account key. Never add service-account credentials, private keys, or passwords to this repository.

## Local development

Serve the project over HTTP (for example, with VS Code Live Server). ES modules and Firebase Authentication do not work reliably from `file://`.

The Firebase Authentication user must be listed in Firestore `admins` with a document ID matching that user's Auth UID. Manage that allowlist directly in Firebase Console; the website cannot grant itself admin access.

## Source

Repository: `https://github.com/AlmuafyDesign/almuafy-design`
