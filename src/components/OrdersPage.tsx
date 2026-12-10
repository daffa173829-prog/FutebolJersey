import { useCallback, useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Loader2, Package, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  fetchOrderDetails,
  fetchUserOrders,
  updateOrderStatus,
} from '../services/orderService';
import { Order, OrderDetail } from '../types';
import {
  formatRupiah,
  formatTanggalIndonesia,
  getOrderStatusLabel,
  getOrderStatusTone,
} from '../utils/formatters';
import { JerseyImage } from './JerseyImage';

interface OrdersPageProps {
  onBackToStore: () => void;
}

export function OrdersPage({ onBackToStore }: OrdersPageProps) {
  const { authReady, firebaseUser } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [detailsMap, setDetailsMap] = useState<Record<string, OrderDetail[]>>({});
  const [loadingDetailId, setLoadingDetailId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    if (!authReady || !firebaseUser) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const list = await fetchUserOrders(firebaseUser.uid);
      setOrders(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat riwayat pesanan.');
    } finally {
      setLoading(false);
    }
  }, [authReady, firebaseUser]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  const toggleOrderDetails = async (orderId: string) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
      return;
    }
    setExpandedOrderId(orderId);
    if (!detailsMap[orderId]) {
      setLoadingDetailId(orderId);
      try {
        const items = await fetchOrderDetails(orderId);
        setDetailsMap((prev) => ({ ...prev, [orderId]: items }));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat rincian pesanan.');
      } finally {
        setLoadingDetailId(null);
      }
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    setCancellingId(orderId);
    try {
      await updateOrderStatus(orderId, 'Cancelled');
      setOrders((prev) =>
        prev.map((ord) => (ord.orderId === orderId ? { ...ord, status: 'Cancelled' } : ord)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membatalkan pesanan.');
    } finally {
      setCancellingId(null);
    }
  };

  if (!firebaseUser) {
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center">
        <p className="text-slate-600 mb-4">Silakan masuk untuk melihat riwayat pesanan Anda.</p>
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

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0b1933]">
            Riwayat Pesanan Saya
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Pantau status pengiriman dan rincian jersey yang pernah Anda pesan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void loadOrders()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          Muat Ulang
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-800"
        >
          {error}
        </div>
      )}

      {loading ? (
        <div className="py-16 flex items-center justify-center text-slate-500 gap-2 text-sm">
          <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
          Memuat riwayat pesanan...
        </div>
      ) : orders.length === 0 ? (
        <div className="border border-slate-200 rounded-xl bg-slate-50 p-12 text-center">
          <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" aria-hidden="true" />
          <h2 className="font-display text-lg font-bold text-[#0b1933] mb-1">
            Belum Ada Pesanan
          </h2>
          <p className="text-sm text-slate-600 mb-6">
            Anda belum melakukan pemesanan jersey. Mulai jelajahi katalog kami sekarang.
          </p>
          <button
            type="button"
            onClick={onBackToStore}
            className="px-5 py-2.5 rounded-lg bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-sm font-bold"
          >
            Belanja Jersey Sekarang
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const expanded = expandedOrderId === order.orderId;
            const details = detailsMap[order.orderId] ?? [];
            return (
              <section
                key={order.orderId}
                className="border border-slate-200 rounded-xl bg-white overflow-hidden"
              >
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-xs font-semibold text-slate-900">
                        #{order.orderId}
                      </span>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-md border text-xs font-semibold ${getOrderStatusTone(
                          order.status,
                        )}`}
                      >
                        {getOrderStatusLabel(order.status)} ({order.status})
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-900">{order.ringkasanItem}</p>
                    <p className="text-xs text-slate-500">
                      {formatTanggalIndonesia(order.createdAt)} · Tujuan: {order.kota}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                    <div className="text-left sm:text-right mr-2">
                      <p className="text-xs text-slate-500">{order.totalItem} item</p>
                      <p className="font-mono text-base font-bold text-[#0b1933] tabular-nums">
                        {formatRupiah(order.totalHarga)}
                      </p>
                    </div>

                    {order.status === 'Pending' && (
                      <button
                        type="button"
                        disabled={cancellingId === order.orderId}
                        onClick={() => void handleCancelOrder(order.orderId)}
                        className="px-3 py-2 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold disabled:opacity-50"
                      >
                        {cancellingId === order.orderId ? 'Membatalkan...' : 'Batalkan'}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => void toggleOrderDetails(order.orderId)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800"
                    >
                      Rincian
                      {expanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="border-t border-slate-200 bg-slate-50 p-5 space-y-4">
                    <div className="text-xs text-slate-600 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <p>
                        <strong>Penerima:</strong> {order.namaPenerima} ({order.nomorTelepon})
                      </p>
                      <p>
                        <strong>Alamat:</strong> {order.alamatPengiriman}, {order.kota}{' '}
                        {order.kodePos}
                      </p>
                      {order.catatan && (
                        <p className="sm:col-span-2">
                          <strong>Catatan:</strong> {order.catatan}
                        </p>
                      )}
                    </div>

                    {loadingDetailId === order.orderId ? (
                      <div className="text-xs text-slate-500 flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" /> Memuat rincian item...
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-200 bg-white border border-slate-200 rounded-lg">
                        {details.map((item) => (
                          <div key={item.detailId} className="p-3.5 flex items-center gap-4">
                            <div className="w-14 h-14 rounded bg-slate-100 overflow-hidden shrink-0">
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
                                {item.klub} · {item.kategori} · Ukuran {item.ukuran} · x
                                {item.jumlah}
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
                )}
              </section>
            );
          })}
        </div>
      )}
    </main>
  );
}
