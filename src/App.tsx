/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CheckCircle2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { OverviewView } from './components/OverviewView';
import { ReportDetailView } from './components/ReportDetailView';
import { ReportFormView } from './components/ReportFormView';
import { ReportListView } from './components/ReportListView';
import { SchoolSettingsView } from './components/SchoolSettingsView';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DEFAULT_SCHOOL_PROFILE, SEED_REPORTS } from './data/seedData';
import type { AppView, SchoolProfile, ViolenceReport } from './types/report';

const STORAGE_REPORTS_KEY = 'laportppk_reports_v1';
const STORAGE_PROFILE_KEY = 'laportppk_school_profile_v1';

function loadStoredReports(): ViolenceReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_REPORTS_KEY);
    if (!raw) return SEED_REPORTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SEED_REPORTS;
  } catch {
    return SEED_REPORTS;
  }
}

function loadStoredProfile(): SchoolProfile {
  try {
    const raw = localStorage.getItem(STORAGE_PROFILE_KEY);
    if (!raw) return DEFAULT_SCHOOL_PROFILE;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object'
      ? { ...DEFAULT_SCHOOL_PROFILE, ...parsed }
      : DEFAULT_SCHOOL_PROFILE;
  } catch {
    return DEFAULT_SCHOOL_PROFILE;
  }
}

export default function App() {
  const [reports, setReports] = useState<ViolenceReport[]>(loadStoredReports);
  const [schoolProfile, setSchoolProfile] = useState<SchoolProfile>(loadStoredProfile);
  const [currentView, setCurrentView] = useState<AppView>('overview');
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [editingReportId, setEditingReportId] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_REPORTS_KEY, JSON.stringify(reports));
    } catch {
      // Ignore storage quota errors
    }
  }, [reports]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(schoolProfile));
    } catch {
      // Ignore storage quota errors
    }
  }, [schoolProfile]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3500);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const activeCaseCount = reports.filter((r) => r.status !== 'selesai').length;
  const selectedReport = reports.find((r) => r.id === selectedReportId) ?? null;
  const editingReport = reports.find((r) => r.id === editingReportId) ?? undefined;

  const handleNavigate = (view: AppView) => {
    if (view !== 'create') {
      setEditingReportId(null);
    }
    setCurrentView(view);
  };

  const handleCreateNew = () => {
    setEditingReportId(null);
    setCurrentView('create');
  };

  const handleOpenReport = (reportId: string) => {
    setSelectedReportId(reportId);
    setCurrentView('detail');
  };

  const handleSaveReport = (report: ViolenceReport, isEdit: boolean) => {
    setReports((prev) => {
      if (isEdit) {
        return prev.map((r) => (r.id === report.id ? report : r));
      }
      return [report, ...prev];
    });
    setEditingReportId(null);
    setSelectedReportId(report.id);
    setCurrentView('detail');
    setToastMessage(
      isEdit
        ? `Perubahan laporan ${report.reportNumber} berhasil disimpan.`
        : `Laporan ${report.reportNumber} berhasil dibuat dan disimpan.`
    );
  };

  const handleUpdateReport = (updated: ViolenceReport) => {
    setReports((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
    setToastMessage(`Perkembangan laporan ${updated.reportNumber} diperbarui.`);
  };

  const handleDeleteReport = (reportId: string) => {
    const target = reports.find((r) => r.id === reportId);
    setReports((prev) => prev.filter((r) => r.id !== reportId));
    if (selectedReportId === reportId) {
      setSelectedReportId(null);
      setCurrentView('reports');
    }
    if (target) {
      setToastMessage(`Laporan ${target.reportNumber} telah dihapus.`);
    }
  };

  const handleSaveProfile = (profile: SchoolProfile) => {
    setSchoolProfile(profile);
    setToastMessage('Profil sekolah dan struktur tim TPPK berhasil disimpan.');
  };

  const handleImportReports = (imported: ViolenceReport[]) => {
    setReports(imported);
    setToastMessage(`Berhasil memuat ${imported.length} laporan dari cadangan JSON.`);
  };

  const handleResetDemoData = () => {
    setReports(SEED_REPORTS);
    setSchoolProfile(DEFAULT_SCHOOL_PROFILE);
    setSelectedReportId(null);
    setCurrentView('overview');
    setToastMessage('Data contoh bawaan berhasil dipulihkan.');
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar
        currentView={currentView}
        onNavigate={handleNavigate}
        schoolProfile={schoolProfile}
        activeCaseCount={activeCaseCount}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          currentView={currentView}
          detailReportNumber={selectedReport?.reportNumber}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onCreateNew={handleCreateNew}
          onNavigate={handleNavigate}
        />

        <main className="flex-1 px-4 sm:px-8 py-6 sm:py-8">
          <div className="max-w-6xl mx-auto">
            {currentView === 'overview' && (
              <OverviewView
                reports={reports}
                schoolProfile={schoolProfile}
                onCreateNew={handleCreateNew}
                onOpenReport={handleOpenReport}
                onOpenAllReports={() => handleNavigate('reports')}
              />
            )}

            {currentView === 'reports' && (
              <ReportListView
                reports={reports}
                onCreateNew={handleCreateNew}
                onOpenReport={handleOpenReport}
                onDeleteReport={handleDeleteReport}
              />
            )}

            {currentView === 'create' && (
              <ReportFormView
                existingReports={reports}
                schoolProfile={schoolProfile}
                initialReport={editingReport}
                onSave={handleSaveReport}
                onCancel={() => {
                  if (editingReport) {
                    setSelectedReportId(editingReport.id);
                    setEditingReportId(null);
                    setCurrentView('detail');
                  } else {
                    setCurrentView('reports');
                  }
                }}
              />
            )}

            {currentView === 'detail' && selectedReport && (
              <ReportDetailView
                report={selectedReport}
                schoolProfile={schoolProfile}
                onBack={() => handleNavigate('reports')}
                onEdit={() => {
                  setEditingReportId(selectedReport.id);
                  setCurrentView('create');
                }}
                onUpdateReport={handleUpdateReport}
              />
            )}

            {currentView === 'detail' && !selectedReport && (
              <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
                <p className="text-base font-semibold text-slate-900">Laporan tidak ditemukan</p>
                <button
                  type="button"
                  onClick={() => handleNavigate('reports')}
                  className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
                >
                  Kembali ke Daftar Laporan
                </button>
              </div>
            )}

            {currentView === 'settings' && (
              <SchoolSettingsView
                profile={schoolProfile}
                reports={reports}
                onSaveProfile={handleSaveProfile}
                onImportReports={handleImportReports}
                onResetDemoData={handleResetDemoData}
              />
            )}
          </div>
        </main>
      </div>

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="no-print fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-900 px-4 py-3 text-xs font-medium text-white shadow-lg"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            aria-label="Tutup notifikasi"
            className="ml-1 text-slate-400 hover:text-white"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
