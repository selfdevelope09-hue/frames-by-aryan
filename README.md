# Frames by Aryan

A responsive videography portfolio and Firebase-backed project enquiry inbox for a Pune-based videographer.

## Portfolio videos

The ten supplied clips are encoded at 720p under `assets/videos/`; their poster frames are in `assets/posters/`. The page loads videos on demand so the gallery does not download all clips before playback.

## Run the website locally

The site uses JavaScript modules, so serve this directory over HTTP rather than opening `index.html` directly:

```sh
python3 -m http.server 8000
```

Then open `http://localhost:8000`.

## Connect Firebase

1. Create a Firebase project and register a Web app.
2. Enable **Authentication → Email/Password** and create Aryan's admin account.
3. Create a Cloud Firestore database.
4. Copy the Firebase Web app configuration fields (`apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`) into `firebase-config.js`. Firebase web configuration is public; do not put private service-account credentials in this file.
5. Publish the included Firestore rules with `firebase deploy --only firestore:rules` (or paste `firestore.rules` into the Firebase Console).
6. In Firestore Console, create a document in the `admins` collection whose document ID is the admin user's Firebase Authentication UID. The document may be empty. Only that user can read their own admin record; clients cannot add or change admin records.
7. Select the Firebase project with `firebase use --add`, then deploy the site with Firebase Hosting (`firebase deploy --only hosting`).

Public visitors can submit validated enquiries but cannot read or modify submissions. Admins can sign in at `/admin.html`, view enquiries and mark them as contacted. Firestore rules enforce those permissions; hiding the admin page is not used as access control.

Until Firebase is configured, the enquiry form and admin sign-in stay inactive. Use the WhatsApp and email links as contact options in the meantime.

## Before launch

- Replace the moodboard photography in `index.html` with Aryan's own approved work. Current images are illustrative stock photos and do not claim to be client projects.
- Update Firebase config, publish the Firestore rules, and verify admin access with the intended account.
- Test a real enquiry from a separate browser/device and confirm it is visible only to the configured admin.
- Connect Aryan's real social profile links and add a privacy notice appropriate to the deployed site.
