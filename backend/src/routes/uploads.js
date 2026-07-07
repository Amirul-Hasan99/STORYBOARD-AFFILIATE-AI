const express = require('express');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const authenticate = require('../middleware/auth');
const shotsRouter = require('./shots');
const config = require('../config');

const router = express.Router({ mergeParams: true });
router.use(authenticate);

const ALLOWED_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp']);

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

// POST /projects/:project_id/shots/:shot_id/reference-image
router.post('/reference-image', upload.single('file'), async (req, res) => {
  try {
    const shot = await shotsRouter.getOwnedShot(
      req.user.id, req.params.project_id, req.params.shot_id
    );

    if (!req.file) {
      return res.status(400).json({ detail: 'File wajib diupload' });
    }

    let ext = path.extname(req.file.originalname || '').toLowerCase();
    if (!ALLOWED_EXT.has(ext)) {
      ext = '.png';
    }

    const outDir = path.join(config.uploadDir, 'reference');
    fs.mkdirSync(outDir, { recursive: true });
    const filename = `${uuidv4().replace(/-/g, '')}${ext}`;
    const fullPath = path.join(outDir, filename);

    fs.writeFileSync(fullPath, req.file.buffer);

    // Simpan path RELATIF terhadap upload_dir supaya gampang di-serve lewat /files/...
    shot.reference_image_path = `reference/${filename}`;
    await shot.save();

    return res.json(shotsRouter.toShotOut(shot));
  } catch (err) {
    return res.status(err.statusCode || 500).json({ detail: err.message });
  }
});

module.exports = router;
