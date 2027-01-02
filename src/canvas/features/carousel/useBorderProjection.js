import { useCallback, useRef } from 'react';
import * as THREE from 'three';
import { calculateCardPosition, calculateCardScale } from './carousel';
import { CAROUSEL_CONFIG } from './carousel.config';

// Reusable vectors to avoid allocation per frame
const _cardLocal = new THREE.Vector3();
const _cardWorld = new THREE.Vector3();
const _cornerA = new THREE.Vector3();
const _cornerB = new THREE.Vector3();

export default function useBorderProjection(
    containerRef,
    cameraRef,
    rigRef,
    layoutRef,
    { rawX, rawY, rawW, rawH, springX, springY, springW, springH }
) {
    const initializedRef = useRef(false);
    const frameCountRef = useRef(0);

    // Wait for the rig to have stable world matrices before projecting
    const WARMUP_FRAMES = 3;

    const onCenterednessChange = useCallback(
        (centeredness, bestIndex) => {
            const container = containerRef.current;
            const camera = cameraRef.current;
            const rig = rigRef.current;
            const layout = layoutRef.current;
            if (!container || !camera || !rig || !layout) {
                return;
            }

            // Skip until the scene has had a few frames to settle matrices
            frameCountRef.current++;
            if (frameCountRef.current < WARMUP_FRAMES) {
                return;
            }

            const rect = container.getBoundingClientRect();

            // Ensure matrices reflect the rig rotation and camera position set this frame
            rig.updateWorldMatrix(true, false);
            camera.updateMatrixWorld();

            const localPos = calculateCardPosition(bestIndex);
            const angle = bestIndex * CAROUSEL_CONFIG.ANGLE_STEP;
            const cardScale = calculateCardScale(centeredness);
            const halfW = layout.worldWidth * 0.5 * cardScale;
            const halfH = layout.worldHeight * 0.5 * cardScale;

            // Project card center — localToWorld already includes the parent's scale
            _cardLocal.set(localPos[0], localPos[1], localPos[2]);
            rig.localToWorld(_cardWorld.copy(_cardLocal));

            const projected = _cardWorld.clone().project(camera);
            const screenX = (projected.x * 0.5 + 0.5) * rect.width + rect.left;
            const screenY = (-projected.y * 0.5 + 0.5) * rect.height + rect.top;

            // Project corners accounting for card's Y-rotation on the carousel
            const cosA = Math.cos(angle);
            const sinA = Math.sin(angle);

            _cornerA.set(localPos[0] - cosA * halfW, localPos[1] - halfH, localPos[2] + sinA * halfW);
            rig.localToWorld(_cornerA);
            _cornerA.project(camera);

            _cornerB.set(localPos[0] + cosA * halfW, localPos[1] + halfH, localPos[2] - sinA * halfW);
            rig.localToWorld(_cornerB);
            _cornerB.project(camera);

            const cardScreenW = Math.abs(_cornerB.x - _cornerA.x) * 0.5 * rect.width;
            const cardScreenH = Math.abs(_cornerB.y - _cornerA.y) * 0.5 * rect.height;

            const t = centeredness;
            const vw = globalThis.innerWidth;
            const vh = globalThis.innerHeight;
            const overshoot = 1.5;

            const targetX = screenX + t * (vw / 2 - screenX);
            const targetY = screenY + t * (vh / 2 - screenY);
            const targetW = 100 + cardScreenW + t * (vw * overshoot - cardScreenW);
            const targetH = 100 + cardScreenH + t * (vh * overshoot - cardScreenH);

            if (!initializedRef.current) {
                initializedRef.current = true;
                rawX.jump(targetX);
                rawY.jump(targetY);
                rawW.jump(targetW);
                rawH.jump(targetH);
                // Also jump the springs so they don't animate from initial values
                springX.jump(targetX);
                springY.jump(targetY);
                springW.jump(targetW);
                springH.jump(targetH);
            } else {
                rawX.set(targetX);
                rawY.set(targetY);
                rawW.set(targetW);
                rawH.set(targetH);
            }
        },
        [containerRef, cameraRef, rigRef, layoutRef, rawX, rawY, rawW, rawH, springX, springY, springW, springH]
    );

    return onCenterednessChange;
}
