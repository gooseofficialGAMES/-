import * as THREE from 'three';
import { AvatarConfig, GameModeId } from '../types';
import { buildCharacter, CharacterMesh } from './characterBuilder';
import { sounds } from '../utils/audio';

export interface GameEngineCallbacks {
  onCoinsEarned: (amount: number, reason?: string) => void;
  onCheckpointReached: (stage: number) => void;
  onObbyCompleted: (timeSeconds: number) => void;
  onArenaKill: (score: number) => void;
  onArenaWaveCleared: (wave: number) => void;
  onPlayerHealthChange: (hp: number, maxHp: number) => void;
  onTycoonCashChange: (cash: number) => void;
  onTycoonUpgradeBought: (upgradeId: string) => void;
  onPlayerDied: () => void;
  onPortalEnter: (mode: GameModeId) => void;
}

export class GameEngine {
  private container: HTMLElement;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private clock: THREE.Clock;
  private callbacks: GameEngineCallbacks;

  // Character
  private playerMesh: CharacterMesh | null = null;
  private avatarConfig: AvatarConfig;
  private playerPos = new THREE.Vector3(0, 5, 0);
  private playerVelocity = new THREE.Vector3();
  private playerRotationY = 0;
  private isGrounded = false;
  private activeEmote?: string;
  private emoteTimeout: number | null = null;

  // Camera Orbit
  private cameraDistance = 14;
  private cameraAngleX = 0.3; // pitch
  private cameraAngleY = 0; // yaw
  private isMouseDown = false;
  private mousePrevX = 0;
  private mousePrevY = 0;

  // Input
  private keys: { [key: string]: boolean } = {};
  private touchMoveVector = { x: 0, y: 0 };
  private isTouchJump = false;
  private isTouchShoot = false;

  // Current Game Mode
  private currentMode: GameModeId = 'lobby';
  private interactiveObjects: THREE.Object3D[] = [];
  private colliders: THREE.Box3[] = [];
  private hazards: { box: THREE.Box3; type: 'lava' | 'void' }[] = [];
  private checkpoints: { pos: THREE.Vector3; stage: number; mesh: THREE.Mesh; reached: boolean }[] = [];
  private currentCheckpointIdx = 0;
  private obbyStartTime = 0;
  private obbyTimerActive = false;

  // Arena Mode State
  private playerHealth = 100;
  private playerMaxHealth = 100;
  private arenaWave = 1;
  private arenaEnemies: {
    mesh: THREE.Group;
    hp: number;
    maxHp: number;
    speed: number;
    type: 'noob' | 'drone' | 'boss';
  }[] = [];
  private playerProjectiles: { mesh: THREE.Mesh; vel: THREE.Vector3; life: number }[] = [];
  private lastShootTime = 0;

  // Tycoon Mode State
  private tycoonCash = 0;
  private tycoonIncomeRate = 0;
  private tycoonPurchased: Set<string> = new Set();
  private tycoonDropperTimers: { [id: string]: number } = {};
  private tycoonBlocks: { mesh: THREE.Mesh; value: number; type: string }[] = [];
  private tycoonPads: {
    id: string;
    cost: number;
    name: string;
    pos: THREE.Vector3;
    mesh: THREE.Group;
  }[] = [];

  // Portals in Lobby
  private portals: { mode: GameModeId; box: THREE.Box3; name: string }[] = [];

  // NPC Avatars for Social Atmosphere
  private npcs: { mesh: CharacterMesh; speed: number; phase: number; originalPos: THREE.Vector3 }[] = [];

  // Floating text / particles
  private particleEffects: { group: THREE.Group; update: (delta: number) => boolean }[] = [];

  private animationFrameId: number | null = null;
  private isDestroyed = false;

  constructor(container: HTMLElement, config: AvatarConfig, callbacks: GameEngineCallbacks) {
    this.container = container;
    this.avatarConfig = config;
    this.callbacks = callbacks;
    this.clock = new THREE.Clock();

    // 1. Scene & Environment
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87ceeb); // Sky blue
    this.scene.fog = new THREE.FogExp2(0x87ceeb, 0.008);

    // 2. Camera
    const aspect = container.clientWidth / container.clientHeight || 1;
    this.camera = new THREE.PerspectiveCamera(65, aspect, 0.1, 1000);

    // 3. Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    // 4. Lights
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444455, 0.9);
    hemiLight.position.set(0, 50, 0);
    this.scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xfffaed, 1.2);
    dirLight.position.set(40, 80, 40);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 250;
    const d = 50;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    this.scene.add(dirLight);

    // 5. Build Player
    this.playerMesh = buildCharacter(this.avatarConfig);
    this.scene.add(this.playerMesh.root);

    // 6. Setup Inputs
    this.setupEventListeners();

    // 7. Load Initial Scene (Lobby)
    this.loadGameMode('lobby');

    // 8. Start Loop
    this.animate();
  }

  // --- INPUT EVENT LISTENERS ---
  private setupEventListeners() {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    this.container.addEventListener('mousedown', this.handleMouseDown);
    window.addEventListener('mousemove', this.handleMouseMove);
    window.addEventListener('mouseup', this.handleMouseUp);
    this.container.addEventListener('wheel', this.handleWheel, { passive: true });
    window.addEventListener('resize', this.handleResize);

    // Touch controls for camera rotation on the canvas
    this.container.addEventListener('touchstart', this.handleTouchStart, { passive: true });
    this.container.addEventListener('touchmove', this.handleTouchMove, { passive: true });
    this.container.addEventListener('touchend', this.handleTouchEnd, { passive: true });
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    this.keys[e.code] = true;
    if (e.code === 'Space' && this.isGrounded) {
      this.jump();
    }
    if (e.code === 'KeyF' || e.code === 'KeyE') {
      if (this.currentMode === 'arena') {
        this.shootLaser();
      }
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  private handleMouseDown = (e: MouseEvent) => {
    if (e.button === 0) { // Left click
      this.isMouseDown = true;
      this.mousePrevX = e.clientX;
      this.mousePrevY = e.clientY;

      if (this.currentMode === 'arena') {
        this.shootLaser();
      }
    }
  };

  private handleMouseMove = (e: MouseEvent) => {
    if (this.isMouseDown) {
      const deltaX = e.clientX - this.mousePrevX;
      const deltaY = e.clientY - this.mousePrevY;
      this.cameraAngleY -= deltaX * 0.006;
      this.cameraAngleX = Math.max(0.05, Math.min(Math.PI / 2.2, this.cameraAngleX + deltaY * 0.006));
      this.mousePrevX = e.clientX;
      this.mousePrevY = e.clientY;
    }
  };

  private handleMouseUp = () => {
    this.isMouseDown = false;
  };

  private handleWheel = (e: WheelEvent) => {
    this.cameraDistance = Math.max(4, Math.min(30, this.cameraDistance + e.deltaY * 0.02));
  };

  private touchStartX = 0;
  private touchStartY = 0;
  private handleTouchStart = (e: TouchEvent) => {
    if (e.touches.length > 0) {
      this.touchStartX = e.touches[0].clientX;
      this.touchStartY = e.touches[0].clientY;
    }
  };

  private handleTouchMove = (e: TouchEvent) => {
    if (e.touches.length > 0) {
      const touch = e.touches[0];
      const deltaX = touch.clientX - this.touchStartX;
      const deltaY = touch.clientY - this.touchStartY;
      this.cameraAngleY -= deltaX * 0.008;
      this.cameraAngleX = Math.max(0.05, Math.min(Math.PI / 2.2, this.cameraAngleX + deltaY * 0.008));
      this.touchStartX = touch.clientX;
      this.touchStartY = touch.clientY;
    }
  };

  private handleTouchEnd = () => {};

  public setTouchMove(x: number, y: number) {
    this.touchMoveVector.x = x;
    this.touchMoveVector.y = y;
  }

  public setTouchJump(jump: boolean) {
    this.isTouchJump = jump;
    if (jump && this.isGrounded) {
      this.jump();
    }
  }

  public setTouchShoot(shoot: boolean) {
    this.isTouchShoot = shoot;
    if (shoot && this.currentMode === 'arena') {
      this.shootLaser();
    }
  }

  private handleResize = () => {
    if (!this.container || this.isDestroyed) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  public jump() {
    this.playerVelocity.y = 16;
    this.isGrounded = false;
    sounds.playJump();
  }

  public playEmote(emote: string) {
    this.activeEmote = emote;
    if (this.emoteTimeout) clearTimeout(this.emoteTimeout);
    this.emoteTimeout = window.setTimeout(() => {
      this.activeEmote = undefined;
    }, 4500);
  }

  public updateAvatarConfig(newConfig: AvatarConfig) {
    this.avatarConfig = newConfig;
    if (this.playerMesh) {
      this.playerMesh.updateConfig(newConfig);
    }
  }

  // --- GAME MODE LOADING ---
  public loadGameMode(mode: GameModeId) {
    this.currentMode = mode;
    this.clearCurrentScene();

    // Reset player position & physics
    this.playerVelocity.set(0, 0, 0);
    this.isGrounded = false;
    this.activeEmote = undefined;

    if (mode === 'lobby') {
      this.buildLobbyScene();
      this.playerPos.set(0, 4, 18);
      this.playerRotationY = Math.PI;
    } else if (mode === 'obby') {
      this.buildObbyScene();
      this.playerPos.set(0, 4, 0);
      this.playerRotationY = 0;
      this.currentCheckpointIdx = 0;
      this.obbyStartTime = Date.now();
      this.obbyTimerActive = true;
    } else if (mode === 'arena') {
      this.buildArenaScene();
      this.playerPos.set(0, 4, 0);
      this.playerHealth = 100;
      this.arenaWave = 1;
      this.spawnArenaWave(1);
      this.callbacks.onPlayerHealthChange(this.playerHealth, this.playerMaxHealth);
    } else if (mode === 'tycoon') {
      this.buildTycoonScene();
      this.playerPos.set(0, 4, 10);
      this.tycoonCash = 50; // Starter cash bonus
      this.callbacks.onTycoonCashChange(this.tycoonCash);
    }
  }

  private clearCurrentScene() {
    // Clear interactive and colliders
    this.interactiveObjects.forEach((obj) => this.scene.remove(obj));
    this.interactiveObjects = [];
    this.colliders = [];
    this.hazards = [];
    this.checkpoints = [];
    this.portals = [];
    this.arenaEnemies.forEach((e) => this.scene.remove(e.mesh));
    this.arenaEnemies = [];
    this.playerProjectiles.forEach((p) => this.scene.remove(p.mesh));
    this.playerProjectiles = [];
    this.tycoonBlocks.forEach((b) => this.scene.remove(b.mesh));
    this.tycoonBlocks = [];
    this.tycoonPads = [];
    this.npcs.forEach((n) => {
      n.mesh.cleanup();
      this.scene.remove(n.mesh.root);
    });
    this.npcs = [];
    this.particleEffects.forEach((p) => this.scene.remove(p.group));
    this.particleEffects = [];
  }

  // ==========================================
  // 1. LOBBY / BLOX PLAZA SCENE
  // ==========================================
  private buildLobbyScene() {
    this.scene.background = new THREE.Color(0x87ceeb);
    this.scene.fog = new THREE.FogExp2(0x87ceeb, 0.008);

    // Main Plaza Floor
    const floorGeo = new THREE.CylinderGeometry(40, 40, 3, 32);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.5 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.y = -1.5;
    floor.receiveShadow = true;
    this.scene.add(floor);
    this.interactiveObjects.push(floor);
    this.colliders.push(new THREE.Box3().setFromObject(floor));

    // Decorative checkered ground
    const gridHelper = new THREE.GridHelper(70, 35, 0xffffff, 0x60a5fa);
    gridHelper.position.y = 0.02;
    this.scene.add(gridHelper);
    this.interactiveObjects.push(gridHelper);

    // Centerpiece: Blox Fountain & Trophy
    const fGroup = new THREE.Group();
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(6, 7, 1.8, 16), new THREE.MeshStandardMaterial({ color: 0x0284c7 }));
    basin.position.y = 0.9;
    fGroup.add(basin);

    const water = new THREE.Mesh(new THREE.CylinderGeometry(5.8, 5.8, 0.4, 16), new THREE.MeshStandardMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.8 }));
    water.position.y = 1.7;
    fGroup.add(water);

    // Golden Roblox Logo on Fountain
    const logoMesh = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 0.8), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8, roughness: 0.2 }));
    logoMesh.rotation.z = Math.PI / 4;
    logoMesh.position.y = 5.0;
    fGroup.add(logoMesh);
    this.scene.add(fGroup);
    this.interactiveObjects.push(fGroup);
    this.colliders.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(0, 2, 0), new THREE.Vector3(12, 4, 12)));

    // 3 TELEPORT PORTALS (Obby, Arena, Tycoon)
    const portalDefs = [
      { mode: 'obby' as GameModeId, title: 'RAINBOW OBBY', color: 0xec4899, x: -18, z: -15, desc: 'Паркур в облаках (10 этапов)' },
      { mode: 'arena' as GameModeId, title: 'LASER ARENA', color: 0xef4444, x: 0, z: -25, desc: 'Битва с ботами и лазеры' },
      { mode: 'tycoon' as GameModeId, title: 'MINER TYCOON', color: 0x10b981, x: 18, z: -15, desc: 'Построй шахтерскую базу' },
    ];

    portalDefs.forEach((p) => {
      const pGroup = new THREE.Group();
      pGroup.position.set(p.x, 0, p.z);

      // Neon Portal Arch
      const archMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.3 });
      const leftP = new THREE.Mesh(new THREE.BoxGeometry(1.2, 7, 1.2), archMat);
      leftP.position.set(-2.5, 3.5, 0);
      const rightP = new THREE.Mesh(new THREE.BoxGeometry(1.2, 7, 1.2), archMat);
      rightP.position.set(2.5, 3.5, 0);
      const topP = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.2, 1.2), archMat);
      topP.position.set(0, 7.2, 0);
      pGroup.add(leftP, rightP, topP);

      // Glowing Portal Vortex Field
      const vortexGeo = new THREE.PlaneGeometry(4.2, 6.2);
      const vortexMat = new THREE.MeshStandardMaterial({
        color: p.color,
        emissive: p.color,
        emissiveIntensity: 0.8,
        transparent: true,
        opacity: 0.75,
        side: THREE.DoubleSide,
      });
      const vortex = new THREE.Mesh(vortexGeo, vortexMat);
      vortex.position.y = 3.5;
      pGroup.add(vortex);

      // Portal Sign Header
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 128;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 512, 128);
      ctx.strokeStyle = `#${p.color.toString(16).padStart(6, '0')}`;
      ctx.lineWidth = 12;
      ctx.strokeRect(6, 6, 500, 116);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 36px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(p.title, 256, 55);
      ctx.font = '22px Arial';
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText(p.desc, 256, 95);

      const signTex = new THREE.CanvasTexture(canvas);
      const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 1.4), new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide }));
      signMesh.position.set(0, 8.4, 0);
      pGroup.add(signMesh);

      this.scene.add(pGroup);
      this.interactiveObjects.push(pGroup);

      // Collider & Trigger
      const pBox = new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(p.x, 3.5, p.z), new THREE.Vector3(4, 6, 3));
      this.portals.push({ mode: p.mode, box: pBox, name: p.title });
    });

    // Parkour mini playground in lobby
    for (let i = 0; i < 5; i++) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(4, 1, 4),
        new THREE.MeshStandardMaterial({ color: [0xf59e0b, 0x10b981, 0x6366f1, 0xec4899, 0x38bdf8][i] })
      );
      step.position.set(-25 + i * 4, 1.5 + i * 1.5, 15 - i * 2);
      step.castShadow = true;
      step.receiveShadow = true;
      this.scene.add(step);
      this.interactiveObjects.push(step);
      this.colliders.push(new THREE.Box3().setFromObject(step));
    }

    // Trampoline Bounce Pad
    const tramp = new THREE.Mesh(
      new THREE.CylinderGeometry(3, 3, 0.6, 16),
      new THREE.MeshStandardMaterial({ color: 0xe11d48, emissive: 0x9f1239, emissiveIntensity: 0.5 })
    );
    tramp.position.set(22, 0.3, 10);
    this.scene.add(tramp);
    this.interactiveObjects.push(tramp);
    this.colliders.push(new THREE.Box3().setFromObject(tramp));

    // Spawn 3 Animated Friendly NPCs in Lobby
    const npcConfigs: AvatarConfig[] = [
      {
        bodyColors: { head: '#F5CD2F', torso: '#ef4444', leftArm: '#F5CD2F', rightArm: '#F5CD2F', leftLeg: '#1e293b', rightLeg: '#1e293b' },
        face: 'cool',
        hat: 'hat_tophat',
        backAccessory: 'back_katana',
        shirtPattern: 'classic',
        auraEffect: 'fire',
        scale: { height: 1, width: 1, headScale: 1 },
      },
      {
        bodyColors: { head: '#F5CD2F', torso: '#8b5cf6', leftArm: '#F5CD2F', rightArm: '#F5CD2F', leftLeg: '#0284c7', rightLeg: '#0284c7' },
        face: 'anime',
        hat: 'hat_valkyrie',
        backAccessory: 'back_wings_angel',
        shirtPattern: 'hoodie',
        auraEffect: 'rainbow',
        scale: { height: 1, width: 1, headScale: 1 },
      },
      {
        bodyColors: { head: '#F5CD2F', torso: '#059669', leftArm: '#F5CD2F', rightArm: '#F5CD2F', leftLeg: '#1e293b', rightLeg: '#1e293b' },
        face: 'mischief',
        hat: 'hat_headphones',
        backAccessory: 'back_jetpack',
        shirtPattern: 'flames',
        auraEffect: 'electric',
        scale: { height: 1, width: 1, headScale: 1 },
      },
    ];

    const npcPositions = [
      new THREE.Vector3(-8, 0, 10),
      new THREE.Vector3(8, 0, 10),
      new THREE.Vector3(0, 0, -8),
    ];

    npcPositions.forEach((pos, idx) => {
      const npcMesh = buildCharacter(npcConfigs[idx]);
      npcMesh.root.position.copy(pos);
      npcMesh.root.rotation.y = idx === 2 ? 0 : (idx === 0 ? 0.6 : -0.6);
      this.scene.add(npcMesh.root);
      this.npcs.push({
        mesh: npcMesh,
        speed: 1.5 + idx * 0.4,
        phase: idx * 2.0,
        originalPos: pos.clone(),
      });
    });

    // Scatter 8 Collectible Blox Coins around lobby
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2;
      const coinMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.8, 0.8, 0.2, 16),
        new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.1 })
      );
      coinMesh.rotation.x = Math.PI / 2;
      coinMesh.position.set(Math.cos(angle) * 26, 2, Math.sin(angle) * 26);
      this.scene.add(coinMesh);
      this.interactiveObjects.push(coinMesh);
    }
  }

  // ==========================================
  // 2. RAINBOW SKY OBBY SCENE
  // ==========================================
  private buildObbyScene() {
    this.scene.background = new THREE.Color(0x93c5fd);
    this.scene.fog = new THREE.FogExp2(0x93c5fd, 0.005);

    // Hazard bottom plane (Falling into void)
    this.hazards.push({
      box: new THREE.Box3(new THREE.Vector3(-1000, -50, -1000), new THREE.Vector3(1000, -10, 1000)),
      type: 'void',
    });

    // Spawn Island (Stage 0 Checkpoint)
    const spawnIsland = new THREE.Mesh(
      new THREE.CylinderGeometry(6, 6, 2, 24),
      new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.4 })
    );
    spawnIsland.position.set(0, -1, 0);
    spawnIsland.receiveShadow = true;
    this.scene.add(spawnIsland);
    this.interactiveObjects.push(spawnIsland);
    this.colliders.push(new THREE.Box3().setFromObject(spawnIsland));

    this.createCheckpoint(new THREE.Vector3(0, 0, 0), 1);

    // Stage 1: Stepping stones (Rainbow)
    const rainbowColors = [0xef4444, 0xf97316, 0xfacc15, 0x22c55e, 0x06b6d4, 0x3b82f6, 0xa855f7];
    for (let i = 0; i < 7; i++) {
      const block = new THREE.Mesh(
        new THREE.BoxGeometry(3.5, 0.8, 3.5),
        new THREE.MeshStandardMaterial({ color: rainbowColors[i], roughness: 0.3 })
      );
      const z = -(10 + i * 8);
      const x = Math.sin(i * 1.2) * 4;
      const y = i * 0.8;
      block.position.set(x, y, z);
      block.castShadow = true;
      block.receiveShadow = true;
      this.scene.add(block);
      this.interactiveObjects.push(block);
      this.colliders.push(new THREE.Box3().setFromObject(block));
    }

    // Stage 2 Checkpoint Island
    const cp2Pos = new THREE.Vector3(0, 6, -72);
    const cp2Mesh = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 1.5, 16), new THREE.MeshStandardMaterial({ color: 0x3b82f6 }));
    cp2Mesh.position.copy(cp2Pos).setY(cp2Pos.y - 0.75);
    this.scene.add(cp2Mesh);
    this.interactiveObjects.push(cp2Mesh);
    this.colliders.push(new THREE.Box3().setFromObject(cp2Mesh));
    this.createCheckpoint(cp2Pos, 2);

    // Stage 2: Rotating Beams & Lava gaps
    for (let i = 0; i < 4; i++) {
      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(10, 0.8, 2.0),
        new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.3 })
      );
      beam.position.set(0, 6.5 + i * 1.0, -85 - i * 10);
      beam.castShadow = true;
      this.scene.add(beam);
      this.interactiveObjects.push(beam);
      this.colliders.push(new THREE.Box3().setFromObject(beam));

      // Lava hazard line
      const lava = new THREE.Mesh(
        new THREE.BoxGeometry(12, 0.4, 1.0),
        new THREE.MeshStandardMaterial({ color: 0xff0000, emissive: 0xdc2626, emissiveIntensity: 0.9 })
      );
      lava.position.set(0, 6.7 + i * 1.0, -90 - i * 10);
      this.scene.add(lava);
      this.interactiveObjects.push(lava);
      this.hazards.push({ box: new THREE.Box3().setFromObject(lava), type: 'lava' });
    }

    // Stage 3 Checkpoint Island
    const cp3Pos = new THREE.Vector3(0, 11, -135);
    const cp3Mesh = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 1.5, 16), new THREE.MeshStandardMaterial({ color: 0xa855f7 }));
    cp3Mesh.position.copy(cp3Pos).setY(cp3Pos.y - 0.75);
    this.scene.add(cp3Mesh);
    this.interactiveObjects.push(cp3Mesh);
    this.colliders.push(new THREE.Box3().setFromObject(cp3Mesh));
    this.createCheckpoint(cp3Pos, 3);

    // Stage 3: Glass / Mystery Bridges (Only some are solid!)
    for (let row = 0; row < 5; row++) {
      const correctCol = (row % 2 === 0) ? -2.5 : 2.5;
      [-2.5, 2.5].forEach((x) => {
        const isSolid = x === correctCol;
        const glass = new THREE.Mesh(
          new THREE.BoxGeometry(3.5, 0.4, 4),
          new THREE.MeshStandardMaterial({
            color: isSolid ? 0x67e8f9 : 0x38bdf8,
            transparent: true,
            opacity: 0.7,
          })
        );
        glass.position.set(x, 11.5 + row * 0.5, -145 - row * 7);
        this.scene.add(glass);
        this.interactiveObjects.push(glass);
        if (isSolid) {
          this.colliders.push(new THREE.Box3().setFromObject(glass));
        }
      });
    }

    // Stage 4: High Speed Launch / Trampolines
    const cp4Pos = new THREE.Vector3(0, 15, -190);
    const cp4Mesh = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, 1.5, 16), new THREE.MeshStandardMaterial({ color: 0xf59e0b }));
    cp4Mesh.position.copy(cp4Pos).setY(cp4Pos.y - 0.75);
    this.scene.add(cp4Mesh);
    this.interactiveObjects.push(cp4Mesh);
    this.colliders.push(new THREE.Box3().setFromObject(cp4Mesh));
    this.createCheckpoint(cp4Pos, 4);

    // Trampoline booster pad
    const bouncePad = new THREE.Mesh(
      new THREE.CylinderGeometry(3.5, 3.5, 0.8, 16),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xb91c1c, emissiveIntensity: 0.7 })
    );
    bouncePad.position.set(0, 15.5, -200);
    this.scene.add(bouncePad);
    this.interactiveObjects.push(bouncePad);
    this.colliders.push(new THREE.Box3().setFromObject(bouncePad));

    // Finish Podium & Golden Castle
    const finishPos = new THREE.Vector3(0, 25, -250);
    const castleBase = new THREE.Mesh(
      new THREE.CylinderGeometry(14, 15, 3, 32),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.6, roughness: 0.2 })
    );
    castleBase.position.copy(finishPos).setY(finishPos.y - 1.5);
    this.scene.add(castleBase);
    this.interactiveObjects.push(castleBase);
    this.colliders.push(new THREE.Box3().setFromObject(castleBase));

    // Giant Winner's Trophy
    const trophy = new THREE.Mesh(
      new THREE.CylinderGeometry(3, 1, 6, 16),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.1 })
    );
    trophy.position.set(finishPos.x, finishPos.y + 3.5, finishPos.z);
    this.scene.add(trophy);
    this.interactiveObjects.push(trophy);

    // Final Stage 5 Finish Checkpoint / Winner trigger
    this.createCheckpoint(finishPos, 5);
  }

  private createCheckpoint(pos: THREE.Vector3, stage: number) {
    const flagGroup = new THREE.Group();
    flagGroup.position.copy(pos);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 4, 8), new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }));
    pole.position.y = 2;
    flagGroup.add(pole);

    const flagGeo = new THREE.BoxGeometry(1.6, 1.0, 0.1);
    const flagMat = new THREE.MeshStandardMaterial({ color: stage === 1 ? 0x22c55e : 0xef4444 });
    const flag = new THREE.Mesh(flagGeo, flagMat);
    flag.position.set(0.8, 3.2, 0);
    flagGroup.add(flag);

    this.scene.add(flagGroup);
    this.interactiveObjects.push(flagGroup);

    this.checkpoints.push({
      pos: pos.clone().setY(pos.y + 1),
      stage,
      mesh: flag,
      reached: stage === 1,
    });
  }

  // ==========================================
  // 3. BLOX LASER ARENA (SURVIVAL ACTION)
  // ==========================================
  private buildArenaScene() {
    this.scene.background = new THREE.Color(0x0f172a);
    this.scene.fog = new THREE.FogExp2(0x0f172a, 0.012);

    // Arena Floor
    const arenaSize = 80;
    const floorGeo = new THREE.BoxGeometry(arenaSize, 2, arenaSize);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.position.y = -1;
    floor.receiveShadow = true;
    this.scene.add(floor);
    this.interactiveObjects.push(floor);
    this.colliders.push(new THREE.Box3().setFromObject(floor));

    // Sci-Fi Grid Overlay
    const grid = new THREE.GridHelper(arenaSize, 40, 0xef4444, 0x38bdf8);
    grid.position.y = 0.05;
    this.scene.add(grid);
    this.interactiveObjects.push(grid);

    // Boundary Neon Walls
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.3, transparent: true, opacity: 0.6 });
    const wallThick = 2;
    const wallHeight = 8;
    const half = arenaSize / 2;

    const wNorth = new THREE.Mesh(new THREE.BoxGeometry(arenaSize, wallHeight, wallThick), wallMat);
    wNorth.position.set(0, wallHeight / 2, -half);
    const wSouth = new THREE.Mesh(new THREE.BoxGeometry(arenaSize, wallHeight, wallThick), wallMat);
    wSouth.position.set(0, wallHeight / 2, half);
    const wEast = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallHeight, arenaSize), wallMat);
    wEast.position.set(half, wallHeight / 2, 0);
    const wWest = new THREE.Mesh(new THREE.BoxGeometry(wallThick, wallHeight, arenaSize), wallMat);
    wWest.position.set(-half, wallHeight / 2, 0);

    [wNorth, wSouth, wEast, wWest].forEach((w) => {
      this.scene.add(w);
      this.interactiveObjects.push(w);
      this.colliders.push(new THREE.Box3().setFromObject(w));
    });

    // Arena Pillars & Cover Barricades
    for (let x = -20; x <= 20; x += 20) {
      for (let z = -20; z <= 20; z += 20) {
        if (x === 0 && z === 0) continue;
        const pillar = new THREE.Mesh(
          new THREE.BoxGeometry(4, 7, 4),
          new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3 })
        );
        pillar.position.set(x, 3.5, z);
        pillar.castShadow = true;
        pillar.receiveShadow = true;
        this.scene.add(pillar);
        this.interactiveObjects.push(pillar);
        this.colliders.push(new THREE.Box3().setFromObject(pillar));
      }
    }
  }

  private spawnArenaWave(wave: number) {
    this.arenaWave = wave;
    const count = 3 + wave * 2;

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const dist = 22 + Math.random() * 12;
      const x = Math.cos(angle) * dist;
      const z = Math.sin(angle) * dist;

      const isBoss = wave >= 3 && i === 0;
      const enemyGroup = new THREE.Group();

      const baseColor = isBoss ? 0xdc2626 : (i % 2 === 0 ? 0xf59e0b : 0x8b5cf6);
      const scale = isBoss ? 1.6 : 1.0;

      // Blocky Enemy Robot Mesh
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(1.8 * scale, 2.2 * scale, 1.2 * scale),
        new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.4 })
      );
      body.position.y = 1.6 * scale;
      body.castShadow = true;
      enemyGroup.add(body);

      // Glowing Eye
      const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.3 * scale, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xff0055 })
      );
      eye.position.set(0, 2.2 * scale, 0.65 * scale);
      enemyGroup.add(eye);

      enemyGroup.position.set(x, 0, z);
      this.scene.add(enemyGroup);

      this.arenaEnemies.push({
        mesh: enemyGroup,
        hp: isBoss ? 120 : 30,
        maxHp: isBoss ? 120 : 30,
        speed: isBoss ? 3.5 : (4.5 + Math.random() * 2),
        type: isBoss ? 'boss' : 'noob',
      });
    }
  }

  public shootLaser() {
    const now = Date.now();
    if (now - this.lastShootTime < 220) return;
    this.lastShootTime = now;

    sounds.playLaser();

    // Spawn Laser Bolt Mesh
    const boltGeo = new THREE.CylinderGeometry(0.12, 0.12, 1.4, 8);
    const boltMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const bolt = new THREE.Mesh(boltGeo, boltMat);

    // Aim forward based on player orientation
    const dir = new THREE.Vector3(
      -Math.sin(this.playerRotationY),
      0,
      -Math.cos(this.playerRotationY)
    ).normalize();

    bolt.position.copy(this.playerPos).setY(this.playerPos.y + 2.8);
    bolt.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);

    this.scene.add(bolt);
    this.playerProjectiles.push({
      mesh: bolt,
      vel: dir.multiplyScalar(45), // Fast laser velocity
      life: 1.8,
    });
  }

  // ==========================================
  // 4. BLOX MINER TYCOON SCENE
  // ==========================================
  private buildTycoonScene() {
    this.scene.background = new THREE.Color(0x7dd3fc);
    this.scene.fog = new THREE.FogExp2(0x7dd3fc, 0.007);

    // Base Island Plot
    const baseGeo = new THREE.BoxGeometry(45, 2, 45);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.6 });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = -1;
    base.receiveShadow = true;
    this.scene.add(base);
    this.interactiveObjects.push(base);
    this.colliders.push(new THREE.Box3().setFromObject(base));

    // Boundary walls & fence
    const fenceMat = new THREE.MeshStandardMaterial({ color: 0x134e4a });
    const f1 = new THREE.Mesh(new THREE.BoxGeometry(45, 3, 1), fenceMat);
    f1.position.set(0, 1.5, -22.5);
    const f2 = new THREE.Mesh(new THREE.BoxGeometry(1, 3, 45), fenceMat);
    f2.position.set(-22.5, 1.5, 0);
    const f3 = new THREE.Mesh(new THREE.BoxGeometry(1, 3, 45), fenceMat);
    f3.position.set(22.5, 1.5, 0);
    [f1, f2, f3].forEach((f) => {
      this.scene.add(f);
      this.interactiveObjects.push(f);
      this.colliders.push(new THREE.Box3().setFromObject(f));
    });

    // Conveyor Belt in center
    const convGeo = new THREE.BoxGeometry(4, 0.6, 26);
    const convMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });
    const conv = new THREE.Mesh(convGeo, convMat);
    conv.position.set(0, 0.3, -4);
    this.scene.add(conv);
    this.interactiveObjects.push(conv);
    this.colliders.push(new THREE.Box3().setFromObject(conv));

    // Cash Collector Machine at end of conveyor
    const collectorGroup = new THREE.Group();
    collectorGroup.position.set(0, 0, 10);
    const bin = new THREE.Mesh(
      new THREE.BoxGeometry(6, 3, 4),
      new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.7, roughness: 0.3 })
    );
    bin.position.y = 1.5;
    collectorGroup.add(bin);

    // Glowing Collector Laser Beam
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(4, 0.3, 0.3),
      new THREE.MeshBasicMaterial({ color: 0x22c55e })
    );
    beam.position.set(0, 2.8, -1.8);
    collectorGroup.add(beam);

    this.scene.add(collectorGroup);
    this.interactiveObjects.push(collectorGroup);
    this.colliders.push(new THREE.Box3().setFromObject(collectorGroup));

    // TYCOON UPGRADE PADS (Interactive Step Buttons)
    const padDefinitions = [
      { id: 'dropper_1', cost: 0, name: 'Free Starter Dropper', x: -8, z: -14 },
      { id: 'dropper_2', cost: 60, name: 'Silver Dropper ($60)', x: 8, z: -14 },
      { id: 'conveyor_speed', cost: 150, name: 'Turbo Conveyor ($150)', x: -8, z: -6 },
      { id: 'walls', cost: 350, name: 'Cyber Base Walls ($350)', x: 8, z: -6 },
      { id: 'dropper_gold', cost: 800, name: 'Gold Matrix Dropper ($800)', x: -8, z: 2 },
      { id: 'floor_2', cost: 1800, name: 'Second Floor Expansion ($1800)', x: 8, z: 2 },
      { id: 'dropper_diamond', cost: 3500, name: 'Diamond Mega Dropper ($3500)', x: -8, z: 8 },
      { id: 'golden_statue', cost: 7500, name: 'Golden Roblox Trophy ($7500)', x: 8, z: 8 },
    ];

    padDefinitions.forEach((def) => {
      this.createTycoonPad(def);
    });
  }

  private createTycoonPad(def: { id: string; cost: number; name: string; x: number; z: number }) {
    const padGroup = new THREE.Group();
    padGroup.position.set(def.x, 0.1, def.z);

    const isBought = this.tycoonPurchased.has(def.id);
    const padMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(2.2, 2.2, 0.3, 20),
      new THREE.MeshStandardMaterial({
        color: isBought ? 0x64748b : (def.cost === 0 ? 0x22c55e : 0xf59e0b),
        emissive: isBought ? 0x000000 : (def.cost === 0 ? 0x16a34a : 0xd97706),
        emissiveIntensity: isBought ? 0 : 0.4,
      })
    );
    padGroup.add(padMesh);

    // Text Label above pad
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = isBought ? '#1e293b' : (def.cost === 0 ? '#15803d' : '#b45309');
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(isBought ? 'КУПЛЕНО' : def.name, 128, 70);

    const signTex = new THREE.CanvasTexture(canvas);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.5), new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide }));
    sign.position.set(0, 1.5, 0);
    padGroup.add(sign);

    this.scene.add(padGroup);
    this.interactiveObjects.push(padGroup);

    this.tycoonPads.push({
      id: def.id,
      cost: def.cost,
      name: def.name,
      pos: new THREE.Vector3(def.x, 0, def.z),
      mesh: padGroup,
    });
  }

  private purchaseTycoonUpgrade(padId: string, cost: number) {
    if (this.tycoonCash < cost || this.tycoonPurchased.has(padId)) return;

    this.tycoonCash -= cost;
    this.tycoonPurchased.add(padId);
    sounds.playCash();
    this.callbacks.onTycoonCashChange(this.tycoonCash);
    this.callbacks.onTycoonUpgradeBought(padId);

    // Build the visual upgrade structure in the 3D world!
    this.buildTycoonUpgradeObject(padId);

    // Refresh Tycoon pads
    this.tycoonPads.forEach((p) => {
      if (p.id === padId) {
        p.mesh.visible = false; // Hide bought pad
      }
    });

    // Reward Blox Coins to main user account!
    this.callbacks.onCoinsEarned(Math.max(10, Math.floor(cost * 0.2)), `Покупка улучшения ${padId}`);
  }

  private buildTycoonUpgradeObject(id: string) {
    if (id === 'dropper_1') {
      // Bronze Dropper overhead
      const d = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.5, 2.5), new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.7 }));
      d.position.set(0, 7.5, -15);
      this.scene.add(d);
      this.interactiveObjects.push(d);
    } else if (id === 'dropper_2') {
      // Silver Dropper
      const d = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.5, 2.5), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.9 }));
      d.position.set(0, 7.5, -11);
      this.scene.add(d);
      this.interactiveObjects.push(d);
    } else if (id === 'walls') {
      // Cyber neon walls
      const wallMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, transparent: true, opacity: 0.7 });
      const w1 = new THREE.Mesh(new THREE.BoxGeometry(40, 8, 1), wallMat);
      w1.position.set(0, 4, -20);
      this.scene.add(w1);
      this.interactiveObjects.push(w1);
      this.colliders.push(new THREE.Box3().setFromObject(w1));
    } else if (id === 'dropper_gold') {
      // Gold Dropper
      const d = new THREE.Mesh(new THREE.BoxGeometry(3, 3, 3), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.95, roughness: 0.1 }));
      d.position.set(0, 8.5, -7);
      this.scene.add(d);
      this.interactiveObjects.push(d);
    } else if (id === 'floor_2') {
      // Second floor deck & stairs
      const f2 = new THREE.Mesh(new THREE.BoxGeometry(36, 1, 36), new THREE.MeshStandardMaterial({ color: 0x1e293b }));
      f2.position.set(0, 8, 0);
      this.scene.add(f2);
      this.interactiveObjects.push(f2);
      this.colliders.push(new THREE.Box3().setFromObject(f2));
    } else if (id === 'dropper_diamond') {
      // Diamond Mega Dropper
      const d = new THREE.Mesh(new THREE.OctahedronGeometry(2), new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.7 }));
      d.position.set(0, 9, -3);
      this.scene.add(d);
      this.interactiveObjects.push(d);
    } else if (id === 'golden_statue') {
      // Massive Golden Roblox Character Trophy
      const statMesh = buildCharacter(this.avatarConfig);
      statMesh.root.scale.set(1.8, 1.8, 1.8);
      statMesh.root.position.set(0, 8.5, 10);
      this.scene.add(statMesh.root);
      this.interactiveObjects.push(statMesh.root);
      sounds.playVictory();
    }
  }

  // --- RESPAWN / DEATH ---
  public respawn() {
    sounds.playOof();
    this.callbacks.onPlayerDied();

    if (this.currentMode === 'lobby') {
      this.playerPos.set(0, 4, 18);
    } else if (this.currentMode === 'obby') {
      const cp = this.checkpoints[this.currentCheckpointIdx];
      if (cp) {
        this.playerPos.copy(cp.pos);
      } else {
        this.playerPos.set(0, 4, 0);
      }
    } else if (this.currentMode === 'arena') {
      this.playerPos.set(0, 4, 0);
      this.playerHealth = 100;
      this.callbacks.onPlayerHealthChange(this.playerHealth, this.playerMaxHealth);
    } else if (this.currentMode === 'tycoon') {
      this.playerPos.set(0, 4, 10);
    }

    this.playerVelocity.set(0, 0, 0);
  }

  // --- MAIN ANIMATION & UPDATE LOOP ---
  private animate = () => {
    if (this.isDestroyed) return;
    this.animationFrameId = requestAnimationFrame(this.animate);

    const delta = Math.min(this.clock.getDelta(), 0.1);
    const time = this.clock.getElapsedTime();

    // 1. Player Physics & Movement
    this.updatePlayerMovement(delta, time);

    // 2. Camera Tracking
    this.updateCamera();

    // 3. Game Mode Specific Loops
    if (this.currentMode === 'lobby') {
      this.updateLobby(time, delta);
    } else if (this.currentMode === 'obby') {
      this.updateObby(delta);
    } else if (this.currentMode === 'arena') {
      this.updateArena(delta, time);
    } else if (this.currentMode === 'tycoon') {
      this.updateTycoon(delta);
    }

    // 4. Render Scene
    this.renderer.render(this.scene, this.camera);
  };

  private updatePlayerMovement(delta: number, time: number) {
    // Collect WASD / Arrow / Touch inputs
    let moveX = 0;
    let moveZ = 0;

    if (this.keys['KeyW'] || this.keys['ArrowUp']) moveZ -= 1;
    if (this.keys['KeyS'] || this.keys['ArrowDown']) moveZ += 1;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveX -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) moveX += 1;

    // Mobile touch virtual joystick
    if (Math.abs(this.touchMoveVector.x) > 0.1 || Math.abs(this.touchMoveVector.y) > 0.1) {
      moveX = this.touchMoveVector.x;
      moveZ = -this.touchMoveVector.y;
    }

    const isMoving = Math.abs(moveX) > 0.05 || Math.abs(moveZ) > 0.05;

    if (isMoving) {
      // Clear emote on move
      this.activeEmote = undefined;

      // Transform movement relative to camera angle
      const moveVec = new THREE.Vector3(moveX, 0, moveZ).normalize();
      const angle = Math.atan2(moveVec.x, moveVec.z);
      const targetRotation = angle + this.cameraAngleY;

      this.playerRotationY = targetRotation;

      const speed = 15;
      this.playerVelocity.x = Math.sin(targetRotation) * speed;
      this.playerVelocity.z = Math.cos(targetRotation) * speed;
    } else {
      this.playerVelocity.x *= 0.75;
      this.playerVelocity.z *= 0.75;
    }

    // Gravity
    this.playerVelocity.y -= 38 * delta;

    // Integrate position
    const nextPos = this.playerPos.clone().add(this.playerVelocity.clone().multiplyScalar(delta));

    // Collision Detection with Ground & Colliders
    this.isGrounded = false;
    const playerBox = new THREE.Box3().setFromCenterAndSize(
      new THREE.Vector3(nextPos.x, nextPos.y + 2.5, nextPos.z),
      new THREE.Vector3(1.8, 5.0, 1.8)
    );

    for (const collider of this.colliders) {
      if (playerBox.intersectsBox(collider)) {
        // Landing on top of a surface
        if (this.playerPos.y >= collider.max.y - 0.5 && this.playerVelocity.y <= 0) {
          nextPos.y = collider.max.y;
          this.playerVelocity.y = 0;
          this.isGrounded = true;
        } else {
          // Horizontal wall pushback
          this.playerVelocity.x = 0;
          this.playerVelocity.z = 0;
        }
      }
    }

    // Ground floor fallback (in lobby/tycoon/arena)
    if (this.currentMode !== 'obby' && nextPos.y < 0) {
      nextPos.y = 0;
      this.playerVelocity.y = 0;
      this.isGrounded = true;
    }

    // Hazard checks (Lava or Void)
    for (const hazard of this.hazards) {
      if (playerBox.intersectsBox(hazard.box)) {
        this.respawn();
        return;
      }
    }

    if (nextPos.y < -15) {
      this.respawn();
      return;
    }

    this.playerPos.copy(nextPos);

    // Update Player 3D Mesh
    if (this.playerMesh) {
      this.playerMesh.root.position.copy(this.playerPos);
      this.playerMesh.root.rotation.y = this.playerRotationY;
      this.playerMesh.updateAnimation(time, isMoving, this.isGrounded, this.activeEmote);
    }
  }

  private updateCamera() {
    // Spherical orbital camera around player
    const camTarget = this.playerPos.clone().setY(this.playerPos.y + 3.0);

    const x = camTarget.x + this.cameraDistance * Math.sin(this.cameraAngleY) * Math.cos(this.cameraAngleX);
    const y = camTarget.y + this.cameraDistance * Math.sin(this.cameraAngleX);
    const z = camTarget.z + this.cameraDistance * Math.cos(this.cameraAngleY) * Math.cos(this.cameraAngleX);

    this.camera.position.set(x, y, z);
    this.camera.lookAt(camTarget);
  }

  // --- MODE SPECIFIC UPDATES ---
  private updateLobby(time: number, delta: number) {
    // Portal collision triggers
    const playerBox = new THREE.Box3().setFromCenterAndSize(this.playerPos, new THREE.Vector3(2, 4, 2));
    for (const p of this.portals) {
      if (playerBox.intersectsBox(p.box)) {
        this.callbacks.onPortalEnter(p.mode);
        this.loadGameMode(p.mode);
        return;
      }
    }

    // Animate NPCs
    this.npcs.forEach((npc) => {
      npc.mesh.updateAnimation(time * npc.speed + npc.phase, false, true, 'dance');
    });
  }

  private updateObby(delta: number) {
    const playerBox = new THREE.Box3().setFromCenterAndSize(this.playerPos, new THREE.Vector3(2, 4, 2));

    // Checkpoint triggers
    this.checkpoints.forEach((cp, idx) => {
      const dist = this.playerPos.distanceTo(cp.pos);
      if (dist < 4.0 && !cp.reached) {
        cp.reached = true;
        this.currentCheckpointIdx = idx;
        cp.mesh.material = new THREE.MeshStandardMaterial({ color: 0x22c55e });
        sounds.playCheckpoint();
        this.callbacks.onCheckpointReached(cp.stage);

        // Win Obby condition!
        if (cp.stage === 5) {
          const timeSec = Math.floor((Date.now() - this.obbyStartTime) / 1000);
          sounds.playVictory();
          this.callbacks.onObbyCompleted(timeSec);
          this.callbacks.onCoinsEarned(500, 'Победа в Rainbow Obby!');
        }
      }
    });
  }

  private updateArena(delta: number, time: number) {
    // 1. Update Lasers / Projectiles
    for (let i = this.playerProjectiles.length - 1; i >= 0; i--) {
      const proj = this.playerProjectiles[i];
      proj.mesh.position.add(proj.vel.clone().multiplyScalar(delta));
      proj.life -= delta;

      // Check hit against enemies
      let hit = false;
      for (let j = this.arenaEnemies.length - 1; j >= 0; j--) {
        const enemy = this.arenaEnemies[j];
        if (proj.mesh.position.distanceTo(enemy.mesh.position) < 2.5) {
          enemy.hp -= 25;
          hit = true;
          sounds.playExplosion();

          // Flash enemy white
          enemy.mesh.position.y += 0.4;

          if (enemy.hp <= 0) {
            // Kill enemy!
            this.scene.remove(enemy.mesh);
            this.arenaEnemies.splice(j, 1);
            sounds.playCoin();
            this.callbacks.onArenaKill(100);
            this.callbacks.onCoinsEarned(enemy.type === 'boss' ? 150 : 35, 'Уничтожен враг в Арене');
          }
          break;
        }
      }

      if (hit || proj.life <= 0) {
        this.scene.remove(proj.mesh);
        this.playerProjectiles.splice(i, 1);
      }
    }

    // 2. Update Enemies AI tracking player
    this.arenaEnemies.forEach((enemy) => {
      const toPlayer = this.playerPos.clone().sub(enemy.mesh.position);
      toPlayer.y = 0;
      const dist = toPlayer.length();

      if (dist > 1.8) {
        toPlayer.normalize();
        enemy.mesh.position.add(toPlayer.multiplyScalar(enemy.speed * delta));
        enemy.mesh.rotation.y = Math.atan2(toPlayer.x, toPlayer.z);
      } else {
        // Attack player!
        this.playerHealth = Math.max(0, this.playerHealth - 18 * delta);
        this.callbacks.onPlayerHealthChange(Math.floor(this.playerHealth), this.playerMaxHealth);
        if (this.playerHealth <= 0) {
          this.respawn();
        }
      }
    });

    // 3. Wave Cleared -> Next Wave
    if (this.arenaEnemies.length === 0) {
      sounds.playVictory();
      this.callbacks.onArenaWaveCleared(this.arenaWave);
      this.callbacks.onCoinsEarned(100 * this.arenaWave, `Волна ${this.arenaWave} пройдена!`);
      this.spawnArenaWave(this.arenaWave + 1);
    }
  }

  private updateTycoon(delta: number) {
    // 1. Tycoon Droppers spawning resource blocks
    if (this.tycoonPurchased.has('dropper_1')) {
      this.tycoonDropperTimers['dropper_1'] = (this.tycoonDropperTimers['dropper_1'] || 0) + delta;
      const interval = this.tycoonPurchased.has('conveyor_speed') ? 1.0 : 2.0;
      if (this.tycoonDropperTimers['dropper_1'] >= interval) {
        this.tycoonDropperTimers['dropper_1'] = 0;
        this.spawnTycoonBlock(0xb45309, 8, 'bronze', -15);
      }
    }
    if (this.tycoonPurchased.has('dropper_2')) {
      this.tycoonDropperTimers['dropper_2'] = (this.tycoonDropperTimers['dropper_2'] || 0) + delta;
      const interval = this.tycoonPurchased.has('conveyor_speed') ? 1.2 : 2.4;
      if (this.tycoonDropperTimers['dropper_2'] >= interval) {
        this.tycoonDropperTimers['dropper_2'] = 0;
        this.spawnTycoonBlock(0x94a3b8, 25, 'silver', -11);
      }
    }
    if (this.tycoonPurchased.has('dropper_gold')) {
      this.tycoonDropperTimers['dropper_gold'] = (this.tycoonDropperTimers['dropper_gold'] || 0) + delta;
      if (this.tycoonDropperTimers['dropper_gold'] >= 2.5) {
        this.tycoonDropperTimers['dropper_gold'] = 0;
        this.spawnTycoonBlock(0xf59e0b, 75, 'gold', -7);
      }
    }
    if (this.tycoonPurchased.has('dropper_diamond')) {
      this.tycoonDropperTimers['dropper_diamond'] = (this.tycoonDropperTimers['dropper_diamond'] || 0) + delta;
      if (this.tycoonDropperTimers['dropper_diamond'] >= 3.0) {
        this.tycoonDropperTimers['dropper_diamond'] = 0;
        this.spawnTycoonBlock(0x38bdf8, 200, 'diamond', -3);
      }
    }

    // 2. Move blocks along conveyor belt
    const convSpeed = this.tycoonPurchased.has('conveyor_speed') ? 8.0 : 4.0;
    for (let i = this.tycoonBlocks.length - 1; i >= 0; i--) {
      const block = this.tycoonBlocks[i];
      block.mesh.position.z += convSpeed * delta;

      // Collector machine detection (at z = 8)
      if (block.mesh.position.z >= 8.5) {
        this.tycoonCash += block.value;
        sounds.playCoin();
        this.callbacks.onTycoonCashChange(this.tycoonCash);
        this.scene.remove(block.mesh);
        this.tycoonBlocks.splice(i, 1);
      }
    }

    // 3. Step on Tycoon Upgrade Button Pads
    for (const pad of this.tycoonPads) {
      if (this.tycoonPurchased.has(pad.id)) continue;
      const dist = this.playerPos.distanceTo(pad.pos);
      if (dist < 2.5) {
        this.purchaseTycoonUpgrade(pad.id, pad.cost);
      }
    }
  }

  private spawnTycoonBlock(color: number, value: number, type: string, startZ: number) {
    const geo = new THREE.BoxGeometry(1.2, 1.2, 1.2);
    const mat = new THREE.MeshStandardMaterial({ color, metalness: 0.6, roughness: 0.2 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(0, 1.2, startZ);
    mesh.castShadow = true;
    this.scene.add(mesh);
    this.tycoonBlocks.push({ mesh, value, type });
  }

  public destroy() {
    this.isDestroyed = true;
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('mousemove', this.handleMouseMove);
    window.removeEventListener('mouseup', this.handleMouseUp);
    window.removeEventListener('resize', this.handleResize);

    if (this.playerMesh) {
      this.playerMesh.cleanup();
    }
    this.clearCurrentScene();
    this.renderer.dispose();
    if (this.container.contains(this.renderer.domElement)) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
