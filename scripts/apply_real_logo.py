import os
import base64
from PIL import Image

src_path = r"C:\Users\Bhanu Pratap Jonwar\.gemini\antigravity-ide\brain\6fddff80-92e5-4db7-8a7e-459a7785468d\.user_uploaded\media_1790783696582.jpg"
base_dir = r"c:\Users\Bhanu Pratap Jonwar\Desktop\MohallaMart-Website"

img = Image.open(src_path).convert("RGB")
print("Loaded real logo:", img.size, img.format)

# 1. Save JPEG versions
targets_jpg = [
    os.path.join(base_dir, "src", "imports", "mohallashop.jpg"),
    os.path.join(base_dir, "src", "imports", "bag_logo.jpg"),
    os.path.join(base_dir, "public", "mohallashop.jpg"),
]

for t in targets_jpg:
    img.save(t, "JPEG", quality=98)
    print("Saved JPEG:", t)

# 2. Save PNG versions
targets_png = [
    os.path.join(base_dir, "src", "imports", "mohallashop.png"),
    os.path.join(base_dir, "public", "favicon.png"),
]

for t in targets_png:
    img.save(t, "PNG")
    print("Saved PNG:", t)

# 3. Save multi-resolution favicon.ico
ico_path = os.path.join(base_dir, "public", "favicon.ico")
img.save(ico_path, format="ICO", sizes=[(16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
print("Saved ICO:", ico_path)

# 4. Generate SVG favicon with embedded base64 of the real logo
with open(targets_jpg[0], "rb") as f:
    b64 = base64.b64encode(f.read()).decode("utf-8")

svg_content = f"""<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <clipPath id="squircle">
      <rect width="512" height="512" rx="112" ry="112" />
    </clipPath>
  </defs>
  <rect width="512" height="512" rx="112" ry="112" fill="#0B3824" />
  <g clip-path="url(#squircle)">
    <image href="data:image/jpeg;base64,{b64}" width="512" height="512" preserveAspectRatio="xMidYMid slice" />
  </g>
</svg>
"""

svg_path = os.path.join(base_dir, "public", "favicon.svg")
with open(svg_path, "w", encoding="utf-8") as f:
    f.write(svg_content)
print("Saved SVG:", svg_path)

print("SUCCESS: All brand logo files updated with the real scooter logo!")
