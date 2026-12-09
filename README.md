# Almuafy Design

An expandable bilingual design portfolio and digital tools platform. GitHub is used only to store the source code. Firebase Hosting serves the live website, while Firebase Authentication and Cloud Firestore power the admin and published notices.

## Current release

- Responsive Bangla and English public page with light and dark themes.
- Twelve browser-side text, image and color tools.
- Firebase admin sign-in and bilingual notice publishing.
- Firestore rules deny access by default and limit admin operations to the manually approved admin list.

This is an early foundation, not the complete platform in the project brief. Membership and payment management, the larger tool library, full portfolio management, resources, testimonials, and the full reference-matched admin experience are still pending. No sample portfolio projects should be presented as real client work.

## Hosting and Firebase

The live site is deployed to Firebase Hosting. The GitHub repository stores source code only; do not enable GitHub Pages or GitHub Actions deployment.

The project is linked to the existing Firebase project `almuafy-design` using `.firebaserc` and `firebase.json`. Hosting is configured to publish the project root. Use Firebase CLI after signing in with the authorized Firebase account:

```powershell
firebase deploy --only hosting
```

Firebase Hosting is available on Spark within its free quotas: 10 GB stored content and 360 MB/day data transfer. Reaching Spark limits can stop new deployments or temporarily disable delivery until the quota resets. Do not upgrade to Blaze or enable billing.

The Firebase Web SDK config in `firebase-config.js` is public client configuration. It is not a service-account key. Firestore Security Rules protect database access; never add a service-account key or private credential to this repository.

## Firebase setup

1. Keep the existing project on the Spark plan.
2. Enable Email/Password under Authentication sign-in providers.
3. Create the admin user in Firebase Authentication and add its UID as an `admins` document in Firestore. Admin access is not self-granted from the website.
4. `firestore.rules` and `firestore.indexes.json` are the source-controlled Firestore configuration. Publish rule or index changes to the same Firebase project when those files change.
5. Serve locally over HTTP (for example, with VS Code Live Server); ES modules and Firebase Auth do not work reliably from `file://`.

## Source repository

The GitHub repository is `AlmuafyDesign/almuafy-design`. Commit source changes there, but keep live deployment on Firebase Hosting.

## Next development work

Follow the supplied visual references, including the dark teal sidebar, pale green page background, white rounded content panels, Bangla typography, and compact dashboard tables. The reference assets and locally supplied Bornomala font files should be added before claiming a finished visual match. Continue the platform in phases: reference-matched layout, portfolio management, remaining tools, resources, and memberships. Never advertise unfinished functions as available.
