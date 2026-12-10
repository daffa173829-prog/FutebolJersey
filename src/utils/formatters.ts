import {
  AdminMetrics,
  CartItem,
  CheckoutFormInput,
  Jersey,
  JerseyCategory,
  JerseyFormInput,
  JerseySize,
  Order,
  OrderStatus,
} from '../types';

export function formatRupiah(amount: number): string {
  if (!Number.isFinite(amount)) return 'Rp 0';
  const rounded = Math.round(amount);
  const formatted = new Intl.NumberFormat('id-ID').format(rounded);
  return `Rp ${formatted}`;
}

export function formatTanggalIndonesia(isoDate: string): string {
  if (!isoDate) return '-';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export interface JerseyFilterOptions {
  search: string;
  klub: string;
  kategori: JerseyCategory | 'Semua';
  ukuran: JerseySize | 'Semua';
}

export function filterJerseys(jerseys: Jersey[], options: JerseyFilterOptions): Jersey[] {
  const query = options.search.trim().toLowerCase();

  return jerseys.filter((jersey) => {
    const matchesSearch =
      query.length === 0 ||
      jersey.namaJersey.toLowerCase().includes(query) ||
      jersey.klub.toLowerCase().includes(query) ||
      jersey.musim.toLowerCase().includes(query);

    const matchesClub = options.klub === 'Semua' || jersey.klub === options.klub;
    const matchesCategory = options.kategori === 'Semua' || jersey.kategori === options.kategori;
    const matchesSize =
      options.ukuran === 'Semua' || jersey.ukuranTersedia.includes(options.ukuran);

    return matchesSearch && matchesClub && matchesCategory && matchesSize;
  });
}

export function calculateCartTotals(items: CartItem[]): {
  totalItem: number;
  subtotal: number;
  ongkosKirim: number;
  totalAkhir: number;
} {
  const totalItem = items.reduce((acc, item) => acc + item.jumlah, 0);
  const subtotal = items.reduce((acc, item) => acc + item.hargaSatuan * item.jumlah, 0);
  const ongkosKirim = subtotal === 0 || subtotal >= 1000000 ? 0 : 25000;
  return {
    totalItem,
    subtotal,
    ongkosKirim,
    totalAkhir: subtotal + ongkosKirim,
  };
}

export function calculateAdminMetrics(
  jerseys: Jersey[],
  totalPengguna: number,
  orders: Order[],
): AdminMetrics {
  const totalPenjualan = orders
    .filter((order) => order.status !== 'Cancelled')
    .reduce((sum, order) => sum + order.totalHarga, 0);

  return {
    totalProduk: jerseys.length,
    totalPengguna,
    totalPesanan: orders.length,
    totalPenjualan,
  };
}

export function isValidHttpsImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed.length === 0 || trimmed.length > 2048) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' && parsed.hostname.length > 0;
  } catch {
    return false;
  }
}

export function validateJerseyInput(input: JerseyFormInput): Record<string, string> {
  const errors: Record<string, string> = {};
  const nama = input.namaJersey.trim();
  const klub = input.klub.trim();
  const musim = input.musim.trim();
  const gambarUrl = input.gambarUrl.trim();
  const deskripsi = input.deskripsi.trim();

  if (nama.length < 3 || nama.length > 140) {
    errors.namaJersey = 'Nama jersey harus terdiri dari 3 hingga 140 karakter.';
  }
  if (klub.length < 2 || klub.length > 100) {
    errors.klub = 'Nama klub harus terdiri dari 2 hingga 100 karakter.';
  }
  if (musim.length < 4 || musim.length > 20) {
    errors.musim = 'Musim harus terdiri dari 4 hingga 20 karakter (contoh: 2025/2026).';
  }
  if (!['Home', 'Away', 'Third'].includes(input.kategori)) {
    errors.kategori = 'Pilih kategori jersey yang valid (Home, Away, atau Third).';
  }
  if (!Array.isArray(input.ukuranTersedia) || input.ukuranTersedia.length === 0) {
    errors.ukuranTersedia = 'Pilih minimal satu ukuran jersey yang tersedia.';
  }
  if (!Number.isFinite(input.harga) || input.harga <= 0 || input.harga > 50000000) {
    errors.harga = 'Harga harus lebih dari Rp 0 dan maksimal Rp 50.000.000.';
  }
  if (!Number.isInteger(input.stok) || input.stok < 0 || input.stok > 100000) {
    errors.stok = 'Stok harus berupa bilangan bulat antara 0 hingga 100.000.';
  }
  if (gambarUrl.length === 0) {
    errors.gambarUrl = 'URL foto jersey wajib diisi.';
  } else if (gambarUrl.length > 2048) {
    errors.gambarUrl = 'URL foto jersey maksimal 2048 karakter.';
  } else if (!isValidHttpsImageUrl(gambarUrl)) {
    errors.gambarUrl = 'URL foto tidak valid. Wajib menggunakan tautan HTTPS (https://...).';
  }
  if (deskripsi.length < 10 || deskripsi.length > 2000) {
    errors.deskripsi = 'Deskripsi produk minimal 10 karakter dan maksimal 2000 karakter.';
  }

  return errors;
}

export function validateCheckoutInput(input: CheckoutFormInput): Record<string, string> {
  const errors: Record<string, string> = {};

  if (input.namaPenerima.trim().length < 2 || input.namaPenerima.trim().length > 120) {
    errors.namaPenerima = 'Nama penerima minimal 2 karakter.';
  }
  if (input.nomorTelepon.trim().length < 6 || input.nomorTelepon.trim().length > 32) {
    errors.nomorTelepon = 'Nomor telepon minimal 6 digit.';
  }
  if (input.alamatPengiriman.trim().length < 5 || input.alamatPengiriman.trim().length > 500) {
    errors.alamatPengiriman = 'Alamat pengiriman lengkap minimal 5 karakter.';
  }
  if (input.kota.trim().length < 2 || input.kota.trim().length > 100) {
    errors.kota = 'Kota atau kabupaten wajib diisi.';
  }
  if (input.kodePos.trim().length < 3 || input.kodePos.trim().length > 16) {
    errors.kodePos = 'Kode pos minimal 3 karakter.';
  }
  if (input.catatan.trim().length > 400) {
    errors.catatan = 'Catatan pesanan maksimal 400 karakter.';
  }

  return errors;
}

export function getOrderStatusLabel(status: OrderStatus): string {
  const labels: Record<OrderStatus, string> = {
    Pending: 'Menunggu Konfirmasi',
    Processing: 'Sedang Diproses',
    Shipped: 'Dalam Pengiriman',
    Completed: 'Selesai',
    Cancelled: 'Dibatalkan',
  };
  return labels[status];
}

export function getOrderStatusTone(status: OrderStatus): string {
  const tones: Record<OrderStatus, string> = {
    Pending: 'text-amber-700 bg-amber-50 border-amber-200',
    Processing: 'text-sky-700 bg-sky-50 border-sky-200',
    Shipped: 'text-indigo-700 bg-indigo-50 border-indigo-200',
    Completed: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    Cancelled: 'text-rose-700 bg-rose-50 border-rose-200',
  };
  return tones[status];
}

export function buildOrderSummary(items: CartItem[]): string {
  const summary = items
    .map((item) => `${item.namaJersey} (${item.ukuran} x${item.jumlah})`)
    .join(', ');
  return summary.length > 295 ? `${summary.slice(0, 292)}...` : summary;
}
