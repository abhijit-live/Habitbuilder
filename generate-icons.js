// generate-icons.js
// Run: node generate-icons.js
// Requires: npm install sharp --save-dev

const sharp = require("sharp");
const fs = require("fs");
const path = require("path");

const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

// Create a simple SVG icon
const svgIcon = `
<svg width="512" height="512" viewBox="0 0 512 512" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0f2042"/>
      <stop offset="100%" stop-color="#0a1628"/>
    </linearGradient>
  </defs>
  <!-- Background -->
  <rect width="512" height="512" rx="100" fill="url(#bg)"/>
  
  <!-- Ground -->
  <ellipse cx="256" cy="380" rx="180" ry="30" fill="#1a472a" opacity="0.8"/>
  
  <!-- Tree trunk -->
  <rect x="238" y="260" width="36" height="120" rx="10" fill="#5d4037"/>
  
  <!-- Tree canopy layers -->
  <ellipse cx="256" cy="240" rx="90" ry="65" fill="#22c55e" opacity="0.85"/>
  <ellipse cx="210" cy="268" rx="65" ry="48" fill="#16a34a" opacity="0.9"/>
  <ellipse cx="302" cy="260" rx="65" ry="48" fill="#16a34a" opacity="0.9"/>
  <ellipse cx="256" cy="190" rx="70" ry="55" fill="#4ade80" opacity="0.9"/>
  
  <!-- Sparkle dots -->
  <circle cx="230" cy="175" r="6" fill="white" opacity="0.8"/>
  <circle cx="285" cy="168" r="4" fill="white" opacity="0.6"/>
  <circle cx="310" cy="210" r="5" fill="white" opacity="0.5"/>
  
  <!-- Stars -->
  <circle cx="80" cy="80" r="3" fill="white" opacity="0.6"/>
  <circle cx="420" cy="100" r="2" fill="white" opacity="0.4"/>
  <circle cx="380" cy="60" r="3" fill="white" opacity="0.5"/>
  <circle cx="120" cy="120" r="2" fill="white" opacity="0.3"/>
</svg>
`;

const iconsDir = path.join(__dirname, "public", "icons");
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

const svgBuffer = Buffer.from(svgIcon);

async function generateIcons() {
  console.log("Generating PWA icons...");
  
  for (const size of sizes) {
    await sharp(svgBuffer)
      .resize(size, size)
      .png()
      .toFile(path.join(iconsDir, `icon-${size}x${size}.png`));
    console.log(`✅ Generated ${size}x${size}`);
  }
  
  console.log("\n🎉 All icons generated in /public/icons/");
  console.log("Your PWA is now fully installable!");
}

generateIcons().catch(console.error);
