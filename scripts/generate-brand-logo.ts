import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();

// Vector SVG matching Image 2:
// - Deep emerald green squircle (#008435)
// - White shopping bag tote
// - Handle at top
// - Bold 'M' letter in center of bag
const svgLogo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <clipPath id="squircleClip">
      <rect width="512" height="512" rx="120" ry="120" />
    </clipPath>
    <filter id="subtleShadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="#00471B" flood-opacity="0.25" />
    </filter>
  </defs>

  <!-- Green Squircle Background (MohallShop Brand Green) -->
  <rect width="512" height="512" rx="120" ry="120" fill="#008037" />

  <!-- Shopping Bag Group -->
  <g id="shopping-bag" filter="url(#subtleShadow)">
    <!-- Bag Handle (Arched semi-circle) -->
    <path 
      d="M192 185 C192 120, 320 120, 320 185" 
      fill="none" 
      stroke="#FFFFFF" 
      stroke-width="34" 
      stroke-linecap="round"
    />

    <!-- Bag Body (White Tote with rounded corners) -->
    <path 
      d="M136 195 
         C136 182, 146 172, 160 172 
         L352 172 
         C366 172, 376 182, 376 195 
         L360 380 
         C358 396, 344 408, 328 408 
         L184 408 
         C168 408, 154 396, 152 380 
         Z" 
      fill="#FFFFFF" 
    />

    <!-- 'M' Monogram in Green (#008037) inside Bag -->
    <path 
      d="M208 348 
         L208 244 
         C208 238, 215 234, 220 238 
         L256 284 
         L292 238 
         C297 234, 304 238, 304 244 
         L304 348 
         C304 353, 300 357, 295 357 
         L283 357 
         C278 357, 274 353, 274 348 
         L274 282 
         L262 298 
         C259 302, 253 302, 250 298 
         L238 282 
         L238 348 
         C238 353, 234 357, 229 357 
         L217 357 
         C212 357, 208 353, 208 348 
         Z" 
      fill="#008037" 
    />
  </g>
</svg>
`;

// Save SVG versions
fs.writeFileSync(path.join(rootDir, "public/favicon.svg"), svgLogo, "utf-8");
fs.writeFileSync(path.join(rootDir, "customer/src/imports/mohalla_bag_logo.svg"), svgLogo, "utf-8");
console.log("Generated clean SVG brand logo matching Image 2!");
