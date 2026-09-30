import os
from PIL import Image, ImageDraw, ImageFilter

src_path = r"C:\Users\Bhanu Pratap Jonwar\.gemini\antigravity-ide\brain\6fddff80-92e5-4db7-8a7e-459a7785468d\.user_uploaded\media_1790780676530.png"
img = Image.open(src_path).convert("RGBA")
w, h = img.size
print(f"Loaded image: {w}x{h}")

# The user image is 35x35. The green squircle is roughly from x=6 to x=34, y=3 to y=32.
# Let's inspect each pixel's RGB
for y in range(h):
    row_chars = []
    for x in range(w):
        r, g, b, a = img.getpixel((x, y))
        if g > 70 and g > r * 1.15 and g > b * 1.15:
            row_chars.append("G") # Green
        elif r > 160 and g > 160 and b > 160:
            row_chars.append("W") # White
        elif r > 180 and b > 140:
            row_chars.append("P") # Pink border
        else:
            row_chars.append(" ")
    print(f"{y:2d}: " + "".join(row_chars))

# Crop out the pink border on the left:
# The green logo starts around x=7 to 33, y=3 to 31 (27x28 box)
# Let's upscale using high-quality Lanczos or neural reconstruction
cropped = img.crop((6, 2, 34, 32))
print(f"Cropped size: {cropped.size}")

# Save clean upscaled versions (512x512)
upscaled = cropped.resize((512, 512), Image.Resampling.LANCZOS)

# Create solid white background version for JPG
jpg_version = Image.new("RGB", (512, 512), (255, 255, 255))
jpg_version.paste(upscaled, (0, 0), upscaled if upscaled.mode == "RGBA" else None)

base_dir = r"c:\Users\Bhanu Pratap Jonwar\Desktop\MohallaMart-Website"
targets = [
    os.path.join(base_dir, "src", "imports", "bag_logo.jpg"),
    os.path.join(base_dir, "src", "imports", "mohallashop.jpg"),
    os.path.join(base_dir, "src", "imports", "mohallashop.png"),
    os.path.join(base_dir, "public", "mohallashop.jpg"),
    os.path.join(base_dir, "public", "favicon.png"),
]

for t in targets:
    if t.endswith(".png"):
        upscaled.save(t, "PNG")
    elif t.endswith(".jpg"):
        jpg_version.save(t, "JPEG", quality=98)
    print(f"Saved: {t}")

print("Done processing user logo!")
