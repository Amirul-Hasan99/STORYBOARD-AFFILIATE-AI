/**
 * Service untuk generate preview gambar storyboard memakai model Gemini 2.5 Flash Image,
 * yang dikenal dengan codename "Nano Banana", lewat Google AI Studio API.
 *
 * Catatan penting:
 * - Ini BUKAN Google Flow. Google Flow (Labs) adalah tools video berbasis Veo yang belum
 *   punya public API untuk otomasi penuh, jadi hasil generate gambar di sini hanya untuk
 *   PREVIEW cepat di dalam aplikasi. Untuk hasil akhir kualitas tinggi / video, prompt yang
 *   sudah disusun di setiap shot tetap bisa kamu copy-paste manual ke Google Flow / Nano
 *   Banana di labs.google.
 * - Wajib set GOOGLE_API_KEY di file .env (ambil di https://aistudio.google.com/apikey).
 */

const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const config = require('../config');

let GoogleGenAI = null;
try {
  GoogleGenAI = require('@google/genai').GoogleGenAI;
} catch (e) {
  // SDK belum ter-install
}

class GeminiImageError extends Error {
  constructor(message) {
    super(message);
    this.name = 'GeminiImageError';
  }
}

function getClient() {
  if (!GoogleGenAI) {
    throw new GeminiImageError(
      'Library @google/genai belum terinstall. Jalankan: npm install @google/genai'
    );
  }
  if (!config.googleApiKey) {
    throw new GeminiImageError(
      'GOOGLE_API_KEY belum diset di file .env backend.'
    );
  }
  return new GoogleGenAI({ apiKey: config.googleApiKey });
}

/**
 * Susun prompt siap pakai, baik untuk generate internal maupun untuk di-copy ke Google Flow.
 */
function buildImagePrompt({ productName, styleReference, segment, visualDescription, cameraAngle, onScreenText }) {
  const parts = [
    `Product photography / UGC style short video frame for '${productName}'.`,
    `Scene purpose: ${segment}.`,
    `Visual description: ${visualDescription}.`,
  ];
  if (cameraAngle) {
    parts.push(`Camera: ${cameraAngle}.`);
  }
  if (styleReference) {
    parts.push(`Visual style: ${styleReference}.`);
  }
  if (onScreenText) {
    parts.push(`Leave clean space for on-screen text overlay: "${onScreenText}".`);
  }
  parts.push(
    'Vertical 9:16 composition, realistic lighting, high detail, optimized for TikTok/Shopee affiliate content.'
  );
  return parts.join(' ');
}

/**
 * Generate gambar dengan model Nano Banana (gemini-2.5-flash-image).
 * Return: path file relatif (disimpan di UPLOAD_DIR/generated/) untuk disimpan di DB.
 */
async function generateImage(prompt, aspectRatio = '9:16') {
  const client = getClient();

  const response = await client.models.generateContent({
    model: config.geminiImageModel,
    contents: [prompt],
  });

  let imageBytes = null;
  const candidates = response?.candidates || [];
  for (const candidate of candidates) {
    const content = candidate?.content;
    if (!content) continue;
    const parts = content?.parts || [];
    for (const part of parts) {
      const inlineData = part?.inlineData;
      if (inlineData && inlineData.data) {
        imageBytes = inlineData.data;
        break;
      }
    }
    if (imageBytes) break;
  }

  if (!imageBytes) {
    throw new GeminiImageError(
      'Model tidak mengembalikan gambar. Coba ubah prompt atau cek kuota API kamu.'
    );
  }

  // inlineData.data biasanya base64 string
  const buffer = Buffer.isBuffer(imageBytes)
    ? imageBytes
    : Buffer.from(imageBytes, 'base64');

  const outDir = path.join(config.uploadDir, 'generated');
  fs.mkdirSync(outDir, { recursive: true });
  const filename = `${uuidv4().replace(/-/g, '')}.png`;
  const fullPath = path.join(outDir, filename);
  fs.writeFileSync(fullPath, buffer);

  // Simpan path RELATIF terhadap upload_dir supaya gampang di-serve lewat /files/...
  return path.join('generated', filename).replace(/\\/g, '/');
}

module.exports = {
  GeminiImageError,
  buildImagePrompt,
  generateImage,
};
