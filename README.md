# Almuafy Design

A bilingual portfolio for graphic design, brand identity, and print design. Firebase Hosting serves the public site; Firebase Authentication and Cloud Firestore power the admin workspace. GitHub is the source repository only.

## Public site

- Responsive Bangla and English portfolio with a glass navigation bar, the supplied brand logo, and designer portrait.
- Published project gallery with category filters and a full-size project preview.
- Services, creative process, personal profile, and direct email, phone, WhatsApp, and social links.
- Local Bornomala and Inter fonts, configurable brand colors, and Android-friendly PWA installation.

## Admin workspace

- Email/password sign-in restricted to the configured site-owner Gmail and an approved Firebase admin UID.
- Create, update, publish, and remove portfolio items and notices.
- Manage designer name, profession, headline, slogan, biography, profile image URL, contact channels, social links, colors, public sections, maintenance mode, and footer content.
- Use the grouped settings panels and responsive sidebar navigation to move between dashboard sections.
- Firestore rules deny access by default; only the approved admin can change private content and settings.

New portfolio and service images are selected directly from the admin form, compressed in the browser to WebP (maximum 430 KB each), and stored on the matching Firestore document so they appear on the public site without a separate image host. Older HTTPS portfolio image links remain supported. Only upload images you have permission to publish. Firebase Storage requires the Blaze pay-as-you-go plan; this project keeps direct image input on the current Firestore setup and does not change billing.

## Hosting

The live site uses Firebase Hosting. GitHub Pages is not used for deployment. The project is linked to Firebase project `almuafy-design` through `.firebaserc`.

After signing into Firebase CLI in `F:\Almuafy-Design`, deploy the public site and Firestore rules with:

```powershell
firebase deploy --only hosting,firestore:rules --project almuafy-design
```

The Firebase Spark project has usage limits. Do not enable billing or switch to Blaze without authorization.

`firebase-config.js` contains public web-client configuration, not a service-account key. Never add service-account credentials, private keys, or passwords to the repository.

## Local development

Serve the project over HTTP (for example, with VS Code Live Server). ES modules and Firebase Authentication do not work reliably from `file://`.

The matching admin UID must be allowlisted in Firestore `admins`; manage that UID in Firebase Console. The website cannot grant itself admin access. Enter the password only in Firebase Authentication.

## Source

Repository: `https://github.com/AlmuafyDesign/almuafy-design`
