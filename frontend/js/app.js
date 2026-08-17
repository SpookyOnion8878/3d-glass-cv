/** Main application entry — wires 3D scene, API, and UI panels */

import { preloadAllData } from './api.js';
import { renderPanel, SECTION_LABELS } from './panels.js';
import { Scene3D } from './scene3d.js';

class App {
    constructor() {
        this.data = null;
        this.currentSection = null;
        this.scene = null;
        this.lastFocused = null;

        this.panel = document.getElementById('content-panel');
        this.panelBody = document.getElementById('panel-body');
        this.panelClose = document.getElementById('panel-close');
        this.loadingScreen = document.getElementById('loading-screen');
        this.navLinks = document.querySelectorAll('.nav-link');
        this.navToggle = document.getElementById('nav-toggle');
        this.navLinksContainer = document.querySelector('.nav-links');
    }

    async init() {
        try {
            this.data = await preloadAllData();
            this._initScene();
            this._bindEvents();
            this._hideLoading();
            this.openSection('about');
        } catch (error) {
            console.error('Failed to initialize:', error);
            this._showError(error);
        }
    }

    _showError(error) {
        this.panelBody.innerHTML = `
            <div class="section-header">
                <h2>Connection Error</h2>
                <p>Could not load CV data. Make sure the backend server is running on port 8000.</p>
                <p style="color: var(--text-muted); margin-top: 1rem; font-family: var(--font-mono); font-size: 0.8rem;">
                    ${escapeHtml(error.message)}
                </p>
            </div>`;
        this.panel.classList.add('open');
        this.panel.setAttribute('aria-hidden', 'false');
        this.panelClose.focus();
        this._hideLoading();
    }

    _initScene() {
        const canvas = document.getElementById('three-canvas');
        try {
            this.scene = new Scene3D(canvas, (sectionId) => this.openSection(sectionId), this.data);
        } catch (error) {
            console.error('3D scene failed to initialize:', error);
            canvas.classList.add('no-webgl');
        }
    }

    _bindEvents() {
        this.panelClose.addEventListener('click', () => this.closePanel());

        this.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.dataset.section;
                this.openSection(section);
                this.navLinksContainer.classList.remove('open');
            });
        });

        this.navToggle.addEventListener('click', () => {
            this.navLinksContainer.classList.toggle('open');
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') this.closePanel();
        });

        this.panel.addEventListener('keydown', (e) => {
            if (e.key !== 'Tab') return;
            const focusables = this.panel.querySelectorAll('a[href], button:not([disabled])');
            if (focusables.length === 0) return;
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        });
    }

    openSection(sectionId) {
        if (!this.data) return;

        const wasClosed = !this.panel.classList.contains('open');
        if (wasClosed) {
            this.lastFocused = document.activeElement;
        }

        this.currentSection = sectionId;
        this.panelBody.innerHTML = renderPanel(sectionId, this.data);
        this.panel.classList.add('open');
        this.panel.setAttribute('aria-hidden', 'false');
        document.title = `Project Portfolio — ${SECTION_LABELS[sectionId] || sectionId}`;

        this.navLinks.forEach(link => {
            link.classList.toggle('active', link.dataset.section === sectionId);
        });

        if (this.scene) {
            this.scene.focusCard(sectionId);
        }

        this.panelBody.scrollTop = 0;

        if (wasClosed) {
            this.panelClose.focus();
        }
    }

    closePanel() {
        if (!this.panel.classList.contains('open')) return;
        this.panel.classList.remove('open');
        this.panel.setAttribute('aria-hidden', 'true');
        this.navLinks.forEach(link => link.classList.remove('active'));
        this.currentSection = null;
        document.title = 'Evidence-Backed Project Portfolio';
        if (this.lastFocused && typeof this.lastFocused.focus === 'function') {
            this.lastFocused.focus();
        }
        this.lastFocused = null;
    }

    _hideLoading() {
        this.loadingScreen.classList.add('hidden');
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

const app = new App();
app.init();