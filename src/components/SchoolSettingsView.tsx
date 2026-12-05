import { Download, ImagePlus, RotateCcw, Save, Trash2, Upload } from 'lucide-react';
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import type { SchoolProfile, ViolenceReport } from '../types/report';
import { processLogoFileToDataUrl } from '../utils/logoHelper';
import { SchoolLetterhead } from './SchoolLetterhead';

interface SchoolSettingsViewProps {
  profile: SchoolProfile;
  reports: ViolenceReport[];
  onSaveProfile: (profile: SchoolProfile) => void;
  onImportReports: (reports: ViolenceReport[]) => void;
  onResetDemoData: () => void;
}

export function SchoolSettingsView({
  profile,
  reports,
  onSaveProfile,
  onImportReports,
  onResetDemoData,
}: SchoolSettingsViewProps) {
  const [form, setForm] = useState<SchoolProfile>(profile);
  const [logoError, setLogoError] = useState<string>('');
  const [importMessage, setImportMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const leftLogoInputRef = useRef<HTMLInputElement>(null);
  const rightLogoInputRef = useRef<HTMLInputElement>(null);

  const handleLogoUpload = async (
    slot: 'leftLogoDataUrl' | 'rightLogoDataUrl',
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setLogoError('');
      const dataUrl = await processLogoFileToDataUrl(file);
      const next = { ...form, [slot]: dataUrl };
      setForm(next);
      onSaveProfile(next);
    } catch (err) {
      setLogoError(err instanceof Error ? err.message : 'Gagal memproses berkas logo.');
    } finally {
      e.target.value = '';
    }
  };

  const handleRemoveLogo = (slot: 'leftLogoDataUrl' | 'rightLogoDataUrl') => {
    setLogoError('');
    const next = { ...form, [slot]: '' };
    setForm(next);
    onSaveProfile(next);
  };

  const updateField = <K extends keyof SchoolProfile>(key: K, value: SchoolProfile[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSaveProfile(form);
  };

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      schoolProfile: form,
      reports,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `arsip-tppk-${form.npsn || 'sekolah'}-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { schoolProfile?: SchoolProfile; reports?: ViolenceReport[] };
      if (!Array.isArray(parsed.reports)) {
        setImportMessage({ type: 'err', text: 'Format berkas JSON tidak valid (daftar laporan tidak ditemukan).' });
        return;
      }
      if (parsed.schoolProfile) {
        setForm(parsed.schoolProfile);
        onSaveProfile(parsed.schoolProfile);
      }
      onImportReports(parsed.reports);
      setImportMessage({
        type: 'ok',
        text: `Berhasil memulihkan ${parsed.reports.length} laporan dari cadangan JSON.`,
      });
    } catch {
      setImportMessage({ type: 'err', text: 'Gagal membaca berkas JSON. Pastikan berkas tidak rusak.' });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Profil Sekolah & Struktur Tim TPPK
        </h1>
        <p className="text-sm text-slate-600">
          Identitas ini otomatis digunakan pada kop surat dan kolom pengesahan dokumen resmi A4.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <h2 className="font-display text-base font-semibold text-slate-900 border-b border-slate-200 pb-3">
            Identitas Satuan Pendidikan
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="school-name" className="block text-sm font-medium text-slate-800">
                Nama Satuan Pendidikan
              </label>
              <input
                id="school-name"
                type="text"
                required
                value={form.schoolName}
                onChange={(e) => updateField('schoolName', e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="school-npsn" className="block text-sm font-medium text-slate-800">
                  NPSN
                </label>
                <input
                  id="school-npsn"
                  type="text"
                  value={form.npsn}
                  onChange={(e) => updateField('npsn', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="school-level" className="block text-sm font-medium text-slate-800">
                  Jenjang
                </label>
                <select
                  id="school-level"
                  value={form.educationLevel}
                  onChange={(e) =>
                    updateField('educationLevel', e.target.value as SchoolProfile['educationLevel'])
                  }
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  <option value="SD/MI">SD/MI</option>
                  <option value="SMP/MTs">SMP/MTs</option>
                  <option value="SMA/SMK/MA">SMA/SMK/MA</option>
                  <option value="SLB">SLB</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="regional-government" className="block text-sm font-medium text-slate-800">
                Pemerintah Daerah (Baris 1 Kop Surat)
              </label>
              <input
                id="regional-government"
                type="text"
                value={form.regionalGovernment ?? ''}
                onChange={(e) => updateField('regionalGovernment', e.target.value)}
                placeholder="Contoh: Pemerintah Kabupaten Luwu Utara"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="education-office" className="block text-sm font-medium text-slate-800">
                Dinas Pendidikan (Baris 2 Kop Surat)
              </label>
              <input
                id="education-office"
                type="text"
                value={form.educationOffice}
                onChange={(e) => updateField('educationOffice', e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="md:col-span-2 space-y-1.5">
              <label htmlFor="school-address" className="block text-sm font-medium text-slate-800">
                Alamat Jalan / Desa
              </label>
              <input
                id="school-address"
                type="text"
                value={form.address}
                onChange={(e) => updateField('address', e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="school-district" className="block text-sm font-medium text-slate-800">
                Kecamatan
              </label>
              <input
                id="school-district"
                type="text"
                value={form.district}
                onChange={(e) => updateField('district', e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="school-regency" className="block text-sm font-medium text-slate-800">
                Kabupaten / Kota
              </label>
              <input
                id="school-regency"
                type="text"
                value={form.regency}
                onChange={(e) => updateField('regency', e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="school-province" className="block text-sm font-medium text-slate-800">
                Provinsi
              </label>
              <input
                id="school-province"
                type="text"
                value={form.province}
                onChange={(e) => updateField('province', e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label htmlFor="school-phone" className="block text-sm font-medium text-slate-800">
                  Telepon
                </label>
                <input
                  id="school-phone"
                  type="text"
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="school-email" className="block text-sm font-medium text-slate-800">
                  Email Resmi Sekolah
                </label>
                <input
                  id="school-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <h2 className="font-display text-base font-semibold text-slate-900 border-b border-slate-200 pb-3">
            Penanda Tangan & SK Tim TPPK
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="principal-name" className="block text-sm font-medium text-slate-800">
                Nama Kepala Sekolah
              </label>
              <input
                id="principal-name"
                type="text"
                value={form.principalName}
                onChange={(e) => updateField('principalName', e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="principal-nip" className="block text-sm font-medium text-slate-800">
                NIP Kepala Sekolah
              </label>
              <input
                id="principal-nip"
                type="text"
                value={form.principalNip}
                onChange={(e) => updateField('principalNip', e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tppk-chair" className="block text-sm font-medium text-slate-800">
                Ketua TPPK
              </label>
              <input
                id="tppk-chair"
                type="text"
                value={form.tppkChairName}
                onChange={(e) => updateField('tppkChairName', e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tppk-chair-nip" className="block text-sm font-medium text-slate-800">
                NIP Ketua TPPK
              </label>
              <input
                id="tppk-chair-nip"
                type="text"
                value={form.tppkChairNip}
                onChange={(e) => updateField('tppkChairNip', e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tppk-secretary" className="block text-sm font-medium text-slate-800">
                Sekretaris / Anggota TPPK
              </label>
              <input
                id="tppk-secretary"
                type="text"
                value={form.tppkSecretaryName}
                onChange={(e) => updateField('tppkSecretaryName', e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tppk-decree" className="block text-sm font-medium text-slate-800">
                Nomor SK Pembentukan TPPK
              </label>
              <input
                id="tppk-decree"
                type="text"
                value={form.tppkDecreeNumber}
                onChange={(e) => updateField('tppkDecreeNumber', e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Logo Kop Surat Resmi
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Unggah logo instansi/daerah di kiri dan/atau logo sekolah di kanan. Logo otomatis disesuaikan ukurannya dan muncul pada dokumen cetak A4.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="border border-slate-200 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-slate-800">Logo Kiri (Pemda / Dinas)</span>
                {form.leftLogoDataUrl && (
                  <button
                    type="button"
                    onClick={() => handleRemoveLogo('leftLogoDataUrl')}
                    aria-label="Hapus logo kiri"
                    className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-4">
                <div className="h-16 w-16 shrink-0 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden">
                  {form.leftLogoDataUrl ? (
                    <img
                      src={form.leftLogoDataUrl}
                      alt="Pratinjau logo kiri"
                      className="h-14 w-14 object-contain"
                    />
                  ) : (
                    <ImagePlus className="h-5 w-5 text-slate-400" aria-hidden="true" />
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{form.leftLogoDataUrl ? 'Ganti Logo Kiri' : 'Unggah Logo Kiri'}</span>
                    <input
                      ref={leftLogoInputRef}
                      id="left-logo-upload"
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={(e) => handleLogoUpload('leftLogoDataUrl', e)}
                      className="sr-only"
                    />
                  </label>
                  <p className="text-[11px] text-slate-500">PNG transparan, JPG, atau SVG (maks. 5 MB)</p>
                </div>
              </div>
            </div>

            <div className="border border-slate-200 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-slate-800">Logo Kanan (Sekolah — Opsional)</span>
                {form.rightLogoDataUrl && (
                  <button
                    type="button"
                    onClick={() => handleRemoveLogo('rightLogoDataUrl')}
                    aria-label="Hapus logo kanan"
                    className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Hapus</span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-4">
                <div className="h-16 w-16 shrink-0 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center overflow-hidden">
                  {form.rightLogoDataUrl ? (
                    <img
                      src={form.rightLogoDataUrl}
                      alt="Pratinjau logo kanan"
                      className="h-14 w-14 object-contain"
                    />
                  ) : (
                    <ImagePlus className="h-5 w-5 text-slate-400" aria-hidden="true" />
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{form.rightLogoDataUrl ? 'Ganti Logo Kanan' : 'Unggah Logo Kanan'}</span>
                    <input
                      ref={rightLogoInputRef}
                      id="right-logo-upload"
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      onChange={(e) => handleLogoUpload('rightLogoDataUrl', e)}
                      className="sr-only"
                    />
                  </label>
                  <p className="text-[11px] text-slate-500">PNG transparan, JPG, atau SVG (maks. 5 MB)</p>
                </div>
              </div>
            </div>
          </div>

          {logoError && (
            <p role="alert" className="text-xs font-medium text-red-600">
              {logoError}
            </p>
          )}

          <div className="pt-2 space-y-2">
            <p className="text-xs font-medium text-slate-600">Pratinjau Kop Surat pada Dokumen:</p>
            <div className="border border-slate-200 rounded-lg bg-white p-5">
              <SchoolLetterhead profile={form} />
            </div>
          </div>
        </section>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>Simpan Profil Sekolah</span>
          </button>
        </div>
      </form>

      {/* Backup & Restore */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div>
          <h2 className="font-display text-base font-semibold text-slate-900">
            Cadangan & Pemulihan Arsip Lokal
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Data tersimpan di peramban perangkat ini. Unduh cadangan JSON secara berkala untuk arsip sekolah.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Unduh Cadangan JSON</span>
          </button>

          <label className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer">
            <Upload className="h-4 w-4" aria-hidden="true" />
            <span>Impor Cadangan JSON</span>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportJson}
              className="sr-only"
            />
          </label>

          <button
            type="button"
            onClick={onResetDemoData}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:text-red-700 hover:border-red-200 hover:bg-red-50"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Pulihkan Contoh Bawaan</span>
          </button>
        </div>

        {importMessage && (
          <p
            className={`text-xs font-medium ${
              importMessage.type === 'ok' ? 'text-emerald-700' : 'text-red-600'
            }`}
          >
            {importMessage.text}
          </p>
        )}
      </section>
    </div>
  );
}
