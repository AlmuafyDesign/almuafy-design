# Almuafy Design

An expandable Bangla and English design portfolio and browser tools platform. Firebase Hosting serves the public site. Firebase Authentication and Cloud Firestore connect the admin interface to notices and portfolio items. GitHub is the source repository only.

## Available now

- Responsive public page with the supplied Almuafy logo, banner, and portrait, plus light/dark mode.
- Bangla and English public interface. The tools section is waiting for the replacement list.
- Bornomala and Inter load from the supplied local TTF files in assets/fonts, avoiding external font CDN requests.
- Tool catalog and old processing code removed while awaiting the replacement tools list. The public tools area shows a temporary notice.
- Firebase admin email/password sign-in restricted to the site owner Gmail and the matching manually approved Firestore admin UID.
- Bilingual notices: create, list, publish/draft, and delete.
- Portfolio management: add, edit, publish/draft, feature, and delete portfolio items. Published items appear on the public page and can be filtered by category.
- Firestore rules deny access by default. Public visitors can read published notices, portfolio items, and the public settings document; only an approved admin can write content and website settings.

Portfolio images must currently be supplied as an HTTPS image URL. The Spark project does not use Firebase Storage. Do not enter an image link unless you have permission to use that image.

## Not finished yet

This is still an early platform release, not the complete project brief. The admin manages notices, portfolio items, and Firestore-backed website settings for branding, public colors, content visibility, contact details, and the public footer. User profiles, memberships/payments, resources, testimonials, and the replacement tools catalog remain to be built. There are no fake portfolio samples or fake analytics.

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

Only the site-owner Gmail configured in both `admin.js` and `firestore.rules` can access the admin workspace. The matching Firebase Authentication UID must also be listed in Firestore `admins`. Manage that UID allowlist directly in Firebase Console; the website cannot grant itself admin access. The password is entered only into Firebase Authentication and is never stored in the code repository.

## Source

Repository: `https://github.com/AlmuafyDesign/almuafy-design`
