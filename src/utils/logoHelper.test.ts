import test from 'node:test';
import assert from 'node:assert/strict';
import { computeScaledDimensions, MAX_LOGO_FILE_BYTES, validateLogoFileMeta } from './logoHelper';

test('validateLogoFileMeta accepts valid image types and rejects oversized or invalid files', () => {
  assert.equal(validateLogoFileMeta({ name: 'logo-sekolah.png', type: 'image/png', size: 120_000 }), null);
  assert.equal(validateLogoFileMeta({ name: 'lambang-daerah.jpg', type: 'image/jpeg', size: 800_000 }), null);
  assert.equal(validateLogoFileMeta({ name: 'logo.svg', type: 'image/svg+xml', size: 15_000 }), null);

  assert.ok(validateLogoFileMeta({ name: 'dokumen.pdf', type: 'application/pdf', size: 100_000 }));
  assert.ok(
    validateLogoFileMeta({
      name: 'terlalu-besar.png',
      type: 'image/png',
      size: MAX_LOGO_FILE_BYTES + 1,
    })
  );
  assert.ok(validateLogoFileMeta({ name: 'kosong.png', type: 'image/png', size: 0 }));
});

test('computeScaledDimensions preserves aspect ratio within maxSize box', () => {
  assert.deepEqual(computeScaledDimensions(180, 120, 240), { width: 180, height: 120 });
  assert.deepEqual(computeScaledDimensions(1000, 500, 240), { width: 240, height: 120 });
  assert.deepEqual(computeScaledDimensions(400, 800, 240), { width: 120, height: 240 });
});
