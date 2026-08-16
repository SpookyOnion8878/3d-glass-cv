/** Three.js 3D scene — glass CV cards with artwork, live mini-viz, and 3D emblems */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const SECTION_CONFIG = [
    { id: 'about', label: 'About', color: 0x9b59b6, emoji: '🧅', angle: 0 },
    { id: 'skills', label: 'Skills', color: 0x8e44ad, emoji: '⚡', angle: Math.PI / 3 },
    { id: 'experience', label: 'Experience', color: 0xe74c3c, emoji: '💼', angle: (2 * Math.PI) / 3 },
    { id: 'education', label: 'Education', color: 0x3498db, emoji: '🎓', angle: Math.PI },
    { id: 'projects', label: 'Projects', color: 0x2ecc71, emoji: '🚀', angle: (4 * Math.PI) / 3 },
    { id: 'contact', label: 'Contact', color: 0xf39c12, emoji: '📡', angle: (5 * Math.PI) / 3 },
];

const CARD_HOVER_EMISSIVE = 0.65;
const CLICK_DRAG_THRESHOLD = 36;
const ENTRANCE_DURATION = 700;
const ENTRANCE_STAGGER = 120;
const PLANE_W = 1.78;
const PLANE_H = 2.38;

// Per-card floating 3D emblem configuration.
const EMBLEM_CONFIG = {
    about: { geo: () => new THREE.IcosahedronGeometry(0.17, 0), spin: [0.4, 0.6] },
    skills: { geo: () => new THREE.OctahedronGeometry(0.17), spin: [0.5, 0.7] },
    experience: { geo: () => new THREE.BoxGeometry(0.2, 0.2, 0.2), spin: [0.4, 0.5] },
    education: { geo: () => new THREE.TorusGeometry(0.13, 0.045, 12, 24), spin: [0.6, 0.3] },
    projects: { geo: () => new THREE.TetrahedronGeometry(0.2), spin: [0.5, 0.6] },
    contact: { geo: () => new THREE.SphereGeometry(0.11, 16, 16), spin: [0.3, 0.4] },
};

export class Scene3D {
    constructor(canvas, onCardClick, data) {
        this.canvas = canvas;
        this.onCardClick = onCardClick;
        this.data = data;
        this.cards = [];
        this.cardMeshes = [];
        this.labelElements = new Map();
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.hoveredCard = null;
        this.clock = new THREE.Clock();
        this._labelVector = new THREE.Vector3();
        this._camDir = new THREE.Vector3();
        this._cardNormal = new THREE.Vector3();
        this._pointerDown = null;
        this._frame = 0;
        this._rafId = 0;
        this._isMobile = window.innerWidth < 768;
        this._startTime = performance.now();
        this._vizStep = this._isMobile ? 4 : 3;
        this._tmpLookQuat = new THREE.Quaternion();
        this._tmpDir = new THREE.Vector3();
        this._zAxis = new THREE.Vector3(0, 0, 1);

        this._init();
        this._createScene();
        this._createParticles();
        this._createCards();
        this._createCenterOnion();
        this._createLabelOverlay();
        this._addEventListeners();
        this._animate();
    }

    _init() {
        const context = this.canvas.getContext('webgl2') || this.canvas.getContext('webgl');
        if (!context) {
            throw new Error('WebGL is not supported in this browser.');
        }

        this.scene = new THREE.Scene();
        this.scene.fog = new THREE.FogExp2(0x0a0a0f, 0.032);

        this.camera = new THREE.PerspectiveCamera(
            60,
            window.innerWidth / window.innerHeight,
            0.1,
            100
        );
        this.camera.position.set(0, 2, 8);

        this.renderer = new THREE.WebGLRenderer({
            canvas: this.canvas,
            antialias: !this._isMobile,
            powerPreference: 'high-performance',
        });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this._isMobile ? 1.5 : 2));
        this.renderer.setClearColor(0x0a0a0f, 1);
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.15;

        const pmrem = new THREE.PMREMGenerator(this.renderer);
        this._envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
        pmrem.dispose();
        this.scene.environment = this._envMap;

        this.controls = new OrbitControls(this.camera, this.canvas);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 4;
        this.controls.maxDistance = 15;
        this.controls.maxPolarAngle = Math.PI / 1.8;
        this.controls.autoRotate = true;
        this.controls.autoRotateSpeed = 0.5;
    }

    _createScene() {
        const ambient = new THREE.AmbientLight(0x6a4a8a, 0.45);
        this.scene.add(ambient);

        const keyLight = new THREE.DirectionalLight(0xe8d5ff, 1.2);
        keyLight.position.set(3, 6, 5);
        this.scene.add(keyLight);

        const pointLight = new THREE.PointLight(0x9b59b6, 2.5, 22);
        pointLight.position.set(0, 4, 0);
        this.scene.add(pointLight);

        const rimLight = new THREE.PointLight(0xe74c3c, 1.4, 18);
        rimLight.position.set(-6, 2, -4);
        this.scene.add(rimLight);

        const fillLight = new THREE.PointLight(0x3498db, 1.0, 18);
        fillLight.position.set(6, -1, 4);
        this.scene.add(fillLight);

        const underLight = new THREE.PointLight(0x8e44ad, 0.6, 12);
        underLight.position.set(0, -3, 0);
        this.scene.add(underLight);
    }

    _createParticles() {
        const count = this._isMobile ? 350 : 800;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 30;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 30;

            const color = new THREE.Color();
            color.setHSL(0.75 + Math.random() * 0.1, 0.6, 0.4 + Math.random() * 0.3);
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
        }

        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const material = new THREE.PointsMaterial({
            size: 0.04,
            vertexColors: true,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending,
        });

        this.particles = new THREE.Points(geometry, material);
        this.scene.add(this.particles);
    }

    _roundRectPath(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
    }

    _easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    // ---- Subdued per-section background artwork (drawn once) ----
    _drawArtwork(ctx, type, w, h, hex, accent) {
        const cx = w / 2;
        const cy = h * 0.3;

        switch (type) {
            case 'about': {
                const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, w * 0.55);
                g.addColorStop(0, accent(0.16));
                g.addColorStop(1, 'transparent');
                ctx.fillStyle = g;
                ctx.fillRect(0, 0, w, h);
                break;
            }
            case 'skills': {
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
                ctx.lineWidth = 1;
                const step = w / 8;
                for (let x = step; x < w; x += step) {
                    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
                }
                for (let y = step; y < h; y += step) {
                    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
                }
                break;
            }
            case 'experience': {
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
                ctx.lineWidth = 1;
                for (let i = 1; i <= 3; i++) {
                    const y = h * 0.5 + i * 0.12;
                    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
                }
                break;
            }
            case 'education': {
                ctx.strokeStyle = accent(0.1);
                ctx.lineWidth = 2;
                for (let i = 0; i < 12; i++) {
                    const a = (i / 12) * Math.PI * 2;
                    ctx.beginPath();
                    ctx.moveTo(cx, cy);
                    ctx.lineTo(cx + Math.cos(a) * w * 0.6, cy + Math.sin(a) * w * 0.6);
                    ctx.stroke();
                }
                break;
            }
            case 'projects': {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
                for (let i = 0; i < 20; i++) {
                    const x = ((i * 37) % 100) / 100 * w;
                    const y = ((i * 23) % 100) / 100 * h;
                    ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill();
                }
                break;
            }
            case 'contact': {
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
                ctx.lineWidth = 1;
                [0.15, 0.25, 0.35, 0.45].forEach((r) => {
                    ctx.beginPath(); ctx.arc(cx, cy, w * r, 0, Math.PI * 2); ctx.stroke();
                });
                break;
            }
        }
    }

    // ---- Live mini-visualizations driven by CV data ----
    _drawViz(type, ctx, w, h, data, t, hex) {
        ctx.textBaseline = 'middle';

        if (!data) return;

        switch (type) {
            case 'skills': {
                const rows = data.skills
                    .flatMap((c) => c.skills)
                    .sort((a, b) => b.level - a.level)
                    .slice(0, 4);
                const x0 = w * 0.16;
                const x1 = w * 0.86;
                const y0 = h * 0.52;
                const rowH = (h * 0.34 - (rows.length - 1) * h * 0.02) / rows.length;

                rows.forEach((sk, i) => {
                    const p = this._easeOutCubic(Math.min(1, Math.max(0, (t - 0.4 - i * 0.22) / 1.2)));
                    const y = y0 + i * (rowH + h * 0.02);

                    ctx.fillStyle = 'rgba(240, 238, 250, 0.85)';
                    ctx.font = `600 ${h * 0.026}px "Space Grotesk", "Segoe UI", sans-serif`;
                    ctx.textAlign = 'left';
                    ctx.fillText(sk.name, x0, y - rowH * 0.3);

                    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
                    ctx.fillRect(x0, y, x1 - x0, h * 0.018);

                    const fillW = (x1 - x0) * (sk.level / 100) * p;
                    if (fillW > 1) {
                        const g = ctx.createLinearGradient(x0, 0, x1, 0);
                        g.addColorStop(0, hex);
                        g.addColorStop(1, '#ffffff');
                        ctx.fillStyle = g;
                        ctx.fillRect(x0, y, fillW, h * 0.018);
                    }

                    ctx.fillStyle = 'rgba(240, 238, 250, 0.75)';
                    ctx.font = `500 ${h * 0.024}px "JetBrains Mono", "Consolas", monospace`;
                    ctx.textAlign = 'right';
                    ctx.fillText(`${Math.round(sk.level * p)}%`, x1, y);
                });
                break;
            }

            case 'experience': {
                const rows = data.experience;
                const cx = w * 0.5;
                const cy0 = h * 0.56;
                const cy1 = h * 0.8;
                const n = Math.max(1, rows.length - 1);

                ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
                ctx.lineWidth = 1;
                ctx.beginPath(); ctx.moveTo(cx, cy0); ctx.lineTo(cx, cy1); ctx.stroke();

                rows.forEach((exp, i) => {
                    const p = this._easeOutCubic(Math.min(1, Math.max(0, (t - 0.4 - i * 0.3) / 0.9)));
                    const y = cy0 + (cy1 - cy0) * (i / n);
                    const yr = String(exp.start_date).slice(0, 4);

                    ctx.beginPath();
                    ctx.arc(cx, y, 0.004 + 0.01 * p, 0, Math.PI * 2);
                    ctx.fillStyle = p >= 1 ? '#ffffff' : hex;
                    ctx.fill();
                    ctx.strokeStyle = hex;
                    ctx.lineWidth = 1;
                    ctx.stroke();

                    ctx.fillStyle = `rgba(240, 238, 250, ${(0.9 * p).toFixed(3)})`;
                    ctx.font = `600 ${h * 0.028}px "Space Grotesk", "Segoe UI", sans-serif`;
                    ctx.textAlign = 'right';
                    ctx.fillText(yr, cx - 0.12 * w, y);
                });
                break;
            }

            case 'projects': {
                const techs = {};
                data.projects.forEach((p) => p.technologies.forEach((t2) => { techs[t2] = (techs[t2] || 0) + 1; }));
                const entries = Object.entries(techs).sort((a, b) => b[1] - a[1]).slice(0, 4);
                const total = entries.reduce((s, e) => s + e[1], 0) || 1;
                const cx = w * 0.5;
                const cy = h * 0.68;
                const R = Math.min(w, h) * 0.13;
                const sweep = this._easeOutCubic(Math.min(1, Math.max(0, (t - 0.5) / 1.2)));
                let a0 = -Math.PI / 2;
                const lw = Math.min(w, h) * 0.03;

                entries.forEach(([name, count]) => {
                    const frac = count / total;
                    const a1 = a0 + frac * Math.PI * 2 * sweep;
                    ctx.beginPath();
                    ctx.arc(cx, cy, R, a0, a1);
                    ctx.strokeStyle = hex;
                    ctx.lineWidth = lw;
                    ctx.stroke();
                    a0 = a0 + frac * Math.PI * 2;
                });

                ctx.fillStyle = 'rgba(240, 238, 250, 0.92)';
                ctx.font = `700 ${h * 0.042}px "Space Grotesk", "Segoe UI", sans-serif`;
                ctx.textAlign = 'center';
                ctx.fillText(`${data.projects.length}`, cx, cy - h * 0.005);
                ctx.fillStyle = 'rgba(240, 238, 250, 0.6)';
                ctx.font = `500 ${h * 0.02}px "Space Grotesk", "Segoe UI", sans-serif`;
                ctx.fillText('PROJECTS', cx, cy + h * 0.045);
                break;
            }

            case 'education': {
                const rows = data.education;
                const cx = w * 0.5;
                const cy = h * 0.68;
                const R = Math.min(w, h) * 0.1;
                const p = this._easeOutCubic(Math.min(1, Math.max(0, (t - 0.5) / 1)));

                ctx.beginPath();
                ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p);
                ctx.strokeStyle = hex;
                ctx.lineWidth = Math.min(w, h) * 0.025;
                ctx.stroke();

                const from = rows[0] ? String(rows[0].start_date).slice(0, 4) : '—';
                const to = rows[rows.length - 1] ? String(rows[rows.length - 1].end_date).slice(0, 4) : '—';
                ctx.fillStyle = 'rgba(240, 238, 250, 0.85)';
                ctx.font = `700 ${h * 0.038}px "Space Grotesk", "Segoe UI", sans-serif`;
                ctx.textAlign = 'center';
                ctx.fillText(`${from} — ${to}`, cx, cy);
                ctx.fillStyle = 'rgba(240, 238, 250, 0.6)';
                ctx.font = `500 ${h * 0.02}px "Space Grotesk", "Segoe UI", sans-serif`;
                ctx.fillText('EDUCATION', cx, cy + h * 0.05);
                break;
            }

            case 'contact': {
                const cx = w * 0.5;
                const cy = h * 0.68;
                const Rmax = Math.min(w, h) * 0.16;
                for (let k = 0; k < 3; k++) {
                    const prog = (t * 0.5 + k / 3) % 1;
                    ctx.beginPath();
                    ctx.arc(cx, cy, Rmax * prog, 0, Math.PI * 2);
                    ctx.strokeStyle = `rgba(240, 238, 250, ${(0.5 * (1 - prog)).toFixed(3)})`;
                    ctx.lineWidth = Math.min(w, h) * 0.012;
                    ctx.stroke();
                }
                const pulse = 0.5 + 0.5 * Math.sin(t * 3);
                ctx.beginPath();
                ctx.arc(cx, cy, Math.min(w, h) * (0.02 + 0.006 * pulse), 0, Math.PI * 2);
                ctx.fillStyle = hex;
                ctx.fill();
                break;
            }

            case 'about': {
                const cx = w * 0.5;
                const cy = h * 0.68;
                const R = Math.min(w, h) * 0.13;

                ctx.beginPath();
                ctx.arc(cx, cy, R, 0, Math.PI * 2);
                ctx.strokeStyle = 'rgba(240, 238, 250, 0.18)';
                ctx.lineWidth = 1;
                ctx.stroke();

                ctx.setLineDash([4, 6]);
                ctx.beginPath();
                ctx.arc(cx, cy, R, t * 0.6, t * 0.6 + Math.PI * 1.2);
                ctx.strokeStyle = hex;
                ctx.stroke();
                ctx.setLineDash([]);

                const a = t * 0.8;
                ctx.beginPath();
                ctx.arc(cx + Math.cos(a) * R, cy + Math.sin(a) * R, Math.min(w, h) * 0.012, 0, Math.PI * 2);
                ctx.fillStyle = '#ffffff';
                ctx.fill();

                ctx.fillStyle = 'rgba(240, 238, 250, 0.85)';
                ctx.font = `700 ${h * 0.038}px "Space Grotesk", "Segoe UI", sans-serif`;
                ctx.textAlign = 'center';
                ctx.fillText(`${data.profile.years_experience}+ yrs`, cx, cy);
                break;
            }
        }
    }

    _createFaceRenderer(config, data, texSize) {
        const cw = texSize;
        const ch = Math.round(texSize * PLANE_H / PLANE_W);
        const hex = `#${config.color.toString(16).padStart(6, '0')}`;
        const accent = (a) => `${hex}${Math.round(a * 255).toString(16).padStart(2, '0')}`;
        const midX = cw / 2;

        // ---- static artwork layer ----
        const artCanvas = document.createElement('canvas');
        artCanvas.width = cw;
        artCanvas.height = ch;
        const aCtx = artCanvas.getContext('2d');
        aCtx.clearRect(0, 0, cw, ch);

        this._drawArtwork(aCtx, config.id, cw, ch, hex, accent);

        aCtx.strokeStyle = accent(0.5);
        aCtx.lineWidth = cw * 0.004;
        this._roundRectPath(aCtx, cw * 0.05, ch * 0.035, cw * 0.9, ch * 0.93, cw * 0.05);
        aCtx.stroke();

        aCtx.lineWidth = cw * 0.006;
        const t = cw * 0.08;
        const o = cw * 0.05;
        [[o, ch * 0.035], [cw - o, ch * 0.035], [o, ch * 0.965], [cw - o, ch * 0.965]].forEach(([x, y]) => {
            const sx = x < midX ? 1 : -1;
            const sy = y < ch * 0.5 ? 1 : -1;
            aCtx.beginPath();
            aCtx.moveTo(x + sx * t, y);
            aCtx.lineTo(x, y);
            aCtx.lineTo(x, y + sy * t);
            aCtx.stroke();
        });

        // accent line above label
        const lineGrad = aCtx.createLinearGradient(cw * 0.3, ch * 0.88, cw * 0.7, ch * 0.88);
        lineGrad.addColorStop(0, 'transparent');
        lineGrad.addColorStop(0.5, accent(0.6));
        lineGrad.addColorStop(1, 'transparent');
        aCtx.strokeStyle = lineGrad;
        aCtx.lineWidth = cw * 0.003;
        aCtx.beginPath();
        aCtx.moveTo(cw * 0.3, ch * 0.88);
        aCtx.lineTo(cw * 0.7, ch * 0.88);
        aCtx.stroke();

        aCtx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        aCtx.font = `600 ${ch * 0.04}px "Space Grotesk", "Segoe UI", sans-serif`;
        aCtx.textAlign = 'center';
        aCtx.textBaseline = 'middle';
        aCtx.letterSpacing = `${cw * 0.012}px`;
        aCtx.fillText(config.label.toUpperCase(), midX, ch * 0.92);

        const artTex = new THREE.CanvasTexture(artCanvas);
        artTex.needsUpdate = true;

        // ---- live mini-viz layer ----
        const vizCanvas = document.createElement('canvas');
        vizCanvas.width = cw;
        vizCanvas.height = ch;
        const vCtx = vizCanvas.getContext('2d');
        const vizTex = new THREE.CanvasTexture(vizCanvas);
        vizTex.needsUpdate = true;

        const draw = (t) => this._drawViz(config.id, vCtx, cw, ch, data, t, hex);

        return { artTex, vizTex, draw };
    }

    _createEmblem(config) {
        const cfg = EMBLEM_CONFIG[config.id];
        const geo = cfg.geo();
        const mat = new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            emissive: config.color,
            emissiveIntensity: 0.65,
            metalness: 0.7,
            roughness: 0.25,
            clearcoat: 1,
            clearcoatRoughness: 0.2,
            envMapIntensity: 1.3,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(0, 0.42, 0.2);
        mesh.userData.spin = cfg.spin;

        const glowMat = new THREE.MeshBasicMaterial({
            color: config.color,
            transparent: true,
            opacity: 0.16,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });
        const glow = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), glowMat);
        glow.position.set(0, 0.42, 0.1);

        return { mesh, glow };
    }

    _createCards() {
        const radius = 4.5;
        const texSize = this._isMobile ? 256 : 512;

        SECTION_CONFIG.forEach((config, i) => {
            const group = new THREE.Group();

            // dark metal backplate — classy rim around the glass
            const bezelGeo = new RoundedBoxGeometry(1.92, 2.52, 0.1, 3, 0.12);
            const bezelMat = new THREE.MeshStandardMaterial({
                color: 0x0c0c14,
                metalness: 0.9,
                roughness: 0.4,
                envMapIntensity: 0.8,
            });
            const bezel = new THREE.Mesh(bezelGeo, bezelMat);
            bezel.position.z = -0.03;

            // frosted glass slab
            const slabGeo = new RoundedBoxGeometry(1.8, 2.4, 0.12, 3, 0.1);
            const tint = new THREE.Color(config.color)
                .multiplyScalar(0.5)
                .lerp(new THREE.Color(0x0a0a12), 0.35);
            const slabMat = new THREE.MeshPhysicalMaterial({
                color: tint,
                metalness: 0.1,
                roughness: this._isMobile ? 0.35 : 0.12,
                transmission: this._isMobile ? 0.2 : 0.6,
                thickness: 0.7,
                ior: 1.5,
                clearcoat: 1,
                clearcoatRoughness: 0.08,
                transparent: this._isMobile,
                opacity: this._isMobile ? 0.9 : 1,
                envMapIntensity: 1.1,
            });
            const slab = new THREE.Mesh(slabGeo, slabMat);

            // face layers: artwork (static) + mini-viz (animated)
            const face = this._createFaceRenderer(config, this.data, texSize);
            const artMat = new THREE.MeshBasicMaterial({
                map: face.artTex,
                transparent: true,
                depthWrite: false,
                toneMapped: false,
                opacity: 0.95,
            });
            const art = new THREE.Mesh(new THREE.PlaneGeometry(PLANE_W, PLANE_H), artMat);
            art.position.z = 0.064;

            const vizMat = new THREE.MeshBasicMaterial({
                map: face.vizTex,
                transparent: true,
                depthWrite: false,
                toneMapped: false,
                opacity: 0.95,
            });
            const viz = new THREE.Mesh(new THREE.PlaneGeometry(PLANE_W, PLANE_H), vizMat);
            viz.position.z = 0.071;

            // floating 3D emblem
            const emblem = this._createEmblem(config);

            // soft additive glow behind the card
            const glowGeo = new THREE.PlaneGeometry(2.3, 2.9);
            const glowMat = new THREE.MeshBasicMaterial({
                color: config.color,
                transparent: true,
                opacity: 0.12,
                blending: THREE.AdditiveBlending,
                side: THREE.DoubleSide,
                depthWrite: false,
            });
            const glow = new THREE.Mesh(glowGeo, glowMat);
            glow.position.z = -0.14;

            group.add(glow, bezel, slab, art, viz, emblem.glow, emblem.mesh);

            const x = Math.cos(config.angle) * radius;
            const z = Math.sin(config.angle) * radius;
            group.position.set(x, 0, z);
            group.lookAt(0, 0, 0);

            group.userData = {
                sectionId: config.id,
                baseY: 0,
                color: config.color,
                slab,
                bezel,
                art,
                viz,
                vizTex: face.vizTex,
                vizDraw: face.draw,
                emblem: emblem.mesh,
                emblemGlow: emblem.glow,
                glow,
                hoverScale: 1,
                entranceDelay: i * ENTRANCE_STAGGER,
                entranceDone: false,
            };

            this.scene.add(group);
            this.cards.push(group);
            this.cardMeshes.push(slab, bezel, art, viz, emblem.mesh);
        });
    }

    _createLabelOverlay() {
        const container = document.getElementById('card-labels');
        if (!container) return;

        SECTION_CONFIG.forEach((config) => {
            const hex = `#${config.color.toString(16).padStart(6, '0')}`;
            const el = document.createElement('button');
            el.type = 'button';
            el.className = 'card-label hidden';
            el.dataset.section = config.id;
            el.style.setProperty('--label-accent', hex);

            const emojiSpan = document.createElement('span');
            emojiSpan.className = 'card-label-emoji';
            emojiSpan.textContent = config.emoji;

            const textSpan = document.createElement('span');
            textSpan.className = 'card-label-text';
            textSpan.textContent = config.label;

            el.append(emojiSpan, textSpan);
            el.addEventListener('click', () => this.onCardClick(config.id));
            el.addEventListener('mouseenter', () => {
                const card = this.cards.find(c => c.userData.sectionId === config.id);
                if (card) this._setCardHover(card, true);
            });
            el.addEventListener('mouseleave', () => {
                const card = this.cards.find(c => c.userData.sectionId === config.id);
                if (card && this.hoveredCard === card) this._setCardHover(card, false);
            });
            container.appendChild(el);
            this.labelElements.set(config.id, el);
        });
    }

    _createCenterOnion() {
        const geometry = new THREE.IcosahedronGeometry(0.6, 1);
        const material = new THREE.MeshStandardMaterial({
            color: 0x9b59b6,
            emissive: 0x9b59b6,
            emissiveIntensity: 0.5,
            metalness: 0.6,
            roughness: 0.25,
            wireframe: true,
            envMapIntensity: 1.2,
        });
        this.centerMesh = new THREE.Mesh(geometry, material);
        this.centerMesh.position.set(0, 0, 0);
        this.scene.add(this.centerMesh);

        const glowGeometry = new THREE.SphereGeometry(0.85, 16, 16);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0x9b59b6,
            transparent: true,
            opacity: 0.1,
        });
        this.glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
        this.scene.add(this.glowMesh);
    }

    _setCardHover(card, isHovered) {
        const { bezel, art, viz, glow, color, sectionId } = card.userData;
        const labelEl = this.labelElements.get(sectionId);

        if (isHovered) {
            if (this.hoveredCard && this.hoveredCard !== card) {
                this._setCardHover(this.hoveredCard, false);
            }
            this.hoveredCard = card;
            card.userData.hoverScale = 1.06;
            bezel.material.emissive = new THREE.Color(color);
            bezel.material.emissiveIntensity = 0.55;
            glow.material.opacity = 0.3;
            art.material.opacity = 1;
            viz.material.opacity = 1;
            this.canvas.style.cursor = 'pointer';
            this.controls.autoRotate = false;
            labelEl?.classList.add('hovered');
        } else {
            card.userData.hoverScale = 1;
            bezel.material.emissive = new THREE.Color(0x000000);
            bezel.material.emissiveIntensity = 0;
            glow.material.opacity = 0.12;
            art.material.opacity = 0.95;
            viz.material.opacity = 0.95;
            this.canvas.style.cursor = 'default';
            this.controls.autoRotate = true;
            labelEl?.classList.remove('hovered');
            if (this.hoveredCard === card) this.hoveredCard = null;
        }
    }

    _updateLabels() {
        this.cards.forEach((card) => {
            const el = this.labelElements.get(card.userData.sectionId);
            if (!el) return;

            this._labelVector.set(0, 1.55, 0.06);
            card.localToWorld(this._labelVector);
            this._labelVector.project(this.camera);

            if (this._labelVector.z > 1) {
                el.classList.add('hidden');
                return;
            }

            const x = (this._labelVector.x * 0.5 + 0.5) * window.innerWidth;
            const y = (-this._labelVector.y * 0.5 + 0.5) * window.innerHeight;

            this._camDir.subVectors(this.camera.position, card.position).normalize();
            this._cardNormal.set(0, 0, 1).applyQuaternion(card.quaternion);
            const facing = this._cardNormal.dot(this._camDir);

            if (facing < 0.15) {
                el.classList.add('hidden');
                return;
            }

            const dist = this.camera.position.distanceTo(card.position);
            const scale = Math.max(0.72, Math.min(1.08, 7.5 / dist));

            el.style.left = `${x}px`;
            el.style.top = `${y}px`;
            el.style.opacity = Math.min(1, facing * 1.1 + 0.25);
            el.style.transform = `translate(-50%, -50%) scale(${scale})`;
            el.classList.remove('hidden');
        });
    }

    _addEventListeners() {
        this._onResizeBound = () => this._onResize();
        this._onMouseMoveBound = (e) => this._onMouseMove(e);
        this._onPointerDownBound = (e) => this._onPointerDown(e);
        this._onClickBound = (e) => this._onClick(e);
        this._onCanvasLeaveBound = () => this._onCanvasLeave();

        window.addEventListener('resize', this._onResizeBound);
        this.canvas.addEventListener('mousemove', this._onMouseMoveBound);
        this.canvas.addEventListener('pointerdown', this._onPointerDownBound);
        this.canvas.addEventListener('click', this._onClickBound);
        this.canvas.addEventListener('pointerleave', this._onCanvasLeaveBound);
    }

    _onResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }

    _getCardFromEvent(event) {
        this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
        this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(this.cardMeshes);
        return intersects.length > 0 ? intersects[0].object.parent : null;
    }

    _onMouseMove(event) {
        const card = this._getCardFromEvent(event);
        if (card === this.hoveredCard) return;

        if (this.hoveredCard) {
            this._setCardHover(this.hoveredCard, false);
        }
        if (card) {
            this._setCardHover(card, true);
        }
    }

    _onPointerDown(event) {
        this._pointerDown = { x: event.clientX, y: event.clientY };
    }

    _onClick(event) {
        if (this._pointerDown) {
            const dx = event.clientX - this._pointerDown.x;
            const dy = event.clientY - this._pointerDown.y;
            this._pointerDown = null;
            if (dx * dx + dy * dy > CLICK_DRAG_THRESHOLD) return;
        }

        const card = this._getCardFromEvent(event);
        if (card) {
            this.onCardClick(card.userData.sectionId);
        }
    }

    _onCanvasLeave() {
        if (this.hoveredCard) {
            this._setCardHover(this.hoveredCard, false);
        }
    }

    focusCard(sectionId) {
        const card = this.cards.find(c => c.userData.sectionId === sectionId);
        if (!card) return;

        const { bezel, glow, color } = card.userData;
        bezel.material.emissive = new THREE.Color(color);
        bezel.material.emissiveIntensity = 0.7;
        glow.material.opacity = 0.35;

        setTimeout(() => {
            if (card !== this.hoveredCard) {
                bezel.material.emissive = new THREE.Color(0x000000);
                bezel.material.emissiveIntensity = 0;
                glow.material.opacity = 0.12;
            }
        }, 2000);
    }

    _easeOutBack(t) {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    }

    _animate() {
        this._rafId = requestAnimationFrame(() => this._animate());

        const elapsed = this.clock.getElapsedTime();
        const now = performance.now();
        const frame = ++this._frame;

        // refresh live mini-viz textures at a throttled rate
        if (frame % this._vizStep === 0) {
            this.cards.forEach((card) => {
                const ud = card.userData;
                ud.vizDraw(elapsed);
                ud.vizTex.needsUpdate = true;
            });
        }

        this.cards.forEach((card, i) => {
            const ud = card.userData;

            let entranceScale = 1;
            if (!ud.entranceDone) {
                const t = Math.min(1, (now - this._startTime - ud.entranceDelay) / ENTRANCE_DURATION);
                if (t >= 1) {
                    ud.entranceDone = true;
                } else {
                    entranceScale = Math.max(0.001, this._easeOutBack(t));
                }
            }

            card.position.y = ud.baseY + Math.sin(elapsed * 0.8 + i * 1.2) * 0.15;

            if (card === this.hoveredCard && ud.entranceDone) {
                this._tmpDir.subVectors(this.camera.position, card.position).normalize();
                if (this._tmpDir.dot(this._zAxis) > -0.9999) {
                    this._tmpLookQuat.setFromUnitVectors(this._zAxis, this._tmpDir);
                    card.quaternion.slerp(this._tmpLookQuat, 0.08);
                }
            } else {
                card.rotation.y = Math.sin(elapsed * 0.3 + i) * 0.05;
            }

            card.scale.setScalar(entranceScale * ud.hoverScale);

            // emblem: rotate + gentle bob
            const spin = ud.emblem.userData.spin;
            ud.emblem.rotation.x = elapsed * spin[0];
            ud.emblem.rotation.y = elapsed * spin[1];
            ud.emblem.position.y = 0.42 + Math.sin(elapsed * 1.2 + i * 2) * 0.03;

            if (card === this.hoveredCard) {
                const shimmer = CARD_HOVER_EMISSIVE + Math.sin(elapsed * 4) * 0.08;
                ud.bezel.material.emissiveIntensity = shimmer * 0.9;
                ud.glow.material.opacity = 0.24 + Math.sin(elapsed * 3) * 0.06;
            }
        });

        this.centerMesh.rotation.x = elapsed * 0.3;
        this.centerMesh.rotation.y = elapsed * 0.5;

        this.glowMesh.scale.setScalar(1 + Math.sin(elapsed * 1.5) * 0.1);

        if (this.particles) {
            this.particles.rotation.y = elapsed * 0.02;
        }

        if (frame % 2 === 0) {
            this._updateLabels();
        }

        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }

    dispose() {
        cancelAnimationFrame(this._rafId);
        window.removeEventListener('resize', this._onResizeBound);
        this.canvas.removeEventListener('mousemove', this._onMouseMoveBound);
        this.canvas.removeEventListener('pointerdown', this._onPointerDownBound);
        this.canvas.removeEventListener('click', this._onClickBound);
        this.canvas.removeEventListener('pointerleave', this._onCanvasLeaveBound);

        this.scene.traverse((obj) => {
            if (!obj.isMesh && !obj.isPoints) return;
            obj.geometry?.dispose();
            const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
            materials.forEach((mat) => {
                mat.map?.dispose();
                mat.dispose();
            });
        });

        this._envMap?.dispose();
        this.renderer.dispose();
    }
}