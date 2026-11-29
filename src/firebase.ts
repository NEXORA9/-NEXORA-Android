
import { Capacitor } from '@capacitor/core'
import { initializeApp } from 'firebase/app'
import {
  getAuth,
  initializeAuth,
  indexedDBLocalPersistence
} from 'firebase/auth'

const firebaseConfig = {
  apiKey: "AIzaSyBlCbEnxs2cDJ79Vv7-HbDnWHgHFdM-nqc",
  authDomain: "nexora-4c00b.firebaseapp.com",
  projectId: "nexora-4c00b",
  storageBucket: "nexora-4c00b.firebasestorage.app",
  messagingSenderId: "672849171473",
  appId: "1:672849171473:web:26959481b22859d41b0db0",
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)

export default app
