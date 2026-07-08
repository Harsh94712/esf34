// ─── Firebase Admin SDK Singleton ────────────────────────────────────────────
import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import { env } from './env';

let firebaseApp: App;

if (!getApps().length) {
  firebaseApp = initializeApp({
    credential: cert({
      projectId: env.FIREBASE_PROJECT_ID,
      clientEmail: env.FIREBASE_CLIENT_EMAIL,
      privateKey: env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    }),
  });
} else {
  firebaseApp = getApps()[0];
}

export { firebaseApp };
export const db = getFirestore(firebaseApp);
export const auth = getAuth(firebaseApp);
