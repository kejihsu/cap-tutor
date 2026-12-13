import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import {
  collection,
  doc,
  getDocs,
  getFirestore,
  onSnapshot,
  setDoc,
  type Unsubscribe,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB3DKevDynGldSmJKB3h10cdqggdS-8s-I",
  authDomain: "cap-tutor-family.firebaseapp.com",
  projectId: "cap-tutor-family",
  storageBucket: "cap-tutor-family.firebasestorage.app",
  messagingSenderId: "1011762995888",
  appId: "1:1011762995888:web:2a7c462ccfdd3414e9d175",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();

export const STORAGE_PREFIX = "cap_tutor_v26_db_";

export type CloudSyncState = {
  user: { uid: string; email: string | null; displayName: string | null } | null;
  status: "loading" | "signed_out" | "syncing" | "synced" | "error";
  lastSyncedAt: string | null;
  error: string | null;
};

type StateListener = (state: CloudSyncState) => void;
type DataChangedCallback = () => void;

let currentState: CloudSyncState = {
  user: null,
  status: "loading",
  lastSyncedAt: null,
  error: null,
};

const stateListeners = new Set<StateListener>();
let onRemoteDataChanged: DataChangedCallback | null = null;
let unsubSnapshot: Unsubscribe | null = null;
let suppressLocalUpload = false;
const pendingTimers = new Map<string, ReturnType<typeof setTimeout>>();

function emitState(patch: Partial<CloudSyncState>) {
  currentState = { ...currentState, ...patch };
  for (const fn of stateListeners) fn(currentState);
}

export function subscribeCloudSync(fn: StateListener): () => void {
  stateListeners.add(fn);
  fn(currentState);
  return () => stateListeners.delete(fn);
}

export function setOnRemoteDataChanged(cb: DataChangedCallback) {
  onRemoteDataChanged = cb;
}

function getLocalTables(): Record<string, string> {
  const out: Record<string, string> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(STORAGE_PREFIX)) {
        const v = localStorage.getItem(k);
        if (v != null) out[k.slice(STORAGE_PREFIX.length)] = v;
      }
    }
  } catch {
    // Ignore storage access errors
  }
  return out;
}

function countLocalAttempts(tables: Record<string, string>): number {
  const raw = tables["attempts"];
  if (!raw) return 0;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed?.rows) ? parsed.rows.length : 0;
  } catch {
    return 0;
  }
}

async function uploadTable(uid: string, tableName: string, rawJson: string) {
  const ref = doc(db, "users", uid, "tables", tableName);
  await setDoc(ref, {
    rawJson,
    updatedAt: Date.now(),
  });
}

export async function pushAllLocalToCloud(): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  emitState({ status: "syncing", error: null });
  try {
    const locals = getLocalTables();
    await Promise.all(
      Object.entries(locals).map(([name, raw]) => uploadTable(uid, name, raw)),
    );
    emitState({
      status: "synced",
      lastSyncedAt: new Date().toLocaleTimeString("zh-TW", { hour12: false }),
      error: null,
    });
  } catch (e) {
    emitState({
      status: "error",
      error: e instanceof Error ? e.message : "雲端上傳失敗",
    });
  }
}

export async function pullAllCloudToLocal(): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) return;
  emitState({ status: "syncing", error: null });
  try {
    const snap = await getDocs(collection(db, "users", uid, "tables"));
    if (!snap.empty) {
      suppressLocalUpload = true;
      try {
        for (const d of snap.docs) {
          const data = d.data();
          if (typeof data?.rawJson === "string") {
            localStorage.setItem(STORAGE_PREFIX + d.id, data.rawJson);
          }
        }
      } finally {
        suppressLocalUpload = false;
      }
      onRemoteDataChanged?.();
    }
    emitState({
      status: "synced",
      lastSyncedAt: new Date().toLocaleTimeString("zh-TW", { hour12: false }),
      error: null,
    });
  } catch (e) {
    emitState({
      status: "error",
      error: e instanceof Error ? e.message : "雲端下載失敗",
    });
  }
}

export function notifyTableWritten(tableName: string, rawJson: string) {
  if (suppressLocalUpload) return;
  const uid = auth.currentUser?.uid;
  if (!uid) return;

  const existing = pendingTimers.get(tableName);
  if (existing) clearTimeout(existing);

  pendingTimers.set(
    tableName,
    setTimeout(async () => {
      pendingTimers.delete(tableName);
      emitState({ status: "syncing", error: null });
      try {
        await uploadTable(uid, tableName, rawJson);
        emitState({
          status: "synced",
          lastSyncedAt: new Date().toLocaleTimeString("zh-TW", { hour12: false }),
          error: null,
        });
      } catch (e) {
        emitState({
          status: "error",
          error: e instanceof Error ? e.message : "雲端同步失敗",
        });
      }
    }, 350),
  );
}

async function handleUserSignedIn(user: User) {
  emitState({
    user: {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
    },
    status: "syncing",
    error: null,
  });

  if (unsubSnapshot) {
    unsubSnapshot();
    unsubSnapshot = null;
  }

  try {
    const colRef = collection(db, "users", user.uid, "tables");
    const snap = await getDocs(colRef);
    const locals = getLocalTables();
    const localCount = countLocalAttempts(locals);

    if (snap.empty) {
      // First time syncing to cloud: upload local records so nothing is lost
      if (Object.keys(locals).length > 0) {
        await Promise.all(
          Object.entries(locals).map(([name, raw]) =>
            uploadTable(user.uid, name, raw),
          ),
        );
      }
    } else {
      let cloudAttempts = 0;
      const cloudMap: Record<string, string> = {};
      for (const d of snap.docs) {
        const raw = d.data()?.rawJson;
        if (typeof raw === "string") {
          cloudMap[d.id] = raw;
          if (d.id === "attempts") {
            try {
              const p = JSON.parse(raw);
              cloudAttempts = Array.isArray(p?.rows) ? p.rows.length : 0;
            } catch {
              // ignore
            }
          }
        }
      }

      if (localCount > cloudAttempts) {
        // Local device has newer/more practice than cloud: push local up
        await Promise.all(
          Object.entries(locals).map(([name, raw]) =>
            uploadTable(user.uid, name, raw),
          ),
        );
      } else {
        // Cloud has equal or more data: apply cloud to local
        suppressLocalUpload = true;
        try {
          for (const [name, raw] of Object.entries(cloudMap)) {
            localStorage.setItem(STORAGE_PREFIX + name, raw);
          }
        } finally {
          suppressLocalUpload = false;
        }
        onRemoteDataChanged?.();
      }
    }

    // Listen for live updates from other devices
    unsubSnapshot = onSnapshot(colRef, (snapshot) => {
      if (snapshot.metadata.hasPendingWrites) return;
      let changed = false;
      suppressLocalUpload = true;
      try {
        for (const change of snapshot.docChanges()) {
          if (change.type === "added" || change.type === "modified") {
            const raw = change.doc.data()?.rawJson;
            const key = STORAGE_PREFIX + change.doc.id;
            if (typeof raw === "string" && localStorage.getItem(key) !== raw) {
              localStorage.setItem(key, raw);
              changed = true;
            }
          }
        }
      } finally {
        suppressLocalUpload = false;
      }
      if (changed) {
        onRemoteDataChanged?.();
      }
      emitState({
        status: "synced",
        lastSyncedAt: new Date().toLocaleTimeString("zh-TW", { hour12: false }),
        error: null,
      });
    });

    emitState({
      status: "synced",
      lastSyncedAt: new Date().toLocaleTimeString("zh-TW", { hour12: false }),
      error: null,
    });
  } catch (e) {
    emitState({
      status: "error",
      error: e instanceof Error ? e.message : "雲端連線失敗",
    });
  }
}

onAuthStateChanged(auth, (user) => {
  if (user) {
    void handleUserSignedIn(user);
  } else {
    if (unsubSnapshot) {
      unsubSnapshot();
      unsubSnapshot = null;
    }
    emitState({
      user: null,
      status: "signed_out",
      lastSyncedAt: null,
      error: null,
    });
  }
});

export async function signInWithGoogleCloud(): Promise<void> {
  emitState({ error: null });
  await signInWithPopup(auth, googleProvider);
}

export async function signOutCloud(): Promise<void> {
  await signOut(auth);
}
