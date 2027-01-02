// Pure card layout (no window or three.js access), so node tests can import it.
// Everything on the card is laid out in CSS pixels, as it appears on screen when the card is centred.
import { CAROUSEL_CONFIG } from './carousel.config.js';

const { CARD, CAMERA, RADIUS } = CAROUSEL_CONFIG;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

// Advance width of one character as a fraction of the font size.
const MONO_ADVANCE = 0.6;
const TITLE_ADVANCE = 0.66;
const BODY_ADVANCE = 0.52;
const HOOK_LEADING = 1.28;

/** Smallest text on a card, in pixels. */
export const MIN_TEXT = 13;
/** Height of the button on a card: a comfortable tap target. */
const BUTTON = 44;

/** Card size on screen and in the scene for a viewport. Portrait on tall screens, landscape elsewhere. */
export function getCardLayout({ width, height, fov }) {
    const portrait = width / height < CARD.PORTRAIT_BELOW;
    const aspect = portrait ? CARD.PORTRAIT_ASPECT : CARD.LANDSCAPE_ASPECT;
    const maxWidth = portrait ? Math.min(width - 2 * CARD.MARGIN, CARD.PORTRAIT_MAX) : width * 0.82;
    // Portrait clears the menu bar (and stays centred); short landscape screens give the card more of the height.
    const maxHeight = portrait ? height - 2 * CARD.BAR_CLEARANCE : height * (height < 600 ? 0.7 : 0.6);
    const w = Math.min(maxWidth, maxHeight * aspect);
    const h = w / aspect;

    const worldWidth = portrait ? CARD.PORTRAIT_WIDTH : CARD.LANDSCAPE_WIDTH;
    // The centred card stands RADIUS × scale in front of the axis, so its distance depends on the scale too:
    // w = worldWidth · scale · height / (2 · tan · (cameraZ − RADIUS · scale)), solved for scale.
    const tan = Math.tan(((fov / 2) * Math.PI) / 180);
    const scale = (2 * tan * CAMERA.POSITION[2] * w) / (worldWidth * height + 2 * tan * RADIUS * w);

    return { portrait, w, h, scale, unit: w / worldWidth, worldWidth, worldHeight: worldWidth / aspect };
}

/** Boxes ([x, y, width, height] from the card's top-left corner) and text sizes of the card's parts. */
export function getCardFace({ portrait, w, h }, { title, subtitle, hook, index, status }) {
    // Portrait type grows with the card, up to tablet size.
    const k = portrait ? clamp(w / 350, 1, 1.45) : 1;
    const pad = portrait ? 18 * k : clamp(w * 0.026, 14, 26);
    const panelW = portrait ? w : Math.max(w * 0.35, Math.min(260, w * 0.5));
    const panelH = portrait ? Math.max(h * (k > 1.2 ? 0.48 : 0.57), Math.min(310, h * 0.65)) : h;
    const panel = portrait ? [0, h - panelH, w, panelH] : [0, 0, panelW, h];
    const image = portrait ? [0, 0, w, h - panelH] : [panelW, 0, w - panelW, h];
    const innerW = panelW - 2 * pad;
    const bottom = panel[1] + panelH - pad;

    const label = portrait ? MIN_TEXT * k : clamp(h * 0.025, MIN_TEXT, 14);
    const titleMax = portrait ? 50 * k : clamp(h * 0.115, 30, 68);
    const text = {
        label,
        title: Math.min(titleMax, innerW / (title.length * TITLE_ADVANCE)),
        hook: portrait ? 17 * k : clamp(h * 0.037, 15, 21),
        value: portrait ? 15 * k : clamp(h * 0.028, 14, 16),
    };

    // Text rows from the top of the panel down; team and duration hang above the button and drop out when the hook needs the room.
    const fieldTop = panel[1] + pad;
    const titleTop = fieldTop + label + 8;
    const subtitleTop = titleTop + text.title + 6;
    const hookTop = subtitle ? subtitleTop + label + 12 : subtitleTop + 6;
    const hookLines = Math.ceil((hook.length * BODY_ADVANCE * text.hook) / innerW);
    const hookBottom = hookTop + hookLines * text.hook * HOOK_LEADING;
    const factsTop = bottom - BUTTON - 14 - label - 5 - 2 * text.value * 1.15;
    const rows = { field: fieldTop, title: titleTop, subtitle: subtitleTop, hook: hookTop, hookBottom, facts: factsTop };
    const showFacts = factsTop > hookBottom + 8;

    const button = [pad + innerW * 0.36, bottom - BUTTON, innerW * 0.64, BUTTON];
    const barcode = [pad, bottom - BUTTON, innerW * 0.36 - 12, BUTTON];
    const chipWidth = (chars) => chars * MONO_ADVANCE * label + 20;
    const chipH = label + 14;
    const indexChip = [image[0], 0, chipWidth(index.length), chipH];
    // The status carries a square in front, drawn by the shader.
    const statusChip = [image[0], image[1] + image[3] - chipH, chipWidth(status.length) + 16, chipH];
    const glyphSize = portrait ? 49 * k : 84;
    const glyphTop = factsTop - 18 - glyphSize;
    const glyph = portrait
        ? [w - glyphSize, image[3] - glyphSize, glyphSize, glyphSize]
        : [pad, Math.max(glyphTop, 0), glyphSize, showFacts && glyphTop > hookBottom + 16 ? glyphSize : 0];

    return { pad, panel, image, innerW, text, rows, button, barcode, indexChip, statusChip, glyph, showFacts };
}
