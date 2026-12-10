import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateAdminMetrics,
  calculateCartTotals,
  filterJerseys,
  formatRupiah,
  isValidHttpsImageUrl,
  validateCheckoutInput,
  validateJerseyInput,
} from './formatters';
import { CartItem, Jersey, Order } from '../types';

const sampleJerseys: Jersey[] = [
  {
    id: 'j1',
    namaJersey: 'Real Madrid Home Player Issue',
    klub: 'Real Madrid',
    musim: '2025/2026',
    kategori: 'Home',
    ukuranTersedia: ['S', 'M', 'L', 'XL'],
    harga: 1499000,
    stok: 18,
    gambarUrl: '/src/assets/images/jersey_madrid_home_1796738093074.jpg',
    deskripsi: 'Jersey kandang resmi Real Madrid dengan teknologi kain bernapas.',
    createdBy: 'admin1',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'j2',
    namaJersey: 'Inter Milan Away Heritage',
    klub: 'Inter Milan',
    musim: '2025/2026',
    kategori: 'Away',
    ukuranTersedia: ['M', 'L', 'XXL'],
    harga: 1299000,
    stok: 10,
    gambarUrl: '/src/assets/images/jersey_inter_navy_1796738092144.jpg',
    deskripsi: 'Jersey tandang klasik Inter Milan dengan aksen emas dan garis navy.',
    createdBy: 'admin1',
    createdAt: '2026-01-02T00:00:00.000Z',
    updatedAt: '2026-01-02T00:00:00.000Z',
  },
];

test('formatRupiah memformat angka ke mata uang Indonesia', () => {
  assert.equal(formatRupiah(1499000), 'Rp 1.499.000');
  assert.equal(formatRupiah(0), 'Rp 0');
});

test('filterJerseys menyaring berdasarkan pencarian, klub, kategori, dan ukuran', () => {
  assert.equal(
    filterJerseys(sampleJerseys, {
      search: 'madrid',
      klub: 'Semua',
      kategori: 'Semua',
      ukuran: 'Semua',
    }).length,
    1,
  );
  assert.equal(
    filterJerseys(sampleJerseys, {
      search: '',
      klub: 'Semua',
      kategori: 'Away',
      ukuran: 'XXL',
    }).length,
    1,
  );
  assert.equal(
    filterJerseys(sampleJerseys, {
      search: '',
      klub: 'Semua',
      kategori: 'Away',
      ukuran: 'S',
    }).length,
    0,
  );
});

test('calculateCartTotals menghitung subtotal, ongkir gratis di atas 1 juta, dan total akhir', () => {
  const lowCart: CartItem[] = [
    {
      jerseyId: 'j1',
      namaJersey: 'Jersey A',
      klub: 'Klub A',
      kategori: 'Home',
      ukuran: 'M',
      hargaSatuan: 500000,
      jumlah: 1,
      stokMaks: 5,
      gambarUrl: '/a.jpg',
    },
  ];
  assert.deepEqual(calculateCartTotals(lowCart), {
    totalItem: 1,
    subtotal: 500000,
    ongkosKirim: 25000,
    totalAkhir: 525000,
  });

  const freeShippingCart: CartItem[] = [{ ...lowCart[0], jumlah: 2 }];
  assert.deepEqual(calculateCartTotals(freeShippingCart), {
    totalItem: 2,
    subtotal: 1000000,
    ongkosKirim: 0,
    totalAkhir: 1000000,
  });
});

test('calculateAdminMetrics mengabaikan pesanan berstatus Cancelled dari total penjualan', () => {
  const orders: Order[] = [
    {
      orderId: 'o1',
      userId: 'u1',
      namaPenerima: 'Budi',
      emailPemesan: 'budi@example.com',
      nomorTelepon: '08123456789',
      alamatPengiriman: 'Jl. Sudirman No. 1',
      kota: 'Jakarta',
      kodePos: '10220',
      catatan: '',
      status: 'Completed',
      totalItem: 1,
      totalHarga: 1499000,
      ringkasanItem: 'Madrid Home (M x1)',
      createdAt: '2026-01-03T00:00:00.000Z',
      updatedAt: '2026-01-03T00:00:00.000Z',
    },
    {
      orderId: 'o2',
      userId: 'u2',
      namaPenerima: 'Andi',
      emailPemesan: 'andi@example.com',
      nomorTelepon: '08129998887',
      alamatPengiriman: 'Jl. Dago No. 9',
      kota: 'Bandung',
      kodePos: '40135',
      catatan: '',
      status: 'Cancelled',
      totalItem: 1,
      totalHarga: 1299000,
      ringkasanItem: 'Inter Away (L x1)',
      createdAt: '2026-01-04T00:00:00.000Z',
      updatedAt: '2026-01-04T00:00:00.000Z',
    },
  ];
  assert.deepEqual(calculateAdminMetrics(sampleJerseys, 5, orders), {
    totalProduk: 2,
    totalPengguna: 5,
    totalPesanan: 2,
    totalPenjualan: 1499000,
  });
});

test('validateJerseyInput dan validateCheckoutInput mendeteksi input tidak valid', () => {
  const jerseyErrors = validateJerseyInput({
    namaJersey: 'A',
    klub: '',
    musim: '25',
    kategori: 'Home',
    ukuranTersedia: [],
    harga: -100,
    stok: -1,
    gambarUrl: '',
    deskripsi: 'pendek',
  });
  assert.ok(jerseyErrors.namaJersey);
  assert.ok(jerseyErrors.ukuranTersedia);
  assert.ok(jerseyErrors.harga);
  assert.ok(jerseyErrors.stok);
  assert.ok(jerseyErrors.gambarUrl);

  const nonHttpsErrors = validateJerseyInput({
    namaJersey: 'Real Madrid Home Jersey',
    klub: 'Real Madrid',
    musim: '2025/2026',
    kategori: 'Home',
    ukuranTersedia: ['M', 'L'],
    harga: 450000,
    stok: 10,
    gambarUrl: 'http://cdn.clubstore.test/jersey.jpg',
    deskripsi: 'Jersey kandang Real Madrid dengan kain dry-fit.',
  });
  assert.ok(nonHttpsErrors.gambarUrl);

  const validJerseyErrors = validateJerseyInput({
    namaJersey: 'Real Madrid Home Jersey',
    klub: 'Real Madrid',
    musim: '2025/2026',
    kategori: 'Home',
    ukuranTersedia: ['M', 'L'],
    harga: 450000,
    stok: 10,
    gambarUrl: 'https://cdn.clubstore.test/images/madrid-home.jpg',
    deskripsi: 'Jersey kandang Real Madrid dengan kain dry-fit.',
  });
  assert.deepEqual(validJerseyErrors, {});

  const checkoutErrors = validateCheckoutInput({
    namaPenerima: 'A',
    nomorTelepon: '123',
    alamatPengiriman: 'Jl',
    kota: '',
    kodePos: '1',
    catatan: '',
  });
  assert.ok(checkoutErrors.namaPenerima);
  assert.ok(checkoutErrors.nomorTelepon);
  assert.ok(checkoutErrors.alamatPengiriman);
  assert.ok(checkoutErrors.kota);
  assert.ok(checkoutErrors.kodePos);
});

test('isValidHttpsImageUrl hanya menerima URL HTTPS yang valid', () => {
  assert.equal(isValidHttpsImageUrl('https://images.unsplash.com/photo-123?w=800'), true);
  assert.equal(isValidHttpsImageUrl('https://cdn.futeboljersey.id/kits/home.webp'), true);
  assert.equal(isValidHttpsImageUrl('http://cdn.futeboljersey.id/kits/home.jpg'), false);
  assert.equal(isValidHttpsImageUrl('/src/assets/images/jersey.jpg'), false);
  assert.equal(isValidHttpsImageUrl('javascript:alert(1)'), false);
  assert.equal(isValidHttpsImageUrl('bukan-url'), false);
  assert.equal(isValidHttpsImageUrl('   '), false);
});
