import type { SchoolProfile, ViolenceReport } from '../types/report';

export const DEFAULT_SCHOOL_PROFILE: SchoolProfile = {
  schoolName: 'UPT SD Negeri 029 Bentenna',
  npsn: '40307113',
  educationLevel: 'SD/MI',
  address: 'Jl. Trans Sulawesi Km. 444',
  district: 'Kec. Baebunta',
  regency: 'Kab. Luwu Utara',
  province: 'Prov.Sulawesi Selatan',
  regionalGovernment: 'Pemerintah Kabupaten Luwu Utara',
  educationOffice: 'Dinas Pendidikan dan Kebudayaan',
  phone: '085138383029',
  email: 'uptsdnegeribentennalutra@gmail.com',
  principalName: 'Yanto Priyatmo, S.Pd.',
  principalNip: '198008302005021004',
  tppkChairName: 'Rosnali, S.Pd.',
  tppkChairNip: '196710041992032009',
  tppkSecretaryName: 'Lutfiah Aiman Hani, S.Pd.Gr.',
  tppkDecreeNumber: 'SK/TPPK/042/VI/2026',
  leftLogoDataUrl: '',
  rightLogoDataUrl: '',
};

export const SEED_REPORTS: ViolenceReport[] = [
  {
    id: 'rep-seed-1',
    reportNumber: 'LP-TPPK/2026/12/001',
    title: 'Dugaan perundungan verbal berulang di area kantin sekolah',
    category: 'perundungan',
    severity: 'sedang',
    status: 'tindak_lanjut',
    incidentDate: '2026-12-01',
    incidentTime: '10:15',
    reportedDate: '2026-12-01',
    location: 'Kantin & Selasar Kelas V',
    reporterName: 'A. Nila Engkasari, S.Pd.',
    reporterRole: 'Wali Kelas V-A',
    isAnonymousReporter: false,
    chronology:
      'Pada jam istirahat pertama pukul 10.15 WITA, pelapor menerima pengaduan bahwa Ananda A.R. (Kelas V-A) mengalami ejekan nama orang tua dan pengucilan oleh dua siswa kelas VI secara berulang selama tiga hari berturut-turut sehingga korban enggan masuk kelas setelah istirahat.',
    evidenceSummary:
      'Catatan observasi guru piket tanggal 1 Desember 2026 dan keterangan dua siswa saksi dari kelas V-B.',
    parties: [
      {
        id: 'party-101',
        name: 'Ananda A.R. (Inisial)',
        role: 'korban',
        affiliation: 'Siswa Kelas V-A',
        notes: 'Tampak cemas dan menarik diri saat jam istirahat.',
      },
      {
        id: 'party-102',
        name: 'Ananda M.F. (Inisial)',
        role: 'terlapor',
        affiliation: 'Siswa Kelas VI-B',
        notes: 'Mengakui melontarkan ejekan bersama rekan sebaya.',
      },
      {
        id: 'party-103',
        name: 'Ananda S.N. (Inisial)',
        role: 'saksi',
        affiliation: 'Siswa Kelas V-B',
        notes: 'Menyaksikan kejadian di depan kios kantin.',
      },
    ],
    checklist: {
      penerimaanPengaduan: true,
      perlindunganKorban: true,
      pemeriksaanFakta: true,
      pemanggilanOrangTua: true,
      layananKonseling: true,
      pembinaanSanksi: false,
      koordinasiDinas: false,
    },
    immediateAction:
      'TPPK menenangkan korban di ruang konseling, memisahkan kedua pihak, serta memastikan korban didampingi saat jam istirahat dan kepulangan.',
    followUpPlan:
      'Pertemuan mediasi edukatif bersama orang tua kedua belah pihak pada 5 Desember 2026 serta pemantauan perilaku selama 14 hari.',
    recommendation:
      'Penambahan jadwal pengawasan guru piket di area kantin dan sosialisasi empati anti-perundungan saat upacara Senin.',
    coordinatorName: 'Rahmawati, S.Pd.',
    timeline: [
      {
        id: 'tl-1',
        date: '2026-12-01',
        actor: 'Rahmawati, S.Pd. (Ketua TPPK)',
        action: 'Penerimaan & Perlindungan Awal',
        note: 'Pengaduan dicatat resmi dan korban ditempatkan pada pendampingan wali kelas.',
      },
      {
        id: 'tl-2',
        date: '2026-12-02',
        actor: 'Andi Muh. Akbar, S.Pd.',
        action: 'Pemeriksaan Fakta & Saksi',
        note: 'Berita acara klarifikasi saksi dan terlapor telah disusun secara terpisah.',
      },
      {
        id: 'tl-3',
        date: '2026-12-03',
        actor: 'Tim TPPK & Orang Tua',
        action: 'Konseling & Pemanggilan Wali',
        note: 'Orang tua terlapor menandatangani surat komitmen pembinaan di rumah.',
      },
    ],
    updatedAt: '2026-12-03T11:20:00Z',
  },
  {
    id: 'rep-seed-2',
    reportNumber: 'LP-TPPK/2026/11/004',
    title: 'Kontak fisik dorongan yang menyebabkan luka ringan saat olahraga',
    category: 'kekerasan_fisik',
    severity: 'tinggi',
    status: 'selesai',
    incidentDate: '2026-11-18',
    incidentTime: '08:45',
    reportedDate: '2026-11-18',
    location: 'Lapangan Olahraga Sekolah',
    reporterName: 'Hendra Saputra, S.Pd.',
    reporterRole: 'Guru PJOK',
    isAnonymousReporter: false,
    chronology:
      'Saat sesi permainan bola kasti berlangsung, terjadi perselisihan perebutan giliran antar dua siswa kelas VI yang berujung pada tindakan mendorong dengan keras hingga korban terjatuh dan mengalami luka lecet di siku kanan.',
    evidenceSummary:
      'Dokumentasi catatan penanganan UKS dan berita acara klarifikasi guru PJOK.',
    parties: [
      {
        id: 'party-201',
        name: 'Ananda R.D. (Inisial)',
        role: 'korban',
        affiliation: 'Siswa Kelas VI-A',
        notes: 'Mendapat pertolongan pertama di UKS, kondisi fisik pulih.',
      },
      {
        id: 'party-202',
        name: 'Ananda K.P. (Inisial)',
        role: 'terlapor',
        affiliation: 'Siswa Kelas VI-A',
        notes: 'Menyesali perbuatan dan bersedia mengikuti pembinaan disiplin positif.',
      },
    ],
    checklist: {
      penerimaanPengaduan: true,
      perlindunganKorban: true,
      pemeriksaanFakta: true,
      pemanggilanOrangTua: true,
      layananKonseling: true,
      pembinaanSanksi: true,
      koordinasiDinas: true,
    },
    immediateAction:
      'Penanganan luka di ruang UKS, menghentikan permainan sementara, dan menghubungi orang tua korban untuk informasi kondisi anak.',
    followUpPlan:
      'Pemulihan hubungan antarsiswa melalui konseling sebaya dan evaluasi pengawasan aktivitas olahraga.',
    recommendation:
      'Setiap kegiatan olahraga kompetitif wajib diawasi langsung di dua sisi lapangan oleh guru pendamping.',
    coordinatorName: 'Rahmawati, S.Pd.',
    timeline: [
      {
        id: 'tl-201',
        date: '2026-11-18',
        actor: 'Hendra Saputra, S.Pd.',
        action: 'Pertolongan Pertama & Laporan',
        note: 'Korban dirawat di UKS dan kasus dilaporkan ke TPPK pada hari yang sama.',
      },
      {
        id: 'tl-202',
        date: '2026-11-20',
        actor: 'Tim TPPK',
        action: 'Mediasi Keluarga & Pembinaan',
        note: 'Kedua orang tua hadir, tercapai kesepakatan damai dan pembinaan karakter.',
      },
      {
        id: 'tl-203',
        date: '2026-11-25',
        actor: 'Hj. Nurhayati, S.Pd., M.Pd.',
        action: 'Penutupan Kasus & Pelaporan Dinas',
        note: 'Pemantauan 7 hari menunjukkan situasi kelas kembali kondusif.',
      },
    ],
    updatedAt: '2026-11-25T14:00:00Z',
  },
  {
    id: 'rep-seed-3',
    reportNumber: 'LP-TPPK/2026/12/002',
    title: 'Pengucilan siswa baru berdasarkan perbedaan logat daerah',
    category: 'diskriminasi_intoleransi',
    severity: 'sedang',
    status: 'pemeriksaan',
    incidentDate: '2026-12-03',
    incidentTime: '11:10',
    reportedDate: '2026-12-03',
    location: 'Ruang Kelas IV-B',
    reporterName: 'Pelapor Anonim (Orang Tua)',
    reporterRole: 'Orang Tua / Wali Murid',
    isAnonymousReporter: true,
    chronology:
      'Siswa pindahan baru di kelas IV-B tidak diikutsertakan dalam kelompok tugas belajar dan beberapa kali ditertawakan karena logat bicara daerah asalnya saat membaca di depan kelas.',
    evidenceSummary:
      'Laporan tertulis melalui kotak pengaduan sekolah dan konfirmasi awal dengan guru kelas IV-B.',
    parties: [
      {
        id: 'party-301',
        name: 'Ananda D.L. (Inisial)',
        role: 'korban',
        affiliation: 'Siswa Kelas IV-B',
        notes: 'Siswa pindahan semester ganjil.',
      },
      {
        id: 'party-302',
        name: 'Kelompok Siswa Kelas IV-B',
        role: 'terlapor',
        affiliation: 'Peserta Didik Kelas IV-B',
        notes: 'Sedang dilakukan pemetaan peran oleh wali kelas dan TPPK.',
      },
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
    immediateAction:
      'Wali kelas mengatur ulang pembagian kelompok secara acak dan memberikan pendampingan adaptasi kepada siswa korban.',
    followUpPlan:
      'Pemeriksaan fakta oleh TPPK serta sesi edukasi keberagaman dan toleransi di kelas IV-B.',
    recommendation:
      'Pelaksanaan program "Sahabat Kelas" bagi seluruh peserta didik pindahan di awal semester.',
    coordinatorName: 'Andi Muh. Akbar, S.Pd.',
    timeline: [
      {
        id: 'tl-301',
        date: '2026-12-03',
        actor: 'Andi Muh. Akbar, S.Pd.',
        action: 'Registrasi Laporan Masuk',
        note: 'Identitas pelapor dirahasiakan sesuai hak perlindungan pelapor TPPK.',
      },
    ],
    updatedAt: '2026-12-03T15:30:00Z',
  },
];
