import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Eye,
  Link2,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  createJersey,
  deleteJersey,
  seedInitialJerseys,
  updateJersey,
} from '../services/jerseyService';
import {
  fetchAllOrdersForAdmin,
  fetchOrderDetails,
  updateOrderStatus,
} from '../services/orderService';
import { fetchAllUsersForAdmin } from '../services/userService';
import {
  JERSEY_CATEGORIES,
  JERSEY_SIZES,
  Jersey,
  JerseyCategory,
  JerseyFormInput,
  JerseySize,
  ORDER_STATUSES,
  Order,
  OrderDetail,
  OrderStatus,
  UserProfile,
} from '../types';
import {
  calculateAdminMetrics,
  formatRupiah,
  formatTanggalIndonesia,
  getOrderStatusTone,
  isValidHttpsImageUrl,
  validateJerseyInput,
} from '../utils/formatters';
import { JerseyImage } from './JerseyImage';

const EMPTY_FORM: JerseyFormInput = {
  namaJersey: '',
  klub: '',
  musim: '2025/2026',
  kategori: 'Home',
  ukuranTersedia: ['S', 'M', 'L', 'XL'],
  harga: 1299000,
  stok: 20,
  gambarUrl: '',
  deskripsi: '',
};

interface AdminDashboardProps {
  firestoreJerseys: Jersey[];
  onRefreshJerseys: () => Promise<void>;
  onBackToStore: () => void;
}

export function AdminDashboard({
  firestoreJerseys,
  onRefreshJerseys,
  onBackToStore,
}: AdminDashboardProps) {
  const { firebaseUser, isAdmin } = useAuth();

  const [tab, setTab] = useState<'produk' | 'pesanan' | 'pengguna'>('produk');
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Product Form Modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingJersey, setEditingJersey] = useState<Jersey | null>(null);
  const [form, setForm] = useState<JerseyFormInput>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [savingProduct, setSavingProduct] = useState(false);
  const [imagePreviewError, setImagePreviewError] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const imageUrlInputRef = useRef<HTMLInputElement | null>(null);

  // Delete Confirm Modal
  const [deleteTarget, setDeleteTarget] = useState<Jersey | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Order Detail Modal
  const [inspectOrder, setInspectOrder] = useState<Order | null>(null);
  const [inspectDetails, setInspectDetails] = useState<OrderDetail[]>([]);
  const [loadingInspect, setLoadingInspect] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) {
      setLoadingData(false);
      return;
    }
    setLoadingData(true);
    setErrorMessage(null);
    try {
      const [allOrders, allUsers] = await Promise.all([
        fetchAllOrdersForAdmin(),
        fetchAllUsersForAdmin(),
      ]);
      setOrders(allOrders);
      setUsers(allUsers);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal memuat data dashboard admin.');
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const metrics = useMemo(
    () => calculateAdminMetrics(firestoreJerseys, users.length, orders),
    [firestoreJerseys, users.length, orders],
  );

  if (!isAdmin || !firebaseUser) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-6 h-6" aria-hidden="true" />
        </div>
        <h1 className="font-display text-2xl font-bold text-[#0b1933] mb-2">
          Akses Terbatas untuk Administrator
        </h1>
        <p className="text-sm text-slate-600 mb-6">
          Halaman ini hanya dapat diakses oleh akun dengan hak akses Administrator terverifikasi.
        </p>
        <button
          type="button"
          onClick={onBackToStore}
          className="px-5 py-2.5 rounded-lg bg-[#0b1933] text-white text-sm font-semibold"
        >
          Kembali ke Katalog
        </button>
      </main>
    );
  }

  const openCreateModal = () => {
    setEditingJersey(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setImagePreviewError(false);
    setProductModalOpen(true);
  };

  const openEditModal = (jersey: Jersey) => {
    setEditingJersey(jersey);
    setForm({
      namaJersey: jersey.namaJersey,
      klub: jersey.klub,
      musim: jersey.musim,
      kategori: jersey.kategori,
      ukuranTersedia: jersey.ukuranTersedia,
      harga: jersey.harga,
      stok: jersey.stok,
      gambarUrl: jersey.gambarUrl,
      deskripsi: jersey.deskripsi,
    });
    setFormErrors({});
    setImagePreviewError(false);
    setProductModalOpen(true);
  };

  const toggleSize = (size: JerseySize) => {
    setForm((prev) => {
      const exists = prev.ukuranTersedia.includes(size);
      const nextSizes = exists
        ? prev.ukuranTersedia.filter((s) => s !== size)
        : [...prev.ukuranTersedia, size];
      return { ...prev, ukuranTersedia: nextSizes };
    });
  };

  const handleImageUrlChange = (nextUrl: string) => {
    setForm((prev) => ({ ...prev, gambarUrl: nextUrl }));
    setImagePreviewError(false);
    if (formErrors.gambarUrl) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next.gambarUrl;
        return next;
      });
    }
  };

  const handleReplaceImageUrl = () => {
    handleImageUrlChange('');
    requestAnimationFrame(() => {
      imageUrlInputRef.current?.focus();
    });
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateJerseyInput(form);
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors);
      return;
    }

    setFormErrors({});
    setSavingProduct(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      if (editingJersey) {
        await updateJersey(editingJersey.id, form);
        setStatusMessage(`Jersey "${form.namaJersey}" berhasil diperbarui.`);
      } else {
        await createJersey(form, firebaseUser.uid);
        setStatusMessage(`Jersey baru "${form.namaJersey}" berhasil ditambahkan ke Firestore.`);
      }
      setProductModalOpen(false);
      await onRefreshJerseys();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal menyimpan data jersey.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setErrorMessage(null);
    try {
      await deleteJersey(deleteTarget.id);
      setStatusMessage(`Jersey "${deleteTarget.namaJersey}" telah dihapus dari database.`);
      setDeleteTarget(null);
      await onRefreshJerseys();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal menghapus jersey.');
    } finally {
      setDeleting(false);
    }
  };

  const handleSeedDatabase = async () => {
    setSeeding(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const count = await seedInitialJerseys(firebaseUser.uid);
      await onRefreshJerseys();
      setStatusMessage(`${count} jersey awal berhasil disimpan ke Cloud Firestore.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal mengisi data awal katalog.');
    } finally {
      setSeeding(false);
    }
  };

  const handleOrderStatusChange = async (orderId: string, nextStatus: OrderStatus) => {
    setUpdatingOrderId(orderId);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      await updateOrderStatus(orderId, nextStatus);
      setOrders((prev) =>
        prev.map((o) => (o.orderId === orderId ? { ...o, status: nextStatus } : o)),
      );
      if (inspectOrder?.orderId === orderId) {
        setInspectOrder({ ...inspectOrder, status: nextStatus });
      }
      setStatusMessage(`Status pesanan #${orderId} diperbarui menjadi ${nextStatus}.`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal memperbarui status pesanan.');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleInspectOrder = async (order: Order) => {
    setInspectOrder(order);
    setLoadingInspect(true);
    try {
      const details = await fetchOrderDetails(order.orderId);
      setInspectDetails(details);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Gagal memuat detail pesanan.');
    } finally {
      setLoadingInspect(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 lg:py-10 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0b1933]">
            Dashboard Administrator
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Kelola inventaris jersey, pantau penjualan, dan perbarui status pesanan pelanggan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              void loadAdminData();
              void onRefreshJerseys();
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            Sinkronkan Data
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-xs font-bold"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Tambah Jersey Baru
          </button>
        </div>
      </div>

      {/* Feedback Alerts */}
      {statusMessage && (
        <div
          role="status"
          className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center justify-between gap-4"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
            {statusMessage}
          </span>
          <button
            type="button"
            aria-label="Tutup pesan status"
            onClick={() => setStatusMessage(null)}
            className="text-emerald-700 hover:text-emerald-950"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-sm text-rose-800 flex items-center justify-between gap-4"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            aria-label="Tutup pesan kesalahan"
            onClick={() => setErrorMessage(null)}
            className="text-rose-700 hover:text-rose-950"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Total Produk</p>
          <p
            data-testid="kpi-total-produk"
            className="font-mono text-2xl font-bold text-[#0b1933] tabular-nums mt-1.5"
          >
            {metrics.totalProduk}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Total Pengguna</p>
          <p
            data-testid="kpi-total-pengguna"
            className="font-mono text-2xl font-bold text-[#0b1933] tabular-nums mt-1.5"
          >
            {metrics.totalPengguna}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Total Pesanan</p>
          <p
            data-testid="kpi-total-pesanan"
            className="font-mono text-2xl font-bold text-[#0b1933] tabular-nums mt-1.5"
          >
            {metrics.totalPesanan}
          </p>
        </div>
        <div className="bg-[#0b1933] text-white border border-[#0b1933] rounded-xl p-5">
          <p className="text-xs font-medium text-slate-300">Total Penjualan</p>
          <p
            data-testid="kpi-total-penjualan"
            className="font-mono text-2xl font-bold text-yellow-400 tabular-nums mt-1.5"
          >
            {formatRupiah(metrics.totalPenjualan)}
          </p>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
        <button
          type="button"
          onClick={() => setTab('produk')}
          className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors ${
            tab === 'produk'
              ? 'bg-[#0b1933] text-white'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Kelola Produk ({firestoreJerseys.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('pesanan')}
          className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors ${
            tab === 'pesanan'
              ? 'bg-[#0b1933] text-white'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Kelola Pesanan ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('pengguna')}
          className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors ${
            tab === 'pengguna'
              ? 'bg-[#0b1933] text-white'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Daftar Pengguna ({users.length})
        </button>
      </div>

      {/* Tab 1: Products CRUD */}
      {tab === 'produk' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {firestoreJerseys.length === 0 ? (
            <div className="p-12 text-center space-y-4">
              <Database className="w-10 h-10 text-slate-300 mx-auto" aria-hidden="true" />
              <div>
                <h2 className="font-display text-lg font-bold text-[#0b1933]">
                  Belum Ada Produk di Cloud Firestore
                </h2>
                <p className="text-sm text-slate-600 max-w-lg mx-auto mt-1">
                  Tambahkan jersey baru secara manual atau isi 8 katalog awal ke koleksi{' '}
                  <span className="font-mono text-xs">jerseys</span> di Firestore sekarang.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={seeding}
                  onClick={() => void handleSeedDatabase()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0b1933] hover:bg-[#13274d] text-white text-sm font-semibold disabled:opacity-60"
                >
                  {seeding && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                  Isi 8 Data Awal ke Firestore
                </button>
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-sm font-bold"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  Tambah Jersey Baru
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3.5 px-4">Produk</th>
                    <th className="py-3.5 px-4">Klub & Musim</th>
                    <th className="py-3.5 px-4">Kategori</th>
                    <th className="py-3.5 px-4">Ukuran</th>
                    <th className="py-3.5 px-4 text-right">Harga</th>
                    <th className="py-3.5 px-4 text-right">Stok</th>
                    <th className="py-3.5 px-4 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {firestoreJerseys.map((jersey) => (
                    <tr key={jersey.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-lg bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                            <JerseyImage
                              src={jersey.gambarUrl}
                              alt={jersey.namaJersey}
                              club={jersey.klub}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-900 truncate max-w-[240px]">
                              {jersey.namaJersey}
                            </p>
                            <p className="font-mono text-[11px] text-slate-400 truncate max-w-[240px]">
                              {jersey.id}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-700">
                        <p className="font-medium">{jersey.klub}</p>
                        <p className="text-xs text-slate-500">{jersey.musim}</p>
                      </td>
                      <td className="py-3 px-4 text-slate-700">{jersey.kategori}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        {jersey.ukuranTersedia.join(', ')}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold text-[#0b1933] tabular-nums">
                        {formatRupiah(jersey.harga)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">
                        {jersey.stok}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <button
                            type="button"
                            aria-label={`Edit ${jersey.namaJersey}`}
                            onClick={() => openEditModal(jersey)}
                            className="p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Hapus ${jersey.namaJersey}`}
                            onClick={() => setDeleteTarget(jersey)}
                            className="p-2 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Tab 2: Orders Management */}
      {tab === 'pesanan' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {loadingData ? (
            <div className="p-12 flex items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              Memuat pesanan pelanggan...
            </div>
          ) : orders.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-600">
              Belum ada pesanan pelanggan yang tercatat.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3.5 px-4">ID & Tanggal</th>
                    <th className="py-3.5 px-4">Pelanggan</th>
                    <th className="py-3.5 px-4">Ringkasan Item</th>
                    <th className="py-3.5 px-4 text-right">Total</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4 text-right">Detail</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {orders.map((order) => (
                    <tr key={order.orderId} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4">
                        <p className="font-mono text-xs font-semibold text-slate-900">
                          #{order.orderId}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {formatTanggalIndonesia(order.createdAt)}
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-slate-900">{order.namaPenerima}</p>
                        <p className="text-xs text-slate-500">
                          {order.emailPemesan} · {order.kota}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-700 max-w-[240px]">
                        <p className="line-clamp-2">{order.ringkasanItem}</p>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-semibold text-[#0b1933] tabular-nums">
                        {formatRupiah(order.totalHarga)}
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          aria-label={`Ubah status pesanan ${order.orderId}`}
                          disabled={updatingOrderId === order.orderId}
                          value={order.status}
                          onChange={(e) =>
                            void handleOrderStatusChange(
                              order.orderId,
                              e.target.value as OrderStatus,
                            )
                          }
                          className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border focus:outline-none ${getOrderStatusTone(
                            order.status,
                          )}`}
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st} className="bg-white text-slate-900">
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => void handleInspectOrder(order)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          Detail
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Tab 3: Registered Users */}
      {tab === 'pengguna' && (
        <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          {loadingData ? (
            <div className="p-12 flex items-center justify-center gap-2 text-sm text-slate-500">
              <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
              Memuat daftar pengguna...
            </div>
          ) : users.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-600">
              Belum ada pengguna terdaftar.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                    <th className="py-3.5 px-4">Nama Lengkap</th>
                    <th className="py-3.5 px-4">Email</th>
                    <th className="py-3.5 px-4">Telepon</th>
                    <th className="py-3.5 px-4">Kota</th>
                    <th className="py-3.5 px-4">Peran</th>
                    <th className="py-3.5 px-4">Bergabung</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {users.map((u) => (
                    <tr key={u.uid} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-medium text-slate-900">{u.namaLengkap}</td>
                      <td className="py-3 px-4 text-slate-600">{u.email}</td>
                      <td className="py-3 px-4 text-slate-600 font-mono text-xs">
                        {u.nomorTelepon || '-'}
                      </td>
                      <td className="py-3 px-4 text-slate-600">{u.kota || '-'}</td>
                      <td className="py-3 px-4 font-semibold text-xs text-[#0b1933]">
                        {u.role === 'admin' ? 'Admin' : 'User'}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-500">
                        {formatTanggalIndonesia(u.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Create / Edit Jersey Modal */}
      {productModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="jersey-form-title"
        >
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="bg-[#0b1933] text-white px-6 py-4 flex items-center justify-between">
              <h2 id="jersey-form-title" className="font-display text-lg font-bold">
                {editingJersey ? 'Ubah Produk Jersey' : 'Tambah Jersey Baru'}
              </h2>
              <button
                type="button"
                aria-label="Tutup form jersey"
                onClick={() => setProductModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              id="admin-jersey-form"
              noValidate
              onSubmit={(e) => void handleProductSubmit(e)}
              className="p-6 overflow-y-auto space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="j-nama"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Nama Jersey
                  </label>
                  <input
                    id="j-nama"
                    type="text"
                    value={form.namaJersey}
                    onChange={(e) => setForm({ ...form, namaJersey: e.target.value })}
                    placeholder="Contoh: Real Madrid Home Authentic"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0b1933]"
                  />
                  {formErrors.namaJersey && (
                    <p className="text-xs text-rose-600 mt-1">{formErrors.namaJersey}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="j-klub"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Klub Sepak Bola
                  </label>
                  <input
                    id="j-klub"
                    type="text"
                    value={form.klub}
                    onChange={(e) => setForm({ ...form, klub: e.target.value })}
                    placeholder="Contoh: Real Madrid"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0b1933]"
                  />
                  {formErrors.klub && (
                    <p className="text-xs text-rose-600 mt-1">{formErrors.klub}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="j-musim"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Musim
                  </label>
                  <input
                    id="j-musim"
                    type="text"
                    value={form.musim}
                    onChange={(e) => setForm({ ...form, musim: e.target.value })}
                    placeholder="Contoh: 2025/2026"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0b1933]"
                  />
                  {formErrors.musim && (
                    <p className="text-xs text-rose-600 mt-1">{formErrors.musim}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="j-kategori"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Tipe Jersey
                  </label>
                  <select
                    id="j-kategori"
                    value={form.kategori}
                    onChange={(e) =>
                      setForm({ ...form, kategori: e.target.value as JerseyCategory })
                    }
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0b1933] bg-white"
                  >
                    {JERSEY_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="j-harga"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Harga (Rp)
                    </label>
                    <input
                      id="j-harga"
                      type="number"
                      min={1}
                      value={form.harga}
                      onChange={(e) => setForm({ ...form, harga: Number(e.target.value) })}
                      className="w-full px-3 py-2.5 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#0b1933]"
                    />
                    {formErrors.harga && (
                      <p className="text-xs text-rose-600 mt-1">{formErrors.harga}</p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="j-stok"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Stok
                    </label>
                    <input
                      id="j-stok"
                      type="number"
                      min={0}
                      value={form.stok}
                      onChange={(e) => setForm({ ...form, stok: Number(e.target.value) })}
                      className="w-full px-3 py-2.5 text-sm font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#0b1933]"
                    />
                    {formErrors.stok && (
                      <p className="text-xs text-rose-600 mt-1">{formErrors.stok}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Sizes */}
              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Ukuran Tersedia
                </span>
                <div className="flex flex-wrap gap-2">
                  {JERSEY_SIZES.map((size) => {
                    const selected = form.ukuranTersedia.includes(size);
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => toggleSize(size)}
                        className={`px-3.5 py-2 rounded-lg text-xs font-bold border transition-colors ${
                          selected
                            ? 'bg-[#0b1933] border-[#0b1933] text-white'
                            : 'bg-white border-slate-300 text-slate-700 hover:border-[#0b1933]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
                {formErrors.ukuranTersedia && (
                  <p className="text-xs text-rose-600 mt-1">{formErrors.ukuranTersedia}</p>
                )}
              </div>

              {/* Image URL Input + Live Preview */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="j-gambar"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    URL Foto Jersey (HTTPS)
                  </label>
                  <button
                    type="button"
                    onClick={handleReplaceImageUrl}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-[#0b1933] transition-colors"
                  >
                    <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Ganti URL Foto
                  </button>
                </div>

                <input
                  ref={imageUrlInputRef}
                  id="j-gambar"
                  type="url"
                  value={form.gambarUrl}
                  onChange={(e) => handleImageUrlChange(e.target.value)}
                  placeholder="https://domain-gambar-jersey.com/foto-jersey.jpg"
                  className="w-full px-3.5 py-2.5 text-xs font-mono border border-slate-300 rounded-lg focus:outline-none focus:border-[#0b1933]"
                />

                {formErrors.gambarUrl && (
                  <p className="text-xs text-rose-600">{formErrors.gambarUrl}</p>
                )}

                {(() => {
                  const trimmedUrl = form.gambarUrl.trim();
                  const hasInput = trimmedUrl.length > 0;
                  const validHttps = isValidHttpsImageUrl(trimmedUrl);

                  return (
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-600">
                        <span className="font-semibold text-slate-700">Pratinjau Foto Produk</span>
                        <span>
                          {!hasInput
                            ? 'Placeholder (URL kosong)'
                            : !validHttps
                              ? 'URL tidak valid'
                              : imagePreviewError
                                ? 'Gagal dimuat'
                                : 'Pratinjau langsung HTTPS'}
                        </span>
                      </div>

                      <div className="aspect-[4/3] max-w-[260px] rounded-lg overflow-hidden border border-slate-200 bg-white">
                        <JerseyImage
                          src={validHttps ? trimmedUrl : ''}
                          alt={form.namaJersey || 'Pratinjau foto jersey'}
                          club={form.klub}
                          placeholderLabel={
                            !hasInput
                              ? 'Masukkan URL HTTPS foto jersey'
                              : 'Pratinjau belum tersedia'
                          }
                          onImageLoad={() => setImagePreviewError(false)}
                          onImageError={() => setImagePreviewError(true)}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {hasInput && !validHttps && (
                        <p className="flex items-start gap-1.5 text-xs text-amber-700">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>
                            URL foto tidak valid. Pastikan tautan diawali dengan{' '}
                            <span className="font-mono font-semibold">https://</span>.
                          </span>
                        </p>
                      )}

                      {hasInput && validHttps && imagePreviewError && (
                        <p className="flex items-start gap-1.5 text-xs text-rose-600">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>
                            Gambar gagal dimuat dari URL tersebut. Periksa kembali tautan foto Anda
                            atau klik &ldquo;Ganti URL Foto&rdquo;.
                          </span>
                        </p>
                      )}
                    </div>
                  );
                })()}
              </div>

              {/* Description */}
              <div>
                <label
                  htmlFor="j-deskripsi"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Deskripsi Produk
                </label>
                <textarea
                  id="j-deskripsi"
                  rows={3}
                  value={form.deskripsi}
                  onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
                  placeholder="Jelaskan bahan kain, detail kerah, dan keaslian edisi jersey..."
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0b1933]"
                />
                {formErrors.deskripsi && (
                  <p className="text-xs text-rose-600 mt-1">{formErrors.deskripsi}</p>
                )}
              </div>
            </form>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setProductModalOpen(false)}
                className="px-4 py-2.5 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-white"
              >
                Batal
              </button>
              <button
                type="submit"
                form="admin-jersey-form"
                disabled={savingProduct}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0b1933] hover:bg-[#13274d] text-white text-sm font-semibold disabled:opacity-60"
              >
                {savingProduct && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                {editingJersey ? 'Simpan Perubahan' : 'Simpan Produk'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-jersey-title"
        >
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-md p-6 space-y-4 shadow-2xl">
            <h2 id="delete-jersey-title" className="font-display text-lg font-bold text-slate-900">
              Hapus Produk Jersey?
            </h2>
            <p className="text-sm text-slate-600">
              Apakah Anda yakin ingin menghapus <strong>{deleteTarget.namaJersey}</strong> secara
              permanen dari Cloud Firestore? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold disabled:opacity-60"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                Ya, Hapus Produk
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Inspect Order Details Modal */}
      {inspectOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="inspect-order-title"
        >
          <div className="bg-white rounded-xl border border-slate-200 w-full max-w-xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="bg-[#0b1933] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <h2 id="inspect-order-title" className="font-display text-lg font-bold">
                  Detail Pesanan
                </h2>
                <p className="font-mono text-xs text-slate-300">#{inspectOrder.orderId}</p>
              </div>
              <button
                type="button"
                aria-label="Tutup detail pesanan"
                onClick={() => setInspectOrder(null)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs text-slate-700 space-y-1.5">
                <p>
                  <strong>Nama Penerima:</strong> {inspectOrder.namaPenerima}
                </p>
                <p>
                  <strong>Email Akun:</strong> {inspectOrder.emailPemesan}
                </p>
                <p>
                  <strong>Telepon:</strong> {inspectOrder.nomorTelepon}
                </p>
                <p>
                  <strong>Alamat Pengiriman:</strong> {inspectOrder.alamatPengiriman},{' '}
                  {inspectOrder.kota} {inspectOrder.kodePos}
                </p>
                {inspectOrder.catatan && (
                  <p>
                    <strong>Catatan Pelanggan:</strong> {inspectOrder.catatan}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                  Item yang Dipesan
                </h3>
                {loadingInspect ? (
                  <div className="py-6 flex items-center gap-2 text-xs text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin" /> Memuat item pesanan...
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                    {inspectDetails.map((item) => (
                      <div key={item.detailId} className="p-3 flex items-center gap-3">
                        <div className="w-12 h-12 rounded bg-slate-100 overflow-hidden shrink-0">
                          <JerseyImage
                            src={item.gambarUrl}
                            alt={item.namaJersey}
                            club={item.klub}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {item.namaJersey}
                          </p>
                          <p className="text-xs text-slate-500">
                            {item.klub} · {item.kategori} · Ukuran {item.ukuran} · x{item.jumlah}
                          </p>
                        </div>
                        <p className="font-mono text-sm font-semibold text-[#0b1933] tabular-nums">
                          {formatRupiah(item.subtotal)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                <span className="text-sm font-semibold text-slate-700">Total Pembayaran</span>
                <span className="font-mono text-lg font-bold text-[#0b1933] tabular-nums">
                  {formatRupiah(inspectOrder.totalHarga)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
