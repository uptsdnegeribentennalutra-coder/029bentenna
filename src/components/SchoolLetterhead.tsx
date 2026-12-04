import type { SchoolProfile } from '../types/report';

interface SchoolLetterheadProps {
  profile: SchoolProfile;
}

export function SchoolLetterhead({ profile }: SchoolLetterheadProps) {
  const hasLeft = Boolean(profile.leftLogoDataUrl);
  const hasRight = Boolean(profile.rightLogoDataUrl);
  const hasAnyLogo = hasLeft || hasRight;

  return (
    <div className="border-b-4 border-double border-slate-900 pb-4 mb-6">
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

        <div className="text-center space-y-1 min-w-0">
          <p className="text-xs font-semibold tracking-wider uppercase text-slate-700">
            {profile.educationOffice}
          </p>
          <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight uppercase text-slate-950">
            {profile.schoolName}
          </h2>
          <p className="text-xs text-slate-700">
            TIM PENCEGAHAN DAN PENANGANAN KEKERASAN (TPPK) · SK No. {profile.tppkDecreeNumber}
          </p>
          <p className="text-xs text-slate-600">
            {profile.address}, {profile.district}, {profile.regency}, {profile.province} · NPSN{' '}
            {profile.npsn}
          </p>
          <p className="text-xs text-slate-600">
            Telp: {profile.phone} · Email: {profile.email}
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
