export type UserRole = 'user' | 'admin';

export type JerseyCategory = 'Home' | 'Away' | 'Third';

export type JerseySize = 'S' | 'M' | 'L' | 'XL' | 'XXL';

export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Completed' | 'Cancelled';

export const JERSEY_CATEGORIES: JerseyCategory[] = ['Home', 'Away', 'Third'];
export const JERSEY_SIZES: JerseySize[] = ['S', 'M', 'L', 'XL', 'XXL'];
export const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Processing',
  'Shipped',
  'Completed',
  'Cancelled',
];

export interface Jersey {
  id: string;
  namaJersey: string;
  klub: string;
  musim: string;
  kategori: JerseyCategory;
  ukuranTersedia: JerseySize[];
  harga: number;
  stok: number;
  gambarUrl: string;
  deskripsi: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface JerseyFormInput {
  namaJersey: string;
  klub: string;
  musim: string;
  kategori: JerseyCategory;
  ukuranTersedia: JerseySize[];
  harga: number;
  stok: number;
  gambarUrl: string;
  deskripsi: string;
}

export interface CartItem {
  jerseyId: string;
  namaJersey: string;
  klub: string;
  kategori: JerseyCategory;
  ukuran: JerseySize;
  hargaSatuan: number;
  jumlah: number;
  stokMaks: number;
  gambarUrl: string;
}

export interface UserProfile {
  uid: string;
  namaLengkap: string;
  email: string;
  nomorTelepon: string;
  alamat: string;
  kota: string;
  kodePos: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export interface CheckoutFormInput {
  namaPenerima: string;
  nomorTelepon: string;
  alamatPengiriman: string;
  kota: string;
  kodePos: string;
  catatan: string;
}

export interface Order {
  orderId: string;
  userId: string;
  namaPenerima: string;
  emailPemesan: string;
  nomorTelepon: string;
  alamatPengiriman: string;
  kota: string;
  kodePos: string;
  catatan: string;
  status: OrderStatus;
  totalItem: number;
  totalHarga: number;
  ringkasanItem: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderDetail {
  detailId: string;
  orderId: string;
  userId: string;
  jerseyId: string;
  namaJersey: string;
  klub: string;
  kategori: JerseyCategory;
  ukuran: JerseySize;
  jumlah: number;
  hargaSatuan: number;
  subtotal: number;
  gambarUrl: string;
  createdAt: string;
}

export interface AdminMetrics {
  totalProduk: number;
  totalPengguna: number;
  totalPesanan: number;
  totalPenjualan: number;
}
