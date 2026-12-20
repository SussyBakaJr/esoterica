
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path

OUTPUT = Path("public")
OUTPUT.mkdir(exist_ok=True)

for size in (192, 512):
    image = Image.new("RGB", (size, size), "#111113")
    draw = ImageDraw.Draw(image)

    # Border
    margin = int(size * 0.025)
    draw.rounded_rectangle(
        (margin, margin, size - margin, size - margin),
        radius=int(size * 0.20),
        outline="#A34B5A",
        width=max(2, int(size * 0.008))
    )

    # Letter E
    font_size = int(size * 0.58)
    try:
        font = ImageFont.truetype("georgia.ttf", font_size)
    except OSError:
        font = ImageFont.truetype("C:/Windows/Fonts/georgia.ttf", font_size)

    bbox = draw.textbbox((0, 0), "E", font=font)
    x = (size - (bbox[2] - bbox[0])) / 2 - bbox[0]
    y = (size - (bbox[3] - bbox[1])) / 2 - bbox[1] - int(size * 0.015)

    draw.text((x, y), "E", fill="#E8DCC8", font=font)

    # Small burgundy accent
    radius = max(3, int(size * 0.023))
    cx, cy = int(size * 0.76), int(size * 0.225)
    draw.ellipse(
        (cx-radius, cy-radius, cx+radius, cy+radius),
        fill="#A34B5A"
    )

    image.save(OUTPUT / f"esoterica-{size}.png")

print("Esoterica icons generated successfully.")
