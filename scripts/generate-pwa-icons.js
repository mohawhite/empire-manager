const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const publicDir = path.join(__dirname, '..', 'public');
const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

const svgBuffer = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <rect width="512" height="512" rx="115" fill="#171717"/>

  <g transform="translate(136, 136)">
    <svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 24 24" fill="none" stroke="#fafafa" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"/>
      <path d="M5 21h14"/>
    </svg>
  </g>
</svg>`);

async function generateIcons() {
  console.log('🎨 Génération des icônes PWA...\n');

  for (const size of sizes) {
    const outputPath = path.join(publicDir, `icon-${size}x${size}.png`);

    try {
      await sharp(svgBuffer)
        .resize(size, size)
        .png()
        .toFile(outputPath);

      console.log(`✓ Créé: icon-${size}x${size}.png`);
    } catch (error) {
      console.error(`✗ Erreur pour ${size}x${size}:`, error.message);
    }
  }

  try {
    await sharp(svgBuffer)
      .resize(180, 180)
      .png()
      .toFile(path.join(publicDir, 'apple-touch-icon.png'));
    console.log(`✓ Créé: apple-touch-icon.png`);
  } catch (error) {
    console.error(`✗ Erreur apple-touch-icon:`, error.message);
  }

  try {
    await sharp(svgBuffer)
      .resize(32, 32)
      .png()
      .toFile(path.join(publicDir, 'favicon-32x32.png'));
    console.log(`✓ Créé: favicon-32x32.png`);

    await sharp(svgBuffer)
      .resize(16, 16)
      .png()
      .toFile(path.join(publicDir, 'favicon-16x16.png'));
    console.log(`✓ Créé: favicon-16x16.png`);
  } catch (error) {
    console.error(`✗ Erreur favicons:`, error.message);
  }

  console.log('\n✅ Toutes les icônes PWA ont été générées avec succès !');
}

generateIcons().catch(console.error);
