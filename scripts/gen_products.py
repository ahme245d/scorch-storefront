"""Procedural product imagery for the SCORCH storefront (PIL + numpy)."""
import gc, math, os, json
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "public", "img")
FDIR = os.path.join(ROOT, "assets", "fonts")
SS = 2  # supersample

def font(name, size):
    return ImageFont.truetype(os.path.join(FDIR, name), size)

def hexrgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

def ease(t):
    return t * t * (3 - 2 * t)

def grain(arr, sigma=3.0, seed=7):
    rng = np.random.default_rng(seed)
    n = rng.normal(0, sigma, arr.shape[:2])
    out = arr.astype(np.float32) + n[..., None]
    return np.clip(out, 0, 255).astype(np.uint8)

def vignette(w, h, strength=0.35, seed=0):
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    cx, cy = w * 0.5, h * 0.42
    d = np.sqrt(((xx - cx) / (w * 0.62)) ** 2 + ((yy - cy) / (h * 0.72)) ** 2)
    v = np.clip(1.0 - strength * np.clip(d - 0.35, 0, None) ** 1.6, 0, 1)
    return v[..., None]

def studio_bg(w, h, base, glow=None, glow_pos=(0.5, 0.32), glow_strength=0.5, vig=0.4):
    base = np.array(hexrgb(base), np.float32)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    gx, gy = glow_pos[0] * w, glow_pos[1] * h
    d = np.sqrt(((xx - gx) / (w * 0.72)) ** 2 + ((yy - gy) / (h * 0.78)) ** 2)
    field = np.clip(1.0 - d, 0, 1) ** 2
    arr = base[None, None, :] * (0.82 + 0.30 * field[..., None])
    if glow:
        g = np.array(hexrgb(glow), np.float32)
        arr = arr * (1 - glow_strength * field[..., None]) + g * glow_strength * field[..., None]
    arr = arr * vignette(w, h, vig)
    return grain(np.clip(arr, 0, 255).astype(np.uint8))

def bottle_profile(H, W):
    """Half-width per row, y=0 at the bottle's base, y=H at the cap top."""
    hw = np.zeros(H, np.float32)
    body_hw = W * 0.50
    neck_hw = W * 0.195
    body_top = int(H * 0.60)
    shoulder_top = int(H * 0.785)
    for y in range(H):
        if y < body_top:
            t = y / max(1, body_top)
            hw[y] = body_hw * (1.0 - 0.045 * ((1 - t) ** 2.2))
        elif y < shoulder_top:
            t = (y - body_top) / max(1, shoulder_top - body_top)
            start = body_hw
            hw[y] = neck_hw + (start - neck_hw) * (1 - ease(t))
        else:
            hw[y] = neck_hw
    r = W * 0.055
    for y in range(int(r)):
        hw[y] = min(hw[y], body_hw - r + math.sqrt(max(0.0, r * r - (r - y) ** 2)))
    return hw

def cylinder_shade(hw, W, height, strength=1.0):
    """Brightness map for a cylinder lit from front-left, shaped (H, W)."""
    xs = np.linspace(-1, 1, W, dtype=np.float32)
    b = (0.60
         + 0.62 * np.exp(-((xs + 0.30) ** 2) / (2 * 0.40 ** 2))
         + 0.30 * np.exp(-((xs - 0.88) ** 2) / (2 * 0.09 ** 2))
         + 0.10 * np.exp(-((xs - 0.10) ** 2) / (2 * 0.75 ** 2)))
    b = b * (1 - 0.30 * np.abs(xs) ** 4)
    return (0.55 + (b - 0.55) * strength)[None, :].repeat(height, 0)

def tracked(draw, xy, text, fnt, fill, tracking=0.0, anchor_left=True):
    """Draw text with extra letter-spacing; returns total width."""
    widths = [draw.textlength(ch, font=fnt) for ch in text]
    total = sum(widths) + tracking * (len(text) - 1)
    x, y = xy
    if not anchor_left:
        x -= total / 2
    for ch, w in zip(text, widths):
        draw.text((x, y), ch, font=fnt, fill=fill)
        x += w + tracking
    return total

def fit_font(draw, text, fname, max_w, start):
    size = start
    while size > 8:
        f = font(fname, size)
        if draw.textlength(text, font=f) <= max_w:
            return f
        size -= 2
    return font(fname, 8)

def heat_dots(draw, xy, level, r, gap, on, off, right_edge=None):
    x, y = xy
    for i in range(5):
        cx = x + i * (2 * r + gap)
        if i < level:
            draw.ellipse([cx - r, y - r, cx + r, y + r], fill=on)
        else:
            draw.ellipse([cx - r, y - r, cx + r, y + r], outline=off, width=max(1, r // 3))
    return x + 5 * (2 * r + gap) - gap

def draw_label(w, h, spec, variant="150 ML"):
    """Label artwork, RGBA, at final pixel size."""
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    bg = hexrgb(spec["label_bg"]) + (255,)
    ink = hexrgb(spec["label_ink"]) + (255,)
    r = int(w * 0.018)
    d.rounded_rectangle([0, 0, w - 1, h - 1], radius=r, fill=bg)
    pad = int(w * 0.075)
    rule = max(1, int(w * 0.006))
    d.rectangle([pad // 2, pad // 2, w - pad // 2, h - pad // 2], outline=ink, width=rule)

    # header: brand + batch
    f_brand = font("SpaceMono-Bold.ttf", int(h * 0.072))
    tracked(d, (pad, int(h * 0.085)), "SCORCH", f_brand, ink, tracking=w * 0.014)
    f_meta = font("SpaceMono-Regular.ttf", int(h * 0.052))
    meta = spec["batch"]
    mw = d.textlength(meta, font=f_meta)
    d.text((w - pad - mw, int(h * 0.093)), meta, font=f_meta, fill=ink)

    # divider
    d.rectangle([pad, int(h * 0.215), w - pad, int(h * 0.215) + max(1, rule // 2)], fill=ink)

    # product name, up to two lines, fitted to the block
    lines = spec["label_name"]
    area_top, area_bot = int(h * 0.225), int(h * 0.645)
    avail_h = area_bot - area_top
    size = int(h * 0.32)
    while size > 10:
        f = font("ArchivoBlack.ttf", size)
        line_h = int(size * 1.04)
        if all(d.textlength(l, font=f) <= (w - 2 * pad) for l in lines) and line_h * len(lines) <= avail_h:
            break
        size -= 2
    f_name = font("ArchivoBlack.ttf", size)
    line_h = int(size * 1.04)
    total_h = line_h * len(lines)
    top = area_top + (avail_h - total_h) // 2
    for i, l in enumerate(lines):
        lw = d.textlength(l, font=f_name)
        d.text(((w - lw) / 2, top + i * line_h), l, font=f_name, fill=ink)

    # flavour line
    f_fl = font("InterTight-Bold.ttf", int(h * 0.050))
    fl = spec["label_flavour"]
    flw = d.textlength(fl, font=f_fl)
    d.text(((w - flw) / 2, int(h * 0.678)), fl, font=f_fl, fill=ink)

    # footer: size + heat
    d.rectangle([pad, int(h * 0.775), w - pad, int(h * 0.775) + max(1, rule // 2)], fill=ink)
    f_sz = font("SpaceMono-Bold.ttf", int(h * 0.056))
    d.text((pad, int(h * 0.815)), variant, font=f_sz, fill=ink)
    r2 = int(h * 0.014)
    end = heat_dots(d, (pad, int(h * 0.915)), spec["heat"], r2, int(r2 * 0.9), ink, ink)
    f_heat = font("SpaceMono-Regular.ttf", int(h * 0.045))
    d.text((w - pad - d.textlength("HEAT", font=f_heat), int(h * 0.833)), "HEAT", font=f_heat, fill=ink)
    return img

def cyl_profile(n=1024):
    xs = np.linspace(-1, 1, n, dtype=np.float32)
    b = (0.44
         + 0.50 * np.exp(-((xs + 0.34) ** 2) / (2 * 0.42 ** 2))
         + 0.60 * np.exp(-((xs + 0.46) ** 2) / (2 * 0.075 ** 2))
         + 0.34 * np.exp(-((xs - 0.90) ** 2) / (2 * 0.070 ** 2))
         + 0.10 * np.exp(-((xs - 0.05) ** 2) / (2 * 0.85 ** 2)))
    b = b * (1 - 0.26 * np.abs(xs) ** 6)
    return np.clip(b, 0, 1.9)

CYL = cyl_profile()

def render_bottle(spec, W=620, H=1400, ss=SS, variant="150 ML", cap=True):
    W2, H2 = W * ss, H * ss
    hw = bottle_profile(H2, W2)[::-1]  # per image row
    cx = W2 / 2.0
    xs = np.arange(W2, dtype=np.float32)
    U = (xs[None, :] - cx) / np.maximum(hw[:, None], 1.0)
    mask = (np.abs(U) <= 1.0).astype(np.float32)
    b = np.interp(np.clip(U, -1, 1), np.linspace(-1, 1, CYL.size), CYL)
    v = np.linspace(0, 1, H2, dtype=np.float32)[:, None]
    b = b * (0.90 + 0.16 * (1 - v) ** 1.4) * (0.94 + 0.10 * np.exp(-((v - 0.55) ** 2) / 0.05))
    sauce = np.array(hexrgb(spec["sauce"]), np.float32)
    rgb = sauce[None, None, :] * b[..., None]
    # glass rim: edges pick up a pale glass tint
    au = np.abs(U)
    edge = np.clip((au - 0.80) / 0.20, 0, 1) ** 1.5
    rgb = rgb * (1 - 0.34 * edge[..., None])
    light = sauce * 0.50 + 118
    rgb = rgb * (1 - 0.50 * edge[..., None]) + light * (0.50 * edge[..., None])
    # inner shadow at very bottom (settling) and just under the cap
    rgb *= (0.86 + 0.14 * np.clip((1 - v) * 6, 0, 1))[..., None]
    rgb *= (0.72 + 0.28 * np.clip(v * 7, 0, 1))[..., None]
    # sauce surface: a soft meniscus line where the liquid meets the shoulder
    fill = int(H2 * 0.255)
    rows = np.arange(H2, dtype=np.float32)[:, None]
    men = np.exp(-((rows - fill) ** 2) / (2 * (H2 * 0.006) ** 2))
    rgb = rgb + (np.array([255, 250, 240], np.float32) * 0.13) * men[..., None]
    rgb *= (1 + 0.03 * np.random.default_rng(3).normal(0, 1, rgb.shape[:2]))[..., None]
    img = np.dstack([np.clip(rgb, 0, 255), mask * 255]).astype(np.uint8)
    bottle = Image.fromarray(img, "RGBA")

    # label
    lw, lh = int(W2 * 0.795), int(H2 * 0.255)
    lab = draw_label(lw, lh, spec, variant)
    lx, ly = int(cx - lw / 2), int(H2 * 0.605)
    lab_arr = np.array(lab).astype(np.float32)
    lxs = np.arange(lx, lx + lw)
    lu = np.clip((lxs - cx) / (hw[min(H2 - 1, ly + lh // 2)] or 1), -1, 1)
    lb = np.interp(lu, np.linspace(-1, 1, CYL.size), CYL)
    lab_arr[..., :3] *= (0.55 + 0.62 * lb)[None, :, None]
    lab = Image.fromarray(np.clip(lab_arr, 0, 255).astype(np.uint8), "RGBA")
    # keep label inside the bottle silhouette
    sub = np.array(bottle.crop((lx, ly, lx + lw, ly + lh))).astype(np.float32)
    la = np.array(lab).astype(np.float32)
    la[..., 3] = np.minimum(la[..., 3], sub[..., 3])
    bottle.alpha_composite(Image.fromarray(la.astype(np.uint8), "RGBA"), (lx, ly))

    if cap:
        ch = int(H2 * 0.132)
        caphw = int(W2 * 0.214)
        cw = caphw * 2
        cxs = np.arange(cw, dtype=np.float32)
        cu = (cxs - caphw) / caphw
        rib = 0.95 + 0.06 * np.cos(cu * 60.0)
        cb = (0.20 + 0.44 * np.exp(-((cu + 0.36) ** 2) / (2 * 0.26 ** 2))
              + 0.70 * np.exp(-((cu - 0.88) ** 2) / (2 * 0.085 ** 2))
              + 0.22 * np.exp(-((cu + 0.94) ** 2) / (2 * 0.05 ** 2))) * rib
        cv = np.linspace(0, 1, ch, dtype=np.float32)[:, None]
        cb = cb[None, :] * (0.74 + 0.40 * np.exp(-((cv - 0.10) ** 2) / 0.02)) * (0.88 + 0.16 * cv)
        capcol = np.array(hexrgb(spec.get("cap", "#17130F")), np.float32)
        cap_img = np.zeros((ch, cw, 4), np.float32)
        cap_img[..., :3] = np.clip(capcol[None, None, :] * cb[..., None], 0, 255)
        maskimg = Image.new("L", (cw, ch), 0)
        ImageDraw.Draw(maskimg).rounded_rectangle(
            [0, 0, cw - 1, ch - 1], radius=int(caphw * 0.13), fill=255)
        cmask = np.array(maskimg, np.float32) / 255.0
        cap_img[..., 3] = cmask * 255
        capim = Image.fromarray(np.clip(cap_img, 0, 255).astype(np.uint8), "RGBA")
        d = ImageDraw.Draw(capim)
        # lid top: inset ellipse catching the overhead light
        top_h = int(ch * 0.20)
        lid = Image.new("RGBA", (cw, top_h * 3), (0, 0, 0, 0))
        dl = ImageDraw.Draw(lid)
        dl.ellipse([int(cw * 0.055), int(top_h * 0.35), int(cw * 0.945), int(top_h * 1.9)],
                   fill=hexrgb(spec.get("cap_top", "#312B25")) + (255,))
        lid = lid.filter(ImageFilter.GaussianBlur(1.2))
        capim.alpha_composite(lid, (0, 0))
        # contact shade where the cap meets the neck
        shade = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
        ImageDraw.Draw(shade).rectangle([0, ch - int(ch * 0.10), cw, ch], fill=(0, 0, 0, 120))
        shade = shade.filter(ImageFilter.GaussianBlur(ch * 0.05))
        capim.alpha_composite(shade)
        bottle.alpha_composite(capim, (int(cx - caphw), int(-ch * 0.055)))
    return bottle.resize((W, H), Image.LANCZOS)

def floor_gradient(img, horizon=0.80, alpha=0.16):
    w, h = img.size
    arr = np.array(img).astype(np.float32)
    yy = np.linspace(0, 1, h, dtype=np.float32)[:, None]
    band = np.clip((yy - horizon) / (1 - horizon), 0, 1) ** 1.5
    arr[..., :3] *= (1 - alpha * band)[..., None]
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGBA")

def contact_shadow(img, cx, base_y, width, alpha=165, spread=0.20):
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    h = width * spread
    d.ellipse([cx - width * 0.62, base_y - h * 1.4, cx + width * 0.62, base_y + h * 1.4],
              fill=(24, 16, 12, int(alpha * 0.45)))
    layer = layer.filter(ImageFilter.GaussianBlur(width * 0.075))
    img.alpha_composite(layer)
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.ellipse([cx - width * 0.40, base_y - h * 0.5, cx + width * 0.40, base_y + h * 0.5],
              fill=(20, 12, 8, alpha))
    layer = layer.filter(ImageFilter.GaussianBlur(width * 0.022))
    img.alpha_composite(layer)

def reflection(img, bottle, cx, base_y, depth=None, strength=0.20):
    w, h = bottle.size
    depth = depth or int(h * 0.30)
    ref = bottle.transpose(Image.FLIP_TOP_BOTTOM).crop((0, 0, w, depth))
    arr = np.array(ref).astype(np.float32)
    fade = np.linspace(1.0, 0.0, depth, dtype=np.float32) ** 1.6
    arr[..., 3] *= (fade * strength * 255)[:, None] / 255.0
    ref = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGBA").filter(ImageFilter.GaussianBlur(3))
    img.alpha_composite(ref, (int(cx - w / 2), int(base_y)))

def packshot(spec, w=1400, h=1750, bottle_scale=1.0):
    bg = studio_bg(w, h, "#E8E1D4", glow="#FBF6EC", glow_pos=(0.5, 0.34), glow_strength=0.35, vig=0.45)
    img = Image.fromarray(bg, "RGB").convert("RGBA")
    img = floor_gradient(img, 0.74, 0.14)
    bh = int(h * 0.81 * bottle_scale)
    bw = int(bh * 620 / 1400)
    b = render_bottle(spec, bw, bh)
    cx, base_y = w * 0.5, h * 0.89
    contact_shadow(img, cx, base_y, bw * 1.08, alpha=175)
    reflection(img, b, cx, base_y, strength=0.05)
    img.alpha_composite(b, (int(cx - bw / 2), int(base_y - bh)))
    return img.convert("RGB")

def dark_shot(spec, w=1400, h=1750, bottle_scale=1.0):
    bg = studio_bg(w, h, "#0E0C0B", glow=spec["sauce"], glow_pos=(0.5, 0.42),
                   glow_strength=0.55, vig=0.6)
    img = Image.fromarray(bg, "RGB").convert("RGBA")
    img = floor_gradient(img, 0.80, 0.30)
    bh = int(h * 0.81 * bottle_scale)
    bw = int(bh * 620 / 1400)
    b = render_bottle(spec, bw, bh)
    cx, base_y = w * 0.5, h * 0.86
    contact_shadow(img, cx, base_y, bw * 1.1, alpha=200)
    reflection(img, b, cx, base_y, strength=0.14)
    img.alpha_composite(b, (int(cx - bw / 2), int(base_y - bh)))
    return img.convert("RGB")

def editorial_shot(spec, w=1400, h=1750):
    base = hexrgb(spec["label_bg"])
    lum = 0.299 * base[0] + 0.587 * base[1] + 0.114 * base[2]
    tone = (tuple(int(c * 0.76) for c in base) if lum > 110
            else tuple(min(255, int(c * 1.55) + 26) for c in base))
    grad = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]
    arr = np.broadcast_to(np.array(base, np.float32)[None, None, :] * (1.08 - 0.22 * grad), (h, w, 3))
    img = Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), "RGB").convert("RGBA")
    d = ImageDraw.Draw(img)
    words = [x.upper() for x in spec["label_name"]]
    size = int(w * 0.40)
    while size > 40:
        f = font("ArchivoBlack.ttf", size)
        if max(d.textlength(x, font=f) for x in words) <= w * 0.90:
            break
        size -= 4
    f = font("ArchivoBlack.ttf", size)
    lh = int(size * 0.92)
    for i, word in enumerate(words):
        d.text((w * 0.055, -h * 0.012 + i * lh), word, font=f, fill=tone + (255,))
    f2 = font("SpaceMono-Bold.ttf", int(w * 0.030))
    tracked(d, (w * 0.06, h * 0.905), spec["label_flavour"], f2, tone + (255,), tracking=w * 0.005)
    d.rectangle([w * 0.06, h * 0.885, w * 0.94, h * 0.885 + 3], fill=tone + (255,))
    bh = int(h * 0.74)
    bw = int(bh * 620 / 1400)
    b = render_bottle(spec, bw, bh)
    cx, base_y = w * 0.63, h * 1.03
    contact_shadow(img, cx, base_y, bw * 1.0, alpha=120)
    img.alpha_composite(b, (int(cx - bw / 2), int(base_y - bh)))
    out = np.array(img.convert("RGB"))
    return Image.fromarray(grain(out, 2.2, seed=11), "RGB")

def group_shot(specs, w=1400, h=1750):
    bg = studio_bg(w, h, "#E3D9C8", glow="#FBF4E6", glow_pos=(0.5, 0.3), glow_strength=0.4, vig=0.5)
    img = Image.fromarray(bg, "RGB").convert("RGBA")
    base_y = h * 0.865
    layout = [(-0.265, 0.62), (0.0, 0.74), (0.265, 0.62)]
    for spec, (dx, sc) in zip(specs, layout):
        bh = int(h * 0.72 * sc)
        bw = int(bh * 620 / 1400)
        b = render_bottle(spec, bw, bh)
        cx = w * (0.5 + dx)
        contact_shadow(img, cx, base_y, bw * 1.05, alpha=140)
        reflection(img, b, cx, base_y, strength=0.12)
        img.alpha_composite(b, (int(cx - bw / 2), int(base_y - bh)))
    return img.convert("RGB")

def render_jar(spec, W=520, H=900, ss=SS):
    W2, H2 = W * ss, H * ss
    cx = W2 / 2
    body_top = int(H2 * 0.24)
    hw = np.full(H2, W2 * 0.42, np.float32)
    xs = np.arange(W2, dtype=np.float32)
    U = (xs[None, :] - cx) / hw[:, None]
    mask = ((np.abs(U) <= 1.0) & (np.arange(H2)[:, None] >= body_top)).astype(np.float32)
    b = np.interp(np.clip(U, -1, 1), np.linspace(-1, 1, CYL.size), CYL)
    v = np.linspace(0, 1, H2, dtype=np.float32)[:, None]
    b = b * (0.92 + 0.12 * (1 - v))
    col = np.array(hexrgb(spec["sauce"]), np.float32)
    rgb = col[None, None, :] * b[..., None]
    edge = np.clip((np.abs(U) - 0.82) / 0.18, 0, 1) ** 1.6
    rgb = rgb * (1 - 0.45 * edge[..., None]) + np.array([235, 232, 224], np.float32) * (0.45 * edge[..., None])
    img = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), mask * 255]).astype(np.uint8), "RGBA")
    lw, lh = int(W2 * 0.66), int(H2 * 0.30)
    lab = draw_label(lw, lh, spec, spec.get("variant", "120 G"))
    lx, ly = int(cx - lw / 2), int(H2 * 0.44)
    larr = np.array(lab).astype(np.float32)
    lb = np.interp(np.clip((np.arange(lx, lx + lw) - cx) / hw[0], -1, 1), np.linspace(-1, 1, CYL.size), CYL)
    larr[..., :3] *= (0.55 + 0.62 * lb)[None, :, None]
    lab = Image.fromarray(np.clip(larr, 0, 255).astype(np.uint8), "RGBA")
    sub = np.array(img.crop((lx, ly, lx + lw, ly + lh))).astype(np.float32)
    la = np.array(lab).astype(np.float32)
    la[..., 3] = np.minimum(la[..., 3], sub[..., 3])
    img.alpha_composite(Image.fromarray(la.astype(np.uint8), "RGBA"), (lx, ly))
    # lid
    lid_h = int(H2 * 0.17)
    lid = Image.new("RGBA", (W2, lid_h), (0, 0, 0, 0))
    d = ImageDraw.Draw(lid)
    d.rounded_rectangle([int(cx - W2 * 0.445), 0, int(cx + W2 * 0.445), lid_h], radius=int(W2 * 0.03),
                        fill=hexrgb(spec.get("cap", "#1A1613")) + (255,))
    for i in range(9):
        y = int(lid_h * (0.18 + i * 0.09))
        d.line([int(cx - W2 * 0.43), y, int(cx + W2 * 0.43), y], fill=(60, 54, 48, 120), width=max(1, ss))
    img.alpha_composite(lid, (0, body_top - int(lid_h * 0.55)))
    return img.resize((W, H), Image.LANCZOS)

P = [
 dict(slug="ember", label_name=["EMBER"], label_flavour="SMOKED CHIPOTLE + COFFEE", heat=3,
      sauce="#7A2A12", label_bg="#F3E7CE", label_ink="#1E120A", batch="NO. 004"),
 dict(slug="verde-asesina", label_name=["VERDE", "ASESINA"], label_flavour="JALAPENO + SERRANO + LIME",
      heat=2, sauce="#4F7C1F", label_bg="#0D1510", label_ink="#C9F24D", batch="NO. 011"),
 dict(slug="mango-static", label_name=["MANGO", "STATIC"], label_flavour="MANGO + HABANERO", heat=4,
      sauce="#E4771B", label_bg="#1B3BC0", label_ink="#F6ECD6", batch="NO. 007"),
 dict(slug="reaper-hour", label_name=["REAPER", "HOUR"], label_flavour="CAROLINA REAPER + BLOOD ORANGE",
      heat=5, sauce="#A5120D", label_bg="#F0C33C", label_ink="#170C08", batch="NO. 001"),
 dict(slug="pineapple-ghost", label_name=["PINEAPPLE", "GHOST"], label_flavour="PINEAPPLE + GHOST PEPPER",
      heat=4, sauce="#E2A81E", label_bg="#14100E", label_ink="#F3E7CE", batch="NO. 008"),
 dict(slug="blackout", label_name=["BLACK", "OUT"], label_flavour="BLACK GARLIC + ANCHO", heat=2,
      sauce="#241A15", label_bg="#E6DCCB", label_ink="#14100E", batch="NO. 013"),
]
SALT = dict(slug="smoked-salt", label_name=["SMOKED", "SALT"], label_flavour="SEA SALT + CHILI FLAKE",
            heat=1, sauce="#D8C5A8", label_bg="#14100E", label_ink="#EFE3CC", batch="NO. 009", variant="120 G")
KIT_SPECS = [P[0], P[2], P[3]]

def save(img, name, w_full=1400, w_small=700):
    os.makedirs(OUT, exist_ok=True)
    img = img.convert("RGB")
    full = os.path.join(OUT, name + ".webp")
    img.save(full, "WEBP", quality=84, method=5)
    h = int(img.height * w_small / img.width)
    img.resize((w_small, h), Image.LANCZOS).save(os.path.join(OUT, name + "-sm.webp"), "WEBP", quality=80, method=5)
    return os.path.getsize(full)

def main():
    total = 0
    for spec in P:
        for fn, suffix in ((packshot, "-1"), (dark_shot, "-2"), (editorial_shot, "-3")):
            im = fn(spec)
            total += save(im, spec["slug"] + suffix)
            im.close()
            del im
            gc.collect()
        print("sauce", spec["slug"], flush=True)
    # salt jar
    jar_canvas = Image.fromarray(studio_bg(1400, 1750, "#E8E1D4", glow="#FBF6EC", glow_pos=(0.5, 0.34),
                                           glow_strength=0.35, vig=0.45), "RGB").convert("RGBA")
    jh, jw = int(1750 * 0.60), int(1750 * 0.60 * 520 / 900)
    jar = render_jar(SALT, jw, jh)
    contact_shadow(jar_canvas, 700, 1750 * 0.86, jw * 1.1)
    reflection(jar_canvas, jar, 700, 1750 * 0.86, strength=0.14)
    jar_canvas.alpha_composite(jar, (int(700 - jw / 2), int(1750 * 0.86 - jh)))
    total += save(jar_canvas.convert("RGB"), "smoked-salt-1")
    total += save(editorial_shot(SALT), "smoked-salt-2")
    total += save(dark_shot(SALT), "smoked-salt-3")
    # kit
    g = group_shot(KIT_SPECS)
    total += save(g, "heat-kit-1")
    w, h = g.size
    crop = g.crop((int(w * 0.16), int(h * 0.28), int(w * 0.84), int(h * 0.28) + int(w * 0.68 * 1.25)))
    total += save(crop.resize((1400, 1750), Image.LANCZOS), "heat-kit-2")
    total += save(editorial_shot(KIT_SPECS[2]), "heat-kit-3")
    # hero cutout
    hero = render_bottle(P[3], 900, 2030)
    hero.save(os.path.join(OUT, "hero-bottle.webp"), "WEBP", quality=88, method=5)
    hero.save(os.path.join(OUT, "hero-bottle.png"))
    print("total bytes", total)

if __name__ == "__main__":
    main()
