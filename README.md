# PinkyPant Shop

An online store for shoes and fashion for women and men, with a private admin dashboard for managing products and orders. The storefront is available in Burmese (default) and English.

Built with React, TypeScript, Vite, Tailwind CSS and Firebase (Google sign-in and Firestore).

## Run it on your computer

You need [Node.js](https://nodejs.org).

```bash
npm install
npm run dev
```

The shop opens at <http://localhost:3000>, and the admin dashboard at <http://localhost:3000/admin>.

| Command           | What it does                        |
| ----------------- | ----------------------------------- |
| `npm run dev`     | Start the development server        |
| `npm run build`   | Build the production site in `dist` |
| `npm run preview` | Preview the production build        |
| `npm run lint`    | Check TypeScript types              |

## Share it with ngrok

With `npm run dev` running, open a second terminal:

```bash
ngrok http 3000
```

The link works only while both are running and your computer is on. To allow Google sign-in on it, add the ngrok domain (without `https://`) in the Firebase console under **Authentication → Settings → Authorized domains**.

## Add or remove an admin

1. Edit `ADMIN_EMAILS` in `src/lib/firebase.ts`, using lowercase addresses.
2. Make the same change to `isAdmin()` in `firestore.rules`.
3. In the Firebase console, go to **Firestore Database → Rules**, paste in the whole of `firestore.rules` and click **Publish**.
4. Rebuild and redeploy the site.

Admins can add, edit and delete products, and manage customer orders.

## Sign-in problems

| What you see | What to do |
| --- | --- |
| A message asking you to add a domain to **Authorized domains** | Add that domain in the Firebase console, then try again. |
| `auth/popup-closed-by-user` | Open the link in the Safari or Chrome app, not the browser inside a chat app. Allow popups. |
| **Access restricted** | Sign out and use an admin Google account. |

## Project layout

```
src/
  App.tsx                     Routing, sign-in and shop state
  components/Storefront.tsx   Customer-facing shop
  components/AdminDashboard.tsx
  lib/firebase.ts             Firebase setup and admin list
  services/                   Firestore access and starter products
  i18n.tsx                    Burmese and English text
public/assets/                Product photos and shoe list
firestore.rules               Database access rules
```
