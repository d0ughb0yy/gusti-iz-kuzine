import { test } from 'node:test';
import assert from 'node:assert/strict';
import { srcsetFor } from '../src/lib/responsive.ts';

const endpoint = 'https://ik.imagekit.io/oxl5wrbzy';
const ikFull = `${endpoint}/mushroom-closeup.jpg?tr=w-1600,h-2000,q-auto`;

test('ImageKit entry: tr URLs, slot aspect, capped at full width', () => {
  const s = srcsetFor(
    { src: `${endpoint}/mushroom-closeup.jpg`, full: ikFull, width: 900, height: 1125 },
    endpoint,
  )!;
  const parts = s.split(', ');
  assert.equal(parts.length, 8); // [320,480,640,800,900,1024,1280,1600]
  assert.equal(parts[0], `${endpoint}/mushroom-closeup.jpg?tr=w-320,h-400,q-auto 320w`);
  assert.equal(parts.at(-1), `${endpoint}/mushroom-closeup.jpg?tr=w-1600,h-2000,q-auto 1600w`);
  assert.ok(s.includes('w-900,h-1125'));
  assert.ok(!s.includes('w-1920'));
});

test('ImageKit entry: a pasted ?updatedAt query is dropped', () => {
  const s = srcsetFor(
    { src: `${endpoint}/mushroom-closeup.jpg?updatedAt=1796397844042`, full: ikFull, width: 900, height: 1125 },
    endpoint,
  )!;
  assert.ok(!s.includes('updatedAt'));
  assert.equal(new Set(s.split(', ').map((c) => c.split(' ')[0])).size, 8); // distinct URLs
});

test('Unsplash entry: crop-param replacement unchanged', () => {
  const s = srcsetFor(
    {
      src: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=1200&h=800&q=80',
      full: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=1800&h=1200&q=85',
      width: 1200, height: 800,
    },
    endpoint,
  )!;
  assert.ok(s.includes('w=320&h=213&q=80 320w')); // round(320 × 800/1200) = 213
  assert.ok(s.includes('w=1800&h=1200&q=80 1800w')); // crop params come from src, not full
  assert.ok(!s.includes('tr='));
});

test('local entry: no srcset', () => {
  assert.equal(
    srcsetFor({ src: '/images/motovun-istria.jpg', full: '/images/motovun-istria.jpg', width: 1600, height: 1040 }, endpoint),
    undefined,
  );
});
