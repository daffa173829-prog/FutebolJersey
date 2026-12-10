# FutebolJersey

Aplikasi web toko jersey sepak bola online modern dengan katalog lengkap (Home, Away, Third), keranjang belanja, pelacakan pesanan, serta dashboard admin berbasis cloud.

> **Tugas Mata Kuliah Cloud Computing**  
> **Nama:** Fadly Daffa Wahyudi  
> **NIM:** 241011701018  
> **Kelas:** 05SIFP005  
> **Program Studi:** Sistem Informasi S-1, Universitas Pamulang

## Fitur Utama

- **Katalog & Pencarian Jersey:** Filter produk berdasarkan nama, klub, kategori (*Home*, *Away*, *Third*), dan ukuran (`S`–`XXL`).
- **Detail Produk:** Informasi stok, musim, deskripsi, pemilihan ukuran, dan penambahan ke keranjang.
- **Keranjang Belanja & Checkout:** Perhitungan subtotal otomatis, gratis ongkos kirim untuk pembelian minimal Rp 1.000.000, serta validasi data pengiriman.
- **Autentikasi & Profil Pengguna:** Login dengan Google / Firebase Authentication serta pengelolaan profil pengguna.
- **Pelacakan Pesanan:** Riwayat dan status pesanan pelanggan secara *real-time* melalui Cloud Firestore.
- **Dashboard Admin:** Pengelolaan katalog jersey (tambah, ubah, hapus), pemantauan metrik penjualan, dan pembaruan status pesanan.

## Teknologi yang Digunakan

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Motion, Lucide React
- **Backend & Cloud (BaaS):** Firebase Authentication & Cloud Firestore (`firebase-applet-config.json`, `firestore.rules`)

## Struktur Proyek

```text
FutebolJersey/
├── src/
│   ├── assets/images/      # Aset gambar jersey dan hero banner
│   ├── components/         # Komponen UI (Navbar, CatalogSection, CartDrawer, AdminDashboard, dll.)
│   ├── context/            # State global (AuthContext, CartContext)
│   ├── data/               # Data awal katalog (seedJerseys.ts)
│   ├── firebase/           # Inisialisasi Firebase & Firestore (config.ts)
│   ├── services/           # Layanan CRUD Firestore (jerseyService, orderService, userService)
│   ├── types/              # Definisi tipe TypeScript
│   ├── utils/              # Fungsi utilitas, validasi, dan unit test
│   ├── App.tsx             # Komponen utama aplikasi
│   └── main.tsx            # Entry point React
├── firebase-applet-config.json
├── firebase-blueprint.json
├── firestore.rules
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Cara Menjalankan Secara Lokal

**Prasyarat:** Node.js (disarankan versi 20+)

1. **Install dependensi:**
   ```bash
   npm install
   ```
2. **Jalankan server development:**
   ```bash
   npm run dev
   ```
   Aplikasi dapat diakses di `http://localhost:3000`.
3. **Pemeriksaan tipe TypeScript:**
   ```bash
   npm run lint
   ```
4. **Build untuk produksi:**
   ```bash
   npm run build
   ```

## Konfigurasi & Deployment Cloud

- Konfigurasi proyek Firebase tersimpan pada `firebase-applet-config.json` dengan aturan keamanan database di `firestore.rules`.
- Hasil build produksi (`npm run build`) akan menghasilkan folder `dist/` yang siap di-deploy ke **Firebase Hosting**, **Vercel**, atau **Netlify**.
