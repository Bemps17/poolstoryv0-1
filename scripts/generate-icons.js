import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

// Script pour générer les icônes PWA à partir du SVG
// Ce script utilise le module 'sharp' pour redimensionner

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const sizes = [72, 96, 128, 144, 192, 512];
const inputPath = path.join(__dirname, '../public/icon.svg');
const outputDir = path.join(__dirname, '../public/icons');

async function generateIcons() {
  try {
    // Créer le dossier icons s'il n'existe pas
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    // Générer chaque taille
    for (const size of sizes) {
      const outputPath = path.join(outputDir, `icon-${size}x${size}.png`);
      
      await sharp(inputPath)
        .resize(size, size)
        .png({ quality: 90 })
        .toFile(outputPath);
      
      console.log(`✅ Generated icon-${size}x${size}.png`);
    }

    // Générer l'icône Apple Touch
    await sharp(inputPath)
      .resize(180, 180)
      .png({ quality: 90 })
      .toFile(path.join(outputDir, 'apple-touch-icon.png'));
    
    console.log(`✅ Generated apple-touch-icon.png`);

    // Générer favicon.ico (multi-size)
    await sharp(inputPath)
      .resize(32, 32)
      .png()
      .toFile(path.join(__dirname, '../public/favicon.ico'));
    
    console.log(`✅ Generated favicon.ico`);

    console.log('\n🎉 All icons generated successfully!');
    console.log('\nAdd this to your index.html head:');
    console.log(`
<link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon.ico">
<link rel="icon" type="image/png" sizes="16x16" href="/favicon.ico">
<link rel="manifest" href="/manifest.webmanifest">
    `);

  } catch (error) {
    console.error('❌ Error generating icons:', error);
  }
}

generateIcons();
