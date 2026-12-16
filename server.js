import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createBookingStore } from './lib/booking.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';

const app = express();
const bookingStore = createBookingStore();

app.use(express.json({ limit: '16kb' }));

// Local booking API endpoints mirroring booking-api Worker + Apps Script
app.get('/api/booking/availability', (req, res) => {
  const month = String(req.query.month || '');
  const result = bookingStore.getAvailability(month);
  const { status, ...payload } = result;
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(payload);
});

app.post('/api/booking/book', (req, res) => {
  const result = bookingStore.createBooking(req.body);
  const { status, ...payload } = result;
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json(payload);
});

// Routes referenced by /casos/*.html, portfolio, and CV navigation
app.get(['/presentacion.html', '/portfolio', '/portfolio.html'], (_req, res) => {
  res.sendFile(path.join(__dirname, 'presentacion.html'));
});

app.get(['/cv', '/cv.html'], (_req, res) => {
  res.sendFile(path.join(__dirname, 'cv.html'));
});

app.get(['/landing', '/landing/'], (_req, res) => {
  res.sendFile(path.join(__dirname, 'landing', 'index.html'));
});

// Serve uploaded assets in /public (e.g., /assets/aistudio/*) and static portfolio files
app.use(express.static(path.join(__dirname, 'public')));
app.use(
  express.static(__dirname, {
    extensions: ['html'],
    index: ['index.html'],
  })
);

// Fallback for unknown paths to index.html for clean browsing
app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ ok: false, error: 'not_found' });
  }
  return res.status(404).sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Portfolio server running at http://${HOST}:${PORT}`);
});
