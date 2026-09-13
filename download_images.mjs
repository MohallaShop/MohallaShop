import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';

const urlRegex = /"https:\/\/images\.unsplash\.com\/[^"]+"/g;

async function downloadImage(url, dest) {
  return new Promise((resolve, reject) => {
    https.get(url, (response) => {
      if (response.statusCode === 200) {
        const file = fs.createWriteStream(dest);
        response.pipe(file);
        file.on('finish', () => {
          file.close(resolve);
        });
      } else {
        if (response.statusCode === 301 || response.statusCode === 302) {
          downloadImage(response.headers.location, dest).then(resolve).catch(reject);
        } else {
          reject(new Error(`Failed to download image. Status Code: ${response.statusCode}`));
        }
      }
    }).on('error', reject);
  });
}

async function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf-8');
  const matches = content.match(urlRegex);
  
  if (!matches) {
    console.log(`No images found in ${filePath}`);
    return;
  }
  
  const publicImagesDir = path.join(process.cwd(), 'public', 'images');
  if (!fs.existsSync(publicImagesDir)) {
    fs.mkdirSync(publicImagesDir, { recursive: true });
  }

  // To avoid duplicate downloads for the same URL
  const uniqueUrls = [...new Set(matches.map(m => m.slice(1, -1)))];
  
  const urlMap = {};
  
  for (let i = 0; i < uniqueUrls.length; i++) {
    const url = uniqueUrls[i];
    // Extract a reasonable filename or just use an index
    // The URLs often have photo-id format
    const match = url.match(/photo-([\w-]+)/);
    const id = match ? match[1] : `img_${i}_${Date.now()}`;
    const filename = `${id}.jpg`;
    const destPath = path.join(publicImagesDir, filename);
    
    if (!fs.existsSync(destPath)) {
      console.log(`Downloading ${url} -> ${filename}`);
      try {
        await downloadImage(url, destPath);
      } catch (err) {
        console.error(`Error downloading ${url}`, err);
        continue;
      }
    } else {
      console.log(`Already exists: ${filename}`);
    }
    
    urlMap[url] = `/images/${filename}`;
  }
  
  for (const [url, localPath] of Object.entries(urlMap)) {
    content = content.split(`"${url}"`).join(`"${localPath}"`);
  }
  
  fs.writeFileSync(filePath, content, 'utf-8');
  console.log(`Updated ${filePath}`);
}

async function main() {
  await processFile(path.join(process.cwd(), 'src', 'App.tsx'));
  await processFile(path.join(process.cwd(), 'src', 'data', 'mockData.ts'));
  await processFile(path.join(process.cwd(), 'server', 'database.mjs'));
}

main().catch(console.error);
