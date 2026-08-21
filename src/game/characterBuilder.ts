import * as THREE from 'three';
import { AvatarConfig } from '../types';

export interface CharacterMesh {
  root: THREE.Group;
  head: THREE.Mesh;
  torso: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  headPivot: THREE.Group;
  accessoriesGroup: THREE.Group;
  auraGroup: THREE.Group;
  auraParticles: THREE.Points | null;
  updateAnimation: (time: number, isMoving: boolean, isGrounded: boolean, emote?: string) => void;
  updateConfig: (config: AvatarConfig) => void;
  cleanup: () => void;
}

// Generate dynamic canvas face texture
function createFaceTexture(faceType: string, baseColorHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Base head color fill
  ctx.fillStyle = baseColorHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#111827';
  ctx.fillStyle = '#111827';

  if (faceType === 'cool') {
    // Cool black sunglasses
    ctx.fillStyle = '#0f172a';
    // Sunglasses frame
    ctx.beginPath();
    ctx.roundRect(40, 75, 75, 45, 8);
    ctx.roundRect(141, 75, 75, 45, 8);
    ctx.fill();
    // Bridge & arms
    ctx.beginPath();
    ctx.moveTo(115, 88);
    ctx.lineTo(141, 88);
    ctx.moveTo(40, 88);
    ctx.lineTo(20, 80);
    ctx.moveTo(216, 88);
    ctx.lineTo(236, 80);
    ctx.stroke();
    // Lens reflection
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(50, 82);
    ctx.lineTo(75, 110);
    ctx.moveTo(151, 82);
    ctx.lineTo(176, 110);
    ctx.stroke();
    // Smug mouth
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.arc(135, 150, 40, 0.2, Math.PI * 0.75, false);
    ctx.stroke();
  } else if (faceType === 'mischief') {
    // Mischievous arched brows & wink
    ctx.lineWidth = 8;
    // Left eye (open slit)
    ctx.beginPath();
    ctx.arc(80, 95, 18, Math.PI * 0.9, Math.PI * 2.1);
    ctx.fill();
    // Right eye (wink)
    ctx.beginPath();
    ctx.arc(176, 95, 20, 0.2, Math.PI * 0.8, false);
    ctx.stroke();
    // Big smirk
    ctx.beginPath();
    ctx.moveTo(70, 160);
    ctx.quadraticCurveTo(140, 200, 200, 140);
    ctx.stroke();
    // Little fang
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(170, 158);
    ctx.lineTo(182, 172);
    ctx.lineTo(188, 153);
    ctx.fill();
  } else if (faceType === 'beast') {
    // Angry glowing red eyes
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(60, 80);
    ctx.lineTo(110, 100);
    ctx.lineTo(65, 115);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(196, 80);
    ctx.lineTo(146, 100);
    ctx.lineTo(191, 115);
    ctx.closePath();
    ctx.fill();

    // Angry frown / teeth
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(80, 170);
    ctx.lineTo(128, 150);
    ctx.lineTo(176, 170);
    ctx.stroke();
  } else if (faceType === 'cyborg') {
    // Left eye normal, right eye neon target visor
    ctx.beginPath();
    ctx.arc(80, 95, 12, 0, Math.PI * 2);
    ctx.fill();

    // Cyborg eye
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(176, 95, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#022c22';
    ctx.beginPath();
    ctx.arc(176, 95, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(176, 95, 34, 0, Math.PI * 2);
    ctx.stroke();

    // Robot mouth grid
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(80, 160);
    ctx.lineTo(176, 160);
    ctx.stroke();
    for (let x = 95; x <= 165; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 150);
      ctx.lineTo(x, 170);
      ctx.stroke();
    }
  } else if (faceType === 'anime') {
    // Big anime sparkle eyes
    ctx.fillStyle = '#a855f7';
    ctx.beginPath();
    ctx.ellipse(80, 95, 24, 34, 0, 0, Math.PI * 2);
    ctx.ellipse(176, 95, 24, 34, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sparkle highlights
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(72, 82, 10, 0, Math.PI * 2);
    ctx.arc(88, 108, 5, 0, Math.PI * 2);
    ctx.arc(168, 82, 10, 0, Math.PI * 2);
    ctx.arc(184, 108, 5, 0, Math.PI * 2);
    ctx.fill();

    // Cute blush
    ctx.fillStyle = 'rgba(244, 114, 182, 0.45)';
    ctx.beginPath();
    ctx.ellipse(60, 130, 20, 10, 0, 0, Math.PI * 2);
    ctx.ellipse(196, 130, 20, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cute cat mouth :3
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(114, 155, 14, 0, Math.PI, false);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(142, 155, 14, 0, Math.PI, false);
    ctx.stroke();
  } else {
    // Classic Roblox default smile (:D)
    // Eyes: simple clean vertical ovals
    ctx.beginPath();
    ctx.ellipse(78, 92, 11, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(178, 92, 11, 15, 0, 0, Math.PI * 2);
    ctx.fill();

    // Iconic big happy smile
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(128, 130, 52, 0.18 * Math.PI, 0.82 * Math.PI, false);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

// Generate dynamic torso shirt texture
function createShirtTexture(pattern: string, baseColorHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseColorHex;
  ctx.fillRect(0, 0, 256, 256);

  if (pattern === 'guest_logo') {
    // Classic ROBLOX "R" / Guest Logo
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 110px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('R', 128, 115);

    ctx.fillStyle = '#ef4444';
    ctx.fillRect(50, 180, 156, 16);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(50, 200, 156, 12);
  } else if (pattern === 'tuxedo') {
    // White shirt triangle
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(80, 0);
    ctx.lineTo(176, 0);
    ctx.lineTo(128, 160);
    ctx.closePath();
    ctx.fill();

    // Red Bowtie
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(105, 30);
    ctx.lineTo(151, 30);
    ctx.lineTo(128, 48);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(105, 66);
    ctx.lineTo(151, 66);
    ctx.lineTo(128, 48);
    ctx.closePath();
    ctx.fill();

    // Tuxedo lapels & buttons
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(70, 0);
    ctx.lineTo(128, 170);
    ctx.lineTo(186, 0);
    ctx.stroke();

    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(128, 90, 5, 0, Math.PI * 2);
    ctx.arc(128, 125, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (pattern === 'hoodie') {
    // Hoodie zipper & strings
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(128, 30);
    ctx.lineTo(128, 256);
    ctx.stroke();

    // Hoodie pocket
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.roundRect(50, 150, 156, 75, 12);
    ctx.fill();

    // Neon stripes
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(20, 70);
    ctx.lineTo(236, 70);
    ctx.moveTo(20, 95);
    ctx.lineTo(236, 95);
    ctx.stroke();
  } else if (pattern === 'flames') {
    // Animated fiery gradient background
    const grad = ctx.createLinearGradient(0, 256, 0, 100);
    grad.addColorStop(0, '#ea580c');
    grad.addColorStop(0.5, '#f59e0b');
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 256);
    for (let x = 0; x <= 256; x += 32) {
      const h = 100 + Math.sin(x * 0.1) * 40;
      ctx.lineTo(x, h);
    }
    ctx.lineTo(256, 256);
    ctx.closePath();
    ctx.fill();

    // Dragon crest symbol
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(128, 70, 30, 0, Math.PI * 2);
    ctx.stroke();
  } else if (pattern === 'camo') {
    // Military Camouflage patches
    ctx.fillStyle = '#365314';
    ctx.beginPath();
    ctx.ellipse(60, 60, 40, 25, 0.4, 0, Math.PI * 2);
    ctx.ellipse(190, 140, 50, 30, -0.3, 0, Math.PI * 2);
    ctx.ellipse(80, 190, 45, 20, 0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.ellipse(140, 70, 35, 20, -0.5, 0, Math.PI * 2);
    ctx.ellipse(50, 140, 30, 15, 0.6, 0, Math.PI * 2);
    ctx.ellipse(170, 210, 40, 25, 0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function buildCharacter(config: AvatarConfig): CharacterMesh {
  const root = new THREE.Group();
  root.name = 'RobloxCharacter';

  // Standard classic Roblox proportions:
  // Head: 1.25x1.25x1.25, Stud on top
  // Torso: 2.0x2.0x1.0
  // Arms: 1.0x2.0x1.0
  // Legs: 1.0x2.0x1.0
  // Total Height: ~5.0 units

  // MATERIALS
  const headColor = new THREE.Color(config.bodyColors.head);
  const torsoColor = new THREE.Color(config.bodyColors.torso);
  const leftArmColor = new THREE.Color(config.bodyColors.leftArm);
  const rightArmColor = new THREE.Color(config.bodyColors.rightArm);
  const leftLegColor = new THREE.Color(config.bodyColors.leftLeg);
  const rightLegColor = new THREE.Color(config.bodyColors.rightLeg);

  const headFaceTex = createFaceTexture(config.face, config.bodyColors.head);
  const torsoShirtTex = createShirtTexture(config.shirtPattern, config.bodyColors.torso);

  // Materials array for head: [right, left, top, bottom, front, back]
  const headBaseMat = new THREE.MeshStandardMaterial({ color: headColor, roughness: 0.35, metalness: 0.05 });
  const headFrontMat = new THREE.MeshStandardMaterial({ map: headFaceTex, roughness: 0.35, metalness: 0.05 });
  const headMaterials = [headBaseMat, headBaseMat, headBaseMat, headBaseMat, headFrontMat, headBaseMat];

  // Materials array for torso: [right, left, top, bottom, front, back]
  const torsoBaseMat = new THREE.MeshStandardMaterial({ color: torsoColor, roughness: 0.4, metalness: 0.05 });
  const torsoFrontMat = new THREE.MeshStandardMaterial({ map: torsoShirtTex, roughness: 0.4, metalness: 0.05 });
  const torsoMaterials = [torsoBaseMat, torsoBaseMat, torsoBaseMat, torsoBaseMat, torsoFrontMat, torsoBaseMat];

  const leftArmMat = new THREE.MeshStandardMaterial({ color: leftArmColor, roughness: 0.4 });
  const rightArmMat = new THREE.MeshStandardMaterial({ color: rightArmColor, roughness: 0.4 });
  const leftLegMat = new THREE.MeshStandardMaterial({ color: leftLegColor, roughness: 0.4 });
  const rightLegMat = new THREE.MeshStandardMaterial({ color: rightLegColor, roughness: 0.4 });

  // TORSO
  const torsoGeo = new THREE.BoxGeometry(2.0, 2.0, 1.0);
  const torso = new THREE.Mesh(torsoGeo, torsoMaterials);
  torso.castShadow = true;
  torso.receiveShadow = true;
  torso.position.y = 3.0;
  root.add(torso);

  // HEAD & STUD
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.0, 0); // attached to top of torso
  torso.add(headPivot);

  const headGeo = new THREE.BoxGeometry(1.25, 1.25, 1.25);
  const head = new THREE.Mesh(headGeo, headMaterials);
  head.position.y = 0.625;
  head.castShadow = true;
  headPivot.add(head);

  // Classic Roblox Stud on top of Head
  const studGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.2, 16);
  const studMat = new THREE.MeshStandardMaterial({ color: headColor, roughness: 0.35 });
  const headStud = new THREE.Mesh(studGeo, studMat);
  headStud.position.y = 0.725;
  head.add(headStud);

  // LEFT ARM & PIVOT (Shoulder joint)
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(1.5, 1.0, 0); // Shoulder socket
  torso.add(leftArmPivot);

  const armGeo = new THREE.BoxGeometry(1.0, 2.0, 1.0);
  const leftArm = new THREE.Mesh(armGeo, leftArmMat);
  leftArm.position.y = -1.0;
  leftArm.castShadow = true;
  leftArmPivot.add(leftArm);

  // RIGHT ARM & PIVOT
  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(-1.5, 1.0, 0);
  torso.add(rightArmPivot);

  const rightArm = new THREE.Mesh(armGeo, rightArmMat);
  rightArm.position.y = -1.0;
  rightArm.castShadow = true;
  rightArmPivot.add(rightArm);

  // LEFT LEG & PIVOT (Hip joint)
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(0.5, -1.0, 0); // Hip socket
  torso.add(leftLegPivot);

  const legGeo = new THREE.BoxGeometry(1.0, 2.0, 1.0);
  const leftLeg = new THREE.Mesh(legGeo, leftLegMat);
  leftLeg.position.y = -1.0;
  leftLeg.castShadow = true;
  leftLegPivot.add(leftLeg);

  // RIGHT LEG & PIVOT
  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(-0.5, -1.0, 0);
  torso.add(rightLegPivot);

  const rightLeg = new THREE.Mesh(legGeo, rightLegMat);
  rightLeg.position.y = -1.0;
  rightLeg.castShadow = true;
  rightLegPivot.add(rightLeg);

  // ACCESSORIES & HAT GROUP
  const accessoriesGroup = new THREE.Group();
  head.add(accessoriesGroup);

  const backAccessoriesGroup = new THREE.Group();
  torso.add(backAccessoriesGroup);

  // AURA GROUP
  const auraGroup = new THREE.Group();
  root.add(auraGroup);
  let auraParticles: THREE.Points | null = null;

  // Function to attach hats & accessories based on config
  function rebuildAccessories(cfg: AvatarConfig) {
    // Clear existing
    while (accessoriesGroup.children.length > 0) {
      accessoriesGroup.remove(accessoriesGroup.children[0]);
    }
    while (backAccessoriesGroup.children.length > 0) {
      backAccessoriesGroup.remove(backAccessoriesGroup.children[0]);
    }
    while (auraGroup.children.length > 0) {
      auraGroup.remove(auraGroup.children[0]);
    }

    // 1. HATS
    if (cfg.hat === 'hat_valkyrie') {
      const valkGroup = new THREE.Group();
      // Winged sides
      const wingGeo = new THREE.ConeGeometry(0.35, 1.2, 4);
      const wingMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5, metalness: 0.8, roughness: 0.2 });
      const leftW = new THREE.Mesh(wingGeo, wingMat);
      leftW.position.set(0.7, 0.4, 0);
      leftW.rotation.z = -0.5;
      leftW.rotation.y = 0.3;
      const rightW = new THREE.Mesh(wingGeo, wingMat);
      rightW.position.set(-0.7, 0.4, 0);
      rightW.rotation.z = 0.5;
      rightW.rotation.y = -0.3;
      valkGroup.add(leftW, rightW);
      // Forehead gem
      const gemGeo = new THREE.OctahedronGeometry(0.25);
      const gemMat = new THREE.MeshStandardMaterial({ color: 0x67e8f9, emissive: 0x38bdf8, emissiveIntensity: 0.8 });
      const gem = new THREE.Mesh(gemGeo, gemMat);
      gem.position.set(0, 0.4, 0.65);
      valkGroup.add(gem);
      accessoriesGroup.add(valkGroup);
    } else if (cfg.hat === 'hat_dominus') {
      const domGroup = new THREE.Group();
      // Dominus Hood shell
      const hoodGeo = new THREE.BoxGeometry(1.45, 1.45, 1.45);
      const hoodMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.7 });
      const hood = new THREE.Mesh(hoodGeo, hoodMat);
      hood.position.set(0, 0.05, -0.05);
      domGroup.add(hood);
      // Golden side feathers / horns
      const featherGeo = new THREE.ConeGeometry(0.25, 0.9, 5);
      const featherMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.1 });
      const leftF = new THREE.Mesh(featherGeo, featherMat);
      leftF.position.set(0.85, 0.3, 0);
      leftF.rotation.z = -0.7;
      const rightF = new THREE.Mesh(featherGeo, featherMat);
      rightF.position.set(-0.85, 0.3, 0);
      rightF.rotation.z = 0.7;
      domGroup.add(leftF, rightF);
      // Glowing void face shadow
      const voidFace = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), new THREE.MeshBasicMaterial({ color: 0x000000 }));
      voidFace.position.set(0, 0, 0.65);
      domGroup.add(voidFace);
      accessoriesGroup.add(domGroup);
    } else if (cfg.hat === 'hat_tophat') {
      const topGroup = new THREE.Group();
      // Brim
      const brimGeo = new THREE.CylinderGeometry(1.1, 1.1, 0.08, 20);
      const hatMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.3 });
      const brim = new THREE.Mesh(brimGeo, hatMat);
      brim.position.y = 0.68;
      topGroup.add(brim);
      // Crown
      const crownGeo = new THREE.CylinderGeometry(0.8, 0.8, 1.1, 20);
      const crown = new THREE.Mesh(crownGeo, hatMat);
      crown.position.y = 1.25;
      topGroup.add(crown);
      // Gold ribbon
      const ribGeo = new THREE.CylinderGeometry(0.82, 0.82, 0.18, 20);
      const ribMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8, roughness: 0.2 });
      const ribbon = new THREE.Mesh(ribGeo, ribMat);
      ribbon.position.y = 0.8;
      topGroup.add(ribbon);
      accessoriesGroup.add(topGroup);
    } else if (cfg.hat === 'hat_headphones') {
      const headGroup = new THREE.Group();
      // Band
      const bandGeo = new THREE.TorusGeometry(0.72, 0.08, 8, 24, Math.PI);
      const bandMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 });
      const band = new THREE.Mesh(bandGeo, bandMat);
      band.rotation.z = Math.PI;
      band.position.y = 0.7;
      headGroup.add(band);
      // Ear cups with neon glow
      const cupGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.2, 16);
      const cupMat = new THREE.MeshStandardMaterial({ color: 0xec4899, emissive: 0xdb2777, emissiveIntensity: 0.7 });
      const leftCup = new THREE.Mesh(cupGeo, cupMat);
      leftCup.rotation.z = Math.PI / 2;
      leftCup.position.set(0.72, 0, 0);
      const rightCup = new THREE.Mesh(cupGeo, cupMat);
      rightCup.rotation.z = Math.PI / 2;
      rightCup.position.set(-0.72, 0, 0);
      headGroup.add(leftCup, rightCup);
      accessoriesGroup.add(headGroup);
    } else if (cfg.hat === 'hat_cap_neon' || cfg.hat === 'cap_classic') {
      const capGroup = new THREE.Group();
      const capMat = new THREE.MeshStandardMaterial({ color: cfg.hat === 'cap_classic' ? 0x1e293b : 0x06b6d4, roughness: 0.5 });
      const capDome = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), capMat);
      capDome.position.y = 0.45;
      capGroup.add(capDome);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 0.6), capMat);
      visor.position.set(0, 0.48, 0.75);
      visor.rotation.x = 0.1;
      capGroup.add(visor);
      accessoriesGroup.add(capGroup);
    } else if (cfg.hat === 'hat_horns') {
      const hornGroup = new THREE.Group();
      const hornGeo = new THREE.ConeGeometry(0.22, 0.8, 8);
      const hornMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.6 });
      const leftH = new THREE.Mesh(hornGeo, hornMat);
      leftH.position.set(0.45, 0.85, 0.2);
      leftH.rotation.set(0.3, 0, -0.4);
      const rightH = new THREE.Mesh(hornGeo, hornMat);
      rightH.position.set(-0.45, 0.85, 0.2);
      rightH.rotation.set(0.3, 0, 0.4);
      hornGroup.add(leftH, rightH);
      accessoriesGroup.add(hornGroup);
    } else if (cfg.hat === 'hat_crown_king') {
      const crownGroup = new THREE.Group();
      const crownGeo = new THREE.CylinderGeometry(0.75, 0.68, 0.4, 6);
      const crownMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.15 });
      const crownMesh = new THREE.Mesh(crownGeo, crownMat);
      crownMesh.position.y = 0.8;
      crownGroup.add(crownMesh);
      accessoriesGroup.add(crownGroup);
    } else if (cfg.hat === 'hat_astronaut') {
      const astroGroup = new THREE.Group();
      const helmMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2 });
      const helm = new THREE.Mesh(new THREE.SphereGeometry(0.95, 16, 16), helmMat);
      helm.position.set(0, 0.1, 0);
      astroGroup.add(helm);
      const visorMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.95, roughness: 0.05 });
      const visor = new THREE.Mesh(new THREE.SphereGeometry(0.7, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2), visorMat);
      visor.rotation.x = Math.PI / 2;
      visor.position.set(0, 0.1, 0.35);
      astroGroup.add(visor);
      accessoriesGroup.add(astroGroup);
    }

    // 2. BACK ACCESSORIES
    if (cfg.backAccessory === 'back_wings_angel') {
      const wingGroup = new THREE.Group();
      const wingGeo = new THREE.PlaneGeometry(1.6, 2.2);
      const wingMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe0f2fe, emissiveIntensity: 0.4, side: THREE.DoubleSide });
      const leftW = new THREE.Mesh(wingGeo, wingMat);
      leftW.position.set(1.4, 0.2, -0.6);
      leftW.rotation.set(0.2, 0.5, 0.3);
      const rightW = new THREE.Mesh(wingGeo, wingMat);
      rightW.position.set(-1.4, 0.2, -0.6);
      rightW.rotation.set(0.2, -0.5, -0.3);
      wingGroup.add(leftW, rightW);
      backAccessoriesGroup.add(wingGroup);
    } else if (cfg.backAccessory === 'back_wings_dragon') {
      const wingGroup = new THREE.Group();
      const wingGeo = new THREE.ConeGeometry(0.8, 2.5, 3);
      const wingMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x7f1d1d, emissiveIntensity: 0.5, side: THREE.DoubleSide });
      const leftW = new THREE.Mesh(wingGeo, wingMat);
      leftW.position.set(1.6, 0.3, -0.65);
      leftW.rotation.set(0.3, 0.6, 0.8);
      const rightW = new THREE.Mesh(wingGeo, wingMat);
      rightW.position.set(-1.6, 0.3, -0.65);
      rightW.rotation.set(0.3, -0.6, -0.8);
      wingGroup.add(leftW, rightW);
      backAccessoriesGroup.add(wingGroup);
    } else if (cfg.backAccessory === 'back_katana') {
      const katGroup = new THREE.Group();
      const bladeGeo = new THREE.BoxGeometry(0.12, 2.4, 0.12);
      const katMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8 });
      const k1 = new THREE.Mesh(bladeGeo, katMat);
      k1.position.set(0, 0, -0.6);
      k1.rotation.z = 0.7;
      const k2 = new THREE.Mesh(bladeGeo, katMat);
      k2.position.set(0, 0, -0.6);
      k2.rotation.z = -0.7;
      katGroup.add(k1, k2);
      backAccessoriesGroup.add(katGroup);
    } else if (cfg.backAccessory === 'back_jetpack') {
      const jetGroup = new THREE.Group();
      const tankGeo = new THREE.CylinderGeometry(0.28, 0.28, 1.6, 12);
      const tankMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.7 });
      const t1 = new THREE.Mesh(tankGeo, tankMat);
      t1.position.set(0.5, 0, -0.75);
      const t2 = new THREE.Mesh(tankGeo, tankMat);
      t2.position.set(-0.5, 0, -0.75);
      // Neon flames
      const flameGeo = new THREE.ConeGeometry(0.2, 0.6, 8);
      const flameMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
      const f1 = new THREE.Mesh(flameGeo, flameMat);
      f1.position.set(0.5, -1.0, -0.75);
      f1.rotation.x = Math.PI;
      const f2 = new THREE.Mesh(flameGeo, flameMat);
      f2.position.set(-0.5, -1.0, -0.75);
      f2.rotation.x = Math.PI;
      jetGroup.add(t1, t2, f1, f2);
      backAccessoriesGroup.add(jetGroup);
    } else if (cfg.backAccessory === 'back_cape_gold') {
      const capeGroup = new THREE.Group();
      const capeGeo = new THREE.PlaneGeometry(1.6, 2.4);
      const capeMat = new THREE.MeshStandardMaterial({ color: 0xd97706, side: THREE.DoubleSide, roughness: 0.6 });
      const cape = new THREE.Mesh(capeGeo, capeMat);
      cape.position.set(0, -0.4, -0.6);
      cape.rotation.x = 0.15;
      capeGroup.add(cape);
      backAccessoriesGroup.add(capeGroup);
    }

    // 3. AURA PARTICLES
    if (cfg.auraEffect && cfg.auraEffect !== 'none') {
      const particleCount = 45;
      const geo = new THREE.BufferGeometry();
      const positions = new Float32Array(particleCount * 3);
      const colors = new Float32Array(particleCount * 3);

      let auraColor = new THREE.Color(0xf97316);
      if (cfg.auraEffect === 'electric') auraColor = new THREE.Color(0x38bdf8);
      if (cfg.auraEffect === 'rainbow') auraColor = new THREE.Color(0xec4899);
      if (cfg.auraEffect === 'cosmic') auraColor = new THREE.Color(0x9333ea);

      for (let i = 0; i < particleCount; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 3.5;
        positions[i * 3 + 1] = Math.random() * 5.0;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 3.5;

        colors[i * 3] = auraColor.r;
        colors[i * 3 + 1] = auraColor.g;
        colors[i * 3 + 2] = auraColor.b;
      }
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      const pMat = new THREE.PointsMaterial({
        size: 0.25,
        vertexColors: true,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
      });

      auraParticles = new THREE.Points(geo, pMat);
      auraGroup.add(auraParticles);
    }
  }

  // Initial build
  rebuildAccessories(config);

  // ANIMATION CONTROLLER
  const updateAnimation = (time: number, isMoving: boolean, isGrounded: boolean, emote?: string) => {
    // 1. If executing an emote
    if (emote === 'dance') {
      const danceSpeed = 10;
      torso.position.y = 3.0 + Math.sin(time * danceSpeed) * 0.2;
      torso.rotation.y = Math.sin(time * (danceSpeed * 0.5)) * 0.4;
      headPivot.rotation.z = Math.sin(time * danceSpeed) * 0.2;
      leftArmPivot.rotation.x = Math.sin(time * danceSpeed) * 1.5;
      rightArmPivot.rotation.x = -Math.sin(time * danceSpeed) * 1.5;
      leftArmPivot.rotation.z = 0.5 + Math.cos(time * danceSpeed) * 0.4;
      rightArmPivot.rotation.z = -0.5 - Math.cos(time * danceSpeed) * 0.4;
      leftLegPivot.rotation.x = Math.cos(time * danceSpeed) * 0.6;
      rightLegPivot.rotation.x = -Math.cos(time * danceSpeed) * 0.6;
      return;
    }

    if (emote === 'wave') {
      torso.rotation.set(0, 0, 0);
      torso.position.y = 3.0;
      leftArmPivot.rotation.set(0, 0, 0);
      leftLegPivot.rotation.set(0, 0, 0);
      rightLegPivot.rotation.set(0, 0, 0);
      // Right arm raised and waving
      rightArmPivot.rotation.x = 2.8;
      rightArmPivot.rotation.z = -0.3 + Math.sin(time * 12) * 0.4;
      headPivot.rotation.y = -0.2;
      return;
    }

    if (emote === 'backflip') {
      const cycle = (time * 4) % (Math.PI * 2);
      torso.rotation.x = -cycle;
      torso.position.y = 3.0 + Math.sin(cycle * 0.5) * 1.5;
      leftArmPivot.rotation.x = 2.5;
      rightArmPivot.rotation.x = 2.5;
      leftLegPivot.rotation.x = 1.0;
      rightLegPivot.rotation.x = 1.0;
      return;
    }

    if (emote === 'cheer') {
      torso.position.y = 3.0 + Math.abs(Math.sin(time * 8)) * 0.3;
      leftArmPivot.rotation.x = 2.9 + Math.sin(time * 10) * 0.3;
      rightArmPivot.rotation.x = 2.9 + Math.cos(time * 10) * 0.3;
      leftArmPivot.rotation.z = 0.4;
      rightArmPivot.rotation.z = -0.4;
      leftLegPivot.rotation.set(0, 0, 0);
      rightLegPivot.rotation.set(0, 0, 0);
      return;
    }

    // 2. Jumping / Falling pose
    if (!isGrounded) {
      torso.position.y = 3.0;
      torso.rotation.set(0, 0, 0);
      // Arms raised upwards in air
      leftArmPivot.rotation.x = 2.6;
      rightArmPivot.rotation.x = 2.6;
      leftArmPivot.rotation.z = 0.3;
      rightArmPivot.rotation.z = -0.3;
      // Legs bent backwards
      leftLegPivot.rotation.x = -0.7;
      rightLegPivot.rotation.x = 0.5;
      return;
    }

    // 3. Walk / Run cycle
    if (isMoving) {
      const walkSpeed = 11;
      const swingAngle = 0.85;

      torso.position.y = 3.0 + Math.abs(Math.sin(time * walkSpeed)) * 0.15;
      torso.rotation.y = Math.sin(time * walkSpeed) * 0.08;
      torso.rotation.z = 0;
      torso.rotation.x = 0.08; // slight forward lean

      // Alternating arm swing
      leftArmPivot.rotation.x = -Math.sin(time * walkSpeed) * swingAngle;
      rightArmPivot.rotation.x = Math.sin(time * walkSpeed) * swingAngle;
      leftArmPivot.rotation.z = 0.1;
      rightArmPivot.rotation.z = -0.1;

      // Alternating leg swing
      leftLegPivot.rotation.x = Math.sin(time * walkSpeed) * swingAngle;
      rightLegPivot.rotation.x = -Math.sin(time * walkSpeed) * swingAngle;
    } else {
      // 4. Idle breathing
      const idleSpeed = 2.5;
      torso.position.y = 3.0 + Math.sin(time * idleSpeed) * 0.04;
      torso.rotation.set(0, 0, 0);

      leftArmPivot.rotation.x = Math.sin(time * idleSpeed) * 0.05;
      rightArmPivot.rotation.x = -Math.sin(time * idleSpeed) * 0.05;
      leftArmPivot.rotation.z = 0.1;
      rightArmPivot.rotation.z = -0.1;

      leftLegPivot.rotation.set(0, 0, 0);
      rightLegPivot.rotation.set(0, 0, 0);
      headPivot.rotation.y = Math.sin(time * (idleSpeed * 0.6)) * 0.1;
    }

    // Animate Aura particles
    if (auraParticles) {
      const posAttr = auraParticles.geometry.attributes.position as THREE.BufferAttribute;
      const count = posAttr.count;
      for (let i = 0; i < count; i++) {
        let y = posAttr.getY(i);
        y += 0.05;
        if (y > 6.0) y = 0;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
      auraParticles.rotation.y += 0.02;
    }
  };

  const updateConfig = (newCfg: AvatarConfig) => {
    // Update colors
    const hc = new THREE.Color(newCfg.bodyColors.head);
    const tc = new THREE.Color(newCfg.bodyColors.torso);
    const lac = new THREE.Color(newCfg.bodyColors.leftArm);
    const rac = new THREE.Color(newCfg.bodyColors.rightArm);
    const llc = new THREE.Color(newCfg.bodyColors.leftLeg);
    const rlc = new THREE.Color(newCfg.bodyColors.rightLeg);

    headBaseMat.color = hc;
    studMat.color = hc;
    leftArmMat.color = lac;
    rightArmMat.color = rac;
    leftLegMat.color = llc;
    rightLegMat.color = rlc;
    torsoBaseMat.color = tc;

    // Update canvas textures
    headFrontMat.map = createFaceTexture(newCfg.face, newCfg.bodyColors.head);
    torsoFrontMat.map = createShirtTexture(newCfg.shirtPattern, newCfg.bodyColors.torso);

    rebuildAccessories(newCfg);
  };

  const cleanup = () => {
    headGeo.dispose();
    studGeo.dispose();
    torsoGeo.dispose();
    armGeo.dispose();
    legGeo.dispose();
  };

  return {
    root,
    head,
    torso,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    leftArmPivot,
    rightArmPivot,
    leftLegPivot,
    rightLegPivot,
    headPivot,
    accessoriesGroup,
    auraGroup,
    auraParticles,
    updateAnimation,
    updateConfig,
    cleanup,
  };
}
