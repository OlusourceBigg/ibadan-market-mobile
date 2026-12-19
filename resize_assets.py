import os
from PIL import Image

def generate_expo_assets(input_image_path="raw_logo.png"):
    if not os.path.exists(input_image_path):
        print(f"[ERROR] Could not find '{input_image_path}'. Make sure it is in this folder!")
        return

    os.makedirs("assets", exist_ok=True)
    img = Image.open(input_image_path).convert("RGBA")

    print("[RESIZER] Processing Ọjà Ibadan official brand assets...\n")

    # 1. Standard App Icon (1024 x 1024)
    icon = img.resize((1024, 1024), Image.Resampling.LANCZOS)
    icon.save("assets/icon.png")
    print("  ✓ Created assets/icon.png (1024x1024)")

    # 2. Android Adaptive Icon (1024 x 1024 with 18% safe-zone margin)
    # Android applies circular masking; we place a scaled logo on a solid navy canvas
    bg_color = (9, 27, 58, 255) # #091B3A
    adaptive_canvas = Image.new("RGBA", (1024, 1024), bg_color)
    scaled_size = 720 # Fits safely inside Android's circular cut
    inner_logo = img.resize((scaled_size, scaled_size), Image.Resampling.LANCZOS)
    offset = (1024 - scaled_size) // 2
    adaptive_canvas.paste(inner_logo, (offset, offset), inner_logo)
    adaptive_canvas.save("assets/adaptive-icon.png")
    print("  ✓ Created assets/adaptive-icon.png (1024x1024 with circular safe zone)")

    # 3. Boot Splash Icon (1024 x 1024 centered)
    splash_canvas = Image.new("RGBA", (1024, 1024), bg_color)
    splash_size = 640
    splash_logo = img.resize((splash_size, splash_size), Image.Resampling.LANCZOS)
    s_offset = (1024 - splash_size) // 2
    splash_canvas.paste(splash_logo, (s_offset, s_offset), splash_logo)
    splash_canvas.save("assets/splash-icon.png")
    print("  ✓ Created assets/splash-icon.png (1024x1024)")

    # 4. In-App Header Logo (512 x 512 lightweight)
    in_app_logo = img.resize((512, 512), Image.Resampling.LANCZOS)
    in_app_logo.save("assets/oja-logo.png")
    print("  ✓ Created assets/oja-logo.png (512x512)")

    print("\n[SUCCESS] All assets generated and properly formatted in your 'assets/' folder!")

if __name__ == "__main__":
    generate_expo_assets()