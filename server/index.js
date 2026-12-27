require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');

for (const key of ['MONGO_URI', 'JWT_SECRET', 'ADMIN_EMAIL', 'ADMIN_PASSWORD']) {
  if (!process.env[key]) {
    console.error(`Missing ${key} in server/.env`);
    process.exit(1);
  }
}

const app = express();
app.set('trust proxy', 1);

app.use(cors({ origin: process.env.CLIENT_URL || true }));
app.use(express.json());

const uploadDir = path.join(__dirname, 'uploads');

fs.mkdirSync(uploadDir, { recursive: true });
app.use('/uploads', express.static(uploadDir));

const storage = multer.diskStorage({
  destination: uploadDir,
  filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype)),
});

const Project = mongoose.model('Project', new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  tech: [String],
  role: String,
  status: String,
  image: String,
  liveUrl: String,
  repoUrl: String,
}, { timestamps: true }));

const Message = mongoose.model('Message', new mongoose.Schema({
  name: { type: String, maxlength: 100 },
  contact: { type: String, required: true, maxlength: 200 },
  message: { type: String, required: true, maxlength: 3000 },
}, { timestamps: true }));

const auth = (req, res, next) => {
  try {
    jwt.verify((req.headers.authorization || '').replace('Bearer ', ''), process.env.JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Log in again to continue.' });
  }
};

const limiter = (max) => rateLimit({ windowMs: 15 * 60 * 1000, max });

const fromForm = (req) => {
  const data = { ...req.body, tech: (req.body.tech || '').split(',').map((s) => s.trim()).filter(Boolean) };
  if (req.file) data.image = '/uploads/' + req.file.filename;
  return data;
};

app.post('/api/login', limiter(10), (req, res) => {
  const { email, password } = req.body;
  if (email === process.env.ADMIN_EMAIL && password === process.env.ADMIN_PASSWORD) {
    return res.json({ token: jwt.sign({ admin: true }, process.env.JWT_SECRET, { expiresIn: '7d' }) });
  }
  res.status(401).json({ error: 'Email or password is incorrect.' });
});

// Express 4 does not catch errors from async handlers, so wrap them
const safe = (fn) => (req, res, next) => fn(req, res, next).catch(next);

app.get('/api/projects', safe(async (req, res) => res.json(await Project.find().sort({ createdAt: -1 }))));

app.post('/api/projects', auth, upload.single('image'), safe(async (req, res) => {
  res.status(201).json(await Project.create(fromForm(req)));
}));

app.put('/api/projects/:id', auth, upload.single('image'), safe(async (req, res) => {
  const project = await Project.findByIdAndUpdate(req.params.id, fromForm(req), { new: true, runValidators: true });
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  res.json(project);
}));

app.delete('/api/projects/:id', auth, safe(async (req, res) => {
  const project = await Project.findByIdAndDelete(req.params.id);
  if (!project) return res.status(404).json({ error: 'Project not found.' });
  res.json({ ok: true });
}));

const Certificate = mongoose.model('Certificate', new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  issuer: { type: String, required: true, trim: true },
  file: { type: String, required: true },
}, { timestamps: true }));

const certUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, /^(application\/pdf|image\/(jpeg|png|webp))$/.test(file.mimetype)),
});

app.get('/api/certificates', safe(async (req, res) => res.json(await Certificate.find().sort({ createdAt: -1 }))));

app.post('/api/certificates', auth, certUpload.single('file'), safe(async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Choose a PDF, JPG, PNG or WebP file.' });
  const { name, issuer } = req.body;
  res.status(201).json(await Certificate.create({ name, issuer, file: '/uploads/' + req.file.filename }));
}));

app.delete('/api/certificates/:id', auth, safe(async (req, res) => {
  const cert = await Certificate.findByIdAndDelete(req.params.id);
  if (!cert) return res.status(404).json({ error: 'Certificate not found.' });
  fs.unlink(path.join('uploads', path.basename(cert.file)), () => {});
  res.json({ ok: true });
}));

const Content = mongoose.model('Content', new mongoose.Schema({
  about: { type: String, maxlength: 5000 },
  experience: [{ _id: false, role: String, place: String, when: String, what: String }],
  education: [{ _id: false, place: String, what: String, when: String }],
  skills: [{ _id: false, group: String, items: String }],
}, { timestamps: true }));

app.get('/api/content', safe(async (req, res) => res.json(await Content.findOne())));

app.put('/api/content', auth, safe(async (req, res) => {
  const { about, experience, education, skills } = req.body;
  res.json(await Content.findOneAndUpdate({}, { about, experience, education, skills }, { upsert: true, new: true, runValidators: true }));
}));

app.post('/api/messages', limiter(5), async (req, res) => {
  try { await Message.create(req.body); res.status(201).json({ ok: true }); }
  catch (e) { res.status(400).json({ error: 'Add your email or Telegram and a message.' }); }
});

app.get('/api/messages', auth, safe(async (req, res) => res.json(await Message.find().sort({ createdAt: -1 }))));

app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(400).json({ error: 'Could not complete that request. Check your input and try again.' });
});

mongoose.connect(process.env.MONGO_URI)
  .then(() => app.listen(process.env.PORT || 5000, () => console.log('API running')))
  .catch((e) => { console.error('MongoDB connection failed:', e.message); process.exit(1); });