import { initializeApp, getApps } from 'firebase/app';
import { initializeFirestore, setLogLevel } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

setLogLevel('silent');

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const db =
  typeof window !== 'undefined'
    ? initializeFirestore(
        app,
        { experimentalForceLongPolling: true },
        firebaseConfig.firestoreDatabaseId || undefined
      )
    : (null as any);

export const auth = getAuth(app);
