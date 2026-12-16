export const BOOKING_CONFIG = {
  timeZone: 'America/Argentina/Buenos_Aires',
  utcOffsetHours: -3,
  durationMinutes: 60,
  leadMinutes: 60,
  daysAhead: 60,
  hoursByWeekday: {
    1: [9, 10, 11, 13, 14, 15, 16, 17],
    2: [9, 10, 11, 13, 14, 15, 16, 17],
    3: [9, 10, 11, 13, 14, 15, 16, 17],
    4: [9, 10, 11, 13, 14, 15, 16, 17],
    5: [9, 10, 11, 13, 14, 15, 16, 17],
  },
};

export function formatTodayKey(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: BOOKING_CONFIG.timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

export function addDays(dateKey, days) {
  const date = new Date(`${dateKey}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function buildSlot(dateKey, hour) {
  const time = `${String(hour).padStart(2, '0')}:00`;
  const [year, month, day] = dateKey.split('-').map(Number);
  // Argentina (America/Argentina/Buenos_Aires) is UTC-3 year-round without DST
  const startUtcMs = Date.UTC(year, month - 1, day, hour - BOOKING_CONFIG.utcOffsetHours, 0, 0, 0);
  const start = new Date(startUtcMs);
  const end = new Date(startUtcMs + BOOKING_CONFIG.durationMinutes * 60000);
  return { time, start, end };
}

export function createBookingStore() {
  const reserved = new Map();

  function getAvailability(month, now = new Date()) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(String(month || ''))) {
      return { ok: false, status: 400, error: 'invalid_month' };
    }

    const [year, monthNumber] = month.split('-').map(Number);
    const totalDays = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
    const todayKey = formatTodayKey(now);
    const finalKey = addDays(todayKey, BOOKING_CONFIG.daysAhead);
    const minStartMs = now.getTime() + BOOKING_CONFIG.leadMinutes * 60000;
    const dates = {};

    for (let day = 1; day <= totalDays; day++) {
      const dateObj = new Date(Date.UTC(year, monthNumber - 1, day));
      const dayKey = dateObj.toISOString().slice(0, 10);
      if (dayKey < todayKey || dayKey > finalKey) continue;

      const weekday = dateObj.getUTCDay();
      const hours = BOOKING_CONFIG.hoursByWeekday[weekday] || [];
      if (!hours.length) continue;

      const slots = hours
        .map((hour) => buildSlot(dayKey, hour))
        .filter((slot) => slot.start.getTime() > minStartMs)
        .filter((slot) => !reserved.has(`${dayKey}T${slot.time}`))
        .map((slot) => ({ time: slot.time, start: slot.start.toISOString() }));

      if (slots.length) {
        dates[dayKey] = slots;
      }
    }

    return {
      ok: true,
      status: 200,
      month,
      timeZone: BOOKING_CONFIG.timeZone,
      durationMinutes: BOOKING_CONFIG.durationMinutes,
      dates,
    };
  }

  function createBooking(input, now = new Date()) {
    const date = String(input?.date || '');
    const time = String(input?.time || '');
    const name = String(input?.name || '').trim().slice(0, 100);
    const email = String(input?.email || '').trim().toLowerCase();
    const message = String(input?.message || '').trim().slice(0, 1000);

    if (
      !/^\d{4}-(0[1-9]|1[0-2])-([0-2]\d|3[01])$/.test(date) ||
      !/^([01]\d|2[0-3]):00$/.test(time) ||
      name.length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      email.length > 254
    ) {
      return { ok: false, status: 400, error: 'invalid_booking' };
    }

    const parsedDate = new Date(`${date}T00:00:00Z`);
    if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) {
      return { ok: false, status: 400, error: 'invalid_booking' };
    }

    const weekday = parsedDate.getUTCDay();
    const hour = Number(time.slice(0, 2));
    if (!(BOOKING_CONFIG.hoursByWeekday[weekday] || []).includes(hour)) {
      return { ok: false, status: 400, error: 'invalid_slot' };
    }

    const todayKey = formatTodayKey(now);
    const finalKey = addDays(todayKey, BOOKING_CONFIG.daysAhead);
    if (date < todayKey || date > finalKey) {
      return { ok: false, status: 400, error: 'date_out_of_range' };
    }

    const slot = buildSlot(date, hour);
    if (slot.start.getTime() <= now.getTime() + BOOKING_CONFIG.leadMinutes * 60000) {
      return { ok: false, status: 409, error: 'slot_unavailable' };
    }

    const slotKey = `${date}T${time}`;
    if (reserved.has(slotKey)) {
      return { ok: false, status: 409, error: 'slot_unavailable' };
    }

    const bookingRecord = {
      id: `bk_${Date.now().toString(36)}_${reserved.size + 1}`,
      date,
      time,
      name,
      email,
      message,
      start: slot.start.toISOString(),
      end: slot.end.toISOString(),
    };
    reserved.set(slotKey, bookingRecord);

    return {
      ok: true,
      status: 200,
      start: bookingRecord.start,
      end: bookingRecord.end,
      eventId: bookingRecord.id,
      meetUrl: null,
      notificationSent: true,
    };
  }

  return { getAvailability, createBooking };
}
