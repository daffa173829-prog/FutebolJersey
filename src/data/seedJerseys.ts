import { Jersey } from '../types';

export const SEED_JERSEYS: Omit<Jersey, 'createdBy' | 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'real-madrid-home-2526',
    namaJersey: 'Real Madrid Home Authentic Match',
    klub: 'Real Madrid',
    musim: '2025/2026',
    kategori: 'Home',
    ukuranTersedia: ['S', 'M', 'L', 'XL', 'XXL'],
    harga: 1499000,
    stok: 24,
    gambarUrl:
      'https://images.footballfanatics.com/real-madrid/real-madrid-adidas-home-shirt-2024-25_ss5_p-201835712+pv-1+u-eftcnskozotn835dfv2k+v-sutqzeqik9gfxy0dcw3u.jpg?_hv=2&w=1018',
    deskripsi:
      'Jersey kandang Real Madrid edisi pemain dengan material rajut mikro ringan, kerah navy-emas klasik, serta sirkulasi udara cepat untuk kenyamanan sepanjang pertandingan.',
  },
  {
    id: 'timnas-garuda-home-2526',
    namaJersey: 'Timnas Indonesia Garuda Home Pro',
    klub: 'Timnas Indonesia',
    musim: '2025/2026',
    kategori: 'Home',
    ukuranTersedia: ['S', 'M', 'L', 'XL', 'XXL'],
    harga: 999000,
    stok: 32,
    gambarUrl: 'https://api-hevn.topscore.id/uploads/1710999251.jpg',
    deskripsi:
      'Jersey kandang merah marun kebanggaan Garuda dengan trim kerah putih-emas, jahitan ergonomis di bahu, dan kain cepat kering berstandar pertandingan internasional.',
  },
  {
    id: 'inter-milan-home-2526',
    namaJersey: 'Inter Milan Nerazzurri Striker Kit',
    klub: 'Inter Milan',
    musim: '2025/2026',
    kategori: 'Home',
    ukuranTersedia: ['S', 'M', 'L', 'XL'],
    harga: 1399000,
    stok: 16,
    gambarUrl: 'https://www.prodirectsport.com/cdn/shop/files/1016937_main.jpg?v=1795092582&width=600',
    deskripsi:
      'Desain garis vertikal biru navy dan hitam legendaris dengan sentuhan lis emas pada kerah dan lengan. Potongan atletis modern yang nyaman dipakai di lapangan maupun kasual.',
  },
  {
    id: 'fc-barcelona-away-2526',
    namaJersey: 'FC Barcelona Midnight Away Edition',
    klub: 'FC Barcelona',
    musim: '2025/2026',
    kategori: 'Away',
    ukuranTersedia: ['S', 'M', 'L', 'XL', 'XXL'],
    harga: 1449000,
    stok: 19,
    gambarUrl: 'https://thumblr.uniid.it/product/369039/f06bcf33d390.jpg?width=3840&format=webp&q=75',
    deskripsi:
      'Jersey tandang berwarna biru malam pekat dengan aksen garis bahu kuning cerah dan tekstur jacquard geometris halus di seluruh panel depan.',
  },
  {
    id: 'manchester-city-third-2526',
    namaJersey: 'Manchester City Geometric Third Kit',
    klub: 'Manchester City',
    musim: '2025/2026',
    kategori: 'Third',
    ukuranTersedia: ['M', 'L', 'XL', 'XXL'],
    harga: 1349000,
    stok: 14,
    gambarUrl: 'https://www.prodirectsport.com/cdn/shop/files/1018440_main.jpg?v=1794492272',
    deskripsi:
      'Jersey ketiga dengan pola grafis kontemporer biru slate dan putih kontras tinggi, dipadukan kerah polo navy berstruktur rapi.',
  },
  {
    id: 'aurum-fc-away-2526',
    namaJersey: 'Arsenal Heritage Navy Gold Away',
    klub: 'Arsenal',
    musim: '2025/2026',
    kategori: 'Away',
    ukuranTersedia: ['S', 'M', 'L', 'XL'],
    harga: 1379000,
    stok: 11,
    gambarUrl:
      'https://assets.adidas.com/images/w_500,f_auto,q_auto/588311e46186457b81db1df5428c285e_9366/Jersey_Arsenal_Away_24-25_Hitam_IT6148_HM1.jpg',
    deskripsi:
      'Edisi tandang biru tua elegan dengan kerah polo kuning keemasan, jahitan samping kontras, dan tekstur tenun premium yang tahan lama.',
  },
  {
    id: 'bayern-munich-third-2526',
    namaJersey: 'Bayern Munich Alpine White Third',
    klub: 'Bayern Munich',
    musim: '2025/2026',
    kategori: 'Third',
    ukuranTersedia: ['S', 'M', 'L', 'XL'],
    harga: 1299000,
    stok: 9,
    gambarUrl:
      'https://images.footballfanatics.com/bayern-munich/fc-bayern-adidas-third-shirt-2024-25_ss5_p-201164687+pv-1+u-nzpfvvtypm7szqoi7o4b+v-jd9th1j3buxrnihkpcqq.jpg',
    deskripsi:
      'Jersey ketiga bernuansa putih bersih dengan detail biru tua dan emas di bagian manset, dirancang dengan panel ventilasi samping untuk mobilitas maksimal.',
  },
  {
    id: 'liverpool-away-2526',
    namaJersey: 'Liverpool Crimson Matchday Edition',
    klub: 'Liverpool',
    musim: '2025/2026',
    kategori: 'Home',
    ukuranTersedia: ['S', 'M', 'L', 'XL', 'XXL'],
    harga: 1429000,
    stok: 21,
    gambarUrl:
      'https://static.nike.com/a/images/t_PDP_1728_v1/f_auto,q_auto:eco/b4e36fa3-7a09-463d-ba35-0aff51968a97/LFC+M+NK+DF+JSY+SS+STAD+HM.png',
    deskripsi:
      'Jersey kandang merah klasik dengan kerah V-neck berlist emas dan bahan elastis ringan yang menjaga suhu tubuh tetap stabil.',
  },
];
