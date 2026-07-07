const express = require('express');
const path = require('path');
const authenticate = require('../middleware/auth');
const projectsRouter = require('./projects');
const { Shot } = require('../models');
const { exportProjectPdf } = require('../services/pdfService');

const router = express.Router({ mergeParams: true });
router.use(authenticate);

// GET /projects/:project_id/export/pdf
router.get('/pdf', async (req, res) => {
  try {
    const project = await projectsRouter.getOwnedProject(req.user.id, req.params.project_id);
    const shots = await Shot.findAll({
      where: { project_id: project.id },
      order: [['order_index', 'ASC']],
    });

    const filepath = await exportProjectPdf(project, shots);
    const filename = `${project.name.replace(/\s+/g, '_')}-storyboard.pdf`;

    return res.download(filepath, filename, {
      headers: { 'Content-Type': 'application/pdf' },
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({ detail: err.message });
  }
});

module.exports = router;
