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

1. The Firebase project `frame-by-aryan`, Web app config and Cloud Firestore database are already connected.
2. Enable **Authentication → Email/Password** and create Aryan's admin account.
3. Keep the Firebase Web app configuration in `firebase-config.js`. Firebase web configuration is public; do not put private service-account credentials in this file.
4. Publish the included Firestore rules with `firebase deploy --only firestore:rules` (or paste `firestore.rules` into the Firebase Console).
5. In Firestore Console, create a document in the `admins` collection whose document ID is the admin user's Firebase Authentication UID. The document may be empty. Only that user can read their own admin record; clients cannot add or change admin records.
6. The default Firebase project is set in `.firebaserc`. Deploy the rules and site with `firebase deploy`.

Public visitors can submit validated enquiries but cannot read or modify submissions. Admins can sign in at `/admin.html`, view enquiries and mark them as contacted. Firestore rules enforce those permissions; hiding the admin page is not used as access control.

The Web app config is connected, but the enquiry form and admin portal will not work until Email/Password Authentication is enabled, the Firestore rules are published, and the admin UID document is created. Use the WhatsApp and email links as contact options until those steps are complete.

## Use `aryan.stadiumconnect.in`

In the Firebase Console for `frame-by-aryan`, open **Hosting → Add custom domain** and enter `aryan.stadiumconnect.in`. Firebase will provide a verification TXT record and the DNS records to route that hostname. Add only the records Firebase specifies for `aryan`; leave the existing root (`@`) and `www` records for `stadiumconnect.in` unchanged. After Firebase verifies the domain and provisions SSL, deploy this site with `firebase deploy`.

## Before launch

- Replace the moodboard photography in `index.html` with Aryan's own approved work. Current images are illustrative stock photos and do not claim to be client projects.
- Publish the Firestore rules and verify admin access with the intended account.
- Test a real enquiry from a separate browser/device and confirm it is visible only to the configured admin.
- Connect Aryan's real social profile links and add a privacy notice appropriate to the deployed site.
