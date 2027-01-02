import { FLOAT_CONFIG } from '@config/animation.config';
import { Float, Text, useCursor, useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { getCSSVariable } from '@utils/cssUtils';
import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { getCardFace } from './cardLayout';
import { calculateCardPosition, calculateCardRotation, calculateCardScale, cardDissolve } from './carousel';
import './WorkCardMaterial';

const { clamp, damp } = THREE.MathUtils;

const MONO_FONT = '/assets/fonts/Kode_Mono/static/KodeMono-SemiBold.ttf';
const TITLE_FONT = '/assets/fonts/Chakra_Petch/ChakraPetch-Bold.ttf';
const BODY_FONT = '/assets/fonts/Alata/Alata-Regular.ttf';
const INK = '#0a0a0a';

// Panel colour by project state: running, delivered, or never released.
const STATE_COLOR = { live: '--c-ok_100', done: '--c-brnd_100', draft: '--c-lght_100' };

// A card takes pointer events once it is at least half formed.
const HIT_DISSOLVE = 0.5;
// Within this centeredness a card counts as centred, and its picture resolves.
const FOCUS_WITHIN = 0.06;
// Smoothing rates: picture resolve, hover and scroll glitch.
const DAMPING = { FOCUS: 2.2, HOVER: 5, GLITCH: 7 };
// Scroll speed (viewport heights per frame) → glitch strength.
const GLITCH_GAIN = 40;

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

// Raycasting ignores `visible`, so a hidden card (or one inside the hidden rig) must not take pointer events.
function isShown(object) {
    for (let o = object; o; o = o.parent) {
        if (!o.visible) {
            return false;
        }
    }
    return true;
}

const contextValue = (data, label) => data.context?.find((entry) => entry.label === label)?.value ?? '';

/** The card's text blocks, in card pixels from the top-left corner. */
function getLabels({ face, data, accent, index, status }) {
    const { pad, innerW, text, rows, button, indexChip, statusChip, showFacts } = face;
    const mono = { font: MONO_FONT, fontSize: text.label, color: INK };
    // The duration is the longer value
    const columns = [innerW * 0.44, innerW * 0.56];

    const labels = [
        { key: 'index', text: index, x: indexChip[0] + 10, y: indexChip[3] / 2, anchorY: 'middle', ...mono, color: accent },
        { key: 'status', text: status, x: statusChip[0] + 26, y: statusChip[1] + statusChip[3] / 2, anchorY: 'middle', ...mono, color: accent },
        { key: 'field', text: data.card.field, x: pad, y: rows.field, ...mono },
        { key: 'title', text: data.title, x: pad - 2, y: rows.title, font: TITLE_FONT, fontSize: text.title, lineHeight: 1, color: INK },
        {
            key: 'hook',
            text: data.card.hook,
            x: pad,
            y: rows.hook,
            font: BODY_FONT,
            fontSize: text.hook,
            maxWidth: innerW,
            lineHeight: 1.28,
            color: INK,
        },
        { key: 'open', text: 'OPEN RECORD', x: button[0] + 14, y: button[1] + button[3] / 2, anchorY: 'middle', ...mono, color: accent },
        {
            key: 'arrow',
            text: '→',
            x: button[0] + button[2] - 14,
            y: button[1] + button[3] / 2,
            anchorX: 'right',
            anchorY: 'middle',
            ...mono,
            color: accent,
        },
    ];
    if (data.subtitle) {
        labels.push({ key: 'subtitle', text: data.subtitle.toUpperCase(), x: pad, y: rows.subtitle, ...mono });
    }
    if (showFacts) {
        for (const [i, name] of ['Team', 'Duration'].entries()) {
            const x = pad + i * columns[0];
            labels.push({ key: name, text: name.toUpperCase(), x, y: rows.facts, ...mono });
            labels.push({
                key: `${name}-value`,
                text: contextValue(data, name),
                x,
                y: rows.facts + text.label + 5,
                font: BODY_FONT,
                fontSize: text.value,
                maxWidth: columns[i] - 8,
                lineHeight: 1.15,
                color: INK,
            });
        }
    }
    return labels;
}

export default function WorkCard({
    item,
    layout,
    index,
    count,
    visible = true,
    onNavigate,
    noiseTexture,
    centerednessRef,
    presenceRef,
    segmentsRef,
}) {
    const groupRef = useRef();
    const materialRef = useRef();
    const textRefs = useRef(new Map());
    const motion = useRef({ dissolve: 0, focus: 0, hover: 0, glitch: 0 });
    const [pointer] = useState(() => new THREE.Vector2());
    const [hovered, setHovered] = useState(false);
    // Resets the cursor on unmount too: clicking a card navigates away before onPointerLeave can fire.
    useCursor(hovered);

    const { data, key: pageKey } = item;
    const texture = useTexture(data.banner);
    const textureSize = useMemo(() => new THREE.Vector2(texture.image?.width ?? 1, texture.image?.height ?? 1), [texture]);
    const position = useMemo(() => calculateCardPosition(index), [index]);
    const rotation = useMemo(() => calculateCardRotation(index), [index]);

    const { w, h, portrait, worldWidth, worldHeight, unit } = layout;
    const { uniforms, labels } = useMemo(() => {
        const accent = getCSSVariable(STATE_COLOR[data.card.state]);
        const number = `${String(index + 1).padStart(2, '0')}/${String(count).padStart(2, '0')}`;
        const { status } = data.card;
        const face = getCardFace(layout, { title: data.title, subtitle: data.subtitle, hook: data.card.hook, index: number, status });
        const box = (values) => new THREE.Vector4(...values);
        return {
            labels: getLabels({ face, data, accent, index: number, status }),
            uniforms: {
                uSize: new THREE.Vector2(w, h),
                uPanel: box(face.panel),
                uImage: box(face.image),
                uButton: box(face.button),
                uBarcode: box(face.barcode),
                uIndexChip: box(face.indexChip),
                uStatusChip: box(face.statusChip),
                uGlyph: box(face.glyph),
                uPortrait: portrait ? 1 : 0,
                uAccent: new THREE.Color(accent),
                uSeed: data.id,
            },
        };
    }, [layout, data, index, count, w, h, portrait]);

    useFrame(({ clock }, delta) => {
        const group = groupRef.current;
        if (!group) {
            return;
        }
        const m = motion.current;
        // A card hidden under the pointer gets no pointer-leave; drop the hover so the cursor resets.
        if (hovered && !(isShown(group) && m.dissolve >= HIT_DISSOLVE)) {
            setHovered(false);
        }
        // Presence drives the card: it forms by dissolve once its branch has arrived; nothing is drawn or hit-tested
        // while fully dissolved.
        const centeredness = centerednessRef.current[index] ?? 1;
        m.dissolve = cardDissolve(presenceRef.current[index] ?? 0);
        group.scale.setScalar(calculateCardScale(centeredness));
        group.visible = visible && m.dissolve > 0.001;
        if (!group.visible) {
            m.focus = 0;
            return;
        }

        const still = reducedMotion.matches;
        const focused = centeredness < FOCUS_WITHIN && m.dissolve > 0.9;
        m.focus = still ? 1 : damp(m.focus, focused ? 1 : 0, DAMPING.FOCUS, delta);
        m.hover = damp(m.hover, hovered ? 1 : 0, DAMPING.HOVER, delta);
        const speed = still ? 0 : clamp(Math.abs(segmentsRef.current.velocity) * GLITCH_GAIN, 0, 1);
        m.glitch = damp(m.glitch, speed, DAMPING.GLITCH, delta);

        const material = materialRef.current;
        if (material) {
            material.uPointer.copy(pointer);
            material.uDissolve = m.dissolve;
            material.uFocus = m.focus > 0.99 ? 1 : m.focus;
            material.uHover = m.hover < 0.01 ? 0 : m.hover;
            material.uGlitch = m.glitch < 0.01 ? 0 : m.glitch;
            material.uTime = still ? 0 : clock.elapsedTime;
        }
        // Text arrives over the second half of the dissolve, when there is a panel behind it.
        const opacity = clamp(m.dissolve * 2 - 1, 0, 1);
        for (const text of textRefs.current.values()) {
            text.fillOpacity = opacity;
        }
    });

    const canPoint = (e) => isShown(e.eventObject) && motion.current.dissolve >= HIT_DISSOLVE;
    const trackPointer = (e) => e.uv && pointer.set(e.uv.x * w, (1 - e.uv.y) * h);

    return (
        <Float
            speed={reducedMotion.matches ? 0 : FLOAT_CONFIG.SPEED}
            rotationIntensity={portrait ? FLOAT_CONFIG.ROTATION_INTENSITY / 3 : FLOAT_CONFIG.ROTATION_INTENSITY}
            floatIntensity={FLOAT_CONFIG.INTENSITY}
        >
            <group ref={groupRef} position={position} rotation={rotation}>
                <mesh
                    onClick={(e) => {
                        if (canPoint(e)) {
                            e.stopPropagation();
                            onNavigate?.(pageKey);
                        }
                    }}
                    onPointerEnter={(e) => {
                        if (canPoint(e)) {
                            e.stopPropagation();
                            trackPointer(e);
                            setHovered(true);
                        }
                    }}
                    onPointerMove={trackPointer}
                    onPointerLeave={() => setHovered(false)}
                >
                    <planeGeometry args={[worldWidth, worldHeight]} />
                    <workCardMaterial
                        ref={materialRef}
                        uTexture={texture}
                        uNoiseTex={noiseTexture}
                        uTextureSize={textureSize}
                        {...uniforms}
                        toneMapped={false}
                    />
                </mesh>

                {/* Text in card pixels: origin at the top-left corner, a hair in front of the plate */}
                <group position={[-worldWidth / 2, worldHeight / 2, 0.012]} scale={1 / unit}>
                    {labels.map(({ key, text, x, y, ...style }) => (
                        <Text
                            key={key}
                            anchorX="left"
                            anchorY="top"
                            {...style}
                            position={[x, -y, 0]}
                            raycast={() => null}
                            ref={(el) => {
                                if (el) {
                                    textRefs.current.set(key, el);
                                } else {
                                    textRefs.current.delete(key);
                                }
                            }}
                        >
                            {text}
                        </Text>
                    ))}
                </group>
            </group>
        </Float>
    );
}
