import { ShieldCheck, X } from 'lucide-react';
import firebaseConfig from '../../firebase-applet-config.json';
import { BOOTSTRAP_ADMIN_EMAIL } from '../firebase/config';

interface SetupGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SetupGuideModal({ isOpen, onClose }: SetupGuideModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="setup-guide-title"
    >
      <div className="bg-white rounded-xl border border-slate-200 w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden shadow-xl">
        <div className="bg-[#0b1933] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-yellow-400" aria-hidden="true" />
            <h2 id="setup-guide-title" className="font-display text-lg font-bold">
              Panduan Konfigurasi Firebase & Akun Admin
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan konfigurasi"
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6 text-sm text-slate-700 leading-relaxed">
          <section className="space-y-2">
            <h3 className="font-display text-base font-bold text-[#0b1933]">
              1. Status Proyek Firebase Terhubung
            </h3>
            <p>
              Aplikasi FutebolJersey telah terhubung ke proyek Firebase{' '}
              <span className="font-mono font-semibold text-slate-900">
                {firebaseConfig.projectId}
              </span>{' '}
              dengan database Firestore{' '}
              <span className="font-mono font-semibold text-slate-900">
                {firebaseConfig.firestoreDatabaseId}
              </span>{' '}
              dan aturan keamanan (Security Rules) berbasis peran yang sudah diterapkan.
            </p>
          </section>

          <section className="space-y-2">
            <h3 className="font-display text-base font-bold text-[#0b1933]">
              2. Cara Membuat Akun Admin Pertama Secara Aman
            </h3>
            <p>
              Demi keamanan, kata sandi admin tidak pernah disimpan di kode aplikasi dan pengguna
              biasa tidak dapat mengubah perannya sendiri menjadi Admin. Ada dua cara aman untuk
              mengaktifkan akses Admin:
            </p>
            <ol className="list-decimal pl-5 space-y-2">
              <li>
                <strong>Melalui Akun Pemilik Terverifikasi (Otomatis):</strong> Masuk menggunakan
                tombol <strong>Masuk dengan Google</strong> memakai akun{' '}
                <span className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">
                  {BOOTSTRAP_ADMIN_EMAIL}
                </span>
                . Aturan Firestore memverifikasi email dan status <span className="font-mono">email_verified == true</span> secara langsung di server.
              </li>
              <li>
                <strong>Menambahkan Admin Lain di Firebase Console:</strong>
                <ul className="list-disc pl-5 mt-1 space-y-1 text-slate-600">
                  <li>
                    Minta calon admin mendaftar / masuk terlebih dahulu ke aplikasi agar mendapatkan{' '}
                    <strong>User UID</strong> di menu <em>Authentication &gt; Users</em>.
                  </li>
                  <li>
                    Buka <em>Firestore Database</em> di Firebase Console pada database{' '}
                    <span className="font-mono">{firebaseConfig.firestoreDatabaseId}</span>.
                  </li>
                  <li>
                    Buat dokumen baru di koleksi <span className="font-mono">admins</span> dengan{' '}
                    <strong>Document ID = UID pengguna tersebut</strong> dan field:{' '}
                    <span className="font-mono">uid</span> (string),{' '}
                    <span className="font-mono">email</span> (string), dan{' '}
                    <span className="font-mono">grantedAt</span> (timestamp).
                  </li>
                </ul>
              </li>
            </ol>
          </section>

          <section className="space-y-2">
            <h3 className="font-display text-base font-bold text-[#0b1933]">
              3. Login Email/Kata Sandi & Foto Produk (URL HTTPS)
            </h3>
            <ul className="list-disc pl-5 space-y-1.5 text-slate-600">
              <li>
                <strong>Login Email/Kata Sandi (Opsional):</strong> Login Google sudah aktif
                otomatis. Jika ingin mengaktifkan pendaftaran Email/Kata Sandi, buka Firebase
                Console &gt; <em>Authentication &gt; Sign-in method</em> &gt; aktifkan{' '}
                <strong>Email/Password</strong>.
              </li>
              <li>
                <strong>Foto Produk Berbasis URL HTTPS:</strong> Foto jersey disimpan langsung
                sebagai tautan HTTPS publik di field <span className="font-mono">gambarUrl</span>{' '}
                pada koleksi Cloud Firestore <span className="font-mono">jerseys</span> tanpa
                memerlukan Firebase Storage.
              </li>
            </ul>
          </section>
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-lg bg-[#0b1933] text-white text-sm font-semibold hover:bg-[#13274d] transition-colors"
          >
            Mengerti
          </button>
        </div>
      </div>
    </div>
  );
}
