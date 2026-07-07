const express = require('express');
const authenticate = require('../middleware/auth');
const shotsRouter = require('./shots');
const geminiService = require('../services/geminiService');

const router = express.Router({ mergeParams: true });

router.use(authenticate);

// POST /projects/:project_id/shots/:shot_id/generate-prompt
router.post('/generate-prompt', async (req, res) => {
  try {
    const shot = await shotsRouter.getOwnedShot(
      req.user.id, req.params.project_id, req.params.shot_id
    );

    // Load project data for prompt building
    const { Project } = require('../models');
    const project = await Project.findByPk(shot.project_id);

    const prompt = geminiService.buildImagePrompt({
      productName: project.product_name || project.name,
      styleReference: project.style_reference,
      segment: shot.segment,
      visualDescription: shot.visual_description || shot.title,
      cameraAngle: shot.camera_angle,
      onScreenText: shot.on_screen_text,
    });

    const extra = req.body.extra_instructions;
    shot.image_prompt = extra ? `${prompt} ${extra}` : prompt;
    shot.status = 'prompt_ready';
    await shot.save();

    return res.json(shotsRouter.toShotOut(shot));
  } catch (err) {
    return res.status(err.statusCode || 500).json({ detail: err.message });
  }
});

// POST /projects/:project_id/shots/:shot_id/generate-image
router.post('/generate-image', async (req, res) => {
  try {
    const shot = await shotsRouter.getOwnedShot(
      req.user.id, req.params.project_id, req.params.shot_id
    );

    const prompt = req.body.prompt_override || shot.image_prompt;
    if (!prompt) {
      return res.status(400).json({
        detail: 'Belum ada image prompt. Panggil /generate-prompt dulu atau isi prompt_override.',
      });
    }

    const aspectRatio = req.body.aspect_ratio || '9:16';

    let filepath;
    try {
      filepath = await geminiService.generateImage(prompt, aspectRatio);
    } catch (e) {
      if (e instanceof geminiService.GeminiImageError) {
        return res.status(400).json({ detail: e.message });
      }
      throw e;
    }

    shot.generated_image_path = filepath;
    shot.image_prompt = prompt;
    shot.status = 'generated';
    await shot.save();

    return res.json(shotsRouter.toShotOut(shot));
  } catch (err) {
    return res.status(err.statusCode || 500).json({ detail: err.message });
  }
});

module.exports = router;
