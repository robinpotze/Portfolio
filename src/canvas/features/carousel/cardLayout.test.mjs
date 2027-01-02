import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getCardFace, getCardLayout, MIN_TEXT } from './cardLayout.js';
import { CAROUSEL_CONFIG } from './carousel.config.js';

const SCREENS = [
    [320, 568],
    [360, 640],
    [375, 667],
    [390, 844],
    [430, 932],
    [667, 375],
    [844, 390],
    [768, 1024],
    [820, 1180],
    [1024, 768],
    [1280, 720],
    [1440, 900],
    [1920, 1080],
    [2560, 1080],
];
// Longest of each text on the real cards.
const CONTENT = {
    title: 'MONSTER DB',
    subtitle: 'Day Drinking Day',
    hook: 'Open a beer, keep the cap, throw the bottle. Built in 72 hours.',
    index: '01/06',
    status: '82ND IN HUMOR',
};
const layoutFor = ([width, height]) => getCardLayout({ width, height, fov: width <= 768 ? 65 : 50 });

test('the card fits the screen and, in portrait, clears the menu bar', () => {
    for (const screen of SCREENS) {
        const { w, h, portrait } = layoutFor(screen);
        assert.ok(w <= screen[0] - 32, `width on ${screen}`);
        assert.ok(h <= screen[1] - (portrait ? 128 : 64), `height on ${screen}`);
    }
});

test('the scene scale projects the centred card to its pixel width', () => {
    for (const screen of SCREENS) {
        const fov = screen[0] <= 768 ? 65 : 50;
        const { w, scale, worldWidth } = layoutFor(screen);
        const distance = CAROUSEL_CONFIG.CAMERA.POSITION[2] - CAROUSEL_CONFIG.RADIUS * scale;
        const projected = (worldWidth * scale * screen[1]) / (2 * Math.tan((fov * Math.PI) / 360) * distance);
        assert.ok(Math.abs(projected - w) < 0.01, `${screen}`);
    }
});

test('text stays readable, the button stays tappable and every part stays on the card', () => {
    for (const screen of SCREENS) {
        const layout = layoutFor(screen);
        const face = getCardFace(layout, CONTENT);
        for (const [name, size] of Object.entries(face.text)) {
            assert.ok(size >= MIN_TEXT, `${name} on ${screen}`);
        }
        assert.ok(face.button[3] >= 44 && face.button[2] >= 110, `button on ${screen}`);
        assert.ok(face.rows.hookBottom <= face.button[1] - 4, `hook above the button on ${screen}`);
        assert.ok(!face.showFacts || face.rows.facts >= face.rows.hookBottom, `facts below the hook on ${screen}`);
        for (const [x, y, w, h] of [face.panel, face.image, face.button, face.barcode, face.indexChip, face.statusChip, face.glyph]) {
            assert.ok(x >= 0 && y >= 0 && x + w <= layout.w + 0.01 && y + h <= layout.h + 0.01, `box on ${screen}`);
        }
    }
});
