precision mediump float;

uniform sampler2D uTexture;
uniform sampler2D uNoiseTex;
uniform vec2 uTextureSize;
uniform vec2 uPlaneSize;
uniform float uRoughness;
uniform float uNoiseScale;
uniform float uRefractPower;
uniform float uChromaticAberration;
uniform float uDissolve;
uniform vec2 uCells;
uniform float uEdge;
uniform vec3 uEdgeColor;
uniform float uBannerLuma;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vViewPos;

#define PI 3.14159265359
#define SAMPLES 3

float random(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

float ggx(float dNH, float roughness) {
    float a2 = roughness * roughness;
    a2 = a2 * a2;
    float dNH2 = dNH * dNH;
    if (dNH2 <= 0.0) return 0.0;
    return a2 / (PI * pow(dNH2 * (a2 - 1.0) + 1.0, 2.0));
}

float fresnel(float d) {
    float f0 = 0.1;
    return f0 + (1.0 - f0) * pow(1.0 - d, 5.0);
}

// ── Cover-fit UV mapping ──
vec2 coverUv(vec2 uv, vec2 texSize, vec2 planeSize) {
    float texAspect = texSize.x / texSize.y;
    float planeAspect = planeSize.x / planeSize.y;

    vec2 scale;
    if (planeAspect > texAspect) {
        scale = vec2(1.0, texAspect / planeAspect);
    } else {
        scale = vec2(planeAspect / texAspect, 1.0);
    }

    return (uv - 0.5) * scale + 0.5;
}

void main() {
    // Cell dissolve: square cells (dot-matrix look) appear in a noise-driven order, the card's edges first (where the
    // branch lands); the cells just forming glow in the brand colour.
    vec2 cell = floor(vUv * uCells);
    float cellNoise = mix(random(cell), texture2D(uNoiseTex, (cell + 0.5) / uCells).r, 0.6);
    vec2 fromCentre = abs((cell + 0.5) / uCells - 0.5) * 2.0;
    float order = mix(cellNoise, 1.0 - max(fromCentre.x, fromCentre.y), 0.5) * 0.98;
    if (order > uDissolve) discard;
    float edge = 1.0 - smoothstep(uDissolve - uEdge, uDissolve, order);

    // Base UV in texture space (cover-fit)
    vec2 baseUv = coverUv(vUv, uTextureSize, uPlaneSize);

    // Noise-driven roughness variation across surface
    vec4 noise = texture2D(uNoiseTex, vUv * uNoiseScale);
    vec4 noise2 = texture2D(uNoiseTex, vUv + (noise.xy - 0.5) * 2.0);
    float roughness = smoothstep(0.3, 0.8, noise2.y) * uRoughness;

    // Chromatic aberration refraction — using noise offsets instead of view-space normals
    vec3 refractCol = vec3(0.0);
    for (int i = 0; i < SAMPLES; i++) {
        float fi = float(i);
        float slide = 0.003 + random(baseUv + fi * 0.2) * 0.005;
        vec2 roughnessOffset = vec2(
            random(baseUv + fi * 0.1) - 0.5,
            random(baseUv + fi * 0.2) - 0.5
        ) * roughness * 0.3;

        vec2 uvR = clamp(baseUv + roughnessOffset - vec2(uRefractPower + slide, 0.0), 0.0, 1.0);
        vec2 uvG = clamp(baseUv + roughnessOffset, 0.0, 1.0);
        vec2 uvB = clamp(baseUv + roughnessOffset + vec2(uRefractPower + slide, 0.0) * uChromaticAberration, 0.0, 1.0);

        refractCol += vec3(
            texture2D(uTexture, uvR).r,
            texture2D(uTexture, uvG).g,
            texture2D(uTexture, uvB).b
        );
    }
    refractCol /= float(SAMPLES);
    vec3 color = refractCol;

    // Specular highlights
    vec3 viewDir = normalize(vViewPos);
    vec3 lightDir = normalize(vec3(-1.0, 0.8, -1.0));
    vec3 halfVec = normalize(viewDir + lightDir);
    vec3 normal = normalize(vNormal);
    normal *= (gl_FrontFacing ? 1.0 : -1.0);
    float dNH = dot(normal, halfVec);
    float spec = ggx(dNH, 0.003 + roughness * 0.4);
    spec = clamp(spec, 0.0, 1.0);
    color += spec;

    // Fresnel rim
    float F = fresnel(max(0.0, dot(viewDir, normal)));
    color += color * F * 0.3;

    // Gentle brightness and cool tint
    color *= vec3(1.0, 1.02, 1.05);

    // Vignette — darkens center where text sits for legibility; bright banners get a deeper, wider center.
    // Shading is in linear space, so 0.1 reads as roughly 35% brightness on screen.
    vec2 vigUv = vUv - 0.5;
    float brightBanner = smoothstep(0.35, 0.75, uBannerLuma);
    float vignette = dot(vigUv, vigUv) * mix(1.5, 0.9, brightBanner);
    float centerShade = mix(0.55, 0.1, brightBanner);
    color *= mix(centerShade, 1.0, vignette);

    gl_FragColor = vec4(mix(uEdgeColor * 1.6, color, max(edge, step(0.999, uDissolve))), 1.0);
}
