import { ArrowRight, BookOpen, Plus } from 'lucide-react';
import type { SchoolProfile, ViolenceReport } from '../types/report';
import {
  CATEGORY_DESCRIPTIONS,
  CATEGORY_LABELS,
  computeReportStats,
  countCompletedChecklistSteps,
  formatIndonesianDate,
} from '../utils/reportLogic';
import { SeverityText, StatusText } from './StatusText';

interface OverviewViewProps {
  reports: ViolenceReport[];
  schoolProfile: SchoolProfile;
  onCreateNew: () => void;
  onOpenReport: (reportId: string) => void;
  onOpenAllReports: () => void;
}

export function OverviewView({
  reports,
  schoolProfile,
  onCreateNew,
  onOpenReport,
  onOpenAllReports,
}: OverviewViewProps) {
  const stats = computeReportStats(reports);
  const activeReports = reports
    .filter((r) => r.status !== 'selesai')
    .sort((a, b) => b.incidentDate.localeCompare(a.incidentDate))
    .slice(0, 5);

  const maxCategoryCount = Math.max(1, ...stats.byCategory.map((c) => c.count));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-slate-500">
            {schoolProfile.schoolName} · SK TPPK {schoolProfile.tppkDecreeNumber}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Pelaporan & Penanggulangan Tindak Kekerasan
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Dokumentasi pengaduan, pemeriksaan fakta, pemulihan korban, dan penerbitan laporan resmi Tim Pencegahan dan Penanganan Kekerasan (TPPK) mengacu pada Permendikbudristek No. 46 Tahun 2023.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAllReports}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <span>Lihat Semua Laporan</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 4-column flat KPI strip */}
      <section aria-label="Ringkasan statistik laporan" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-slate-200 rounded-xl bg-white divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
        <div className="p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500">Total Laporan Tercatat</p>
          <p className="font-display text-3xl font-bold text-slate-900 tabular-nums">{stats.total}</p>
          <p className="text-xs text-slate-500">Arsip kasus satuan pendidikan</p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500">Sedang Ditangani</p>
          <p className="font-display text-3xl font-bold text-amber-700 tabular-nums">{stats.activeCount}</p>
          <p className="text-xs text-slate-500">Menunggu pemeriksaan atau tindak lanjut</p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500">Prioritas Berat & Darurat</p>
          <p className="font-display text-3xl font-bold text-red-700 tabular-nums">{stats.urgentCount}</p>
          <p className="text-xs text-slate-500">Memerlukan perlindungan segera</p>
        </div>
        <div className="p-5 space-y-1">
          <p className="text-xs font-medium text-slate-500">Selesai Ditangani</p>
          <p className="font-display text-3xl font-bold text-emerald-700 tabular-nums">
            {stats.resolvedCount}
            <span className="ml-2 text-sm font-normal text-slate-500">({stats.completionRatePercent}%)</span>
          </p>
          <p className="text-xs text-slate-500">Pemulihan & pembinaan tuntas</p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Active reports */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Kasus Aktif Memerlukan Penanganan
              </h2>
              <p className="text-xs text-slate-500">
                Klik laporan untuk memperbarui tindak lanjut atau mencetak dokumen resmi
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenAllReports}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:text-blue-800 whitespace-nowrap shrink-0"
            >
              <span>Semua ({reports.length})</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {activeReports.length === 0 ? (
            <div className="px-6 py-10 text-center space-y-3">
              <p className="text-sm font-medium text-slate-900">
                Tidak ada kasus aktif yang tertunda
              </p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Seluruh laporan telah selesai ditangani atau belum ada pengaduan baru yang masuk.
              </p>
              <button
                type="button"
                onClick={onCreateNew}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800 transition-colors"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Buat Laporan Baru</span>
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-slate-200">
              {activeReports.map((report) => {
                const progress = countCompletedChecklistSteps(report.checklist);
                return (
                  <li key={report.id}>
                    <button
                      type="button"
                      onClick={() => onOpenReport(report.id)}
                      className="w-full text-left px-5 py-4 hover:bg-slate-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono font-medium text-slate-700 tabular-nums">
                            {report.reportNumber}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{CATEGORY_LABELS[report.category]}</span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{formatIndonesianDate(report.incidentDate)}</span>
                        </div>
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {report.title}
                        </p>
                        <p className="text-xs text-slate-500 truncate">
                          Lokasi: {report.location} · Prosedur TPPK {progress.completed}/{progress.total} langkah
                        </p>
                      </div>
                      <div className="flex sm:flex-col sm:items-end justify-between gap-1.5 shrink-0">
                        <StatusText status={report.status} />
                        <SeverityText severity={report.severity} />
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Category breakdown */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Sebaran 6 Bentuk Kekerasan
            </h2>
            <p className="text-xs text-slate-500">
              Klasifikasi berdasarkan Permendikbudristek No. 46 Tahun 2023
            </p>
          </div>

          <div className="space-y-3.5">
            {stats.byCategory.map((item) => {
              const widthPct = item.count === 0 ? 0 : Math.max(8, Math.round((item.count / maxCategoryCount) * 100));
              return (
                <div key={item.category} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-800">{item.label}</span>
                    <span className="font-mono font-medium text-slate-600 tabular-nums">
                      {item.count} kasus
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-sm bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-slate-800 transition-all duration-200"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-200 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
              <BookOpen className="h-4 w-4 text-blue-700 shrink-0" aria-hidden="true" />
              <span>Alur Standar Penanganan TPPK</span>
            </div>
            <ol className="space-y-1.5 text-xs text-slate-600 list-decimal list-inside">
              <li>Penerimaan pengaduan & pengamanan segera bagi korban.</li>
              <li>Pemeriksaan fakta terpisah terhadap korban, saksi, dan terlapor.</li>
              <li>Penyusunan kesimpulan, layanan pemulihan, dan pembinaan.</li>
              <li>Penerbitan laporan resmi ke Kepala Sekolah & Dinas Pendidikan.</li>
            </ol>
            <details className="pt-1">
              <summary className="text-xs font-medium text-blue-700 cursor-pointer hover:text-blue-800">
                Lihat definisi 6 kategori kekerasan
              </summary>
              <dl className="mt-2.5 space-y-2 text-xs text-slate-600">
                {(Object.keys(CATEGORY_LABELS) as Array<keyof typeof CATEGORY_LABELS>).map((cat) => (
                  <div key={cat}>
                    <dt className="font-semibold text-slate-800">{CATEGORY_LABELS[cat]}</dt>
                    <dd>{CATEGORY_DESCRIPTIONS[cat]}</dd>
                  </div>
                ))}
              </dl>
            </details>
          </div>
        </section>
      </div>
    </div>
  );
}
