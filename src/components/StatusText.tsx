import { AlertTriangle, CheckCircle2, Clock, FileSearch } from 'lucide-react';
import type { ReportStatus, SeverityLevel } from '../types/report';
import { SEVERITY_LABELS, STATUS_LABELS } from '../utils/reportLogic';

export function StatusText({ status }: { status: ReportStatus }) {
  switch (status) {
    case 'selesai':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{STATUS_LABELS[status]}</span>
        </span>
      );
    case 'tindak_lanjut':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 whitespace-nowrap">
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{STATUS_LABELS[status]}</span>
        </span>
      );
    case 'pemeriksaan':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
          <FileSearch className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{STATUS_LABELS[status]}</span>
        </span>
      );
    case 'diterima':
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 whitespace-nowrap">
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{STATUS_LABELS[status]}</span>
        </span>
      );
  }
}

export function SeverityText({ severity }: { severity: SeverityLevel }) {
  switch (severity) {
    case 'darurat':
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700 whitespace-nowrap">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{SEVERITY_LABELS[severity]}</span>
        </span>
      );
    case 'tinggi':
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 whitespace-nowrap">
          <span>{SEVERITY_LABELS[severity]}</span>
        </span>
      );
    case 'sedang':
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 whitespace-nowrap">
          <span>{SEVERITY_LABELS[severity]}</span>
        </span>
      );
    case 'rendah':
    default:
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 whitespace-nowrap">
          <span>{SEVERITY_LABELS[severity]}</span>
        </span>
      );
  }
}
