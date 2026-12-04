import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import multer from 'multer';
import { extractBearer, hashPassword, signToken, verifyPassword, verifyToken } from './auth.js';
import { db, getSettings, updateSettings, UPLOADS_DIR } from './db.js';

const app = express();
const PORT = Number(process.env.PORT || 3000);
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin3kun';

app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(UPLOADS_DIR));

const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext) ? ext : '.jpg';
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${safeExt}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.has(file.mimetype)) {
      return cb(new Error('Faqat rasm fayllari (JPG, PNG, WEBP, GIF) ruxsat etiladi'));
    }
    cb(null, true);
  },
});

function sanitizeCreator(row) {
  if (!row) return null;
  const { password_hash: _ph, ...safe } = row;
  return safe;
}

function getStats() {
  const settings = getSettings();
  const approvedCreators = db
    .prepare("SELECT COUNT(*) as cnt FROM creators WHERE status = 'approved'")
    .get().cnt;
  const pendingCreators = db
    .prepare("SELECT COUNT(*) as cnt FROM creators WHERE status = 'pending'")
    .get().cnt;
  const approvedWorks = db
    .prepare(
      `SELECT COUNT(*) as cnt FROM works w
       JOIN creators c ON c.id = w.creator_id
       WHERE w.status = 'approved' AND c.status = 'approved'`
    )
    .get().cnt;

  const maxParticipants = Math.floor(settings.max_pool / settings.entry_fee);
  const collectedAmount = approvedCreators * settings.entry_fee;
  const remainingSlots = Math.max(0, maxParticipants - approvedCreators);

  const winnerWork = db
    .prepare(
      `SELECT w.*, c.full_name as creator_name, c.username as creator_username, c.telegram as creator_telegram
       FROM works w
       JOIN creators c ON c.id = w.creator_id
       WHERE w.is_winner = 1
       LIMIT 1`
    )
    .get();

  return {
    approvedCreators,
    pendingCreators,
    approvedWorks,
    maxParticipants,
    collectedAmount,
    remainingSlots,
    isPoolFull: remainingSlots === 0,
    winnerWork: winnerWork || null,
  };
}

function requireCreator(req, res, next) {
  const token = extractBearer(req);
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'creator') {
    return res.status(401).json({ error: 'Avval tizimga kiring' });
  }
  const creator = db.prepare('SELECT * FROM creators WHERE id = ?').get(payload.id);
  if (!creator) {
    return res.status(401).json({ error: 'Profil topilmadi' });
  }
  req.creator = creator;
  next();
}

function requireAdmin(req, res, next) {
  const token = extractBearer(req);
  const payload = verifyToken(token);
  if (!payload || payload.role !== 'admin') {
    return res.status(403).json({ error: 'Admin ruxsati talab qilinadi' });
  }
  next();
}

function removeUploadedFile(imagePath) {
  if (!imagePath || !imagePath.startsWith('/uploads/')) return;
  const filename = path.basename(imagePath);
  const fullPath = path.join(UPLOADS_DIR, filename);
  if (fs.existsSync(fullPath)) {
    fs.unlinkSync(fullPath);
  }
}

// Health check for Railway
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

// Public contest info & stats
app.get('/api/contest', (_req, res) => {
  const settings = getSettings();
  const stats = getStats();
  res.json({ settings, stats });
});

// Public gallery (only approved creators & approved works)
app.get('/api/works', (req, res) => {
  const category = (req.query.category || '').trim();
  let query = `
    SELECT w.id, w.creator_id, w.title, w.description, w.category, w.image_path,
           w.likes, w.is_winner, w.created_at,
           c.full_name as creator_name, c.username as creator_username, c.telegram as creator_telegram
    FROM works w
    JOIN creators c ON c.id = w.creator_id
    WHERE w.status = 'approved' AND c.status = 'approved'
  `;
  const params = [];
  if (category && category !== 'Barchasi') {
    query += ' AND w.category = ?';
    params.push(category);
  }
  query += ' ORDER BY w.is_winner DESC, w.likes DESC, w.created_at DESC';
  const works = db.prepare(query).all(...params);
  res.json({ works });
});

// Like a work
app.post('/api/works/:id/like', (req, res) => {
  const id = Number(req.params.id);
  const work = db
    .prepare(
      `SELECT w.id FROM works w
       JOIN creators c ON c.id = w.creator_id
       WHERE w.id = ? AND w.status = 'approved' AND c.status = 'approved'`
    )
    .get(id);
  if (!work) {
    return res.status(404).json({ error: 'Ijodiy ish topilmadi' });
  }
  db.prepare('UPDATE works SET likes = likes + 1 WHERE id = ?').run(id);
  const updated = db.prepare('SELECT likes FROM works WHERE id = ?').get(id);
  res.json({ id, likes: updated.likes });
});

// Creator Registration
app.post('/api/auth/register', (req, res) => {
  const settings = getSettings();
  const stats = getStats();

  if (!settings.contest_active) {
    return res.status(400).json({ error: "Hozircha ro'yxatdan o'tish to'xtatilgan" });
  }
  if (stats.isPoolFull) {
    return res.status(400).json({
      error: "500 000 so'm limit (50 ta ishtirokchi) to'ldi. Keyingi tanlovni kuting!",
    });
  }
  if (settings.current_day > 1) {
    return res.status(400).json({
      error: "Ro'yxatdan o'tish faqat 1-kunda ochiq bo'ladi. Hozir " + settings.current_day + '-kun.',
    });
  }

  const { full_name, username, telegram, phone, category, password, agreed_rules } = req.body || {};

  if (!agreed_rules) {
    return res.status(400).json({ error: 'Tanlov qoidalariga rozilik bildirishingiz shart' });
  }
  if (!full_name || !username || !telegram || !password) {
    return res.status(400).json({ error: 'Barcha majburiy maydonlarni to‘ldiring' });
  }
  const cleanUsername = String(username).trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
  if (cleanUsername.length < 3) {
    return res.status(400).json({ error: 'Username kamida 3 ta harf/raqamdan iborat bo‘lsin' });
  }
  if (String(password).length < 4) {
    return res.status(400).json({ error: 'Parol kamida 4 ta belgidan iborat bo‘lsin' });
  }

  const existing = db.prepare('SELECT id FROM creators WHERE username = ?').get(cleanUsername);
  if (existing) {
    return res.status(409).json({ error: 'Bu username allaqachon band' });
  }

  const cleanTelegram = String(telegram).trim().startsWith('@')
    ? String(telegram).trim()
    : '@' + String(telegram).trim();

  const passwordHash = hashPassword(String(password));
  const result = db
    .prepare(
      `INSERT INTO creators (full_name, username, telegram, phone, category, password_hash, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`
    )
    .run(
      String(full_name).trim(),
      cleanUsername,
      cleanTelegram,
      String(phone || '').trim(),
      String(category || 'Rassomlik').trim(),
      passwordHash
    );

  const creator = db.prepare('SELECT * FROM creators WHERE id = ?').get(result.lastInsertRowid);
  const token = signToken({ role: 'creator', id: creator.id, username: creator.username });

  res.status(201).json({ token, creator: sanitizeCreator(creator) });
});

// Creator Login
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ error: 'Username va parolni kiriting' });
  }
  const cleanUsername = String(username).trim().toLowerCase();
  const creator = db.prepare('SELECT * FROM creators WHERE username = ?').get(cleanUsername);
  if (!creator || !verifyPassword(String(password), creator.password_hash)) {
    return res.status(401).json({ error: 'Username yoki parol noto‘g‘ri' });
  }
  const token = signToken({ role: 'creator', id: creator.id, username: creator.username });
  res.json({ token, creator: sanitizeCreator(creator) });
});

// Creator Profile & Works
app.get('/api/me', requireCreator, (req, res) => {
  const works = db
    .prepare('SELECT * FROM works WHERE creator_id = ? ORDER BY created_at DESC')
    .all(req.creator.id);
  const settings = getSettings();
  res.json({ creator: sanitizeCreator(req.creator), works, settings });
});

// Creator Upload Work
app.post('/api/me/works', requireCreator, (req, res) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Rasm yuklashda xatolik' });
    }
    const settings = getSettings();
    if (settings.current_day > 1) {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(400).json({
        error: `Ijod yuklash faqat 1-kunda mumkin. Hozir ${settings.current_day}-kun (ko‘rib chiqish / natija bosqichi).`,
      });
    }
    if (req.creator.status === 'rejected') {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(403).json({
        error: 'Profilingiz admin tomonidan rad etilgan. Sabab: ' + (req.creator.admin_note || 'Qoidabuzarlik'),
      });
    }

    const { title, description, category, agreed_rules } = req.body || {};
    if (!agreed_rules || agreed_rules === 'false') {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(400).json({ error: 'Ijodiy ish qoidalariga rozilik bildiring' });
    }
    if (!title || !req.file) {
      if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);
      return res.status(400).json({ error: 'Ish nomi va rasm fayli majburiy' });
    }

    const imagePath = `/uploads/${req.file.filename}`;
    const result = db
      .prepare(
        `INSERT INTO works (creator_id, title, description, category, image_path, status)
         VALUES (?, ?, ?, ?, ?, 'pending')`
      )
      .run(
        req.creator.id,
        String(title).trim(),
        String(description || '').trim(),
        String(category || req.creator.category || 'Rassomlik').trim(),
        imagePath
      );

    const work = db.prepare('SELECT * FROM works WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json({ work });
  });
});

// Creator Delete Own Work
app.delete('/api/me/works/:id', requireCreator, (req, res) => {
  const id = Number(req.params.id);
  const work = db
    .prepare('SELECT * FROM works WHERE id = ? AND creator_id = ?')
    .get(id, req.creator.id);
  if (!work) {
    return res.status(404).json({ error: 'Ish topilmadi' });
  }
  if (work.is_winner) {
    return res.status(400).json({ error: "G'olib ishni o'chirib bo'lmaydi" });
  }
  db.prepare('DELETE FROM works WHERE id = ?').run(id);
  removeUploadedFile(work.image_path);
  res.json({ ok: true });
});

// Admin Login
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body || {};
  if (!password || String(password) !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Admin paroli noto‘g‘ri' });
  }
  const token = signToken({ role: 'admin' }, 60 * 60 * 24 * 3);
  res.json({ token });
});

// Admin Dashboard Data
app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
  const settings = getSettings();
  const stats = getStats();
  const creators = db
    .prepare(
      `SELECT c.id, c.full_name, c.username, c.telegram, c.phone, c.category,
              c.status, c.admin_note, c.created_at,
              (SELECT COUNT(*) FROM works w WHERE w.creator_id = c.id) as works_count
       FROM creators c
       ORDER BY
         CASE c.status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END,
         c.created_at DESC`
    )
    .all();

  const works = db
    .prepare(
      `SELECT w.*, c.full_name as creator_name, c.username as creator_username,
              c.telegram as creator_telegram, c.status as creator_status
       FROM works w
       JOIN creators c ON c.id = w.creator_id
       ORDER BY
         w.is_winner DESC,
         CASE w.status WHEN 'pending' THEN 0 WHEN 'approved' THEN 1 ELSE 2 END,
         w.created_at DESC`
    )
    .all();

  res.json({ settings, stats, creators, works });
});

// Admin Approve/Reject Creator (after checking Telegram payment receipt)
app.patch('/api/admin/creators/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const { status, admin_note } = req.body || {};
  if (!['pending', 'approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Noto‘g‘ri status' });
  }

  const existing = db.prepare('SELECT * FROM creators WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Ijodkor topilmadi' });
  }

  if (status === 'approved' && existing.status !== 'approved') {
    const stats = getStats();
    if (stats.isPoolFull) {
      return res.status(400).json({
        error: "500 000 so'm limit (50 ta tasdiqlangan ishtirokchi) to'lgan!",
      });
    }
  }

  db.prepare('UPDATE creators SET status = ?, admin_note = ? WHERE id = ?').run(
    status,
    String(admin_note || '').trim(),
    id
  );
  const updated = db.prepare('SELECT * FROM creators WHERE id = ?').get(id);
  res.json({ creator: sanitizeCreator(updated) });
});

// Admin Delete Creator
app.delete('/api/admin/creators/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const works = db.prepare('SELECT image_path FROM works WHERE creator_id = ?').all(id);
  db.prepare('DELETE FROM creators WHERE id = ?').run(id);
  for (const w of works) {
    removeUploadedFile(w.image_path);
  }
  res.json({ ok: true });
});

// Admin Approve/Reject Work
app.patch('/api/admin/works/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const { status, rejection_reason } = req.body || {};
  if (!['pending', 'approved', 'rejected'].includes(status)) {
    return res.status(400).json({ error: 'Noto‘g‘ri status' });
  }
  const existing = db.prepare('SELECT * FROM works WHERE id = ?').get(id);
  if (!existing) {
    return res.status(404).json({ error: 'Ish topilmadi' });
  }
  db.prepare('UPDATE works SET status = ?, rejection_reason = ? WHERE id = ?').run(
    status,
    String(rejection_reason || '').trim(),
    id
  );
  const updated = db.prepare('SELECT * FROM works WHERE id = ?').get(id);
  res.json({ work: updated });
});

// Admin Declare Winner (1 winner -> 200,000 UZS)
app.post('/api/admin/works/:id/winner', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const work = db
    .prepare(
      `SELECT w.*, c.status as creator_status FROM works w
       JOIN creators c ON c.id = w.creator_id
       WHERE w.id = ?`
    )
    .get(id);

  if (!work) {
    return res.status(404).json({ error: 'Ish topilmadi' });
  }
  if (work.creator_status !== 'approved') {
    return res.status(400).json({ error: 'Avval ijodkorning to‘lov profilini tasdiqlang' });
  }

  db.prepare('UPDATE works SET is_winner = 0').run();
  db.prepare("UPDATE works SET is_winner = 1, status = 'approved' WHERE id = ?").run(id);
  updateSettings({ winner_id: String(id), current_day: '3' });

  res.json({ ok: true, winner_id: id });
});

// Admin Delete Work
app.delete('/api/admin/works/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const work = db.prepare('SELECT * FROM works WHERE id = ?').get(id);
  if (!work) {
    return res.status(404).json({ error: 'Ish topilmadi' });
  }
  db.prepare('DELETE FROM works WHERE id = ?').run(id);
  removeUploadedFile(work.image_path);
  res.json({ ok: true });
});

// Admin Update Settings (day 1/2/3, card, telegram, etc.)
app.patch('/api/admin/settings', requireAdmin, (req, res) => {
  const allowed = [
    'contest_title',
    'current_day',
    'entry_fee',
    'prize_amount',
    'max_pool',
    'card_number',
    'card_holder',
    'telegram_admin',
    'contest_active',
  ];
  const updates = {};
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      if (key === 'contest_active') {
        updates[key] = req.body[key] ? '1' : '0';
      } else {
        updates[key] = String(req.body[key]);
      }
    }
  }
  const settings = updateSettings(updates);
  res.json({ settings });
});

// Serve built frontend in production
const distDir = path.join(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get(/^(?!\/api|\/uploads).*/, (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`3Kun server running on http://0.0.0.0:${PORT}`);
});
