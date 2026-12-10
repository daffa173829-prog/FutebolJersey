import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { updateUserProfile } from '../services/userService';

interface ProfilePageProps {
  onBackToStore: () => void;
}

export function ProfilePage({ onBackToStore }: ProfilePageProps) {
  const { firebaseUser, profile, isAdmin, refreshProfile } = useAuth();

  const [namaLengkap, setNamaLengkap] = useState('');
  const [nomorTelepon, setNomorTelepon] = useState('');
  const [alamat, setAlamat] = useState('');
  const [kota, setKota] = useState('');
  const [kodePos, setKodePos] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (profile) {
      setNamaLengkap(profile.namaLengkap);
      setNomorTelepon(profile.nomorTelepon);
      setAlamat(profile.alamat);
      setKota(profile.kota);
      setKodePos(profile.kodePos);
    }
  }, [profile]);

  if (!firebaseUser) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
        <p className="text-slate-600 mb-4">Silakan masuk untuk mengelola profil Anda.</p>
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (namaLengkap.trim().length < 2 || namaLengkap.trim().length > 120) {
      setError('Nama lengkap harus terdiri dari 2 hingga 120 karakter.');
      return;
    }

    setSaving(true);
    try {
      await updateUserProfile(firebaseUser.uid, {
        namaLengkap,
        nomorTelepon,
        alamat,
        kota,
        kodePos,
      });
      await refreshProfile();
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui profil.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-8">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0b1933]">
          Profil Pelanggan
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Kelola identitas dan alamat pengiriman default Anda untuk checkout lebih cepat.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="pb-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Email Terdaftar</p>
            <p className="text-sm font-semibold text-slate-900">
              {profile?.email || firebaseUser.email}
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Peran Akun</p>
            <p className="text-sm font-semibold text-[#0b1933]">
              {isAdmin ? 'Administrator' : 'Pelanggan (User)'}
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            Perubahan profil berhasil disimpan ke database.
          </div>
        )}

        <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
          <div>
            <label
              htmlFor="prof-nama"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Nama Lengkap
            </label>
            <input
              id="prof-nama"
              type="text"
              required
              value={namaLengkap}
              onChange={(e) => setNamaLengkap(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0b1933]"
            />
          </div>

          <div>
            <label
              htmlFor="prof-telp"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Nomor Telepon / WhatsApp
            </label>
            <input
              id="prof-telp"
              type="tel"
              value={nomorTelepon}
              onChange={(e) => setNomorTelepon(e.target.value)}
              placeholder="0812xxxxxxxx"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0b1933]"
            />
          </div>

          <div>
            <label
              htmlFor="prof-alamat"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Alamat Pengiriman Default
            </label>
            <textarea
              id="prof-alamat"
              rows={3}
              value={alamat}
              onChange={(e) => setAlamat(e.target.value)}
              placeholder="Alamat jalan, nomor rumah, kecamatan"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0b1933]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="prof-kota"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Kota / Kabupaten
              </label>
              <input
                id="prof-kota"
                type="text"
                value={kota}
                onChange={(e) => setKota(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0b1933]"
              />
            </div>

            <div>
              <label
                htmlFor="prof-kodepos"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Kode Pos
              </label>
              <input
                id="prof-kodepos"
                type="text"
                value={kodePos}
                onChange={(e) => setKodePos(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0b1933]"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0b1933] hover:bg-[#13274d] text-white text-sm font-semibold transition-colors disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="w-4 h-4" aria-hidden="true" />
              )}
              Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
