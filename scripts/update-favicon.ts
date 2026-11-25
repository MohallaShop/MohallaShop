import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const srcImg = path.join(rootDir, "customer/src/imports/mohallashop.jpg");
const b64 = fs.readFileSync(srcImg).toString("base64");

// 1. Copy mohallashop.jpg to public/
fs.copyFileSync(srcImg, path.join(rootDir, "public/mohallashop.jpg"));
fs.copyFileSync(srcImg, path.join(rootDir, "public/favicon.png"));
fs.copyFileSync(srcImg, path.join(rootDir, "public/favicon.ico"));

// 2. Generate SVG favicon embedding the official logo
const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <clipPath id="squircle">
      <rect width="512" height="512" rx="112" ry="112" />
    </clipPath>
  </defs>
  <rect width="512" height="512" rx="112" ry="112" fill="#0B3824" />
  <g clip-path="url(#squircle)">
    <image href="data:image/jpeg;base64,${b64}" width="512" height="512" preserveAspectRatio="xMidYMid slice" />
  </g>
</svg>
`;

fs.writeFileSync(path.join(rootDir, "public/favicon.svg"), svgContent, "utf-8");
console.log("Successfully updated public/favicon.svg, public/favicon.png, public/favicon.ico and public/mohallashop.jpg!");
