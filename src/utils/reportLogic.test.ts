import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeReportStats,
  countCompletedChecklistSteps,
  exportReportsToCsv,
  filterReports,
  formatIndonesianDate,
  generateReportNumber,
  validateReportDraft,
} from './reportLogic';
import type { ViolenceReport } from '../types/report';

function makeSampleReport(overrides: Partial<ViolenceReport> = {}): ViolenceReport {
  return {
    id: 'rep-1',
    reportNumber: 'LP-TPPK/2026/12/001',
    title: 'Perundungan verbal di halaman sekolah',
    category: 'perundungan',
    severity: 'sedang',
    status: 'pemeriksaan',
    incidentDate: '2026-12-01',
    incidentTime: '09:30',
    reportedDate: '2026-12-01',
    location: 'Lapangan Upacara',
    reporterName: 'Ibu Sari',
    reporterRole: 'Wali Kelas V',
    isAnonymousReporter: false,
    chronology: 'Terjadi ejekan berulang saat jam istirahat pertama di area lapangan.',
    evidenceSummary: 'Catatan observasi guru piket dan keterangan 2 saksi siswa.',
    parties: [
      { id: 'p1', name: 'Ananda A.R.', role: 'korban', affiliation: 'Siswa Kelas V', notes: 'Mengalami kecemasan' },
      { id: 'p2', name: 'Ananda B.S.', role: 'terlapor', affiliation: 'Siswa Kelas VI', notes: '' },
    ],
    checklist: {
      penerimaanPengaduan: true,
      perlindunganKorban: true,
      pemeriksaanFakta: false,
      pemanggilanOrangTua: false,
      layananKonseling: false,
      pembinaanSanksi: false,
      koordinasiDinas: false,
    },
    immediateAction: 'Memisahkan pihak terlibat dan menempatkan korban di ruang konseling.',
    followUpPlan: 'Pertemuan orang tua dan pendampingan psikologis.',
    recommendation: 'Penguatan pengawasan piket saat jam istirahat.',
    coordinatorName: 'Drs. Hendra Wijaya',
    timeline: [],
    updatedAt: '2026-12-01T10:00:00Z',
    ...overrides,
  };
}

test('formatIndonesianDate formats ISO date into Indonesian long format', () => {
  assert.equal(formatIndonesianDate('2026-12-04'), '4 Desember 2026');
  assert.equal(formatIndonesianDate('2026-01-15'), '15 Januari 2026');
  assert.equal(formatIndonesianDate(''), '-');
});

test('generateReportNumber increments sequence per year and month', () => {
  const existing = [
    makeSampleReport({ reportNumber: 'LP-TPPK/2026/12/001' }),
    makeSampleReport({ id: 'rep-2', reportNumber: 'LP-TPPK/2026/12/003' }),
    makeSampleReport({ id: 'rep-3', reportNumber: 'LP-TPPK/2026/11/009' }),
  ];

  assert.equal(generateReportNumber(existing, '2026-12-04'), 'LP-TPPK/2026/12/004');
  assert.equal(generateReportNumber(existing, '2026-10-02'), 'LP-TPPK/2026/10/001');
});

test('validateReportDraft catches missing required fields and accepts valid input', () => {
  const invalidErrors = validateReportDraft({
    title: 'Abc',
    incidentDate: '',
    location: '',
    reporterName: '',
    isAnonymousReporter: false,
    chronology: 'Terlalu singkat',
    immediateAction: '',
    parties: [{ name: 'Budi', role: 'terlapor' }],
  });

  assert.ok(invalidErrors.title);
  assert.ok(invalidErrors.incidentDate);
  assert.ok(invalidErrors.location);
  assert.ok(invalidErrors.reporterName);
  assert.ok(invalidErrors.chronology);
  assert.ok(invalidErrors.immediateAction);
  assert.ok(invalidErrors.parties);

  const validErrors = validateReportDraft({
    title: 'Dugaan kekerasan fisik saat istirahat',
    incidentDate: '2026-12-03',
    location: 'Kantin Sekolah',
    reporterName: '',
    isAnonymousReporter: true,
    chronology: 'Terjadi dorongan yang menyebabkan siswa terjatuh di dekat meja kantin pada pukul 10.15.',
    immediateAction: 'Korban dibawa ke UKS dan guru piket mengamankan situasi.',
    parties: [{ name: 'Inisial R.K.', role: 'korban' }],
  });

  assert.deepEqual(validErrors, {});
});

test('filterReports filters by status, category, severity, and search query including party names', () => {
  const reports = [
    makeSampleReport({ id: '1', status: 'pemeriksaan', category: 'perundungan', severity: 'sedang' }),
    makeSampleReport({
      id: '2',
      reportNumber: 'LP-TPPK/2026/12/002',
      title: 'Tindakan pemukulan di ruang kelas',
      category: 'kekerasan_fisik',
      severity: 'tinggi',
      status: 'selesai',
      parties: [{ id: 'p9', name: 'Ananda Zaki', role: 'korban', affiliation: 'Kelas IV', notes: '' }],
    }),
  ];

  assert.equal(filterReports(reports, { query: '', status: 'selesai', category: 'all', severity: 'all' }).length, 1);
  assert.equal(filterReports(reports, { query: 'Zaki', status: 'all', category: 'all', severity: 'all' }).length, 1);
  assert.equal(filterReports(reports, { query: 'tidak-ada', status: 'all', category: 'all', severity: 'all' }).length, 0);
});

test('computeReportStats summarizes active, resolved, urgent, and category counts', () => {
  const reports = [
    makeSampleReport({ id: '1', status: 'pemeriksaan', severity: 'darurat', category: 'kekerasan_seksual' }),
    makeSampleReport({ id: '2', status: 'selesai', severity: 'tinggi', category: 'kekerasan_fisik' }),
    makeSampleReport({ id: '3', status: 'diterima', severity: 'rendah', category: 'kekerasan_fisik' }),
  ];

  const stats = computeReportStats(reports);
  assert.equal(stats.total, 3);
  assert.equal(stats.activeCount, 2);
  assert.equal(stats.resolvedCount, 1);
  assert.equal(stats.urgentCount, 1);
  assert.equal(stats.completionRatePercent, 33);
  assert.equal(stats.byCategory.find((c) => c.category === 'kekerasan_fisik')?.count, 2);
});

test('countCompletedChecklistSteps counts true flags accurately', () => {
  const report = makeSampleReport();
  assert.deepEqual(countCompletedChecklistSteps(report.checklist), { completed: 2, total: 7 });
});

test('exportReportsToCsv escapes commas and quotes cleanly', () => {
  const csv = exportReportsToCsv([
    makeSampleReport({ title: 'Perundungan, ejekan "berulang"' }),
  ]);
  assert.match(csv, /^Nomor Laporan,Judul Kejadian/);
  assert.ok(csv.includes('"Perundungan, ejekan ""berulang"""'));
});
