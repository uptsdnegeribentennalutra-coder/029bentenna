import type { SchoolProfile } from '../types/report';

interface SchoolLetterheadProps {
  profile: SchoolProfile;
}

export function resolveRegionalGovernmentLine(profile: SchoolProfile): string {
  const explicit = profile.regionalGovernment?.trim();
  if (explicit) return explicit;

  const regency = profile.regency.trim();
  if (!regency) return 'PEMERINTAH DAERAH';
  if (/^kab\.?\s+/i.test(regency)) {
    return `PEMERINTAH KABUPATEN ${regency.replace(/^kab\.?\s+/i, '')}`;
  }
  if (/^kota\s+/i.test(regency)) {
    return `PEMERINTAH ${regency}`;
  }
  return `PEMERINTAH ${regency}`;
}

export function SchoolLetterhead({ profile }: SchoolLetterheadProps) {
  const hasLeft = Boolean(profile.leftLogoDataUrl);
  const hasRight = Boolean(profile.rightLogoDataUrl);
  const hasAnyLogo = hasLeft || hasRight;
  const governmentLine = resolveRegionalGovernmentLine(profile);

  return (
    <div className="border-b-4 border-double border-slate-900 pb-3.5 mb-6">
      <div
        className={
          hasAnyLogo
            ? 'grid grid-cols-[64px_1fr_64px] sm:grid-cols-[80px_1fr_80px] items-center gap-3 sm:gap-5'
            : 'block'
        }
      >
        {hasAnyLogo && (
          <div className="flex items-center justify-center">
            {hasLeft && (
              <img
                src={profile.leftLogoDataUrl}
                alt={`Logo kiri ${profile.schoolName}`}
                className="h-16 w-16 sm:h-20 sm:w-20 object-contain"
              />
            )}
          </div>
        )}

        <div className="text-center leading-snug space-y-0.5 min-w-0">
          <p className="text-xs sm:text-sm font-medium uppercase tracking-wide text-slate-900">
            {governmentLine}
          </p>
          <p className="text-xs sm:text-sm font-medium uppercase tracking-wide text-slate-900">
            {profile.educationOffice}
          </p>
          <h2 className="font-display text-base sm:text-xl font-bold uppercase tracking-tight text-slate-950">
            {profile.schoolName}
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-800">
            {profile.address}, {profile.district}, {profile.regency}, {profile.province} · NPSN{' '}
            {profile.npsn}
          </p>
          <p className="text-[11px] sm:text-xs text-slate-800">
            Telp: {profile.phone}, Email: {profile.email}
          </p>
        </div>

        {hasAnyLogo && (
          <div className="flex items-center justify-center">
            {hasRight && (
              <img
                src={profile.rightLogoDataUrl}
                alt={`Logo kanan ${profile.schoolName}`}
                className="h-16 w-16 sm:h-20 sm:w-20 object-contain"
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
