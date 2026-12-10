import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Rotate3d, Sparkles, MousePointer2, ArrowDownUp } from 'lucide-react';

const MODELS_3D = [
  {
    id: 'aviator-gold',
    name: 'Aurelia 24K Aviator',
    tag: '24K Titanium • Emerald Polarized AR',
    shape: 'aviator',
    construction: 'wire',
    frameColor: 0xd4af37,
    templeTipColor: 0x3b2314, // Tortoise acetate ear tips
    metalness: 0.96,
    roughness: 0.14,
    lensColor: 0x064e3b,
    attenuationColor: 0x10b981,
    lensOpacity: 0.82,
    transmission: 0.35,
    iridescence: 0.65,
    accentHex: '#EAB308',
  },
  {
    id: 'wayfarer-noir',
    name: 'Nocturne Wayfarer',
    tag: 'Milled Piano Acetate • 420nm Blue-Cut',
    shape: 'wayfarer',
    construction: 'acetate',
    frameColor: 0x111113,
    templeTipColor: 0x111113,
    metalness: 0.08,
    roughness: 0.12,
    clearcoat: 1.0,
    lensColor: 0xe0f2fe,
    attenuationColor: 0x38bdf8,
    lensOpacity: 0.28,
    transmission: 0.88,
    iridescence: 0.85,
    accentHex: '#38BDF8',
  },
  {
    id: 'round-platinum',
    name: 'Kinetix Platinum Round',
    tag: 'Japanese Beta-Titanium • Crystal Clear Rx',
    shape: 'round',
    construction: 'wire',
    frameColor: 0xe4e4e7,
    templeTipColor: 0x27272a,
    metalness: 0.98,
    roughness: 0.12,
    lensColor: 0xf8fafc,
    attenuationColor: 0xbae6fd,
    lensOpacity: 0.22,
    transmission: 0.92,
    iridescence: 0.75,
    accentHex: '#E4E4E7',
  },
  {
    id: 'cateye-rose',
    name: 'Velvet Rose Cat-Eye',
    tag: 'Brushed Rose Gold • Plum Gradient UV400',
    shape: 'cateye',
    construction: 'hybrid',
    frameColor: 0xe11d48,
    templeTipColor: 0x4c0519,
    metalness: 0.88,
    roughness: 0.18,
    lensColor: 0x581c87,
    attenuationColor: 0xd946ef,
    lensOpacity: 0.74,
    transmission: 0.42,
    iridescence: 0.6,
    accentHex: '#FB7185',
  },
  {
    id: 'cyber-shield',
    name: 'Aether Cyber Prism',
    tag: 'Forged Carbon-TR90 • Cyan Anti-Glare',
    shape: 'rect',
    construction: 'acetate',
    frameColor: 0x1f2024,
    templeTipColor: 0x0891b2,
    metalness: 0.35,
    roughness: 0.22,
    clearcoat: 0.6,
    lensColor: 0x083344,
    attenuationColor: 0x06b6d4,
    lensOpacity: 0.68,
    transmission: 0.55,
    iridescence: 0.9,
    accentHex: '#22D3EE',
  },
];

function createLensShape(type, scale = 1) {
  const shape = new THREE.Shape();
  if (type === 'round') {
    shape.absarc(0, 0, 0.84 * scale, 0, Math.PI * 2, false);
  } else if (type === 'aviator') {
    shape.moveTo(-0.92 * scale, 0.44 * scale);
    shape.bezierCurveTo(-0.35 * scale, 0.64 * scale, 0.55 * scale, 0.60 * scale, 0.92 * scale, 0.34 * scale);
    shape.bezierCurveTo(1.04 * scale, -0.26 * scale, 0.70 * scale, -0.94 * scale, -0.04 * scale, -0.90 * scale);
    shape.bezierCurveTo(-0.78 * scale, -0.86 * scale, -1.04 * scale, -0.18 * scale, -0.92 * scale, 0.44 * scale);
  } else if (type === 'cateye') {
    shape.moveTo(-1.06 * scale, 0.64 * scale);
    shape.bezierCurveTo(-0.30 * scale, 0.48 * scale, 0.50 * scale, 0.46 * scale, 0.88 * scale, 0.16 * scale);
    shape.bezierCurveTo(0.90 * scale, -0.42 * scale, 0.44 * scale, -0.76 * scale, -0.14 * scale, -0.74 * scale);
    shape.bezierCurveTo(-0.78 * scale, -0.70 * scale, -0.96 * scale, -0.04 * scale, -1.06 * scale, 0.64 * scale);
  } else if (type === 'rect') {
    const w = 0.96 * scale, h = 0.58 * scale, r = 0.14 * scale;
    shape.moveTo(-w + r, h);
    shape.lineTo(w - r, h);
    shape.quadraticCurveTo(w, h, w, h - r);
    shape.lineTo(w, -h + r);
    shape.quadraticCurveTo(w, -h, w - r, -h);
    shape.lineTo(-w + r, -h);
    shape.quadraticCurveTo(-w, -h, -w, -h + r);
    shape.lineTo(-w, h - r);
    shape.quadraticCurveTo(-w, h, -w + r, h);
  } else {
    // Classic Wayfarer silhouette
    shape.moveTo(-0.98 * scale, 0.56 * scale);
    shape.quadraticCurveTo(0, 0.66 * scale, 0.94 * scale, 0.50 * scale);
    shape.bezierCurveTo(0.94 * scale, -0.16 * scale, 0.74 * scale, -0.74 * scale, 0.02 * scale, -0.74 * scale);
    shape.bezierCurveTo(-0.72 * scale, -0.74 * scale, -0.92 * scale, -0.18 * scale, -0.98 * scale, 0.56 * scale);
  }
  return shape;
}

/**
 * Generates a realistic curved meniscus optical lens with thickness & smooth normals
 */
function createCurvedMeniscusLens(shape2D, radiusOfCurvature = 4.2, thickness = 0.045) {
  const extrudeSettings = {
    depth: thickness,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.008,
    bevelThickness: 0.008,
    curveSegments: 36,
  };

  const geo = new THREE.ExtrudeGeometry(shape2D, extrudeSettings);
  geo.center();

  // Bend vertices onto a spherical meniscus dome so reflections curve realistically
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const r2 = v.x * v.x + v.y * v.y;
    const zCurve = Math.sqrt(Math.max(0, radiusOfCurvature * radiusOfCurvature - r2)) - radiusOfCurvature;
    pos.setZ(i, v.z + zCurve * 0.85);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds sculpted acetate rim with beveled outer profile & lens cutout
 */
function createAcetateRim(shapeType, side) {
  const outerShape = createLensShape(shapeType, 1.13);
  const innerHole = createLensShape(shapeType, 0.985);

  // Mirror points if right side
  const mirrorPts = (pts) => pts.map((p) => new THREE.Vector2(side === 1 ? -p.x : p.x, p.y));

  const rimShape = new THREE.Shape(mirrorPts(outerShape.getSpacedPoints(80)));
  // Add subtle cat-eye / wayfarer upper-outer horn flare
  const holePath = new THREE.Path(mirrorPts(innerHole.getSpacedPoints(80)));
  rimShape.holes.push(holePath);

  const geo = new THREE.ExtrudeGeometry(rimShape, {
    depth: 0.11,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.024,
    bevelThickness: 0.024,
    curveSegments: 40,
  });
  geo.center();

  // Match slight wrap curvature of the lens
  const pos = geo.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const r2 = v.x * v.x + v.y * v.y;
    const zCurve = Math.sqrt(Math.max(0, 4.4 * 4.4 - r2)) - 4.4;
    pos.setZ(i, v.z + zCurve * 0.78);
  }
  geo.computeVertexNormals();
  return geo;
}

function buildEyewearGroup(config) {
  const group = new THREE.Group();
  const isAcetate = config.construction === 'acetate';
  const isHybrid = config.construction === 'hybrid';

  // Primary Frame Material (Polished Acetate or Brushed/Mirror Precious Metal)
  const frameMat = new THREE.MeshPhysicalMaterial({
    color: config.frameColor,
    metalness: config.metalness,
    roughness: config.roughness,
    clearcoat: config.clearcoat ?? (isAcetate ? 1.0 : 0.25),
    clearcoatRoughness: 0.06,
    reflectivity: 1.0,
  });

  // Secondary Hardware Material (Chrome/Gold Hinges, Core Wire & Nose Pad Arms)
  const hardwareMat = new THREE.MeshStandardMaterial({
    color: isAcetate ? 0xd4d4d8 : config.frameColor,
    metalness: 0.96,
    roughness: 0.14,
  });

  // Temple Ear-Sock Acetate Material
  const tipMat = new THREE.MeshPhysicalMaterial({
    color: config.templeTipColor,
    metalness: 0.05,
    roughness: 0.18,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
  });

  // Optical Grade Curved Glass/Polycarbonate Lens with Anti-Reflective Iridescence
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: config.lensColor,
    attenuationColor: new THREE.Color(config.attenuationColor),
    attenuationDistance: 0.45,
    metalness: 0.04,
    roughness: 0.03,
    transmission: config.transmission,
    transparent: true,
    opacity: config.lensOpacity,
    ior: 1.59,
    thickness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    iridescence: config.iridescence,
    iridescenceIOR: 1.38,
    iridescenceThicknessRange: [180, 420],
    reflectivity: 1.0,
    side: THREE.DoubleSide,
  });

  // Medical-Grade Silicone Nose Pad Material
  const padMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.22,
    transmission: 0.82,
    transparent: true,
    opacity: 0.72,
    ior: 1.43,
    thickness: 0.12,
  });

  const baseShape = createLensShape(config.shape, 1.0);
  const points2D = baseShape.getSpacedPoints(88);

  [-1, 1].forEach((side) => {
    const lensAssembly = new THREE.Group();
    const xOffset = side * 1.22;

    // 1. Mirrored 2D contour for this eye
    const mirroredPts = points2D.map(
      (p) => new THREE.Vector2(side === 1 ? -p.x : p.x, p.y)
    );
    const mirroredShape = new THREE.Shape(mirroredPts);

    // 2. Curved Meniscus Optical Lens
    const curvedLensGeo = createCurvedMeniscusLens(mirroredShape, 4.1, 0.042);
    const lensMesh = new THREE.Mesh(curvedLensGeo, lensMat);
    lensMesh.position.z = 0.015;
    lensAssembly.add(lensMesh);

    // 3. Rim Construction (Sculpted Beveled Acetate vs Precision Grooved Metal Wire)
    if (isAcetate || isHybrid) {
      const acetateGeo = createAcetateRim(config.shape, side);
      const acetateMesh = new THREE.Mesh(acetateGeo, frameMat);
      lensAssembly.add(acetateMesh);

      // Decorative double metallic front pins/rivets on outer temple lug
      [-0.045, 0.045].forEach((dy) => {
        const rivet = new THREE.Mesh(
          new THREE.CylinderGeometry(0.018, 0.018, 0.02, 12),
          hardwareMat
        );
        rivet.rotation.x = Math.PI / 2;
        rivet.position.set(side * 0.96, 0.42 + dy, 0.062);
        lensAssembly.add(rivet);
      });
    } else {
      // Precision beveled metal eyewire following the meniscus curve
      const curvePts = mirroredPts.map((p) => {
        const r2 = p.x * p.x + p.y * p.y;
        const zCurve = Math.sqrt(Math.max(0, 4.1 * 4.1 - r2)) - 4.1;
        return new THREE.Vector3(p.x, p.y, zCurve * 0.85 + 0.012);
      });
      const closedCurve = new THREE.CatmullRomCurve3(curvePts, true);
      const rimGeo = new THREE.TubeGeometry(closedCurve, 100, 0.046, 16, true);
      const rimMesh = new THREE.Mesh(rimGeo, frameMat);
      lensAssembly.add(rimMesh);
    }

    // Wrap-around facial tilt (panoramic angle + slight pantoscopic tilt)
    lensAssembly.position.set(xOffset, 0, 0);
    lensAssembly.rotation.y = side * -0.11;
    lensAssembly.rotation.x = 0.045;
    group.add(lensAssembly);

    // 4. Endpiece Lug & 3-Barrel Metallic Hinge Assembly
    const lugX = side * 2.24;
    const lugY = config.shape === 'cateye' ? 0.48 : 0.34;
    const lugZ = -0.10;

    const endpiece = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.13, 0.14),
      frameMat
    );
    endpiece.position.set(lugX, lugY, lugZ);
    group.add(endpiece);

    // 3 stacked hinge barrels + central screw pin
    for (let b = -1; b <= 1; b++) {
      const barrel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.032, 0.034, 14),
        hardwareMat
      );
      barrel.position.set(side * 2.28, lugY + b * 0.036, lugZ - 0.08);
      group.add(barrel);
    }

    // 5. Tapered Sculpted Temple Arm (thick at hinge, slim mid-shaft)
    const templeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 2.29, lugY, lugZ - 0.09),
      new THREE.Vector3(side * 2.34, lugY - 0.01, -1.15),
      new THREE.Vector3(side * 2.31, lugY - 0.04, -2.15),
      new THREE.Vector3(side * 2.24, lugY - 0.12, -2.72),
    ]);
    const templeGeo = new THREE.TubeGeometry(templeCurve, 48, 0.046, 12, false);
    // Taper temple thickness along its length
    const tPos = templeGeo.attributes.position;
    for (let i = 0; i < tPos.count; i++) {
      const z = tPos.getZ(i);
      const tNorm = Math.min(1, Math.max(0, (-z - 0.15) / 2.6));
      const scaleY = 1.45 - tNorm * 0.65;
      const centerY = lugY - tNorm * 0.08;
      tPos.setY(i, centerY + (tPos.getY(i) - centerY) * scaleY);
    }
    templeGeo.computeVertexNormals();
    group.add(new THREE.Mesh(templeGeo, frameMat));

    // 6. Contoured Acetate / Silicone Ear Sock (Temple Tip curving behind ear)
    const earSockCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 2.24, lugY - 0.12, -2.70),
      new THREE.Vector3(side * 2.18, lugY - 0.34, -3.08),
      new THREE.Vector3(side * 2.09, lugY - 0.68, -3.34),
    ]);
    const earSockGeo = new THREE.TubeGeometry(earSockCurve, 28, 0.054, 12, false);
    group.add(new THREE.Mesh(earSockGeo, tipMat));

    // 7. Gooseneck Wire Pad Arm + Ergonomic Teardrop Nose Pad
    if (!isAcetate) {
      const armCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.36, 0.12, -0.02),
        new THREE.Vector3(side * 0.31, 0.04, -0.14),
        new THREE.Vector3(side * 0.25, -0.02, -0.18),
      ]);
      const armGeo = new THREE.TubeGeometry(armCurve, 16, 0.015, 8, false);
      group.add(new THREE.Mesh(armGeo, hardwareMat));
    }

    const padGeo = new THREE.CapsuleGeometry(0.052, 0.13, 8, 14);
    padGeo.scale(0.65, 1.0, 1.15);
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.position.set(side * 0.25, -0.02, -0.19);
    pad.rotation.set(0.18, side * -0.35, side * 0.24);
    group.add(pad);
  });

  // 8. Anatomically Sculpted Nose Bridge (Keyhole for Acetate, Saddle Arch for Wire)
  if (isAcetate) {
    const bridgeShape = new THREE.Shape();
    bridgeShape.moveTo(-0.36, 0.34);
    bridgeShape.quadraticCurveTo(0, 0.40, 0.36, 0.34);
    bridgeShape.lineTo(0.32, 0.14);
    bridgeShape.quadraticCurveTo(0.16, 0.24, 0.11, 0.08);
    bridgeShape.quadraticCurveTo(0, 0.14, -0.11, 0.08);
    bridgeShape.quadraticCurveTo(-0.16, 0.24, -0.32, 0.14);
    bridgeShape.closePath();

    const bridgeGeo = new THREE.ExtrudeGeometry(bridgeShape, {
      depth: 0.10,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.02,
      bevelThickness: 0.02,
    });
    bridgeGeo.center();
    const bridgeMesh = new THREE.Mesh(bridgeGeo, frameMat);
    bridgeMesh.position.set(0, 0.24, 0.04);
    group.add(bridgeMesh);
  } else {
    const bridgeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.36, 0.22, 0.02),
      new THREE.Vector3(-0.18, 0.33, 0.09),
      new THREE.Vector3(0, 0.36, 0.11),
      new THREE.Vector3(0.18, 0.33, 0.09),
      new THREE.Vector3(0.36, 0.22, 0.02),
    ]);
    const bridgeGeo = new THREE.TubeGeometry(bridgeCurve, 32, 0.044, 14, false);
    group.add(new THREE.Mesh(bridgeGeo, frameMat));
  }

  // 9. Double Brow Bar for Aviator
  if (config.shape === 'aviator') {
    const topBarCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.68, 0.54, 0.01),
      new THREE.Vector3(0, 0.61, 0.07),
      new THREE.Vector3(0.68, 0.54, 0.01),
    ]);
    const topBarGeo = new THREE.TubeGeometry(topBarCurve, 32, 0.036, 12, false);
    group.add(new THREE.Mesh(topBarGeo, frameMat));
  }

  // Center pivot on optical mass center
  group.position.set(0, 0.08, 0.72);
  return group;
}

/**
 * Generates a soft studio contact shadow texture on a plane below the eyewear
 */
function createContactShadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(256, 128, 12, 256, 128, 230);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
  grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.25)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export default function Hero3DGlasses() {
  const mountRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [scrollDeg, setScrollDeg] = useState(0);

  const mouseRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0, rotY: 0, rotX: 0 });
  const scrollRef = useRef(0);
  const eyewearRef = useRef(null);
  const sceneRef = useRef(null);

  const activeModel = MODELS_3D[activeIdx];

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      34,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(0, 0.28, 7.1);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);

    // High-contrast Studio Softbox Environment for realistic lens & metal reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    // Add crisp overhead and side studio light strips inside the environment scene
    const stripMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(4.5, 4.4, 4.2) });
    const topSoftbox = new THREE.Mesh(new THREE.BoxGeometry(10, 0.2, 3), stripMat);
    topSoftbox.position.set(0, 8, 3);
    roomEnv.add(topSoftbox);

    const sideSoftbox = new THREE.Mesh(
      new THREE.BoxGeometry(0.25, 6, 4),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 3.2, 4.0) })
    );
    sideSoftbox.position.set(-7, 2, 4);
    roomEnv.add(sideSoftbox);

    scene.environment = pmremGenerator.fromScene(roomEnv, 0.03).texture;

    // Studio 3-Point Lighting
    const ambient = new THREE.AmbientLight(0xffffff, 0.35);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff8eb, 2.2);
    keyLight.position.set(4.5, 6, 5.5);
    scene.add(keyLight);

    const cursorLight = new THREE.PointLight(0xfff1d6, 2.8, 18);
    cursorLight.position.set(0, 2, 4.5);
    scene.add(cursorLight);

    const rimLight = new THREE.PointLight(0x7dd3fc, 2.0, 18);
    rimLight.position.set(-4.5, -1.5, -3.5);
    scene.add(rimLight);

    // Grounded Contact Shadow beneath floating eyewear
    const shadowGeo = new THREE.PlaneGeometry(5.6, 2.8);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: createContactShadowTexture(),
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
    });
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, -1.45, -0.4);
    scene.add(contactShadow);

    // Subtle Optical Dust Motes
    const particleGeo = new THREE.BufferGeometry();
    const pCount = 65;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 9.5;
      pPos[i * 3 + 1] = (Math.random() - 0.5) * 5.5;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 5.5;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xfef08a,
      size: 0.032,
      transparent: true,
      opacity: 0.45,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Initial 3D Eyewear
    const initialGroup = buildEyewearGroup(MODELS_3D[0]);
    eyewearRef.current = initialGroup;
    scene.add(initialGroup);

    const onWindowMouseMove = (e) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const onWindowScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, window.scrollY / Math.min(maxScroll, 1400)));
      scrollRef.current = progress;
      setScrollDeg(Math.round(progress * 360));
    };

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };

    window.addEventListener('mousemove', onWindowMouseMove);
    window.addEventListener('scroll', onWindowScroll, { passive: true });
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let animId;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();
      const s = scrollRef.current;

      if (eyewearRef.current) {
        const targetRotY =
          Math.sin(t * 0.5) * 0.2 +
          mouseRef.current.x * 0.65 +
          s * Math.PI * 1.85 +
          dragRef.current.rotY;

        const targetRotX =
          Math.cos(t * 0.42) * 0.07 -
          mouseRef.current.y * 0.35 +
          Math.sin(s * Math.PI) * 0.32 +
          dragRef.current.rotX;

        const floatY = Math.sin(t * 1.15) * 0.09;
        const targetPosY = 0.08 + floatY - s * 0.22;
        const targetZoom = 7.1 - Math.sin(s * Math.PI) * 0.9;

        eyewearRef.current.rotation.y += (targetRotY - eyewearRef.current.rotation.y) * 0.08;
        eyewearRef.current.rotation.x += (targetRotX - eyewearRef.current.rotation.x) * 0.08;
        eyewearRef.current.position.y += (targetPosY - eyewearRef.current.position.y) * 0.08;
        camera.position.z += (targetZoom - camera.position.z) * 0.07;

        // Subtle shadow breathing synced with vertical float
        const shadowScale = 1 - floatY * 0.5;
        contactShadow.scale.set(shadowScale, shadowScale, 1);
        contactShadow.material.opacity = 0.68 - floatY * 0.8;
      }

      cursorLight.position.x = mouseRef.current.x * 5.2;
      cursorLight.position.y = mouseRef.current.y * 3.2 + 1.6;

      particles.rotation.y = t * 0.03 + s * 0.6;
      particles.rotation.x = mouseRef.current.y * 0.12;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onWindowMouseMove);
      window.removeEventListener('scroll', onWindowScroll);
      window.removeEventListener('resize', onResize);
      pmremGenerator.dispose();
      roomEnv.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    if (eyewearRef.current) {
      const prevRotY = eyewearRef.current.rotation.y;
      const prevRotX = eyewearRef.current.rotation.x;
      scene.remove(eyewearRef.current);
      const nextGroup = buildEyewearGroup(MODELS_3D[activeIdx]);
      nextGroup.rotation.y = prevRotY;
      nextGroup.rotation.x = prevRotX;
      eyewearRef.current = nextGroup;
      scene.add(nextGroup);
    }
  }, [activeIdx]);

  const handlePointerDown = (e) => {
    dragRef.current.active = true;
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
  };
  const handlePointerMove = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.lastX;
    const dy = e.clientY - dragRef.current.lastY;
    dragRef.current.rotY += dx * 0.012;
    dragRef.current.rotX = Math.max(-0.8, Math.min(0.8, dragRef.current.rotX + dy * 0.008));
    dragRef.current.lastX = e.clientX;
    dragRef.current.lastY = e.clientY;
  };
  const handlePointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <div className="relative flex flex-col items-center">
      {/* Ambient Radial Halo */}
      <div
        style={{
          background: `radial-gradient(circle, ${activeModel.accentHex}33 0%, rgba(9,9,11,0) 70%)`,
        }}
        className="pointer-events-none absolute -inset-8 rounded-full blur-3xl transition-all duration-700"
      />

      {/* Interactive WebGL 3D Canvas Stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="relative h-[370px] w-full cursor-grab overflow-hidden rounded-[2rem] border border-white/15 bg-gradient-to-b from-white/[0.06] via-[#101015]/80 to-[#08080A] shadow-[0_30px_90px_rgba(0,0,0,0.9)] backdrop-blur-xl active:cursor-grabbing sm:h-[440px]"
      >
       
        <div className="pointer-events-none absolute left-4 right-4 top-4 z-10 flex flex-wrap items-center justify-between gap-2">
          
          
        </div>

        {/* Three.js Canvas Mount */}
        <div ref={mountRef} className="h-full w-full" />

        {/* Bottom Glassmorphic Model Spec Bar */}
        
      </div>

      {/* 3D Sculptural Model Switcher */}
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {MODELS_3D.map((m, idx) => (
          <button
            key={m.id}
            type="button"
            onClick={() => {
              dragRef.current.rotY = 0;
              dragRef.current.rotX = 0;
              setActiveIdx(idx);
            }}
            className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
              activeIdx === idx
                ? 'bg-amber-400 text-black shadow-lg shadow-amber-400/25'
                : 'border border-white/10 bg-white/5 text-zinc-300 hover:border-amber-400/40 hover:bg-white/10'
            }`}
          >
            <Sparkles className="h-3 w-3" />
            {m.name.split(' ')[0]}
          </button>
        ))}
      </div>
    </div>
  );
}