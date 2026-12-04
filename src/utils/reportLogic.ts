import type {
  HandlingChecklist,
  PartyRole,
  ReportFilter,
  ReportStatus,
  SeverityLevel,
  ValidationErrors,
  ViolenceCategory,
  ViolenceReport,
} from '../types/report';

export const CATEGORY_LABELS: Record<ViolenceCategory, string> = {
  kekerasan_fisik: 'Kekerasan Fisik',
  kekerasan_psikis: 'Kekerasan Psikis',
  perundungan: 'Perundungan (Bullying)',
  kekerasan_seksual: 'Kekerasan Seksual',
  diskriminasi_intoleransi: 'Diskriminasi & Intoleransi',
  kebijakan_kekerasan: 'Kebijakan Mengandung Kekerasan',
};

export const CATEGORY_DESCRIPTIONS: Record<ViolenceCategory, string> = {
  kekerasan_fisik: 'Tindakan kontak fisik yang melukai atau membahayakan tubuh peserta didik/warga sekolah.',
  kekerasan_psikis: 'Penghinaan, intimidasi, pengucilan, atau ucapan yang merendahkan martabat dan mental.',
  perundungan: 'Kekerasan fisik/psikis berulang dengan ketimpangan relasi kuasa, termasuk perundungan siber.',
  kekerasan_seksual: 'Setiap perbuatan merendahkan, melecehkan, atau menyerang tubuh/fungsi reproduksi tanpa persetujuan.',
  diskriminasi_intoleransi: 'Pembedaan, pengecualian, atau pembatasan berbasis suku, agama, ras, gender, atau disabilitas.',
  kebijakan_kekerasan: 'Aturan tertulis/tidak tertulis satuan pendidikan yang memicu atau melegalkan kekerasan.',
};

export const STATUS_LABELS: Record<ReportStatus, string> = {
  diterima: 'Laporan Diterima',
  pemeriksaan: 'Dalam Pemeriksaan',
  tindak_lanjut: 'Ditindaklanjuti',
  selesai: 'Selesai Ditangani',
};

export const SEVERITY_LABELS: Record<SeverityLevel, string> = {
  rendah: 'Ringan',
  sedang: 'Sedang',
  tinggi: 'Berat',
  darurat: 'Darurat',
};

export const ROLE_LABELS: Record<PartyRole, string> = {
  korban: 'Korban',
  terlapor: 'Terlapor',
  saksi: 'Saksi',
  pelapor: 'Pelapor',
};

export const CHECKLIST_LABELS: Array<{ key: keyof HandlingChecklist; label: string }> = [
  { key: 'penerimaanPengaduan', label: 'Penerimaan & pencatatan pengaduan resmi' },
  { key: 'perlindunganKorban', label: 'Perlindungan sementara & rasa aman korban' },
  { key: 'pemeriksaanFakta', label: 'Pemeriksaan fakta, kronologi & bukti oleh TPPK' },
  { key: 'pemanggilanOrangTua', label: 'Komunikasi/pemanggilan orang tua atau wali' },
  { key: 'layananKonseling', label: 'Pendampingan psikologis / layanan konseling' },
  { key: 'pembinaanSanksi', label: 'Pembinaan edukatif & sanksi administratif proporsional' },
  { key: 'koordinasiDinas', label: 'Pelaporan berkala ke Kepala Sekolah & Dinas Pendidikan' },
];

const INDONESIAN_MONTHS = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function formatIndonesianDate(isoDate: string): string {
  if (!isoDate) return '-';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const year = Number(parts[0]);
  const monthIdx = Number(parts[1]) - 1;
  const day = Number(parts[2]);
  if (!year || monthIdx < 0 || monthIdx > 11 || !day) return isoDate;
  return `${day} ${INDONESIAN_MONTHS[monthIdx]} ${year}`;
}

export function generateReportNumber(existingReports: ViolenceReport[], dateStr: string): string {
  const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? dateStr : new Date().toISOString().slice(0, 10);
  const [year, month] = safeDate.split('-');
  const prefix = `LP-TPPK/${year}/${month}/`;

  let maxSeq = 0;
  for (const report of existingReports) {
    if (report.reportNumber.startsWith(prefix)) {
      const suffix = report.reportNumber.slice(prefix.length);
      const parsed = Number.parseInt(suffix, 10);
      if (!Number.isNaN(parsed) && parsed > maxSeq) {
        maxSeq = parsed;
      }
    }
  }

  const nextSeq = String(maxSeq + 1).padStart(3, '0');
  return `${prefix}${nextSeq}`;
}

export interface ReportDraftInput {
  title: string;
  incidentDate: string;
  location: string;
  reporterName: string;
  isAnonymousReporter: boolean;
  chronology: string;
  immediateAction: string;
  parties: Array<{ name: string; role: PartyRole }>;
}

export function validateReportDraft(draft: ReportDraftInput): ValidationErrors {
  const errors: ValidationErrors = {};

  if (!draft.title.trim() || draft.title.trim().length < 5) {
    errors.title = 'Judul laporan wajib diisi minimal 5 karakter.';
  }
  if (!draft.incidentDate.trim()) {
    errors.incidentDate = 'Tanggal kejadian wajib diisi.';
  }
  if (!draft.location.trim()) {
    errors.location = 'Lokasi kejadian wajib diisi.';
  }
  if (!draft.isAnonymousReporter && !draft.reporterName.trim()) {
    errors.reporterName = 'Nama pelapor wajib diisi (atau pilih Pelapor Anonim).';
  }
  if (!draft.chronology.trim() || draft.chronology.trim().length < 20) {
    errors.chronology = 'Kronologi kejadian wajib diuraikan minimal 20 karakter.';
  }
  if (!draft.immediateAction.trim()) {
    errors.immediateAction = 'Tindakan penanganan awal oleh TPPK wajib diisi.';
  }

  const validParties = draft.parties.filter((p) => p.name.trim().length > 0);
  const hasVictim = validParties.some((p) => p.role === 'korban');
  if (validParties.length === 0 || !hasVictim) {
    errors.parties = 'Minimal cantumkan satu identitas pihak berstatus Korban (boleh menggunakan inisial).';
  }

  return errors;
}

export function filterReports(reports: ViolenceReport[], filter: ReportFilter): ViolenceReport[] {
  const q = filter.query.trim().toLowerCase();

  return reports.filter((report) => {
    if (filter.status !== 'all' && report.status !== filter.status) {
      return false;
    }
    if (filter.category !== 'all' && report.category !== filter.category) {
      return false;
    }
    if (filter.severity !== 'all' && report.severity !== filter.severity) {
      return false;
    }
    if (q) {
      const partyMatch = report.parties.some((p) => p.name.toLowerCase().includes(q) || p.affiliation.toLowerCase().includes(q));
      const haystack = [
        report.reportNumber,
        report.title,
        report.location,
        report.reporterName,
        CATEGORY_LABELS[report.category],
        report.chronology,
      ]
        .join(' ')
        .toLowerCase();

      if (!haystack.includes(q) && !partyMatch) {
        return false;
      }
    }
    return true;
  });
}

export interface ReportStats {
  total: number;
  activeCount: number;
  resolvedCount: number;
  urgentCount: number;
  completionRatePercent: number;
  byCategory: Array<{ category: ViolenceCategory; label: string; count: number }>;
}

export function computeReportStats(reports: ViolenceReport[]): ReportStats {
  const total = reports.length;
  const resolvedCount = reports.filter((r) => r.status === 'selesai').length;
  const activeCount = total - resolvedCount;
  const urgentCount = reports.filter(
    (r) => r.status !== 'selesai' && (r.severity === 'tinggi' || r.severity === 'darurat')
  ).length;
  const completionRatePercent = total === 0 ? 0 : Math.round((resolvedCount / total) * 100);

  const counts = new Map<ViolenceCategory, number>();
  (Object.keys(CATEGORY_LABELS) as ViolenceCategory[]).forEach((cat) => counts.set(cat, 0));
  for (const r of reports) {
    counts.set(r.category, (counts.get(r.category) ?? 0) + 1);
  }

  const byCategory = (Object.keys(CATEGORY_LABELS) as ViolenceCategory[]).map((category) => ({
    category,
    label: CATEGORY_LABELS[category],
    count: counts.get(category) ?? 0,
  }));

  return {
    total,
    activeCount,
    resolvedCount,
    urgentCount,
    completionRatePercent,
    byCategory,
  };
}

export function countCompletedChecklistSteps(checklist: HandlingChecklist): { completed: number; total: number } {
  const keys = Object.keys(checklist) as Array<keyof HandlingChecklist>;
  const completed = keys.filter((k) => Boolean(checklist[k])).length;
  return { completed, total: keys.length };
}

function escapeCsvCell(value: string): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export function exportReportsToCsv(reports: ViolenceReport[]): string {
  const headers = [
    'Nomor Laporan',
    'Judul Kejadian',
    'Kategori Kekerasan',
    'Tingkat Urgensi',
    'Status Penanganan',
    'Tanggal Kejadian',
    'Lokasi',
    'Pelapor',
    'Tindakan Awal',
    'Koordinator TPPK',
  ];

  const rows = reports.map((r) => [
    r.reportNumber,
    r.title,
    CATEGORY_LABELS[r.category],
    SEVERITY_LABELS[r.severity],
    STATUS_LABELS[r.status],
    r.incidentDate,
    r.location,
    r.isAnonymousReporter ? 'Anonim (Dirahasiakan)' : r.reporterName,
    r.immediateAction,
    r.coordinatorName,
  ]);

  return [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\n');
}
