import test from 'node:test';
import assert from 'node:assert/strict';
import { createBookingStore, buildSlot } from './booking.mjs';

test('getAvailability rejects invalid month formats', () => {
  const store = createBookingStore();
  const res = store.getAvailability('2026-13');
  assert.equal(res.ok, false);
  assert.equal(res.status, 400);
});

test('getAvailability returns weekday slots and excludes weekends', () => {
  const store = createBookingStore();
  // Wednesday, Dec 16, 2026 at 08:00 UTC (05:00 Buenos Aires)
  const fixedNow = new Date('2026-12-16T08:00:00Z');
  const res = store.getAvailability('2026-12', fixedNow);

  assert.equal(res.ok, true);
  // Dec 16 is Wednesday -> available with 8 slots
  assert.equal(res.dates['2026-12-16'].length, 8);
  assert.equal(res.dates['2026-12-16'][0].time, '09:00');
  // Dec 19 & 20 are Saturday & Sunday -> excluded
  assert.equal(res.dates['2026-12-19'], undefined);
  assert.equal(res.dates['2026-12-20'], undefined);
  // Dec 15 is in the past -> excluded
  assert.equal(res.dates['2026-12-15'], undefined);
});

test('createBooking reserves a slot, removes it from availability, and rejects duplicates', () => {
  const store = createBookingStore();
  const fixedNow = new Date('2026-12-16T08:00:00Z');

  const booking = store.createBooking(
    {
      date: '2026-12-17',
      time: '10:00',
      name: 'Ana Perez',
      email: 'ana@example.com',
      message: 'Necesito un sistema de reservas',
    },
    fixedNow
  );
  assert.equal(booking.ok, true);
  assert.equal(booking.status, 200);
  assert.equal(booking.start, buildSlot('2026-12-17', 10).start.toISOString());

  const avail = store.getAvailability('2026-12', fixedNow);
  assert.equal(
    avail.dates['2026-12-17'].some((s) => s.time === '10:00'),
    false
  );

  const duplicate = store.createBooking(
    {
      date: '2026-12-17',
      time: '10:00',
      name: 'Otro Cliente',
      email: 'otro@example.com',
    },
    fixedNow
  );
  assert.equal(duplicate.ok, false);
  assert.equal(duplicate.status, 409);
});

test('createBooking validates required fields and weekend slots', () => {
  const store = createBookingStore();
  const fixedNow = new Date('2026-12-16T08:00:00Z');

  const invalidEmail = store.createBooking(
    { date: '2026-12-17', time: '10:00', name: 'Ana', email: 'invalid' },
    fixedNow
  );
  assert.equal(invalidEmail.ok, false);
  assert.equal(invalidEmail.status, 400);

  const weekendSlot = store.createBooking(
    { date: '2026-12-19', time: '10:00', name: 'Ana', email: 'ana@example.com' },
    fixedNow
  );
  assert.equal(weekendSlot.ok, false);
  assert.equal(weekendSlot.status, 400);
});
