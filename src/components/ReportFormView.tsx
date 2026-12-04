import { ArrowLeft, Plus, Save, Trash2 } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type {
  HandlingChecklist,
  InvolvedParty,
  PartyRole,
  ReportStatus,
  SchoolProfile,
  SeverityLevel,
  ValidationErrors,
  ViolenceCategory,
  ViolenceReport,
} from '../types/report';
import {
  CATEGORY_DESCRIPTIONS,
  CATEGORY_LABELS,
  CHECKLIST_LABELS,
  ROLE_LABELS,
  SEVERITY_LABELS,
  STATUS_LABELS,
  generateReportNumber,
  validateReportDraft,
} from '../utils/reportLogic';

interface ReportFormViewProps {
  existingReports: ViolenceReport[];
  schoolProfile: SchoolProfile;
  initialReport?: ViolenceReport;
  onSave: (report: ViolenceReport, isEdit: boolean) => void;
  onCancel: () => void;
}

function createEmptyParty(role: PartyRole = 'korban'): InvolvedParty {
  return {
    id: `party-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: '',
    role,
    affiliation: '',
    notes: '',
  };
}

export function ReportFormView({
  existingReports,
  schoolProfile,
  initialReport,
  onSave,
  onCancel,
}: ReportFormViewProps) {
  const isEdit = Boolean(initialReport);
  const today = new Date().toISOString().slice(0, 10);

  const [title, setTitle] = useState(initialReport?.title ?? '');
  const [category, setCategory] = useState<ViolenceCategory>(initialReport?.category ?? 'perundungan');
  const [severity, setSeverity] = useState<SeverityLevel>(initialReport?.severity ?? 'sedang');
  const [status, setStatus] = useState<ReportStatus>(initialReport?.status ?? 'diterima');
  const [incidentDate, setIncidentDate] = useState(initialReport?.incidentDate ?? today);
  const [incidentTime, setIncidentTime] = useState(initialReport?.incidentTime ?? '09:00');
  const [reportedDate, setReportedDate] = useState(initialReport?.reportedDate ?? today);
  const [location, setLocation] = useState(initialReport?.location ?? '');
  const [reporterName, setReporterName] = useState(initialReport?.reporterName ?? '');
  const [reporterRole, setReporterRole] = useState(initialReport?.reporterRole ?? 'Guru / Wali Kelas');
  const [isAnonymousReporter, setIsAnonymousReporter] = useState(
    initialReport?.isAnonymousReporter ?? false
  );
  const [chronology, setChronology] = useState(initialReport?.chronology ?? '');
  const [evidenceSummary, setEvidenceSummary] = useState(initialReport?.evidenceSummary ?? '');
  const [parties, setParties] = useState<InvolvedParty[]>(
    initialReport?.parties && initialReport.parties.length > 0
      ? initialReport.parties
      : [createEmptyParty('korban'), createEmptyParty('terlapor')]
  );
  const [checklist, setChecklist] = useState<HandlingChecklist>(
    initialReport?.checklist ?? {
      penerimaanPengaduan: true,
      perlindunganKorban: false,
      pemeriksaanFakta: false,
      pemanggilanOrangTua: false,
      layananKonseling: false,
      pembinaanSanksi: false,
      koordinasiDinas: false,
    }
  );
  const [immediateAction, setImmediateAction] = useState(initialReport?.immediateAction ?? '');
  const [followUpPlan, setFollowUpPlan] = useState(initialReport?.followUpPlan ?? '');
  const [recommendation, setRecommendation] = useState(initialReport?.recommendation ?? '');
  const [coordinatorName, setCoordinatorName] = useState(
    initialReport?.coordinatorName ?? schoolProfile.tppkChairName
  );
  const [errors, setErrors] = useState<ValidationErrors>({});

  const updateParty = (id: string, patch: Partial<InvolvedParty>) => {
    setParties((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  };

  const removeParty = (id: string) => {
    setParties((prev) => (prev.length > 1 ? prev.filter((p) => p.id !== id) : prev));
  };

  const toggleChecklist = (key: keyof HandlingChecklist) => {
    setChecklist((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const validation = validateReportDraft({
      title,
      incidentDate,
      location,
      reporterName,
      isAnonymousReporter,
      chronology,
      immediateAction,
      parties,
    });

    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    const cleanParties = parties.filter((p) => p.name.trim().length > 0);
    const nowIso = new Date().toISOString();

    const reportNumber =
      initialReport?.reportNumber ?? generateReportNumber(existingReports, reportedDate || today);

    const existingTimeline = initialReport?.timeline ?? [];
    const nextTimeline = isEdit
      ? [
          ...existingTimeline,
          {
            id: `tl-${Date.now()}`,
            date: today,
            actor: coordinatorName.trim() || schoolProfile.tppkChairName,
            action: 'Pembaruan Data Laporan',
            note: `Status penanganan: ${STATUS_LABELS[status]}.`,
          },
        ]
      : [
          {
            id: `tl-${Date.now()}`,
            date: reportedDate || today,
            actor: coordinatorName.trim() || schoolProfile.tppkChairName,
            action: 'Laporan Diterima & Diregistrasi',
            note: immediateAction.trim(),
          },
        ];

    const record: ViolenceReport = {
      id: initialReport?.id ?? `rep-${Date.now()}`,
      reportNumber,
      title: title.trim(),
      category,
      severity,
      status,
      incidentDate,
      incidentTime,
      reportedDate: reportedDate || today,
      location: location.trim(),
      reporterName: isAnonymousReporter ? 'Pelapor Anonim (Dirahasiakan)' : reporterName.trim(),
      reporterRole: reporterRole.trim() || 'Warga Sekolah',
      isAnonymousReporter,
      chronology: chronology.trim(),
      evidenceSummary: evidenceSummary.trim(),
      parties: cleanParties,
      checklist,
      immediateAction: immediateAction.trim(),
      followUpPlan: followUpPlan.trim(),
      recommendation: recommendation.trim(),
      coordinatorName: coordinatorName.trim() || schoolProfile.tppkChairName,
      timeline: nextTimeline,
      updatedAt: nowIso,
    };

    onSave(record, isEdit);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-8 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali</span>
          </button>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            {isEdit
              ? `Ubah Laporan ${initialReport?.reportNumber}`
              : 'Formulir Laporan Penanganan Kekerasan'}
          </h1>
          <p className="text-sm text-slate-600">
            Lengkapi data kejadian sesuai prosedur pencatatan Tim TPPK {schoolProfile.schoolName}.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            <span>{isEdit ? 'Simpan Perubahan' : 'Simpan Laporan'}</span>
          </button>
        </div>
      </div>

      {Object.keys(errors).length > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 space-y-1"
        >
          <p className="font-semibold">Mohon lengkapi bagian wajib berikut sebelum menyimpan:</p>
          <ul className="list-disc list-inside text-xs space-y-0.5">
            {Object.values(errors).map((msg, idx) => (
              <li key={idx}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Section 1 */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="font-display text-base font-semibold text-slate-900">
            1. Klasifikasi & Waktu Kejadian
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2 space-y-1.5">
            <label htmlFor="report-title" className="block text-sm font-medium text-slate-800">
              Judul / Ringkasan Peristiwa <span className="text-red-600">*</span>
            </label>
            <input
              id="report-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder="Contoh: Dugaan perundungan verbal terhadap siswa kelas V di area kantin"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
            {errors.title && <p className="text-xs text-red-600">{errors.title}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="report-category" className="block text-sm font-medium text-slate-800">
              Bentuk Tindak Kekerasan (Permendikbudristek 46/2023)
            </label>
            <select
              id="report-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as ViolenceCategory)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            >
              {(Object.keys(CATEGORY_LABELS) as ViolenceCategory[]).map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_LABELS[cat]}
                </option>
              ))}
            </select>
            <p className="text-xs text-slate-500">{CATEGORY_DESCRIPTIONS[category]}</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="report-severity" className="block text-sm font-medium text-slate-800">
                Tingkat Urgensi
              </label>
              <select
                id="report-severity"
                value={severity}
                onChange={(e) => setSeverity(e.target.value as SeverityLevel)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {(Object.keys(SEVERITY_LABELS) as SeverityLevel[]).map((sev) => (
                  <option key={sev} value={sev}>
                    {SEVERITY_LABELS[sev]}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="report-status" className="block text-sm font-medium text-slate-800">
                Status Penanganan
              </label>
              <select
                id="report-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ReportStatus)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              >
                {(Object.keys(STATUS_LABELS) as ReportStatus[]).map((st) => (
                  <option key={st} value={st}>
                    {STATUS_LABELS[st]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="incident-date" className="block text-sm font-medium text-slate-800">
                Tanggal Kejadian <span className="text-red-600">*</span>
              </label>
              <input
                id="incident-date"
                type="date"
                value={incidentDate}
                onChange={(e) => {
                  setIncidentDate(e.target.value);
                  if (errors.incidentDate) setErrors((prev) => ({ ...prev, incidentDate: undefined }));
                }}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              {errors.incidentDate && <p className="text-xs text-red-600">{errors.incidentDate}</p>}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="incident-time" className="block text-sm font-medium text-slate-800">
                Waktu (Perkiraan)
              </label>
              <input
                id="incident-time"
                type="time"
                value={incidentTime}
                onChange={(e) => setIncidentTime(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="incident-location" className="block text-sm font-medium text-slate-800">
              Lokasi Kejadian <span className="text-red-600">*</span>
            </label>
            <input
              id="incident-location"
              type="text"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                if (errors.location) setErrors((prev) => ({ ...prev, location: undefined }));
              }}
              placeholder="Contoh: Ruang Kelas V-A, Kantin, atau Lapangan"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            {errors.location && <p className="text-xs text-red-600">{errors.location}</p>}
          </div>
        </div>
      </section>

      {/* Section 2 */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="font-display text-base font-semibold text-slate-900">
            2. Identitas Pelapor & Penerimaan Pengaduan
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="reporter-name" className="block text-sm font-medium text-slate-800">
              Nama Pelapor {!isAnonymousReporter && <span className="text-red-600">*</span>}
            </label>
            <input
              id="reporter-name"
              type="text"
              disabled={isAnonymousReporter}
              value={isAnonymousReporter ? 'Dirahasiakan (Pelapor Anonim)' : reporterName}
              onChange={(e) => {
                setReporterName(e.target.value);
                if (errors.reporterName) setErrors((prev) => ({ ...prev, reporterName: undefined }));
              }}
              placeholder="Nama lengkap pelapor"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-500 focus:border-blue-600 focus:outline-none"
            />
            {errors.reporterName && <p className="text-xs text-red-600">{errors.reporterName}</p>}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reporter-role" className="block text-sm font-medium text-slate-800">
              Peran / Unsur Pelapor
            </label>
            <input
              id="reporter-role"
              type="text"
              value={reporterRole}
              onChange={(e) => setReporterRole(e.target.value)}
              placeholder="Guru Piket / Orang Tua / Siswa"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reported-date" className="block text-sm font-medium text-slate-800">
              Tanggal Laporan Diterima
            </label>
            <input
              id="reported-date"
              type="date"
              value={reportedDate}
              onChange={(e) => setReportedDate(e.target.value)}
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono tabular-nums text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <label className="inline-flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={isAnonymousReporter}
            onChange={(e) => {
              setIsAnonymousReporter(e.target.checked);
              if (errors.reporterName) setErrors((prev) => ({ ...prev, reporterName: undefined }));
            }}
            className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
          />
          <span>Rahasiakan identitas pelapor dalam dokumen laporan resmi (Pelapor Anonim)</span>
        </label>
      </section>

      {/* Section 3 */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              3. Pihak yang Terlibat (Korban, Terlapor & Saksi)
            </h2>
            <p className="text-xs text-slate-500">
              Untuk perlindungan anak, Anda dapat menggunakan inisial nama (mis. Ananda A.R.).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setParties((prev) => [...prev, createEmptyParty('saksi')])}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Tambah Pihak</span>
          </button>
        </div>

        {errors.parties && <p className="text-xs font-medium text-red-600">{errors.parties}</p>}

        <div className="space-y-3">
          {parties.map((party, idx) => (
            <div
              key={party.id}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 pb-3 border-b border-slate-100 last:border-b-0 last:pb-0"
            >
              <div className="md:col-span-3 space-y-1">
                <label htmlFor={`party-name-${party.id}`} className="block text-xs font-medium text-slate-600">
                  Nama / Inisial #{idx + 1}
                </label>
                <input
                  id={`party-name-${party.id}`}
                  type="text"
                  value={party.name}
                  onChange={(e) => {
                    updateParty(party.id, { name: e.target.value });
                    if (errors.parties) setErrors((prev) => ({ ...prev, parties: undefined }));
                  }}
                  placeholder="Nama atau inisial"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="md:col-span-2 space-y-1">
                <label htmlFor={`party-role-${party.id}`} className="block text-xs font-medium text-slate-600">
                  Peran
                </label>
                <select
                  id={`party-role-${party.id}`}
                  value={party.role}
                  onChange={(e) => updateParty(party.id, { role: e.target.value as PartyRole })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                >
                  {(Object.keys(ROLE_LABELS) as PartyRole[]).map((role) => (
                    <option key={role} value={role}>
                      {ROLE_LABELS[role]}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-3 space-y-1">
                <label htmlFor={`party-aff-${party.id}`} className="block text-xs font-medium text-slate-600">
                  Kelas / Jabatan
                </label>
                <input
                  id={`party-aff-${party.id}`}
                  type="text"
                  value={party.affiliation}
                  onChange={(e) => updateParty(party.id, { affiliation: e.target.value })}
                  placeholder="Siswa Kelas V-A / Guru"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="md:col-span-3 space-y-1">
                <label htmlFor={`party-notes-${party.id}`} className="block text-xs font-medium text-slate-600">
                  Kondisi / Keterangan
                </label>
                <input
                  id={`party-notes-${party.id}`}
                  type="text"
                  value={party.notes}
                  onChange={(e) => updateParty(party.id, { notes: e.target.value })}
                  placeholder="Kondisi fisik/psikis"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div className="md:col-span-1 flex items-end justify-end">
                <button
                  type="button"
                  onClick={() => removeParty(party.id)}
                  disabled={parties.length <= 1}
                  aria-label={`Hapus pihak ${idx + 1}`}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:text-red-700 hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 4 */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="font-display text-base font-semibold text-slate-900">
            4. Kronologi Kejadian & Bukti Pendukung
          </h2>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="chronology" className="block text-sm font-medium text-slate-800">
            Uraian Kronologi Kejadian <span className="text-red-600">*</span>
          </label>
          <textarea
            id="chronology"
            rows={4}
            value={chronology}
            onChange={(e) => {
              setChronology(e.target.value);
              if (errors.chronology) setErrors((prev) => ({ ...prev, chronology: undefined }));
            }}
            placeholder="Jelaskan urutan peristiwa secara objektif: apa yang terjadi, siapa yang terlibat, kapan dan bagaimana kejadian berlangsung..."
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
          {errors.chronology && <p className="text-xs text-red-600">{errors.chronology}</p>}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="evidence-summary" className="block text-sm font-medium text-slate-800">
            Ringkasan Bukti / Dokumen Pendukung
          </label>
          <textarea
            id="evidence-summary"
            rows={2}
            value={evidenceSummary}
            onChange={(e) => setEvidenceSummary(e.target.value)}
            placeholder="Contoh: Catatan UKS, tangkapan layar percakapan, berita acara klarifikasi saksi, foto lokasi."
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>
      </section>

      {/* Section 5 */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="border-b border-slate-200 pb-3">
          <h2 className="font-display text-base font-semibold text-slate-900">
            5. Tindakan Penanggulangan, Pemulihan & Prosedur TPPK
          </h2>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="immediate-action" className="block text-sm font-medium text-slate-800">
            Tindakan Penanganan Awal & Perlindungan Korban <span className="text-red-600">*</span>
          </label>
          <textarea
            id="immediate-action"
            rows={3}
            value={immediateAction}
            onChange={(e) => {
              setImmediateAction(e.target.value);
              if (errors.immediateAction) setErrors((prev) => ({ ...prev, immediateAction: undefined }));
            }}
            placeholder="Langkah cepat yang telah dilakukan untuk menghentikan kekerasan dan melindungi keselamatan fisik/psikis korban..."
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
          />
          {errors.immediateAction && <p className="text-xs text-red-600">{errors.immediateAction}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="follow-up-plan" className="block text-sm font-medium text-slate-800">
              Rencana Tindak Lanjut & Pemulihan
            </label>
            <textarea
              id="follow-up-plan"
              rows={3}
              value={followUpPlan}
              onChange={(e) => setFollowUpPlan(e.target.value)}
              placeholder="Jadwal mediasi, pendampingan konseling, koordinasi orang tua, atau rujukan layanan..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="recommendation" className="block text-sm font-medium text-slate-800">
              Rekomendasi Pencegahan Sekolah
            </label>
            <textarea
              id="recommendation"
              rows={3}
              value={recommendation}
              onChange={(e) => setRecommendation(e.target.value)}
              placeholder="Perbaikan pengawasan, tata tertib positif, atau edukasi pencegahan agar kejadian tidak terulang..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-2.5 pt-2">
          <p className="text-sm font-medium text-slate-800">Checklist Langkah Prosedur TPPK</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {CHECKLIST_LABELS.map((item) => (
              <label
                key={item.key}
                className="flex items-start gap-2.5 rounded-lg border border-slate-200 px-3 py-2.5 text-xs text-slate-700 cursor-pointer hover:bg-slate-50"
              >
                <input
                  type="checkbox"
                  checked={checklist[item.key]}
                  onChange={() => toggleChecklist(item.key)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                />
                <span>{item.label}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="space-y-1.5 max-w-md pt-1">
          <label htmlFor="coordinator-name" className="block text-sm font-medium text-slate-800">
            Petugas / Koordinator Penanganan TPPK
          </label>
          <input
            id="coordinator-name"
            type="text"
            value={coordinatorName}
            onChange={(e) => setCoordinatorName(e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>
      </section>

      <div className="flex items-center justify-end gap-3 pb-6">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Batal
        </button>
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-800"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          <span>{isEdit ? 'Simpan Perubahan' : 'Simpan & Terbitkan Laporan'}</span>
        </button>
      </div>
    </form>
  );
}
