# Yes Foods

A food app for two phones: swipe to sort foods, a quick quiz for mealtime suggestions, store-sorted shopping lists.

## Setup (once)

1. **Firebase project**: console.firebase.google.com → Add project (Analytics off is fine).
2. **Anonymous sign-in**: Build → Authentication → Get started → Sign-in method → Anonymous → Enable.
3. **Database**: Build → Firestore Database → Create database (production mode). Then Rules → paste:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /families/{fam}/{rest=**} {
      allow read, write: if request.auth != null && fam.size() >= 12;
    }
  }
}
```

4. **Web app config**: Project settings → Your apps → Web (</>) → register → copy the `firebaseConfig` object into `config.js`:

```js
window.YESFOODS_FIREBASE = { apiKey: "...", authDomain: "...", projectId: "...", appId: "..." };
```

The web config is meant to be public. The list stays private because each household's data sits under a long random code in its own link, and nothing personal is stored in this repo.

## Using it

- Open the site; it makes a private link (`?f=...`). Kitchen → **Phones and backup** → **Copy** gives the link to open on the second phone.
- Package pictures for the starter cards are in `img/` (from Open Food Facts, CC BY-SA).
