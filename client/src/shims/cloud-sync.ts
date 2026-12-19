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

type TableStore = {
  nextId: number;
  rows: Record<string, any>[];
};

function parseTableStore(raw: string | null | undefined): TableStore | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.rows)) return null;
    return {
      nextId: typeof parsed.nextId === "number" ? parsed.nextId : 1,
      rows: parsed.rows,
    };
  } catch {
    return null;
  }
}

function rowDedupeKey(tableName: string, r: Record<string, any>): string {
  switch (tableName) {
    case "attempts":
      return `${r.createdAt ?? ""}|${r.questionKey ?? ""}|${r.sessionId ?? ""}|${r.isCorrect ?? ""}`;
    case "study_sessions":
      return `${r.createdAt ?? ""}|${r.subject ?? ""}|${r.mode ?? ""}|${r.dateKey ?? ""}`;
    case "mistakes":
      return String(r.questionKey ?? r.id ?? "");
    case "settings":
      return String(r.key ?? "");
    case "daily_snapshots":
      return String(r.dateKey ?? "");
    case "mock_exams":
      return `${r.createdAt ?? ""}|${r.title ?? ""}|${r.scope ?? ""}|${r.dateKey ?? ""}`;
    case "mock_attempts":
      return `${r.createdAt ?? ""}|${r.questionKey ?? ""}|${r.examId ?? ""}|${r.chosenIndex ?? ""}`;
    case "english_writings":
      return `${r.createdAt ?? ""}|${r.promptId ?? ""}|${r.wordCount ?? ""}`;
    case "english_practice_logs":
      return `${r.createdAt ?? ""}|${r.skill ?? ""}|${r.itemId ?? ""}|${r.score ?? ""}`;
    default:
      return JSON.stringify(r);
  }
}

function pickBetterRow(
  tableName: string,
  cloudRow: Record<string, any>,
  localRow: Record<string, any>,
): Record<string, any> {
  if (tableName === "study_sessions" || tableName === "mock_exams") {
    const cScore = (cloudRow.completed ?? 0) * 1e6 + (cloudRow.totalQuestions ?? 0) * 1e3 + (cloudRow.elapsedSeconds ?? 0);
    const lScore = (localRow.completed ?? 0) * 1e6 + (localRow.totalQuestions ?? 0) * 1e3 + (localRow.elapsedSeconds ?? 0);
    return lScore > cScore ? localRow : cloudRow;
  }
  if (tableName === "mistakes") {
    const cTime = new Date(cloudRow.masteredAt ?? cloudRow.lastWrongAt ?? 0).getTime() || 0;
    const lTime = new Date(localRow.masteredAt ?? localRow.lastWrongAt ?? 0).getTime() || 0;
    const base =
      (localRow.wrongCount ?? 0) > (cloudRow.wrongCount ?? 0) ||
      ((localRow.wrongCount ?? 0) === (cloudRow.wrongCount ?? 0) && lTime > cTime)
        ? { ...localRow }
        : { ...cloudRow };
    if (base.reason === "untagged") {
      if (localRow.reason && localRow.reason !== "untagged") base.reason = localRow.reason;
      else if (cloudRow.reason && cloudRow.reason !== "untagged") base.reason = cloudRow.reason;
    }
    return base;
  }
  if (tableName === "daily_snapshots") {
    return (localRow.streak ?? 0) > (cloudRow.streak ?? 0) ? localRow : cloudRow;
  }
  return cloudRow;
}

function mergeTableRaw(
  tableName: string,
  cloudRaw: string | undefined,
  localRaw: string | undefined,
): { mergedRaw: string; cloudNeedsUpdate: boolean; localNeedsUpdate: boolean } {
  if (!cloudRaw && !localRaw) {
    return { mergedRaw: "", cloudNeedsUpdate: false, localNeedsUpdate: false };
  }
  if (!cloudRaw && localRaw) {
    return { mergedRaw: localRaw, cloudNeedsUpdate: true, localNeedsUpdate: false };
  }
  if (cloudRaw && !localRaw) {
    return { mergedRaw: cloudRaw, cloudNeedsUpdate: false, localNeedsUpdate: true };
  }
  if (cloudRaw === localRaw) {
    return { mergedRaw: cloudRaw!, cloudNeedsUpdate: false, localNeedsUpdate: false };
  }

  const cloud = parseTableStore(cloudRaw);
  const local = parseTableStore(localRaw);
  if (!cloud || !local) {
    return { mergedRaw: cloudRaw!, cloudNeedsUpdate: false, localNeedsUpdate: true };
  }
  // If cloud has been explicitly cleared (e.g. resetAllData), respect empty cloud when local is empty too
  if (cloud.rows.length === 0) {
    if (local.rows.length === 0) {
      return { mergedRaw: cloudRaw!, cloudNeedsUpdate: false, localNeedsUpdate: false };
    }
    return { mergedRaw: localRaw!, cloudNeedsUpdate: true, localNeedsUpdate: false };
  }

  const byKey = new Map<string, Record<string, any>>();
  for (const r of cloud.rows) {
    byKey.set(rowDedupeKey(tableName, r), r);
  }
  let addedOrImprovedFromLocal = false;
  for (const r of local.rows) {
    const k = rowDedupeKey(tableName, r);
    const existing = byKey.get(k);
    if (!existing) {
      byKey.set(k, r);
      addedOrImprovedFromLocal = true;
    } else {
      const winner = pickBetterRow(tableName, existing, r);
      if (winner !== existing) {
        byKey.set(k, winner);
        addedOrImprovedFromLocal = true;
      }
    }
  }

  // Ensure unique numeric ids without breaking existing references
  const hasId = [...byKey.values()].some((r) => typeof r.id === "number");
  let nextId = Math.max(cloud.nextId, local.nextId, 1);
  const mergedRows: Record<string, any>[] = [];
  if (hasId) {
    const usedIds = new Set<number>();
    for (const r of byKey.values()) {
      const row = { ...r };
      if (typeof row.id === "number") {
        if (usedIds.has(row.id)) {
          while (usedIds.has(nextId)) nextId += 1;
          row.id = nextId;
          nextId += 1;
        }
        usedIds.add(row.id);
        if (row.id >= nextId) nextId = row.id + 1;
      }
      mergedRows.push(row);
    }
  } else {
    mergedRows.push(...byKey.values());
  }

  const mergedRaw = JSON.stringify({ nextId, rows: mergedRows });
  return {
    mergedRaw,
    cloudNeedsUpdate: addedOrImprovedFromLocal && mergedRaw !== cloudRaw,
    localNeedsUpdate: mergedRaw !== localRaw,
  };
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
      // Merge cloud and local tables so records written offline or on another
      // device before sign-in are never silently overwritten.
      const cloudMap: Record<string, string> = {};
      for (const d of snap.docs) {
        const raw = d.data()?.rawJson;
        if (typeof raw === "string") {
          cloudMap[d.id] = raw;
        }
      }
      const allNames = new Set([...Object.keys(cloudMap), ...Object.keys(locals)]);
      const uploads: Promise<void>[] = [];
      let localChanged = false;
      suppressLocalUpload = true;
      try {
        for (const name of allNames) {
          const { mergedRaw, cloudNeedsUpdate, localNeedsUpdate } = mergeTableRaw(
            name,
            cloudMap[name],
            locals[name],
          );
          if (localNeedsUpdate) {
            localStorage.setItem(STORAGE_PREFIX + name, mergedRaw);
            localChanged = true;
          }
          if (cloudNeedsUpdate) {
            uploads.push(uploadTable(user.uid, name, mergedRaw));
          }
        }
      } finally {
        suppressLocalUpload = false;
      }
      if (uploads.length > 0) {
        await Promise.all(uploads);
      }
      if (localChanged) {
        onRemoteDataChanged?.();
      }
    }

    // Listen for live updates from other devices
    unsubSnapshot = onSnapshot(colRef, (snapshot) => {
      if (snapshot.metadata.hasPendingWrites) return;
      let changed = false;
      const pushBack: Array<[string, string]> = [];
      suppressLocalUpload = true;
      try {
        for (const change of snapshot.docChanges()) {
          if (change.type === "added" || change.type === "modified") {
            const tableName = change.doc.id;
            const raw = change.doc.data()?.rawJson;
            if (typeof raw !== "string") continue;
            const key = STORAGE_PREFIX + tableName;
            const localRaw = localStorage.getItem(key) ?? undefined;
            if (localRaw === raw) continue;

            const cloudParsed = parseTableStore(raw);
            if (change.type === "modified" && cloudParsed && cloudParsed.rows.length === 0) {
              localStorage.setItem(key, raw);
              changed = true;
              continue;
            }

            const { mergedRaw, cloudNeedsUpdate, localNeedsUpdate } = mergeTableRaw(
              tableName,
              raw,
              localRaw,
            );
            if (localNeedsUpdate) {
              localStorage.setItem(key, mergedRaw);
              changed = true;
            }
            if (cloudNeedsUpdate) {
              pushBack.push([tableName, mergedRaw]);
            }
          }
        }
      } finally {
        suppressLocalUpload = false;
      }
      for (const [tableName, mergedRaw] of pushBack) {
        notifyTableWritten(tableName, mergedRaw);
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
