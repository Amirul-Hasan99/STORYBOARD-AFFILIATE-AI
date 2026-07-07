require('dotenv').config();

const config = {
  port: parseInt(process.env.PORT || '8000', 10),
  databaseUrl: process.env.DATABASE_URL || 'sqlite:./storyboard.db',
  secretKey: process.env.SECRET_KEY || 'dev-secret-change-me',
  accessTokenExpireMinutes: parseInt(process.env.ACCESS_TOKEN_EXPIRE_MINUTES || '10080', 10),
  googleApiKey: process.env.GOOGLE_API_KEY || '',
  geminiImageModel: process.env.GEMINI_IMAGE_MODEL || 'gemini-2.5-flash-image',
  frontendOrigin: process.env.FRONTEND_ORIGIN || 'http://localhost:3000',
  uploadDir: process.env.UPLOAD_DIR || 'uploads',
};

module.exports = config;
