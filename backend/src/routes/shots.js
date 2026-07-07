const express = require('express');
const { Shot } = require('../models');
const authenticate = require('../middleware/auth');
const projectsRouter = require('./projects');

const router = express.Router({ mergeParams: true });

// Semua route butuh auth
router.use(authenticate);

/**
 * Helper: format shot ke response shape yang sama dengan FastAPI version.
 */
function toShotOut(shot) {
  return {
    id: shot.id,
    project_id: shot.project_id,
    order_index: shot.order_index,
    segment: shot.segment,
    title: shot.title,
    visual_description: shot.visual_description,
    camera_angle: shot.camera_angle,
    duration_seconds: shot.duration_seconds,
    voiceover_script: shot.voiceover_script,
    on_screen_text: shot.on_screen_text,
    image_prompt: shot.image_prompt,
    reference_image_path: shot.reference_image_path,
    generated_image_path: shot.generated_image_path,
    status: shot.status,
    notes: shot.notes,
  };
}

/**
 * Helper: ambil shot milik user, validasi ownership lewat project.
 */
async function getOwnedShot(userId, projectId, shotId) {
  // Validasi project ownership
  await projectsRouter.getOwnedProject(userId, projectId);

  const shot = await Shot.findOne({
    where: { id: shotId, project_id: projectId },
  });
  if (!shot) {
    const err = new Error('Shot tidak ditemukan');
    err.statusCode = 404;
    throw err;
  }
  return shot;
}

// GET /projects/:project_id/shots
router.get('/', async (req, res) => {
  try {
    const project = await projectsRouter.getOwnedProject(req.user.id, req.params.project_id);
    const shots = await Shot.findAll({
      where: { project_id: project.id },
      order: [['order_index', 'ASC']],
    });
    return res.json(shots.map(toShotOut));
  } catch (err) {
    return res.status(err.statusCode || 500).json({ detail: err.message });
  }
});

// POST /projects/:project_id/shots
router.post('/', async (req, res) => {
  try {
    const project = await projectsRouter.getOwnedProject(req.user.id, req.params.project_id);

    // Get max order_index
    const existingShots = await Shot.findAll({
      where: { project_id: project.id },
      attributes: ['order_index'],
    });
    const maxOrder = existingShots.length > 0
      ? Math.max(...existingShots.map(s => s.order_index))
      : -1;

    const {
      segment, title, visual_description, camera_angle,
      duration_seconds, voiceover_script, on_screen_text,
      image_prompt, notes,
    } = req.body;

    const shot = await Shot.create({
      project_id: project.id,
      order_index: maxOrder + 1,
      segment: segment || 'Hook',
      title: title || '',
      visual_description: visual_description || null,
      camera_angle: camera_angle || null,
      duration_seconds: duration_seconds || 3,
      voiceover_script: voiceover_script || null,
      on_screen_text: on_screen_text || null,
      image_prompt: image_prompt || null,
      notes: notes || null,
    });

    return res.json(toShotOut(shot));
  } catch (err) {
    return res.status(err.statusCode || 500).json({ detail: err.message });
  }
});

// PATCH /projects/:project_id/shots/:shot_id
router.patch('/:shot_id', async (req, res) => {
  try {
    const shot = await getOwnedShot(req.user.id, req.params.project_id, req.params.shot_id);

    const allowedFields = [
      'segment', 'title', 'visual_description', 'camera_angle',
      'duration_seconds', 'voiceover_script', 'on_screen_text',
      'image_prompt', 'notes', 'status', 'order_index',
    ];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        shot[field] = req.body[field];
      }
    }
    await shot.save();
    return res.json(toShotOut(shot));
  } catch (err) {
    return res.status(err.statusCode || 500).json({ detail: err.message });
  }
});

// DELETE /projects/:project_id/shots/:shot_id
router.delete('/:shot_id', async (req, res) => {
  try {
    const shot = await getOwnedShot(req.user.id, req.params.project_id, req.params.shot_id);
    await shot.destroy();
    return res.json({ ok: true });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ detail: err.message });
  }
});

// POST /projects/:project_id/shots/reorder
router.post('/reorder', async (req, res) => {
  try {
    await projectsRouter.getOwnedProject(req.user.id, req.params.project_id);
    const { shot_ids_in_order } = req.body;

    if (!Array.isArray(shot_ids_in_order)) {
      return res.status(400).json({ detail: 'shot_ids_in_order harus berupa array' });
    }

    const updatePromises = shot_ids_in_order.map((shotId, idx) =>
      Shot.update(
        { order_index: idx },
        { where: { id: shotId, project_id: req.params.project_id } }
      )
    );
    await Promise.all(updatePromises);

    return res.json({ ok: true });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ detail: err.message });
  }
});

// Export helper for use in other routes
router.getOwnedShot = getOwnedShot;
router.toShotOut = toShotOut;

module.exports = router;
