const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const PDFDocument = require('pdfkit');
const config = require('../config');

/**
 * Export project storyboard ke PDF.
 * Layout: tiap shot ditampilkan dengan thumbnail gambar (kiri) dan info detail (kanan).
 */
function exportProjectPdf(project, shots) {
  const outDir = path.join(config.uploadDir, 'exports');
  fs.mkdirSync(outDir, { recursive: true });
  const filename = `storyboard-${project.id}-${uuidv4().replace(/-/g, '').slice(0, 8)}.pdf`;
  const filepath = path.join(outDir, filename);

  const doc = new PDFDocument({
    size: 'A4',
    margins: { top: 42, bottom: 42, left: 42, right: 42 },
  });

  const stream = fs.createWriteStream(filepath);
  doc.pipe(stream);

  // Title
  doc.fontSize(20).font('Helvetica-Bold').text(project.name, { align: 'center' });
  doc.moveDown(0.3);

  // Subtitle
  doc.fontSize(10).font('Helvetica')
    .text(`Platform: ${project.platform} | Produk: ${project.product_name || '-'}`, { align: 'center' });
  if (project.product_link) {
    doc.text(`Link produk: ${project.product_link}`, { align: 'center' });
  }
  doc.moveDown(0.5);

  // Summary
  const totalDuration = shots.reduce((sum, s) => sum + (s.duration_seconds || 0), 0);
  doc.fontSize(10).text(`Total shot: ${shots.length} | Estimasi durasi: ${totalDuration} detik`);
  doc.moveDown(0.7);

  // Shots
  for (let idx = 0; idx < shots.length; idx++) {
    const shot = shots[idx];

    // Check if we need a new page (leave at least 200pt for shot content)
    if (doc.y > 650) {
      doc.addPage();
    }

    const startY = doc.y;
    const imageWidth = 110;
    const textX = 42 + imageWidth + 15;
    const textWidth = 511 - imageWidth - 15; // A4 width (595) - margins (84) - image - gap

    // Try to render image
    let hasImage = false;
    const relPath = shot.generated_image_path || shot.reference_image_path;
    if (relPath) {
      const imgPath = path.join(config.uploadDir, relPath);
      if (fs.existsSync(imgPath)) {
        try {
          doc.image(imgPath, 42, startY, { width: imageWidth, height: 195 });
          hasImage = true;
        } catch (e) {
          // Image rendering failed, skip
        }
      }
    }

    if (!hasImage) {
      doc.save();
      doc.rect(42, startY, imageWidth, 195).fill('#f3f4f6');
      doc.restore();
      doc.fontSize(8).fillColor('#9ca3af')
        .text('(belum ada gambar)', 42, startY + 85, { width: imageWidth, align: 'center' });
      doc.fillColor('#000000');
    }

    // Shot info text
    doc.fontSize(11).font('Helvetica-Bold')
      .text(`Shot ${idx + 1} — ${shot.segment}: ${shot.title}`, textX, startY, { width: textWidth });
    doc.moveDown(0.2);

    doc.fontSize(8).font('Helvetica').fillColor('#6b7280')
      .text(`Durasi: ${shot.duration_seconds}s    Kamera: ${shot.camera_angle || '-'}`, textX, doc.y, { width: textWidth });
    doc.fillColor('#000000');
    doc.moveDown(0.3);

    doc.fontSize(9).font('Helvetica');
    doc.font('Helvetica-Bold').text('Visual: ', textX, doc.y, { width: textWidth, continued: true });
    doc.font('Helvetica').text(shot.visual_description || '-', { width: textWidth });
    doc.moveDown(0.15);

    doc.font('Helvetica-Bold').text('Voiceover/Script: ', textX, doc.y, { width: textWidth, continued: true });
    doc.font('Helvetica').text(shot.voiceover_script || '-', { width: textWidth });
    doc.moveDown(0.15);

    doc.font('Helvetica-Bold').text('Teks di layar: ', textX, doc.y, { width: textWidth, continued: true });
    doc.font('Helvetica').text(shot.on_screen_text || '-', { width: textWidth });
    doc.moveDown(0.15);

    doc.font('Helvetica-Bold').text('Prompt gambar: ', textX, doc.y, { width: textWidth, continued: true });
    doc.font('Helvetica').text(shot.image_prompt || '-', { width: textWidth });

    if (shot.notes) {
      doc.moveDown(0.15);
      doc.font('Helvetica-Bold').text('Catatan: ', textX, doc.y, { width: textWidth, continued: true });
      doc.font('Helvetica').text(shot.notes, { width: textWidth });
    }

    // Ensure we move past the image area
    const endY = Math.max(doc.y, startY + 200);
    doc.y = endY;
    doc.moveDown(0.5);
  }

  doc.end();

  return new Promise((resolve, reject) => {
    stream.on('finish', () => resolve(filepath));
    stream.on('error', reject);
  });
}

module.exports = { exportProjectPdf };
