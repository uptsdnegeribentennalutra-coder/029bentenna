import { Menu, Plus } from 'lucide-react';
import type { AppView } from '../types/report';

interface TopBarProps {
  currentView: AppView;
  detailReportNumber?: string;
  onOpenMobileMenu: () => void;
  onCreateNew: () => void;
  onNavigate: (view: AppView) => void;
}

const VIEW_TITLES: Record<AppView, string> = {
  overview: 'Ringkasan TPPK',
  reports: 'Daftar Laporan',
  create: 'Buat Laporan Baru',
  detail: 'Detail & Dokumen Resmi',
  settings: 'Profil Sekolah & Tim TPPK',
};

export function TopBar({
  currentView,
  detailReportNumber,
  onOpenMobileMenu,
  onCreateNew,
  onNavigate,
}: TopBarProps) {
  return (
    <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-4 sm:px-8 py-3.5">
      <div className="flex items-center justify-between gap-3 sm:gap-8 max-w-6xl mx-auto">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Buka menu navigasi"
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 shrink-0"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>

          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
            <button
              type="button"
              onClick={() => onNavigate('overview')}
              className="hidden sm:inline text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              TPPK Sekolah
            </button>
            <span className="hidden sm:inline text-slate-300" aria-hidden="true">
              /
            </span>
            {currentView === 'detail' && detailReportNumber ? (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('reports')}
                  className="hidden sm:inline text-slate-500 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
                >
                  Daftar Laporan
                </button>
                <span className="hidden sm:inline text-slate-300" aria-hidden="true">
                  /
                </span>
                <span className="font-mono text-xs sm:text-sm font-medium text-slate-900 truncate">
                  {detailReportNumber}
                </span>
              </>
            ) : (
              <span className="font-medium text-slate-900 truncate">
                {VIEW_TITLES[currentView]}
              </span>
            )}
          </nav>
        </div>

        <div className="shrink-0">
          {currentView !== 'create' && (
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Buat Laporan</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
