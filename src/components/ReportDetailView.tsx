import { ArrowLeft, Check, Edit3, FileText, Plus, Printer, Shield } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import type {
  HandlingChecklist,
  ReportStatus,
  SchoolProfile,
  ViolenceReport,
} from '../types/report';
import {
  CATEGORY_LABELS,
  CHECKLIST_LABELS,
  ROLE_LABELS,
  SEVERITY_LABELS,
  STATUS_LABELS,
  countCompletedChecklistSteps,
  formatIndonesianDate,
} from '../utils/reportLogic';
import { SeverityText, StatusText } from './StatusText';

interface ReportDetailViewProps {
  report: ViolenceReport;
  schoolProfile: SchoolProfile;
  onBack: () => void;
  onEdit: () => void;
  onUpdateReport: (updated: ViolenceReport) => void;
}

export function ReportDetailView({
  report,
  schoolProfile,
  onBack,
  onEdit,
  onUpdateReport,
}: ReportDetailViewProps) {
  const [activeTab, setActiveTab] = useState<'management' | 'document'>('management');
  const [noteDate, setNoteDate] = useState(new Date().toISOString().slice(0, 10));
  const [noteActor, setNoteActor] = useState(schoolProfile.tppkChairName);
  const [noteAction, setNoteAction] = useState('');
  const [noteDetail, setNoteDetail] = useState('');
  const [noteError, setNoteError] = useState('');

  const progress = countCompletedChecklistSteps(report.checklist);

  const handleStatusChange = (nextStatus: ReportStatus) => {
    const today = new Date().toISOString().slice(0, 10);
    onUpdateReport({
      ...report,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
      timeline: [
        ...report.timeline,
        {
          id: `tl-${Date.now()}`,
          date: today,
          actor: schoolProfile.tppkChairName,
          action: `Perubahan Status: ${STATUS_LABELS[nextStatus]}`,
          note: `Status penanganan diperbarui menjadi ${STATUS_LABELS[nextStatus]}.`,
        },
      ],
    });
  };

  const handleToggleChecklist = (key: keyof HandlingChecklist) => {
    onUpdateReport({
      ...report,
      checklist: {
        ...report.checklist,
        [key]: !report.checklist[key],
      },
      updatedAt: new Date().toISOString(),
    });
  };

  const handleAddTimeline = (e: FormEvent) => {
    e.preventDefault();
    if (!noteAction.trim() || !noteDetail.trim()) {
      setNoteError('Judul tahapan dan uraian perkembangan wajib diisi.');
      return;
    }
    setNoteError('');
    onUpdateReport({
      ...report,
      updatedAt: new Date().toISOString(),
      timeline: [
        ...report.timeline,
        {
          id: `tl-${Date.now()}`,
          date: noteDate,
          actor: noteActor.trim() || schoolProfile.tppkChairName,
          action: noteAction.trim(),
          note: noteDetail.trim(),
        },
      ],
    });
    setNoteAction('');
    setNoteDetail('');
  };

  const handlePrint = () => {
    if (activeTab !== 'document') {
      setActiveTab('document');
      setTimeout(() => {
        window.print();
      }, 120);
    } else {
      window.print();
    }
  };

  return (
    <div className="space-y-6">
      {/* Action Header (Hidden on Print) */}
      <div className="no-print flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Daftar Laporan</span>
          </button>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-mono font-semibold text-slate-800 tabular-nums">
              {report.reportNumber}
            </span>
            <span aria-hidden="true">·</span>
            <span>{CATEGORY_LABELS[report.category]}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formatIndonesianDate(report.incidentDate)}</span>
          </div>
          <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 text-balance">
            {report.title}
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onEdit}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <Edit3 className="h-4 w-4" aria-hidden="true" />
            <span>Ubah Data</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 whitespace-nowrap"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Cetak / Simpan PDF</span>
          </button>
        </div>
      </div>

      {/* View Switcher (Hidden on Print) */}
      <div className="no-print flex items-center justify-between border-b border-slate-200">
        <div role="tablist" aria-label="Mode tampilan laporan" className="flex items-center gap-6">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'management'}
            onClick={() => setActiveTab('management')}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'management'
                ? 'border-blue-700 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            Penanganan & Riwayat Kasus
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'document'}
            onClick={() => setActiveTab('document')}
            className={`inline-flex items-center gap-1.5 pb-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
              activeTab === 'document'
                ? 'border-blue-700 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <FileText className="h-4 w-4" aria-hidden="true" />
            <span>Pratinjau Dokumen Resmi (A4)</span>
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-4 pb-2">
          <StatusText status={report.status} />
          <SeverityText severity={report.severity} />
        </div>
      </div>

      {/* Tab 1: Management */}
      {activeTab === 'management' && (
        <div className="no-print grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 space-y-6">
            {/* Summary */}
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-4 border-b border-slate-200 pb-3">
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Ringkasan Kejadian & Penanganan
                </h2>
                <div className="flex items-center gap-2">
                  <label htmlFor="detail-status-select" className="text-xs font-medium text-slate-500">
                    Status:
                  </label>
                  <select
                    id="detail-status-select"
                    value={report.status}
                    onChange={(e) => handleStatusChange(e.target.value as ReportStatus)}
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 focus:border-blue-600 focus:outline-none"
                  >
                    {(Object.keys(STATUS_LABELS) as ReportStatus[]).map((st) => (
                      <option key={st} value={st}>
                        {STATUS_LABELS[st]}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs text-slate-500">Lokasi & Waktu Kejadian</dt>
                  <dd className="font-medium text-slate-900 mt-0.5">
                    {report.location} · {formatIndonesianDate(report.incidentDate)} ({report.incidentTime})
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Pelapor & Koordinator TPPK</dt>
                  <dd className="font-medium text-slate-900 mt-0.5">
                    {report.isAnonymousReporter ? 'Pelapor Anonim' : report.reporterName} ({report.reporterRole})
                  </dd>
                </div>
              </dl>

              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <h3 className="text-xs font-semibold text-slate-700">Kronologi Kejadian</h3>
                <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {report.chronology}
                </p>
              </div>

              {report.evidenceSummary && (
                <div className="space-y-1 pt-2 border-t border-slate-100">
                  <h3 className="text-xs font-semibold text-slate-700">Bukti Pendukung</h3>
                  <p className="text-sm text-slate-700">{report.evidenceSummary}</p>
                </div>
              )}

              <div className="space-y-1 pt-2 border-t border-slate-100">
                <h3 className="text-xs font-semibold text-slate-700">Tindakan Awal TPPK</h3>
                <p className="text-sm text-slate-700">{report.immediateAction}</p>
              </div>

              {(report.followUpPlan || report.recommendation) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
                  <div>
                    <h3 className="text-xs font-semibold text-slate-700">Rencana Tindak Lanjut</h3>
                    <p className="text-sm text-slate-700 mt-1">{report.followUpPlan || '-'}</p>
                  </div>
                  <div>
                    <h3 className="text-xs font-semibold text-slate-700">Rekomendasi Pencegahan</h3>
                    <p className="text-sm text-slate-700 mt-1">{report.recommendation || '-'}</p>
                  </div>
                </div>
              )}
            </section>

            {/* Parties */}
            <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200">
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Pihak Terlibat ({report.parties.length})
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                      <th className="py-2.5 px-4">Nama / Inisial</th>
                      <th className="py-2.5 px-4">Peran</th>
                      <th className="py-2.5 px-4">Kelas / Jabatan</th>
                      <th className="py-2.5 px-4">Keterangan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {report.parties.map((party) => (
                      <tr key={party.id}>
                        <td className="py-2.5 px-4 font-medium text-slate-900">{party.name}</td>
                        <td className="py-2.5 px-4 text-slate-700">{ROLE_LABELS[party.role]}</td>
                        <td className="py-2.5 px-4 text-slate-600">{party.affiliation || '-'}</td>
                        <td className="py-2.5 px-4 text-slate-600">{party.notes || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          <div className="lg:col-span-5 space-y-6">
            {/* Checklist */}
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Prosedur Penanganan TPPK
                </h2>
                <span className="font-mono text-xs font-semibold text-slate-700 tabular-nums">
                  {progress.completed}/{progress.total} selesai
                </span>
              </div>

              <div className="space-y-2">
                {CHECKLIST_LABELS.map((item) => {
                  const checked = report.checklist[item.key];
                  return (
                    <label
                      key={item.key}
                      className="flex items-start gap-2.5 rounded-lg border border-slate-200 px-3 py-2.5 text-xs cursor-pointer hover:bg-slate-50"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggleChecklist(item.key)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                      />
                      <span className={checked ? 'text-slate-900 font-medium' : 'text-slate-600'}>
                        {item.label}
                      </span>
                    </label>
                  );
                })}
              </div>
            </section>

            {/* Timeline & Add Note */}
            <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <h2 className="font-display text-base font-semibold text-slate-900 border-b border-slate-200 pb-3">
                Catatan Perkembangan & Tindak Lanjut
              </h2>

              <form onSubmit={handleAddTimeline} className="space-y-3">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor="tl-date" className="block text-xs font-medium text-slate-600 mb-1">
                      Tanggal
                    </label>
                    <input
                      id="tl-date"
                      type="date"
                      value={noteDate}
                      onChange={(e) => setNoteDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-mono tabular-nums text-slate-900"
                    />
                  </div>
                  <div>
                    <label htmlFor="tl-actor" className="block text-xs font-medium text-slate-600 mb-1">
                      Petugas
                    </label>
                    <input
                      id="tl-actor"
                      type="text"
                      value={noteActor}
                      onChange={(e) => setNoteActor(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="tl-action" className="block text-xs font-medium text-slate-600 mb-1">
                    Tahapan Kegiatan
                  </label>
                  <input
                    id="tl-action"
                    type="text"
                    value={noteAction}
                    onChange={(e) => setNoteAction(e.target.value)}
                    placeholder="Contoh: Pemanggilan Orang Tua / Sesi Konseling"
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900"
                  />
                </div>

                <div>
                  <label htmlFor="tl-note" className="block text-xs font-medium text-slate-600 mb-1">
                    Hasil / Catatan Tindak Lanjut
                  </label>
                  <textarea
                    id="tl-note"
                    rows={2}
                    value={noteDetail}
                    onChange={(e) => setNoteDetail(e.target.value)}
                    placeholder="Catat hasil pertemuan atau perkembangan pemulihan..."
                    className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-900"
                  />
                </div>

                {noteError && <p className="text-xs text-red-600">{noteError}</p>}

                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Tambah Catatan Tindak Lanjut</span>
                </button>
              </form>

              <div className="space-y-3 pt-3 border-t border-slate-200">
                {report.timeline.length === 0 ? (
                  <p className="text-xs text-slate-500">Belum ada catatan tindak lanjut tambahan.</p>
                ) : (
                  <ol className="space-y-3">
                    {[...report.timeline].reverse().map((entry) => (
                      <li key={entry.id} className="pb-3 border-b border-slate-100 last:border-b-0 last:pb-0 space-y-1">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-semibold text-slate-900">{entry.action}</span>
                          <span className="font-mono text-slate-500 tabular-nums shrink-0">
                            {formatIndonesianDate(entry.date)}
                          </span>
                        </div>
                        <p className="text-xs text-slate-700">{entry.note}</p>
                        <p className="text-xs text-slate-500">Oleh: {entry.actor}</p>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </section>
          </div>
        </div>
      )}

      {/* Tab 2: Official Print-Ready A4 Document */}
      {activeTab === 'document' && (
        <div className="print-only-container mx-auto max-w-[210mm] bg-white border border-slate-300 shadow-sm rounded-sm p-8 sm:p-12 text-slate-900">
          {/* Kop Sekolah */}
          <div className="border-b-4 border-double border-slate-900 pb-4 mb-6 text-center space-y-1">
            <p className="text-xs font-semibold tracking-wider uppercase text-slate-700">
              {schoolProfile.educationOffice}
            </p>
            <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight uppercase text-slate-950">
              {schoolProfile.schoolName}
            </h2>
            <p className="text-xs text-slate-700">
              TIM PENCEGAHAN DAN PENANGANAN KEKERASAN (TPPK) · SK No. {schoolProfile.tppkDecreeNumber}
            </p>
            <p className="text-xs text-slate-600">
              {schoolProfile.address}, {schoolProfile.district}, {schoolProfile.regency},{' '}
              {schoolProfile.province} · NPSN {schoolProfile.npsn}
            </p>
            <p className="text-xs text-slate-600">
              Telp: {schoolProfile.phone} · Email: {schoolProfile.email}
            </p>
          </div>

          {/* Judul Dokumen */}
          <div className="text-center space-y-1 mb-6">
            <h3 className="font-display text-base font-bold uppercase underline underline-offset-4">
              Laporan Penanggulangan Tindak Kekerasan Di Satuan Pendidikan
            </h3>
            <p className="font-mono text-xs font-medium text-slate-800 tabular-nums">
              Nomor Registrasi: {report.reportNumber}
            </p>
          </div>

          {/* I. Identitas Kasus */}
          <section className="mb-5 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-900 border-b border-slate-300 pb-1">
              I. Identitas & Klasifikasi Pengaduan
            </h4>
            <table className="w-full text-xs border-collapse">
              <tbody>
                <tr>
                  <td className="py-1 pr-3 w-48 align-top whitespace-nowrap font-medium text-slate-700">Judul Peristiwa</td>
                  <td className="py-1 align-top font-semibold text-slate-950">: {report.title}</td>
                </tr>
                <tr>
                  <td className="py-1 pr-3 align-top whitespace-nowrap font-medium text-slate-700">Bentuk Kekerasan</td>
                  <td className="py-1 align-top">: {CATEGORY_LABELS[report.category]} (Permendikbudristek 46/2023)</td>
                </tr>
                <tr>
                  <td className="py-1 pr-3 align-top whitespace-nowrap font-medium text-slate-700">Tanggal / Waktu Kejadian</td>
                  <td className="py-1 align-top tabular-nums">
                    : {formatIndonesianDate(report.incidentDate)} pukul {report.incidentTime}
                  </td>
                </tr>
                <tr>
                  <td className="py-1 pr-3 align-top whitespace-nowrap font-medium text-slate-700">Lokasi Kejadian</td>
                  <td className="py-1 align-top">: {report.location}</td>
                </tr>
                <tr>
                  <td className="py-1 pr-3 align-top whitespace-nowrap font-medium text-slate-700">Tanggal Laporan Diterima</td>
                  <td className="py-1 align-top tabular-nums">: {formatIndonesianDate(report.reportedDate)}</td>
                </tr>
                <tr>
                  <td className="py-1 pr-3 align-top whitespace-nowrap font-medium text-slate-700">Pelapor</td>
                  <td className="py-1 align-top">
                    : {report.isAnonymousReporter ? 'Dirahasiakan (Pelapor Anonim)' : `${report.reporterName} (${report.reporterRole})`}
                  </td>
                </tr>
                <tr>
                  <td className="py-1 pr-3 align-top whitespace-nowrap font-medium text-slate-700">Tingkat Urgensi / Status</td>
                  <td className="py-1 align-top">
                    : {SEVERITY_LABELS[report.severity]} · {STATUS_LABELS[report.status]}
                  </td>
                </tr>
              </tbody>
            </table>
          </section>

          {/* II. Pihak Terlibat */}
          <section className="mb-5 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-900 border-b border-slate-300 pb-1">
              II. Pihak yang Terlibat
            </h4>
            <table className="w-full text-xs border border-slate-400 border-collapse">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-400 py-1.5 px-2.5 text-left w-10">No</th>
                  <th className="border border-slate-400 py-1.5 px-2.5 text-left">Nama / Inisial</th>
                  <th className="border border-slate-400 py-1.5 px-2.5 text-left">Peran</th>
                  <th className="border border-slate-400 py-1.5 px-2.5 text-left">Kelas / Jabatan</th>
                  <th className="border border-slate-400 py-1.5 px-2.5 text-left">Keterangan</th>
                </tr>
              </thead>
              <tbody>
                {report.parties.map((party, i) => (
                  <tr key={party.id}>
                    <td className="border border-slate-400 py-1.5 px-2.5 tabular-nums">{i + 1}</td>
                    <td className="border border-slate-400 py-1.5 px-2.5 font-medium">{party.name}</td>
                    <td className="border border-slate-400 py-1.5 px-2.5">{ROLE_LABELS[party.role]}</td>
                    <td className="border border-slate-400 py-1.5 px-2.5">{party.affiliation || '-'}</td>
                    <td className="border border-slate-400 py-1.5 px-2.5">{party.notes || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* III. Kronologi & Bukti */}
          <section className="mb-5 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-900 border-b border-slate-300 pb-1">
              III. Uraian Kronologi & Bukti Pendukung
            </h4>
            <p className="text-xs leading-relaxed text-slate-900 whitespace-pre-line">
              {report.chronology}
            </p>
            <p className="text-xs text-slate-800">
              <span className="font-semibold">Bukti / Dokumen Pendukung:</span>{' '}
              {report.evidenceSummary || 'Belum ada lampiran bukti tertulis tambahan.'}
            </p>
          </section>

          {/* IV. Tindakan Penanggulangan & Prosedur */}
          <section className="mb-5 space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wide text-slate-900 border-b border-slate-300 pb-1">
              IV. Langkah Penanggulangan, Pemulihan & Rekomendasi TPPK
            </h4>
            <div className="space-y-1.5 text-xs leading-relaxed">
              <p>
                <span className="font-semibold">1. Penanganan Awal & Perlindungan Korban:</span>{' '}
                {report.immediateAction}
              </p>
              <p>
                <span className="font-semibold">2. Rencana Tindak Lanjut & Pemulihan:</span>{' '}
                {report.followUpPlan || '-'}
              </p>
              <p>
                <span className="font-semibold">3. Rekomendasi Pencegahan Satuan Pendidikan:</span>{' '}
                {report.recommendation || '-'}
              </p>
            </div>

            <div className="pt-2">
              <p className="text-xs font-semibold mb-1.5">
                Status Pemenuhan Prosedur TPPK ({progress.completed}/{progress.total} langkah):
              </p>
              <div className="grid grid-cols-2 gap-1 text-xs">
                {CHECKLIST_LABELS.map((item) => {
                  const done = report.checklist[item.key];
                  return (
                    <div key={item.key} className="flex items-start gap-1.5">
                      <span className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center border border-slate-500 mt-0.5">
                        {done && <Check className="h-2.5 w-2.5" aria-hidden="true" />}
                      </span>
                      <span>{item.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* V. Catatan Riwayat */}
          {report.timeline.length > 0 && (
            <section className="mb-8 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wide text-slate-900 border-b border-slate-300 pb-1">
                V. Catatan Perkembangan Penanganan
              </h4>
              <ul className="space-y-1 text-xs">
                {report.timeline.map((entry) => (
                  <li key={entry.id}>
                    <span className="font-mono tabular-nums font-semibold">
                      [{formatIndonesianDate(entry.date)}]
                    </span>{' '}
                    <span className="font-semibold">{entry.action}</span> — {entry.note} ({entry.actor})
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Pengesahan & Tanda Tangan */}
          <div className="grid grid-cols-2 gap-8 pt-4 text-xs text-slate-900 break-inside-avoid">
            <div className="space-y-16 text-center">
              <div>
                <p>Mengetahui,</p>
                <p className="font-semibold">Kepala {schoolProfile.schoolName}</p>
              </div>
              <div>
                <p className="font-bold underline underline-offset-2">{schoolProfile.principalName}</p>
                <p className="font-mono text-[11px] tabular-nums">NIP. {schoolProfile.principalNip}</p>
              </div>
            </div>

            <div className="space-y-16 text-center">
              <div>
                <p>
                  {schoolProfile.regency}, {formatIndonesianDate(new Date().toISOString().slice(0, 10))}
                </p>
                <p className="font-semibold">Ketua TPPK Satuan Pendidikan</p>
              </div>
              <div>
                <p className="font-bold underline underline-offset-2">{schoolProfile.tppkChairName}</p>
                <p className="font-mono text-[11px] tabular-nums">NIP. {schoolProfile.tppkChairNip}</p>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-3 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Shield className="h-3 w-3" aria-hidden="true" />
              <span>Dokumen ini bersifat rahasia untuk perlindungan peserta didik dan warga sekolah.</span>
            </span>
            <span className="font-mono tabular-nums">{report.reportNumber}</span>
          </div>
        </div>
      )}
    </div>
  );
}
