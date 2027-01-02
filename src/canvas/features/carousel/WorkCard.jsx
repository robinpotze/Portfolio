import { useQuality } from '@app/QualityContext';
import { FLOAT_CONFIG } from '@config/animation.config';
import { Float, Text, useCursor, useTexture } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { getCSSColorRGBA, getCSSVariable } from '@utils/cssUtils';
import { averageLuminance } from '@utils/imageUtils';
import { useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { CARD_HEIGHT, CARD_WIDTH } from './cardGeometry';
import { calculateCardPosition, calculateCardRotation, calculateCardScale, cardDissolve } from './carousel';
import './PixelOverlayMaterial';
import './WorkCardMaterial';

const { damp } = THREE.MathUtils;

// Glass refraction per quality tier (off on low).
const CARD_QUALITY = {
    low: { uRoughness: 0, uRefractPower: 0, uChromaticAberration: 0 },
    medium: { uRoughness: 0.05, uRefractPower: 0.003, uChromaticAberration: 0.4 },
    high: { uRoughness: 0.1, uRefractPower: 0.006, uChromaticAberration: 0.8 },
};
// Smoothing rate of the hover overlay in/out.
const HOVER_DAMPING = 4;

const PLANE_SIZE = new THREE.Vector2(CARD_WIDTH, CARD_HEIGHT);
// A soft dark halo keeps the labels readable on busy banners.
const LABEL = {
    color: getCSSVariable('--c-LGHT') || '#eee',
    anchorX: 'center',
    anchorY: 'middle',
    outlineColor: '#0a0a0a',
    outlineWidth: CARD_HEIGHT * 0.002,
    outlineBlur: CARD_HEIGHT * 0.02,
};
const MONO_FONT = '/assets/fonts/Kode_Mono/static/KodeMono-Regular.ttf';
const TITLE_FONT = '/assets/fonts/Orbitron/static/Orbitron-Medium.ttf';

// A card takes pointer events once it is at least half formed.
const HIT_DISSOLVE = 0.5;

// The skill tags sit back a little behind the title; text opacities are written per frame, so the base lives here.
const OUTLINE_OPACITY = 0.85;

// Text sizes and heights as fractions of the card's height. A phone card is about 170px high, so its labels are larger.
const TYPE = { year: 0.045, yearY: 0.1, title: 0.11, titleY: 0, subtitle: 0.05, tags: 0.034, tagsWidth: 0.8 };
const TYPE_COMPACT = { year: 0.08, yearY: 0.24, title: 0.14, titleY: 0.11, subtitle: 0.08, tags: 0.078, tagsWidth: 0.94 };

// Raycasting ignores `visible`, so a hidden card (or one inside the hidden rig) must not take pointer events.
function isShown(object) {
    for (let o = object; o; o = o.parent) {
        if (!o.visible) {
            return false;
        }
    }
    return true;
}

export default function WorkCard({ item, compact = false, index, visible = true, onNavigate, noiseTexture, centerednessRef, presenceRef }) {
    const groupRef = useRef();
    const cardMaterialRef = useRef();
    const overlayRef = useRef();
    const overlayMaterialRef = useRef();
    const textRefs = useRef([]);
    const tagsRef = useRef();
    const dissolveRef = useRef(0);
    const hoverRef = useRef(0);
    const [hovered, setHovered] = useState(false);
    // Resets the cursor on unmount too: clicking a card navigates away before onPointerLeave can fire.
    useCursor(hovered);
    const { quality } = useQuality();
    const isLowQuality = quality === 'low';

    const type = compact ? TYPE_COMPACT : TYPE;

    const { data, key: pageKey } = item;
    const texture = useTexture(data.banner || '/assets/img/logo/logo.png');
    const textureSize = useMemo(() => new THREE.Vector2(texture.image?.width ?? 1, texture.image?.height ?? 1), [texture]);
    const bannerLuma = useMemo(() => averageLuminance(texture.image), [texture]);
    const tags = (data.skills || []).join('  ·  ').toUpperCase();
    const position = useMemo(() => calculateCardPosition(index), [index]);
    const rotation = useMemo(() => calculateCardRotation(index), [index]);
    const edgeColor = useMemo(() => {
        const { r, g, b } = getCSSColorRGBA('--c-brnd_100');
        return new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
    }, []);

    useFrame(({ clock }, delta) => {
        const group = groupRef.current;
        if (!group) {
            return;
        }
        // A card hidden under the pointer gets no pointer-leave; drop the hover so the cursor resets.
        if (hovered && !(isShown(group) && dissolveRef.current >= HIT_DISSOLVE)) {
            setHovered(false);
        }
        // Presence drives the card: it forms by dissolve once its branch has arrived; nothing is drawn or hit-tested
        // while fully dissolved.
        const centeredness = centerednessRef.current[index] ?? 1;
        const dissolve = cardDissolve(presenceRef.current[index] ?? 0);
        dissolveRef.current = dissolve;
        group.scale.setScalar(calculateCardScale(centeredness));
        group.visible = visible && dissolve > 0.001;
        if (!group.visible) {
            return;
        }
        if (cardMaterialRef.current) {
            cardMaterialRef.current.uDissolve = dissolve;
        }
        for (const text of textRefs.current) {
            if (text) {
                text.fillOpacity = dissolve;
                text.outlineOpacity = dissolve * OUTLINE_OPACITY;
            }
        }
        if (tagsRef.current) {
            tagsRef.current.fillOpacity = dissolve;
            tagsRef.current.outlineOpacity = dissolve * OUTLINE_OPACITY;
        }
        if (overlayRef.current) {
            overlayRef.current.visible = dissolve >= 1;
        }

        hoverRef.current = damp(hoverRef.current, hovered ? 1 : 0, HOVER_DAMPING, delta);
        if (overlayMaterialRef.current) {
            overlayMaterialRef.current.uHover = hoverRef.current;
            overlayMaterialRef.current.uTime = clock.elapsedTime;
        }
    });

    return (
        <Float speed={FLOAT_CONFIG.SPEED} rotationIntensity={FLOAT_CONFIG.ROTATION_INTENSITY} floatIntensity={FLOAT_CONFIG.INTENSITY}>
            <group
                ref={groupRef}
                position={position}
                rotation={rotation}
                onClick={(e) => {
                    if (!isShown(e.eventObject) || dissolveRef.current < HIT_DISSOLVE) {
                        return;
                    }
                    e.stopPropagation();
                    onNavigate?.(pageKey);
                }}
                onPointerEnter={(e) => {
                    if (!isShown(e.eventObject) || dissolveRef.current < HIT_DISSOLVE) {
                        return;
                    }
                    e.stopPropagation();
                    setHovered(true);
                }}
                onPointerLeave={() => setHovered(false)}
            >
                {/* Glass card with banner refracted through it */}
                <mesh>
                    <planeGeometry args={[CARD_WIDTH, CARD_HEIGHT]} />
                    <workCardMaterial
                        ref={cardMaterialRef}
                        uEdgeColor={edgeColor}
                        uTexture={texture}
                        uNoiseTex={noiseTexture}
                        uTextureSize={textureSize}
                        uPlaneSize={PLANE_SIZE}
                        uBannerLuma={bannerLuma}
                        {...CARD_QUALITY[quality]}
                        toneMapped={false}
                    />
                </mesh>

                {/* Pixel hover overlay */}
                {!isLowQuality && (
                    <mesh ref={overlayRef} position={[0, 0, CARD_WIDTH * 0.011]}>
                        <planeGeometry args={[CARD_WIDTH, CARD_HEIGHT]} />
                        <pixelOverlayMaterial ref={overlayMaterialRef} transparent depthWrite={false} />
                    </mesh>
                )}

                {/* Text content */}
                <group position={[0, 0, CARD_WIDTH * 0.012]}>
                    <Text
                        {...LABEL}
                        font={MONO_FONT}
                        fontSize={CARD_HEIGHT * type.year}
                        position={[0, CARD_HEIGHT * type.yearY, 0.1]}
                        ref={(el) => (textRefs.current[0] = el)}
                    >
                        {data?.year?.toString() || ''}
                    </Text>
                    <Text
                        {...LABEL}
                        font={TITLE_FONT}
                        fontSize={CARD_HEIGHT * type.title}
                        position={[0, CARD_HEIGHT * type.titleY, 0.12]}
                        ref={(el) => (textRefs.current[1] = el)}
                    >
                        {data?.title || pageKey}
                    </Text>
                    {data.subtitle && (
                        <Text
                            {...LABEL}
                            font={MONO_FONT}
                            fontSize={CARD_HEIGHT * type.subtitle}
                            position={[0, CARD_HEIGHT * (type.titleY - 0.1 - (type.subtitle - 0.05)), 0.1]}
                            ref={(el) => (textRefs.current[2] = el)}
                        >
                            {data.subtitle.toUpperCase()}
                        </Text>
                    )}
                    <Text
                        {...LABEL}
                        anchorY="top"
                        font={MONO_FONT}
                        fontSize={CARD_HEIGHT * type.tags}
                        maxWidth={CARD_WIDTH * type.tagsWidth}
                        lineHeight={1.5}
                        textAlign="center"
                        position={[0, CARD_HEIGHT * (type.titleY - (data.subtitle ? 0.17 : 0.09) - (type.subtitle - 0.05)), 0.1]}
                        ref={tagsRef}
                    >
                        {tags}
                    </Text>
                </group>
            </group>
        </Float>
    );
}
