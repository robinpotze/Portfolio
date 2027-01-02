// A record card, drawn in card pixels from the top-left corner. Boxes are (x, y, width, height).
precision highp float;

uniform sampler2D uTexture;
uniform sampler2D uNoiseTex;
uniform vec2 uTextureSize;
uniform vec2 uSize;
uniform vec4 uPanel;
uniform vec4 uImage;
uniform vec4 uButton;
uniform vec4 uBarcode;
uniform vec4 uIndexChip;
uniform vec4 uStatusChip;
uniform vec4 uGlyph;
uniform float uPortrait;
uniform vec3 uAccent;
uniform vec3 uInk;
uniform float uSeed;
uniform float uTime;
uniform float uFocus;
uniform float uGlitch;
uniform float uHover;
uniform vec2 uPointer;
uniform float uDissolve;
uniform float uCell;
uniform float uEdge;

varying vec2 vUv;

// Dot-matrix cell and glitch slice, in card pixels.
#define DOT 7.0
#define SLICE 18.0
#define CUT 26.0
#define NOTCH 8.0

float random(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 34.123);
    return fract(p.x * p.y);
}

// 1 inside the box, with edges smoothed over one screen pixel.
float box(vec2 p, vec4 b, float aa) {
    vec2 d = abs(p - b.xy - b.zw * 0.5) - b.zw * 0.5;
    return 1.0 - smoothstep(-aa * 0.5, aa * 0.5, max(d.x, d.y));
}

vec2 coverUv(vec2 uv, vec2 size) {
    float texAspect = uTextureSize.x / uTextureSize.y;
    float aspect = size.x / size.y;
    vec2 scale = aspect > texAspect ? vec2(1.0, texAspect / aspect) : vec2(aspect / texAspect, 1.0);
    return (uv - 0.5) * scale + 0.5;
}

vec3 photo(vec2 p) {
    vec2 uv = clamp((p - uImage.xy) / uImage.zw, 0.0, 1.0);
    // The banner is sRGB and the scene is linear. Just under full white, so bright banners stay below the bloom threshold.
    return pow(texture2D(uTexture, coverUv(vec2(uv.x, 1.0 - uv.y), uImage.zw)).rgb, vec3(2.2)) * 0.88;
}

float luma(vec3 c) {
    return sqrt(dot(c, vec3(0.2126, 0.7152, 0.0722)));
}

// The picture: a dot matrix in the accent colour that resolves into the real image while the card is centred.
vec3 picture(vec2 p) {
    float slice = floor(p.y / SLICE);
    float tick = floor(uTime * 14.0);
    float slip = (random(vec2(slice, tick)) - 0.5) * step(0.45, random(vec2(tick, slice + 7.0))) * uGlitch;
    p.x += slip * 90.0;

    vec2 cell = floor(p / DOT);
    vec2 centre = (cell + 0.5) * DOT;
    vec2 local = abs(p - centre);
    float noise = random(cell + uSeed);

    float along = uPortrait > 0.5 ? 1.0 - (centre.y - uImage.y) / uImage.w : (centre.x - uImage.x) / uImage.z;
    float order = along * 0.75 + noise * 0.25;
    float resolved = step(order, uFocus * 1.02);
    float front = resolved * (1.0 - smoothstep(0.0, 0.07, uFocus * 1.02 - order)) * step(uFocus, 0.995);

    // Every few seconds a narrow scan line drops the picture back to dots; the pointer does the same around itself.
    float scan = fract(uTime / 7.0) * 1.6 - 0.3;
    resolved *= step(0.018 + noise * 0.02, abs((centre.y - uImage.y) / uImage.w - scan));
    resolved *= step(uHover * (70.0 + noise * 34.0), distance(centre, uPointer) + 0.001);

    vec3 colour = photo(p);
    if (uGlitch > 0.01) {
        float split = 5.0 * uGlitch;
        colour = vec3(photo(p + vec2(split, 0.0)).r, colour.g, photo(p - vec2(split, 0.0)).b);
    }

    float radius = DOT * 0.5 * max(0.16, smoothstep(0.05, 0.75, luma(photo(centre))));
    float ink = step(max(local.x, local.y), radius * 0.94);
    vec3 dots = mix(uInk, uAccent, ink);
    return mix(mix(dots, colour, resolved), uAccent, front);
}

float barcode(vec2 p, vec4 b) {
    float column = floor((p.x - b.x) / 2.0);
    float wide = floor(column / 2.0);
    if (wide < 1.0) return 1.0;
    return step(0.46, random(vec2(mix(column, wide, step(0.5, random(vec2(wide, uSeed)))), uSeed + 3.0)));
}

// A 7 × 7 mark, mirrored left to right, unique to each project.
float glyph(vec2 p, vec4 b) {
    vec2 g = (p - b.xy) / b.zw * 7.0;
    vec2 cell = floor(g);
    cell.x = min(cell.x, 6.0 - cell.x);
    float on = step(0.48, random(cell * 1.7 + uSeed * 5.3));
    vec2 gap = abs(fract(g) - 0.5);
    return on * step(max(gap.x, gap.y), 0.43);
}

void main() {
    vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uSize;
    float aa = max(fwidth(p.x), fwidth(p.y));

    // Plate outline: two cut corners, and a ticket notch at both ends of the line between panel and picture.
    float cut = min(CUT, uSize.y * 0.08);
    if ((uSize.x - p.x) + p.y < cut || p.x + (uSize.y - p.y) < cut) discard;
    vec2 notchA = uPortrait > 0.5 ? vec2(0.0, uPanel.y) : vec2(uPanel.z, 0.0);
    vec2 notchB = uPortrait > 0.5 ? vec2(uSize.x, uPanel.y) : vec2(uPanel.z, uSize.y);
    if (min(distance(p, notchA), distance(p, notchB)) < NOTCH) discard;

    // Dissolve: square cells appear in a noise-driven order, the card's edges first (where the branch lands).
    vec2 cells = uSize / uCell;
    vec2 cell = floor(p / uCell);
    float cellNoise = mix(random(cell), texture2D(uNoiseTex, (cell + 0.5) / cells).r, 0.6);
    vec2 fromCentre = abs((cell + 0.5) / cells - 0.5) * 2.0;
    float order = mix(cellNoise, 1.0 - max(fromCentre.x, fromCentre.y), 0.5) * 0.98;
    if (order > uDissolve) discard;
    float settled = 1.0 - smoothstep(uDissolve - uEdge, uDissolve, order);

    vec3 colour;
    bool onPanel = uPortrait > 0.5 ? p.y >= uPanel.y : p.x < uPanel.z;
    if (onPanel) {
        colour = uAccent;
        // Print: a dot screen that thins out away from the picture.
        vec2 screen = abs(fract(p / 5.0) - 0.5);
        float depth = uPortrait > 0.5 ? (p.y - uPanel.y) / 14.0 : (uPanel.z - p.x) / 14.0;
        colour = mix(colour, uInk, step(max(screen.x, screen.y), 0.42 * (1.0 - clamp(depth, 0.0, 1.0))));

        colour = mix(colour, uInk, box(p, uBarcode, aa) * barcode(p, uBarcode));
        colour = mix(colour, uInk, box(p, uButton, aa));
        // Loading-bar sweep along the button while the card is hovered.
        vec4 sweep = vec4(uButton.x + 14.0, uButton.y + uButton.w - 9.0, (uButton.z - 28.0) * uHover, 2.0);
        colour = mix(colour, uAccent, box(p, sweep, aa) * step(0.01, uHover));
        if (uPortrait < 0.5 && uGlyph.w > 0.0) {
            colour = mix(colour, uInk, box(p, uGlyph, aa) * glyph(p, uGlyph));
        }
    } else {
        colour = picture(p);
        colour = mix(colour, uInk, max(box(p, uIndexChip, aa), box(p, uStatusChip, aa)));
        vec4 lamp = vec4(uStatusChip.x + 10.0, uStatusChip.y + uStatusChip.w * 0.5 - 4.0, 8.0, 8.0);
        colour = mix(colour, uAccent, box(p, lamp, aa) * (0.65 + 0.35 * cos(uTime * 3.0)));
        if (uPortrait > 0.5) {
            float tile = box(p, uGlyph, aa);
            vec4 inner = vec4(uGlyph.xy + 7.0, uGlyph.zw - 14.0);
            colour = mix(colour, mix(uInk, uAccent, box(p, inner, aa) * glyph(p, inner)), tile);
        }
    }

    gl_FragColor = vec4(mix(uAccent * 1.5, colour, max(settled, step(0.999, uDissolve))), 1.0);
}
