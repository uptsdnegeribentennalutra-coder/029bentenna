export type ViolenceCategory =
  | 'kekerasan_fisik'
  | 'kekerasan_psikis'
  | 'perundungan'
  | 'kekerasan_seksual'
  | 'diskriminasi_intoleransi'
  | 'kebijakan_kekerasan';

export type ReportStatus =
  | 'diterima'
  | 'pemeriksaan'
  | 'tindak_lanjut'
  | 'selesai';

export type SeverityLevel = 'rendah' | 'sedang' | 'tinggi' | 'darurat';

export type PartyRole = 'korban' | 'terlapor' | 'saksi' | 'pelapor';

export interface InvolvedParty {
  id: string;
  name: string;
  role: PartyRole;
  affiliation: string; // e.g. "Siswa Kelas V-A", "Guru Mapel", "Orang Tua"
  notes: string;
}

export interface TimelineEntry {
  id: string;
  date: string; // ISO YYYY-MM-DD
  actor: string;
  action: string;
  note: string;
}

export interface HandlingChecklist {
  penerimaanPengaduan: boolean;
  perlindunganKorban: boolean;
  pemeriksaanFakta: boolean;
  pemanggilanOrangTua: boolean;
  layananKonseling: boolean;
  pembinaanSanksi: boolean;
  koordinasiDinas: boolean;
}

export interface ViolenceReport {
  id: string;
  reportNumber: string; // e.g. LP-TPPK/2026/12/001
  title: string;
  category: ViolenceCategory;
  severity: SeverityLevel;
  status: ReportStatus;
  incidentDate: string; // YYYY-MM-DD
  incidentTime: string; // HH:mm
  reportedDate: string; // YYYY-MM-DD
  location: string;
  reporterName: string;
  reporterRole: string;
  isAnonymousReporter: boolean;
  chronology: string;
  evidenceSummary: string;
  parties: InvolvedParty[];
  checklist: HandlingChecklist;
  immediateAction: string;
  followUpPlan: string;
  recommendation: string;
  coordinatorName: string;
  timeline: TimelineEntry[];
  updatedAt: string;
}

export interface SchoolProfile {
  schoolName: string;
  npsn: string;
  educationLevel: 'SD/MI' | 'SMP/MTs' | 'SMA/SMK/MA' | 'SLB';
  address: string;
  district: string;
  regency: string;
  province: string;
  regionalGovernment?: string;
  educationOffice: string;
  phone: string;
  email: string;
  principalName: string;
  principalNip: string;
  tppkChairName: string;
  tppkChairNip: string;
  tppkSecretaryName: string;
  tppkDecreeNumber: string;
  leftLogoDataUrl?: string;
  rightLogoDataUrl?: string;
}

export type AppView = 'overview' | 'reports' | 'create' | 'detail' | 'settings';

export interface ReportFilter {
  query: string;
  status: ReportStatus | 'all';
  category: ViolenceCategory | 'all';
  severity: SeverityLevel | 'all';
}

export interface ValidationErrors {
  title?: string;
  incidentDate?: string;
  location?: string;
  reporterName?: string;
  chronology?: string;
  immediateAction?: string;
  parties?: string;
}
