import { Building2, FilePlus2, FileText, LayoutDashboard, ShieldCheck, X } from 'lucide-react';
import type { AppView, SchoolProfile } from '../types/report';

interface SidebarProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  schoolProfile: SchoolProfile;
  activeCaseCount: number;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{ view: AppView; label: string; icon: typeof LayoutDashboard }> = [
  { view: 'overview', label: 'Ringkasan', icon: LayoutDashboard },
  { view: 'reports', label: 'Daftar Laporan', icon: FileText },
  { view: 'create', label: 'Buat Laporan', icon: FilePlus2 },
  { view: 'settings', label: 'Profil Sekolah', icon: Building2 },
];

export function Sidebar({
  currentView,
  onNavigate,
  schoolProfile,
  activeCaseCount,
  isMobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleSelect = (view: AppView) => {
    onNavigate(view);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200">
      <div>
        <div className="flex items-center justify-between px-5 py-5 border-b border-slate-200">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900 text-white">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
              LaporTPPK
            </span>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Tutup menu navigasi"
            className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Navigasi utama" className="px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              currentView === item.view || (item.view === 'reports' && currentView === 'detail');

            return (
              <button
                key={item.view}
                type="button"
                onClick={() => handleSelect(item.view)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.view === 'reports' && activeCaseCount > 0 && (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isActive ? 'text-slate-300' : 'text-slate-500'
                    }`}
                  >
                    {activeCaseCount} aktif
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="px-5 py-4 border-t border-slate-200 space-y-1">
        <p className="text-xs font-semibold text-slate-900 truncate" title={schoolProfile.schoolName}>
          {schoolProfile.schoolName}
        </p>
        <p className="text-xs text-slate-500 font-mono tabular-nums truncate">
          NPSN {schoolProfile.npsn} · {schoolProfile.educationLevel}
        </p>
        <p className="text-xs text-slate-500 truncate">
          Ketua TPPK: {schoolProfile.tppkChairName}
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="no-print hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {navContent}
      </aside>

      {isMobileOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <button
            type="button"
            aria-label="Tutup latar belakang menu"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-900/40"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full">{navContent}</aside>
        </div>
      )}
    </>
  );
}
