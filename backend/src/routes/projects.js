const express = require('express');
const { Project, Shot } = require('../models');
const authenticate = require('../middleware/auth');
const DEFAULT_AFFILIATE_TEMPLATE = require('../data/templateData');

const router = express.Router();

// Semua route butuh auth
router.use(authenticate);

/**
 * Helper: format project ke response shape yang sama dengan FastAPI version.
 */
function toProjectOut(project, shotCount) {
  return {
    id: project.id,
    name: project.name,
    platform: project.platform,
    product_name: project.product_name,
    product_link: project.product_link,
    description: project.description,
    style_reference: project.style_reference,
    created_at: project.created_at,
    updated_at: project.updated_at,
    shot_count: shotCount !== undefined ? shotCount : 0,
  };
}

/**
 * Helper: ambil project milik user, throw 404/403 kalau tidak ditemukan/tidak punya akses.
 */
async function getOwnedProject(userId, projectId) {
  const project = await Project.findByPk(projectId, {
    include: [{ model: Shot, as: 'shots', order: [['order_index', 'ASC']] }],
  });
  if (!project) {
    const err = new Error('Project tidak ditemukan');
    err.statusCode = 404;
    throw err;
  }
  if (project.owner_id !== userId) {
    const err = new Error('Tidak punya akses ke project ini');
    err.statusCode = 403;
    throw err;
  }
  return project;
}

// GET /projects
router.get('/', async (req, res) => {
  try {
    const projects = await Project.findAll({
      where: { owner_id: req.user.id },
      include: [{ model: Shot, as: 'shots' }],
      order: [['updated_at', 'DESC']],
    });

    const result = projects.map(p => toProjectOut(p, p.shots ? p.shots.length : 0));
    return res.json(result);
  } catch (err) {
    console.error('List projects error:', err);
    return res.status(500).json({ detail: 'Internal server error' });
  }
});

// POST /projects
router.post('/', async (req, res) => {
  try {
    const {
      name, platform, product_name, product_link,
      description, style_reference, use_template,
    } = req.body;

    if (!name) {
      return res.status(400).json({ detail: 'Nama project wajib diisi' });
    }

    const project = await Project.create({
      owner_id: req.user.id,
      name,
      platform: platform || 'tiktok_shopee',
      product_name: product_name || null,
      product_link: product_link || null,
      description: description || null,
      style_reference: style_reference || null,
    });

    // Auto-fill 8 shot template affiliate (default: true)
    const shouldUseTemplate = use_template !== false;
    if (shouldUseTemplate) {
      const shotPromises = DEFAULT_AFFILIATE_TEMPLATE.map((tpl, idx) =>
        Shot.create({
          project_id: project.id,
          order_index: idx,
          ...tpl,
        })
      );
      await Promise.all(shotPromises);
    }

    // Reload with shots
    const reloaded = await getOwnedProject(req.user.id, project.id);
    return res.json(toProjectOut(reloaded, reloaded.shots ? reloaded.shots.length : 0));
  } catch (err) {
    console.error('Create project error:', err);
    return res.status(500).json({ detail: 'Internal server error' });
  }
});

// GET /projects/:project_id
router.get('/:project_id', async (req, res) => {
  try {
    const project = await getOwnedProject(req.user.id, req.params.project_id);
    return res.json(toProjectOut(project, project.shots ? project.shots.length : 0));
  } catch (err) {
    return res.status(err.statusCode || 500).json({ detail: err.message });
  }
});

// PATCH /projects/:project_id
router.patch('/:project_id', async (req, res) => {
  try {
    const project = await getOwnedProject(req.user.id, req.params.project_id);

    const allowedFields = ['name', 'platform', 'product_name', 'product_link', 'description', 'style_reference'];
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        project[field] = req.body[field];
      }
    }
    await project.save();
    await project.reload({ include: [{ model: Shot, as: 'shots' }] });

    return res.json(toProjectOut(project, project.shots ? project.shots.length : 0));
  } catch (err) {
    return res.status(err.statusCode || 500).json({ detail: err.message });
  }
});

// DELETE /projects/:project_id
router.delete('/:project_id', async (req, res) => {
  try {
    const project = await getOwnedProject(req.user.id, req.params.project_id);
    // Delete associated shots first
    await Shot.destroy({ where: { project_id: project.id } });
    await project.destroy();
    return res.json({ ok: true });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ detail: err.message });
  }
});

// Export helper for use in other routes
router.getOwnedProject = getOwnedProject;

module.exports = router;
