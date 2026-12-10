import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { SEED_JERSEYS } from '../data/seedJerseys';
import { db, handleFirestoreError, OperationType } from '../firebase/config';
import { Jersey, JerseyFormInput } from '../types';

const COLLECTION_NAME = 'jerseys';

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') {
    return value;
  }
  return new Date().toISOString();
}

function mapJerseyDoc(docId: string, data: Record<string, unknown>): Jersey {
  return {
    id: typeof data.id === 'string' ? data.id : docId,
    namaJersey: String(data.namaJersey ?? ''),
    klub: String(data.klub ?? ''),
    musim: String(data.musim ?? ''),
    kategori: (data.kategori as Jersey['kategori']) ?? 'Home',
    ukuranTersedia: Array.isArray(data.ukuranTersedia)
      ? (data.ukuranTersedia as Jersey['ukuranTersedia'])
      : ['M', 'L'],
    harga: Number(data.harga ?? 0),
    stok: Number(data.stok ?? 0),
    gambarUrl: String(data.gambarUrl ?? ''),
    deskripsi: String(data.deskripsi ?? ''),
    createdBy: String(data.createdBy ?? ''),
    createdAt: timestampToIso(data.createdAt),
    updatedAt: timestampToIso(data.updatedAt),
  };
}

export async function fetchJerseysFromFirestore(): Promise<Jersey[]> {
  try {
    const q = query(collection(db, COLLECTION_NAME), where('harga', '>', 0), limit(100));
    const snapshot = await getDocs(q);
    const list = snapshot.docs.map((docSnap) =>
      mapJerseyDoc(docSnap.id, docSnap.data() as Record<string, unknown>),
    );
    return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, COLLECTION_NAME);
  }
}

export async function createJersey(input: JerseyFormInput, adminUid: string): Promise<Jersey> {
  const newRef = doc(collection(db, COLLECTION_NAME));
  const jerseyId = newRef.id;
  const payload = {
    id: jerseyId,
    namaJersey: input.namaJersey.trim(),
    klub: input.klub.trim(),
    musim: input.musim.trim(),
    kategori: input.kategori,
    ukuranTersedia: input.ukuranTersedia,
    harga: Number(input.harga),
    stok: Math.trunc(Number(input.stok)),
    gambarUrl: input.gambarUrl.trim(),
    deskripsi: input.deskripsi.trim(),
    createdBy: adminUid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(newRef, payload);
    const nowIso = new Date().toISOString();
    return {
      ...payload,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${COLLECTION_NAME}/${jerseyId}`);
  }
}

export async function updateJersey(jerseyId: string, input: JerseyFormInput): Promise<void> {
  const docRef = doc(db, COLLECTION_NAME, jerseyId);
  try {
    await updateDoc(docRef, {
      namaJersey: input.namaJersey.trim(),
      klub: input.klub.trim(),
      musim: input.musim.trim(),
      kategori: input.kategori,
      ukuranTersedia: input.ukuranTersedia,
      harga: Number(input.harga),
      stok: Math.trunc(Number(input.stok)),
      gambarUrl: input.gambarUrl.trim(),
      deskripsi: input.deskripsi.trim(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${COLLECTION_NAME}/${jerseyId}`);
  }
}

export async function deleteJersey(jerseyId: string): Promise<void> {
  const docRef = doc(db, COLLECTION_NAME, jerseyId);
  try {
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${COLLECTION_NAME}/${jerseyId}`);
  }
}

export async function seedInitialJerseys(adminUid: string): Promise<number> {
  const batch = writeBatch(db);
  for (const item of SEED_JERSEYS) {
    const docRef = doc(db, COLLECTION_NAME, item.id);
    batch.set(docRef, {
      ...item,
      createdBy: adminUid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }
  try {
    await batch.commit();
    return SEED_JERSEYS.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, COLLECTION_NAME);
  }
}
