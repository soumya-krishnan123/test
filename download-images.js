const https = require('https');
const fs = require('fs');

function downloadImage(url, filename) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      if (res.statusCode !== 200) {
        reject(new Error(`Failed to download: ${res.statusCode}`));
        return;
      }
      
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => {
        const buffer = Buffer.concat(chunks);
        fs.writeFileSync(filename, buffer);
        console.log(`✅ Downloaded ${filename} (${buffer.length} bytes)`);
        resolve();
      });
      res.on('error', reject);
    }).on('error', reject);
  });
}

async function downloadAllImages() {
  console.log('📥 Downloading images with correct Google Ads specifications...\n');
  
  try {
    // Download 1200x628 landscape image (1.91:1 ratio)
    console.log('1. Downloading landscape image (1200x628)...');
    await downloadImage(
      'https://dummyimage.com/1200x628/0066cc/ffffff.png&text=Car+Wash+Service',
      '1200x628.png'
    );
    
    // Download 1200x1200 square image (1:1 ratio)
    console.log('\n2. Downloading square image (1200x1200)...');
    await downloadImage(
      'https://dummyimage.com/1200x1200/0066cc/ffffff.png&text=Car+Wash',
      '1200x1200.png'
    );
    
    console.log('\n🎉 All images downloaded successfully!');
    console.log('\n📋 Images ready:');
    console.log('   - 1200x628.png (landscape, 1.91:1 ratio) ✓');
    console.log('   - 1200x1200.png (square, 1:1 ratio) ✓');
    console.log('\nYou can now run: node final.js');
    
  } catch (error) {
    console.error('\n❌ Error downloading images:', error.message);
  }
}

downloadAllImages();

