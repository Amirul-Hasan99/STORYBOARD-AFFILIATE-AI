const sequelize = require('./src/database');
const User = require('./src/models/User');
const bcrypt = require('bcryptjs');

async function createAdmin() {
  try {
    // Hubungkan ke database (bisa SQLite atau Supabase jika sudah diganti di .env)
    await sequelize.authenticate();
    await sequelize.sync(); // Pastikan tabel sudah ada

    const email = 'hasan@admin.com';
    const password = 'hasansuksessekali';
    const username = 'hasan';

    // Cek apakah user sudah ada
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      console.log('❌ Akun sudah ada!');
      return;
    }

    // Hash password dan buat user
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: username,
      email: email,
      password: hashedPassword
    });

    console.log(`✅ Berhasil! Akun ${email} telah dibuat.`);
    console.log(`Anda sekarang bisa login menggunakan akun ini.`);
    
  } catch (error) {
    console.error('Terjadi kesalahan:', error);
  } finally {
    process.exit();
  }
}

createAdmin();
