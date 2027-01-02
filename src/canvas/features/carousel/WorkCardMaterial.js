import { shaderMaterial } from '@react-three/drei';
import { extend } from '@react-three/fiber';
import * as THREE from 'three';
import { CAROUSEL_CONFIG } from './carousel.config';
import fragShader from './workCard.frag.glsl?raw';
import vertShader from './workCard.vert.glsl?raw';

const WorkCardMaterial = shaderMaterial(
    {
        uTexture: null,
        uNoiseTex: null,
        uTextureSize: new THREE.Vector2(1, 1),
        uSize: new THREE.Vector2(1, 1),
        uPanel: new THREE.Vector4(),
        uImage: new THREE.Vector4(),
        uButton: new THREE.Vector4(),
        uBarcode: new THREE.Vector4(),
        uIndexChip: new THREE.Vector4(),
        uStatusChip: new THREE.Vector4(),
        uGlyph: new THREE.Vector4(),
        uPortrait: 0,
        uAccent: new THREE.Color(),
        uInk: new THREE.Color('#0a0a0a'),
        uSeed: 0,
        uTime: 0,
        uFocus: 0,
        uGlitch: 0,
        uHover: 0,
        uPointer: new THREE.Vector2(),
        uDissolve: 1,
        uCell: CAROUSEL_CONFIG.DISSOLVE.CELL,
        uEdge: CAROUSEL_CONFIG.DISSOLVE.EDGE,
    },
    vertShader,
    fragShader
);

extend({ WorkCardMaterial });

export default WorkCardMaterial;
