/**
 * Template default storyboard untuk video affiliate produk (TikTok / Shopee Video).
 * Struktur ini mengikuti pola video affiliate yang umum terbukti efektif:
 * Hook -> Masalah -> Kenalkan Produk -> Demo/Unboxing -> Benefit -> Testimoni/Bukti -> Promo/Harga -> CTA
 */

const DEFAULT_AFFILIATE_TEMPLATE = [
  {
    segment: 'Hook',
    title: 'Pembuka penarik perhatian (0-3 detik)',
    visual_description: 'Close up wajah talent terkejut/antusias, atau close up produk dengan gerakan cepat yang menarik mata di 3 detik pertama.',
    camera_angle: 'Close up, handheld, sedikit goyang natural',
    duration_seconds: 3,
    voiceover_script: "Kalimat pembuka yang bikin orang berhenti scroll, misal: 'Jangan beli [produk] sebelum nonton ini!'",
    on_screen_text: 'STOP SCROLL!',
  },
  {
    segment: 'Masalah',
    title: 'Tunjukkan pain point audiens',
    visual_description: 'Talent memperagakan masalah sehari-hari yang relate dengan target audiens sebelum pakai produk.',
    camera_angle: 'Medium shot',
    duration_seconds: 5,
    voiceover_script: 'Ceritakan masalah yang sering dialami audiens terkait produk ini.',
    on_screen_text: 'Relate gak sih?',
  },
  {
    segment: 'Kenalkan Produk',
    title: 'Reveal produk',
    visual_description: 'Produk di-reveal dengan pencahayaan bagus, packaging terlihat jelas, logo brand terbaca.',
    camera_angle: 'Product shot, top down atau eye-level, background bersih',
    duration_seconds: 4,
    voiceover_script: 'Kenalkan nama produk dan satu kalimat value proposition utama.',
    on_screen_text: '[Nama Produk]',
  },
  {
    segment: 'Demo/Unboxing',
    title: 'Cara pakai / unboxing produk',
    visual_description: 'Tangan talent membuka/menggunakan produk step by step, tunjukkan tekstur, detail, cara kerja.',
    camera_angle: 'Close up POV tangan',
    duration_seconds: 6,
    voiceover_script: 'Jelaskan cara pakai secara singkat dan mudah diikuti.',
    on_screen_text: 'Gampang banget!',
  },
  {
    segment: 'Benefit',
    title: 'Highlight manfaat utama',
    visual_description: 'Before/after atau hasil nyata dari pemakaian produk, ekspresi puas talent.',
    camera_angle: 'Split screen before-after atau medium close up',
    duration_seconds: 5,
    voiceover_script: 'Sebutkan 2-3 benefit utama yang paling menjual.',
    on_screen_text: 'Hasilnya beda banget!',
  },
  {
    segment: 'Testimoni/Bukti',
    title: 'Social proof',
    visual_description: 'Tampilkan review bintang 5, jumlah terjual, atau testimoni pelanggan di layar.',
    camera_angle: 'Screen recording review Shopee / overlay testimoni',
    duration_seconds: 3,
    voiceover_script: 'Sebutkan bukti sosial, misal jumlah terjual atau rating.',
    on_screen_text: '4.9/5 dari 10rb+ pembeli',
  },
  {
    segment: 'Promo/Harga',
    title: 'Tampilkan harga & promo',
    visual_description: 'Tampilkan harga coret vs harga promo, keranjang kuning Shopee, atau voucher.',
    camera_angle: 'Close up layar harga / produk dengan label promo',
    duration_seconds: 4,
    voiceover_script: 'Sebutkan harga promo dan urgency (terbatas, hari ini saja, dll).',
    on_screen_text: 'DISKON 50%!',
  },
  {
    segment: 'CTA',
    title: 'Call to action penutup',
    visual_description: 'Talent menunjuk ke keranjang kuning / arah bawah, ekspresi mengajak.',
    camera_angle: 'Medium shot, menghadap kamera',
    duration_seconds: 3,
    voiceover_script: 'Ajak audiens klik keranjang kuning / link di bio sekarang.',
    on_screen_text: 'Klik keranjang kuning sekarang!',
  },
];

module.exports = DEFAULT_AFFILIATE_TEMPLATE;
