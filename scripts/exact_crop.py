from PIL import Image

src_path = r"C:\Users\Bhanu Pratap Jonwar\.gemini\antigravity-ide\brain\6fddff80-92e5-4db7-8a7e-459a7785468d\.user_uploaded\media_1790780676530.png"
img = Image.open(src_path).convert("RGBA")
w, h = img.size

# Find exact boundaries of green squircle:
# A pixel belongs to the green logo if: G > 60 and G > R*1.05 and G > B*1.05
min_x, max_x = w, 0
min_y, max_y = h, 0

for y in range(h):
    for x in range(w):
        r, g, b, a = img.getpixel((x, y))
        is_green = (g > 55 and g > r * 1.05 and g > b * 1.05)
        # Inside the logo there are white pixels (handle, bag, M)
        # White pixels inside the logo have x > 14 and y between 7 and 22
        is_inner_white = (r > 150 and g > 150 and b > 150 and x >= 14 and 7 <= y <= 21)
        if is_green or is_inner_white:
            if x < min_x: min_x = x
            if x > max_x: max_x = x
            if y < min_y: min_y = y
            if y > max_y: max_y = y

print(f"Exact logo bounds: min_x={min_x}, max_x={max_x}, min_y={min_y}, max_y={max_y}")
print(f"Width={max_x - min_x + 1}, Height={max_y - min_y + 1}")

# Perfect square crop around the center of the logo
box_w = max_x - min_x + 1
box_h = max_y - min_y + 1
side = max(box_w, box_h)

cx = (min_x + max_x) // 2
cy = (min_y + max_y) // 2

crop_x1 = cx - side // 2
crop_y1 = cy - side // 2
crop_x2 = crop_x1 + side
crop_y2 = crop_y1 + side

print(f"Square crop box: ({crop_x1}, {crop_y1}, {crop_x2}, {crop_y2})")

cropped = img.crop((crop_x1, crop_y1, crop_x2, crop_y2))
print(f"Cropped size: {cropped.size}")

# Now, upscale using high quality Lanczos to 512x512
upscaled = cropped.resize((512, 512), Image.Resampling.LANCZOS)

# Also let's inspect the SVG reproduction:
# Look at the icon:
# - Rounded green squircle
# - White shopping bag with handle
# - M letter inside
base_dir = r"c:\Users\Bhanu Pratap Jonwar\Desktop\MohallaMart-Website"
import os
for name in ["bag_logo.jpg", "mohallashop.jpg"]:
    p = os.path.join(base_dir, "src", "imports", name)
    upscaled.convert("RGB").save(p, "JPEG", quality=98)
    print(f"Saved: {p}")

for name in ["mohallashop.jpg", "favicon.png"]:
    p = os.path.join(base_dir, "public", name)
    if name.endswith(".png"):
        upscaled.save(p, "PNG")
    else:
        upscaled.convert("RGB").save(p, "JPEG", quality=98)
    print(f"Saved: {p}")
