import { Download, Eye, Plus, Search, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { ReportFilter, ReportStatus, ViolenceCategory, ViolenceReport } from '../types/report';
import {
  CATEGORY_LABELS,
  countCompletedChecklistSteps,
  exportReportsToCsv,
  filterReports,
  formatIndonesianDate,
} from '../utils/reportLogic';
import { SeverityText, StatusText } from './StatusText';

interface ReportListViewProps {
  reports: ViolenceReport[];
  onCreateNew: () => void;
  onOpenReport: (reportId: string) => void;
  onDeleteReport: (reportId: string) => void;
}

const STATUS_TABS: Array<{ value: ReportStatus | 'all'; label: string }> = [
  { value: 'all', label: 'Semua' },
  { value: 'diterima', label: 'Diterima' },
  { value: 'pemeriksaan', label: 'Pemeriksaan' },
  { value: 'tindak_lanjut', label: 'Ditindaklanjuti' },
  { value: 'selesai', label: 'Selesai' },
];

export function ReportListView({
  reports,
  onCreateNew,
  onOpenReport,
  onDeleteReport,
}: ReportListViewProps) {
  const [filter, setFilter] = useState<ReportFilter>({
    query: '',
    status: 'all',
    category: 'all',
    severity: 'all',
  });
  const [pendingDelete, setPendingDelete] = useState<ViolenceReport | null>(null);

  const filtered = filterReports(reports, filter).sort((a, b) =>
    b.incidentDate.localeCompare(a.incidentDate)
  );

  const handleDownloadCsv = () => {
    const csv = exportReportsToCsv(filtered);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rekap-laporan-tppk-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const resetFilters = () => {
    setFilter({ query: '', status: 'all', category: 'all', severity: 'all' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Daftar Laporan Penanganan
          </h1>
          <p className="text-sm text-slate-600">
            Kelola arsip pengaduan, pantau status pemeriksaan, dan cetak dokumen resmi TPPK.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleDownloadCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Ekspor CSV</span>
          </button>
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Buat Laporan</span>
          </button>
        </div>
      </div>

      {/* Filter toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="search-reports" className="sr-only">
              Cari laporan
            </label>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="search-reports"
              type="search"
              value={filter.query}
              onChange={(e) => setFilter((prev) => ({ ...prev, query: e.target.value }))}
              placeholder="Cari nomor laporan, judul, lokasi, atau pihak terlibat..."
              className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label htmlFor="filter-category" className="sr-only">
                Filter kategori kekerasan
              </label>
              <select
                id="filter-category"
                value={filter.category}
                onChange={(e) =>
                  setFilter((prev) => ({
                    ...prev,
                    category: e.target.value as ViolenceCategory | 'all',
                  }))
                }
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-600 focus:outline-none"
              >
                <option value="all">Semua Kategori</option>
                {(Object.keys(CATEGORY_LABELS) as ViolenceCategory[]).map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[cat]}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div
            role="group"
            aria-label="Filter status penanganan"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg"
          >
            {STATUS_TABS.map((tab) => {
              const active = filter.status === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setFilter((prev) => ({ ...prev, status: tab.value }))}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <p className="text-xs text-slate-500 tabular-nums">
            Menampilkan {filtered.length} dari {reports.length} laporan
          </p>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="px-6 py-14 text-center space-y-3">
            <p className="text-base font-semibold text-slate-900">
              {reports.length === 0
                ? 'Belum ada laporan tindak kekerasan'
                : 'Tidak ada laporan yang cocok dengan filter'}
            </p>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              {reports.length === 0
                ? 'Mulai buat laporan resmi pertama untuk mendokumentasikan penanganan oleh Tim TPPK sekolah.'
                : 'Coba ubah kata kunci pencarian atau atur ulang filter status dan kategori.'}
            </p>
            <div className="pt-1 flex justify-center gap-3">
              {reports.length > 0 && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Atur Ulang Filter
                </button>
              )}
              <button
                type="button"
                onClick={onCreateNew}
                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
              >
                Buat Laporan Baru
              </button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4 whitespace-nowrap">Nomor & Tanggal</th>
                  <th className="py-3 px-4">Kejadian & Lokasi</th>
                  <th className="py-3 px-4 whitespace-nowrap">Kategori</th>
                  <th className="py-3 px-4 whitespace-nowrap">Urgensi</th>
                  <th className="py-3 px-4 whitespace-nowrap">Status</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Prosedur</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filtered.map((report) => {
                  const steps = countCompletedChecklistSteps(report.checklist);
                  return (
                    <tr key={report.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <div className="font-mono text-xs font-medium text-slate-900 tabular-nums">
                          {report.reportNumber}
                        </div>
                        <div className="text-xs text-slate-500 tabular-nums mt-0.5">
                          {formatIndonesianDate(report.incidentDate)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top min-w-[240px] max-w-md">
                        <button
                          type="button"
                          onClick={() => onOpenReport(report.id)}
                          className="text-left font-medium text-slate-900 hover:text-blue-700 transition-colors line-clamp-2"
                        >
                          {report.title}
                        </button>
                        <div className="text-xs text-slate-500 mt-0.5 truncate">
                          Lokasi: {report.location} · Pelapor:{' '}
                          {report.isAnonymousReporter ? 'Anonim' : report.reporterName}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top whitespace-nowrap text-xs text-slate-700">
                        {CATEGORY_LABELS[report.category]}
                      </td>
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <SeverityText severity={report.severity} />
                      </td>
                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <StatusText status={report.status} />
                      </td>
                      <td className="py-3.5 px-4 align-top text-right whitespace-nowrap font-mono text-xs text-slate-600 tabular-nums">
                        {steps.completed}/{steps.total}
                      </td>
                      <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onOpenReport(report.id)}
                            aria-label={`Buka laporan ${report.reportNumber}`}
                            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Buka</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDelete(report)}
                            aria-label={`Hapus laporan ${report.reportNumber}`}
                            className="inline-flex items-center justify-center rounded-md border border-slate-200 bg-white p-1.5 text-slate-500 hover:text-red-700 hover:border-red-200 hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Delete confirmation modal */}
      {pendingDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50"
        >
          <div className="w-full max-w-md rounded-xl bg-white border border-slate-200 p-6 space-y-4 shadow-lg">
            <div className="space-y-1.5">
              <h2 id="delete-dialog-title" className="font-display text-lg font-semibold text-slate-900">
                Hapus Laporan TPPK?
              </h2>
              <p className="text-sm text-slate-600">
                Laporan <span className="font-mono font-medium text-slate-900">{pendingDelete.reportNumber}</span> ({pendingDelete.title}) akan dihapus permanen dari daftar lokal.
              </p>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeleteReport(pendingDelete.id);
                  setPendingDelete(null);
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Ya, Hapus Laporan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
