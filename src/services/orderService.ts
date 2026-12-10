import {
  collection,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase/config';
import {
  CartItem,
  CheckoutFormInput,
  Order,
  OrderDetail,
  OrderStatus,
} from '../types';
import { buildOrderSummary, calculateCartTotals } from '../utils/formatters';

const ORDERS_COLLECTION = 'orders';

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string') {
    return value;
  }
  return new Date().toISOString();
}

function mapOrderDoc(docId: string, data: Record<string, unknown>): Order {
  return {
    orderId: typeof data.orderId === 'string' ? data.orderId : docId,
    userId: String(data.userId ?? ''),
    namaPenerima: String(data.namaPenerima ?? ''),
    emailPemesan: String(data.emailPemesan ?? ''),
    nomorTelepon: String(data.nomorTelepon ?? ''),
    alamatPengiriman: String(data.alamatPengiriman ?? ''),
    kota: String(data.kota ?? ''),
    kodePos: String(data.kodePos ?? ''),
    catatan: String(data.catatan ?? ''),
    status: (data.status as OrderStatus) ?? 'Pending',
    totalItem: Number(data.totalItem ?? 0),
    totalHarga: Number(data.totalHarga ?? 0),
    ringkasanItem: String(data.ringkasanItem ?? ''),
    createdAt: timestampToIso(data.createdAt),
    updatedAt: timestampToIso(data.updatedAt),
  };
}

function mapOrderDetailDoc(docId: string, data: Record<string, unknown>): OrderDetail {
  return {
    detailId: typeof data.detailId === 'string' ? data.detailId : docId,
    orderId: String(data.orderId ?? ''),
    userId: String(data.userId ?? ''),
    jerseyId: String(data.jerseyId ?? ''),
    namaJersey: String(data.namaJersey ?? ''),
    klub: String(data.klub ?? ''),
    kategori: (data.kategori as OrderDetail['kategori']) ?? 'Home',
    ukuran: (data.ukuran as OrderDetail['ukuran']) ?? 'M',
    jumlah: Number(data.jumlah ?? 1),
    hargaSatuan: Number(data.hargaSatuan ?? 0),
    subtotal: Number(data.subtotal ?? 0),
    gambarUrl: String(data.gambarUrl ?? ''),
    createdAt: timestampToIso(data.createdAt),
  };
}

export async function createOrderWithDetails(params: {
  userId: string;
  emailPemesan: string;
  checkout: CheckoutFormInput;
  items: CartItem[];
}): Promise<Order> {
  const { userId, emailPemesan, checkout, items } = params;
  const orderRef = doc(collection(db, ORDERS_COLLECTION));
  const orderId = orderRef.id;
  const totals = calculateCartTotals(items);
  const ringkasanItem = buildOrderSummary(items);
  const catatanTrimmed = checkout.catatan.trim();

  const orderData: Record<string, unknown> = {
    orderId,
    userId,
    namaPenerima: checkout.namaPenerima.trim(),
    emailPemesan: emailPemesan.trim(),
    nomorTelepon: checkout.nomorTelepon.trim(),
    alamatPengiriman: checkout.alamatPengiriman.trim(),
    kota: checkout.kota.trim(),
    kodePos: checkout.kodePos.trim(),
    status: 'Pending',
    totalItem: totals.totalItem,
    totalHarga: totals.totalAkhir,
    ringkasanItem,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (catatanTrimmed.length > 0) {
    orderData.catatan = catatanTrimmed;
  }

  const batch = writeBatch(db);
  batch.set(orderRef, orderData);

  for (const item of items) {
    const detailRef = doc(collection(db, ORDERS_COLLECTION, orderId, 'orderDetails'));
    batch.set(detailRef, {
      detailId: detailRef.id,
      orderId,
      userId,
      jerseyId: item.jerseyId,
      namaJersey: item.namaJersey.slice(0, 140),
      klub: item.klub.slice(0, 100),
      kategori: item.kategori,
      ukuran: item.ukuran,
      jumlah: item.jumlah,
      hargaSatuan: item.hargaSatuan,
      subtotal: item.hargaSatuan * item.jumlah,
      gambarUrl: item.gambarUrl.slice(0, 2048),
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    const nowIso = new Date().toISOString();
    return {
      orderId,
      userId,
      namaPenerima: checkout.namaPenerima.trim(),
      emailPemesan: emailPemesan.trim(),
      nomorTelepon: checkout.nomorTelepon.trim(),
      alamatPengiriman: checkout.alamatPengiriman.trim(),
      kota: checkout.kota.trim(),
      kodePos: checkout.kodePos.trim(),
      catatan: catatanTrimmed,
      status: 'Pending',
      totalItem: totals.totalItem,
      totalHarga: totals.totalAkhir,
      ringkasanItem,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `${ORDERS_COLLECTION}/${orderId}`);
  }
}

export async function fetchUserOrders(userId: string): Promise<Order[]> {
  try {
    const q = query(
      collection(db, ORDERS_COLLECTION),
      where('userId', '==', userId),
      limit(50),
    );
    const snapshot = await getDocs(q);
    const list = snapshot.docs.map((docSnap) =>
      mapOrderDoc(docSnap.id, docSnap.data() as Record<string, unknown>),
    );
    return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, ORDERS_COLLECTION);
  }
}

export async function fetchAllOrdersForAdmin(): Promise<Order[]> {
  try {
    const q = query(
      collection(db, ORDERS_COLLECTION),
      orderBy('createdAt', 'desc'),
      limit(100),
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) =>
      mapOrderDoc(docSnap.id, docSnap.data() as Record<string, unknown>),
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, ORDERS_COLLECTION);
  }
}

export async function fetchOrderDetails(orderId: string): Promise<OrderDetail[]> {
  const path = `${ORDERS_COLLECTION}/${orderId}/orderDetails`;
  try {
    const q = query(collection(db, ORDERS_COLLECTION, orderId, 'orderDetails'), limit(50));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((docSnap) =>
      mapOrderDetailDoc(docSnap.id, docSnap.data() as Record<string, unknown>),
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateOrderStatus(orderId: string, status: OrderStatus): Promise<void> {
  const orderRef = doc(db, ORDERS_COLLECTION, orderId);
  try {
    await updateDoc(orderRef, {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${ORDERS_COLLECTION}/${orderId}`);
  }
}
