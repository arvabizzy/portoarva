/**
 * Web OS / Desktop UI - Core Application Script
 * Pure Vanilla JavaScript (ES6+)
 * 
 * Features:
 * 1. WindowManager: draggable windows, z-index, minimize, maximize, close, active tab dock
 * 2. DesktopManager: icons, start menu, calendar, context menu, theme switcher
 * 3. TerminalApp: UNIX command line parser (help, whoami, projects, skills, socials, contact, game, etc.)
 * 4. GeoDashApp: Geometry Dash HTML5 Canvas arcade clone with continuous jump, obstacles & particle physics
 * 5. ContactApp: Direct links (Gmail, Instagram, WhatsApp) and direct message forwarding
 */

// =========================================================================
// KONFIGURASI KONTAK (Ganti nomor WhatsApp dan Email tujuan di sini)
// =========================================================================
const CONTACT_CONFIG = {
    // GANTI NOMOR WHATSAPP DI BAWAH INI (Format internasional tanpa '+', misal 6281211739840)
    whatsappNumber: "6281211739840",
    // GANTI ALAMAT EMAIL DI BAWAH INI
    emailAddress: "arvarizzygg@gmail.com",
    // GANTI URL INSTAGRAM DI BAWAH INI
    instagramUrl: "https://instagram.com/arzz_krz"
};

document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    // =========================================================================
    // AUDIO SYNTHESIS & SOUND FX HELPER
    // =========================================================================
    // [Logika Internal Aplikasi] - Mengelola efek suara sintetik dengan Web Audio API dan menyimpan preferensi volume
    class SoundFX {
        // [Logika Internal Aplikasi] - Menyiapkan konteks audio dan memuat level volume dari localStorage (default penuh)
        constructor() {
            this.ctx = null;
            const savedVol = localStorage.getItem("zyutta_os_volume");
            this.volume = savedVol !== null ? Math.max(0, Math.min(1, parseFloat(savedVol) / 100)) : 1.0;
        }

        // [Logika Internal Aplikasi] - Membatasi nilai volume 0-100%, menyimpannya ke localStorage, lalu menerapkannya ke efek suara
        setVolume(pct) {
            const clamped = Math.max(0, Math.min(100, Number(pct)));
            this.volume = clamped / 100;
            localStorage.setItem("zyutta_os_volume", String(clamped));
        }

        // [Logika Internal Aplikasi] - Membuat atau melanjutkan AudioContext agar audio dapat diputar sesuai kebijakan autoplay browser
        init() {
            if (!this.ctx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (AudioCtx) {
                    this.ctx = new AudioCtx();
                }
            }
            if (this.ctx && this.ctx.state === "suspended") {
                this.ctx.resume();
            }
        }

        // [Logika Internal Aplikasi] - Memainkan nada sine 600Hz yang turun ke 300Hz selama 40ms sebagai suara klik tombol
        playClick() {
            try {
                if (this.volume <= 0) return;
                this.init();
                if (!this.ctx) return;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = "sine";
                osc.frequency.setValueAtTime(600, this.ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 0.04);
                gain.gain.setValueAtTime(0.04 * this.volume, this.ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start();
                osc.stop(this.ctx.currentTime + 0.04);
            } catch (e) {
                // Audio might be blocked before user gesture
            }
        }

        // [Logika Internal Aplikasi] - Memainkan nada square 220Hz yang naik ke 580Hz selama 90ms sebagai efek lompat
        playJump() {
            try {
                if (this.volume <= 0) return;
                this.init();
                if (!this.ctx) return;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = "square";
                osc.frequency.setValueAtTime(220, this.ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(580, this.ctx.currentTime + 0.09);
                gain.gain.setValueAtTime(0.08 * this.volume, this.ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.09);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start();
                osc.stop(this.ctx.currentTime + 0.09);
            } catch (e) { }
        }

        // [Logika Internal Aplikasi] - Memainkan nada sawtooth 140Hz yang turun ke 40Hz selama 250ms sebagai efek tabrakan
        playCrash() {
            try {
                if (this.volume <= 0) return;
                this.init();
                if (!this.ctx) return;
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = "sawtooth";
                osc.frequency.setValueAtTime(140, this.ctx.currentTime);
                osc.frequency.exponentialRampToValueAtTime(40, this.ctx.currentTime + 0.25);
                gain.gain.setValueAtTime(0.18 * this.volume, this.ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);
                osc.connect(gain);
                gain.connect(this.ctx.destination);
                osc.start();
                osc.stop(this.ctx.currentTime + 0.25);
            } catch (e) { }
        }
    }

    const sfx = new SoundFX();

    // Toast Notification System (Pure Inline SVG Icons)
    const TOAST_ICONS = {
        zap: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>`,
        refresh: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10" /><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" /></svg>`,
        moon: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>`,
        wifi: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.55a11 11 0 0 1 14.08 0" /><path d="M1.42 9a16 16 0 0 1 21.16 0" /><path d="M8.53 16.11a6 6 0 0 1 6.95 0" /><line x1="12" y1="20" x2="12.01" y2="20" /></svg>`,
        battery: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="6" width="18" height="12" rx="2" ry="2" /><line x1="23" y1="13" x2="23" y2="11" /></svg>`,
        volume: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M15.54 8.46a5 5 0 0 1 0 7.07" /></svg>`,
        alert: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>`,
        mail: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" /><polyline points="22,6 12,13 2,6" /></svg>`,
        message: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>`,
        image: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><circle cx="8.5" cy="8.5" r="1.5" /><polyline points="21 15 16 10 5 21" /></svg>`,
        rocket: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" /><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" /></svg>`
    };

    // [Logika Internal Aplikasi] - Menampilkan notifikasi toast sementara dengan ikon SVG, lalu menghapusnya otomatis setelah 3,1 detik
    function showToast(message, iconKey = "zap") {
        const container = document.getElementById("toastContainer");
        if (!container) return;
        const iconSvg = TOAST_ICONS[iconKey] || TOAST_ICONS.zap;
        const toast = document.createElement("div");
        toast.className = "toast";
        toast.innerHTML = `<span class="toast-icon">${iconSvg}</span><span>${message}</span>`;
        container.appendChild(toast);
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 3100);
    }

    // =========================================================================
    // 1. WINDOW MANAGEMENT SYSTEM
    // =========================================================================
    // [Manajemen Window & Ikon Desktop] - Mengelola seluruh jendela aplikasi, posisi, lapisan, dan tab taskbar
    class WindowManager {
        // [Manajemen Window & Ikon Desktop] - Menyiapkan penyimpanan window, z-index awal, window aktif, dan konfigurasi enam aplikasi desktop
        constructor() {
            this.windows = new Map();
            this.highestZIndex = 100;
            this.activeWindowId = null;
            this.taskbarTabsContainer = document.getElementById("taskbarTabs");
            this.appConfigs = {
                about: {
                    title: "About.me",
                    icon: `<svg viewBox="0 0 24 24"><path fill="#00f2fe" d="M12 4a4 4 0 0 1 4 4 4 4 0 0 1-4 4 4 4 0 0 1-4-4 4 4 0 0 1 4-4m0 10c4.42 0 8 1.79 8 4v2H4v-2c0-2.21 3.58-4 8-4z"/></svg>`,
                    defaultPos: { w: 760, h: 560, t: 60, l: 160 }
                },
                projects: {
                    title: "Projects.dir",
                    icon: `<svg viewBox="0 0 24 24"><path fill="#f59e0b" d="M10 4H4c-1.11 0-2 .89-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-8l-2-2z"/></svg>`,
                    defaultPos: { w: 860, h: 570, t: 85, l: 220 }
                },
                terminal: {
                    title: "Terminal.sh",
                    icon: `<svg viewBox="0 0 24 24"><path fill="#10b981" d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2m0 14H4V8h16v10z"/></svg>`,
                    defaultPos: { w: 700, h: 460, t: 105, l: 280 }
                },
                game: {
                    title: "GeoDash.game",
                    icon: `<svg viewBox="0 0 24 24"><path fill="#06b6d4" d="M21 6H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2m-10 7H8v3H6v-3H3v-2h3V8h2v3h3v2zm4.5 2c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm4-3c-.83 0-1.5-.67-1.5-1.5S18.67 9 19.5 9s1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/></svg>`,
                    defaultPos: { w: 720, h: 510, t: 95, l: 250 }
                },
                contact: {
                    title: "Contact.exe",
                    icon: `<svg viewBox="0 0 24 24"><path fill="#38bdf8" d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/></svg>`,
                    defaultPos: { w: 660, h: 560, t: 75, l: 220 }
                },
                settings: {
                    title: "Settings.sys",
                    icon: `<svg viewBox="0 0 24 24"><path fill="#94a3b8" d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>`,
                    defaultPos: { w: 520, h: 420, t: 120, l: 300 }
                }
            };

            this.initWindows();
        }

        // [Manajemen Window & Ikon Desktop] - Mendaftarkan setiap elemen .window ke dalam state, memasang drag, kontrol, dan fokus klik
        initWindows() {
            document.querySelectorAll(".window").forEach((winEl) => {
                const appId = winEl.dataset.appid;
                if (!appId) return;

                const winState = {
                    el: winEl,
                    appId: appId,
                    isOpen: false,
                    isMinimized: false,
                    isMaximized: false,
                    prevRect: null,
                    tabEl: null
                };

                this.windows.set(appId, winState);
                this.setupDragging(winState);
                this.setupControls(winState);

                // Bring to front on click anywhere inside window
                winEl.addEventListener("mousedown", () => {
                    this.focusWindow(appId);
                });
                winEl.addEventListener("touchstart", () => {
                    this.focusWindow(appId);
                }, { passive: true });
            });
        }

        // [Manajemen Window & Ikon Desktop] - Mengaktifkan penggeseran window lewat header menggunakan mouse atau sentuh dengan batas area desktop
        setupDragging(winState) {
            const header = winState.el.querySelector(".window-header");
            if (!header) return;

            let isDragging = false;
            let startX = 0;
            let startY = 0;
            let initialLeft = 0;
            let initialTop = 0;

            // [Manajemen Window & Ikon Desktop] - Memulai drag saat header ditekan, mengabaikan tombol kontrol, lalu memasang listener gerak pointer
            const onPointerDown = (e) => {
                // Ignore if clicking on control buttons
                if (e.target.closest(".window-controls")) return;
                if (winState.isMaximized) return;

                isDragging = true;
                this.focusWindow(winState.appId);

                const clientX = e.type.startsWith("touch") ? e.touches[0].clientX : e.clientX;
                const clientY = e.type.startsWith("touch") ? e.touches[0].clientY : e.clientY;

                startX = clientX;
                startY = clientY;

                const rect = winState.el.getBoundingClientRect();
                initialLeft = rect.left;
                initialTop = rect.top;

                document.addEventListener("mousemove", onPointerMove);
                document.addEventListener("mouseup", onPointerUp);
                document.addEventListener("touchmove", onPointerMove, { passive: false });
                document.addEventListener("touchend", onPointerUp);
            };

            // [Manajemen Window & Ikon Desktop] - Menghitung perpindahan pointer dan membatasi posisi window agar tetap berada di dalam desktop
            const onPointerMove = (e) => {
                if (!isDragging) return;
                if (e.cancelable) e.preventDefault();

                const clientX = e.type.startsWith("touch") ? e.touches[0].clientX : e.clientX;
                const clientY = e.type.startsWith("touch") ? e.touches[0].clientY : e.clientY;

                const deltaX = clientX - startX;
                const deltaY = clientY - startY;

                let newLeft = initialLeft + deltaX;
                let newTop = initialTop + deltaY;

                // Desktop bounds checking
                const maxLeft = window.innerWidth - 80;
                const maxTop = window.innerHeight - 80;
                newLeft = Math.max(-winState.el.offsetWidth + 120, Math.min(newLeft, maxLeft));
                newTop = Math.max(0, Math.min(newTop, maxTop));

                winState.el.style.left = `${newLeft}px`;
                winState.el.style.top = `${newTop}px`;
            };

            // [Manajemen Window & Ikon Desktop] - Mengakhiri drag dan melepaskan seluruh listener pergerakan pointer
            const onPointerUp = () => {
                isDragging = false;
                document.removeEventListener("mousemove", onPointerMove);
                document.removeEventListener("mouseup", onPointerUp);
                document.removeEventListener("touchmove", onPointerMove);
                document.removeEventListener("touchend", onPointerUp);
            };

            header.addEventListener("mousedown", onPointerDown);
            header.addEventListener("touchstart", onPointerDown, { passive: true });
        }

        // [Manajemen Window & Ikon Desktop] - Memasang handler tombol minimize, maximize, close, serta double-click header untuk maximize
        setupControls(winState) {
            const btnMin = winState.el.querySelector(".win-min");
            const btnMax = winState.el.querySelector(".win-max");
            const btnClose = winState.el.querySelector(".win-close");

            if (btnMin) {
                btnMin.addEventListener("click", (e) => {
                    e.stopPropagation();
                    sfx.playClick();
                    this.minimizeWindow(winState.appId);
                });
            }

            if (btnMax) {
                btnMax.addEventListener("click", (e) => {
                    e.stopPropagation();
                    sfx.playClick();
                    this.toggleMaximize(winState.appId);
                });
            }

            if (btnClose) {
                btnClose.addEventListener("click", (e) => {
                    e.stopPropagation();
                    sfx.playClick();
                    this.closeWindow(winState.appId);
                });
            }

            // Double click header to toggle maximize
            const header = winState.el.querySelector(".window-header");
            if (header) {
                header.addEventListener("dblclick", (e) => {
                    if (!e.target.closest(".window-controls")) {
                        this.toggleMaximize(winState.appId);
                    }
                });
            }
        }

        // [Manajemen Window & Ikon Desktop] - Membuka window aplikasi, menyesuaikan posisi untuk layar kecil, dan membuat tab taskbar
        openWindow(appId) {
            const winState = this.windows.get(appId);
            if (!winState) return;

            sfx.playClick();

            // If already open but minimized, restore it
            if (winState.isOpen && winState.isMinimized) {
                this.restoreWindow(appId);
                return;
            }

            // If already open and visible, just bring to front
            if (winState.isOpen && !winState.isMinimized) {
                this.focusWindow(appId);
                return;
            }

            winState.isOpen = true;
            winState.isMinimized = false;
            winState.el.classList.add("window-open");
            winState.el.classList.remove("window-minimized");

            // Adaptive positioning for small screens
            if (window.innerWidth <= 768) {
                winState.el.style.left = "2%";
                winState.el.style.top = "10px";
                winState.el.style.width = "96vw";
                winState.el.style.height = "calc(100vh - var(--taskbar-height) - 20px)";
            }

            this.focusWindow(appId);
            this.createTaskbarTab(appId);

            // App-specific trigger hooks
            if (appId === "game" && window.geoDashApp) {
                window.geoDashApp.onWindowOpened();
            }
            if (appId === "terminal") {
                const input = document.getElementById("terminalInput");
                if (input) setTimeout(() => input.focus(), 100);
            }
        }

        // [Manajemen Window & Ikon Desktop] - Menutup window, menghapus tab taskbar, dan mengalihkan fokus ke window terbuka berikutnya
        closeWindow(appId) {
            const winState = this.windows.get(appId);
            if (!winState || !winState.isOpen) return;

            winState.isOpen = false;
            winState.isMinimized = false;
            winState.el.classList.remove("window-open", "active-window");

            // App-specific cleanup hook
            if (appId === "game" && window.geoDashApp) {
                window.geoDashApp.stopGameLoop();
            }

            this.removeTaskbarTab(appId);

            if (this.activeWindowId === appId) {
                this.activeWindowId = null;
                // Focus the top-most remaining open window
                let nextTopApp = null;
                let highestZ = -1;
                this.windows.forEach((ws, id) => {
                    if (ws.isOpen && !ws.isMinimized) {
                        const z = parseInt(ws.el.style.zIndex || 0, 10);
                        if (z > highestZ) {
                            highestZ = z;
                            nextTopApp = id;
                        }
                    }
                });
                if (nextTopApp) {
                    this.focusWindow(nextTopApp);
                }
            }
        }

        // [Manajemen Window & Ikon Desktop] - Meminimalkan window ke taskbar dan menjeda game jika aplikasi yang diminimalkan adalah game
        minimizeWindow(appId) {
            const winState = this.windows.get(appId);
            if (!winState || !winState.isOpen || winState.isMinimized) return;

            winState.isMinimized = true;
            winState.el.classList.add("window-minimized");
            winState.el.classList.remove("active-window");

            if (winState.tabEl) {
                winState.tabEl.classList.remove("active");
            }

            if (appId === "game" && window.geoDashApp) {
                window.geoDashApp.pauseGame();
            }

            if (this.activeWindowId === appId) {
                this.activeWindowId = null;
            }
        }

        // [Manajemen Window & Ikon Desktop] - Memulihkan window yang diminimalkan dan melanjutkan game jika sebelumnya dijeda
        restoreWindow(appId) {
            const winState = this.windows.get(appId);
            if (!winState || !winState.isOpen) return;

            winState.isMinimized = false;
            winState.el.classList.remove("window-minimized");
            this.focusWindow(appId);

            if (appId === "game" && window.geoDashApp) {
                window.geoDashApp.resumeGame();
            }
        }

        // [Manajemen Window & Ikon Desktop] - Mengalihkan window antara ukuran normal dan penuh dengan menyimpan ukuran sebelumnya
        toggleMaximize(appId) {
            const winState = this.windows.get(appId);
            if (!winState || !winState.isOpen) return;

            if (!winState.isMaximized) {
                // Save current bounding box
                winState.prevRect = {
                    left: winState.el.style.left,
                    top: winState.el.style.top,
                    width: winState.el.style.width,
                    height: winState.el.style.height
                };
                winState.el.classList.add("window-maximized");
                winState.isMaximized = true;
            } else {
                winState.el.classList.remove("window-maximized");
                if (winState.prevRect) {
                    winState.el.style.left = winState.prevRect.left;
                    winState.el.style.top = winState.prevRect.top;
                    winState.el.style.width = winState.prevRect.width;
                    winState.el.style.height = winState.prevRect.height;
                }
                winState.isMaximized = false;
            }
            this.focusWindow(appId);
        }

        // [Manajemen Window & Ikon Desktop] - Menaikkan z-index window ke lapisan teratas dan menandainya sebagai jendela aktif
        focusWindow(appId) {
            const winState = this.windows.get(appId);
            if (!winState || !winState.isOpen) return;

            this.highestZIndex += 1;
            winState.el.style.zIndex = this.highestZIndex;
            this.activeWindowId = appId;

            // Update active states
            this.windows.forEach((ws, id) => {
                if (id === appId) {
                    ws.el.classList.add("active-window");
                    if (ws.tabEl) ws.tabEl.classList.add("active");
                } else {
                    ws.el.classList.remove("active-window");
                    if (ws.tabEl) ws.tabEl.classList.remove("active");
                }
            });
        }

        // [Manajemen Window & Ikon Desktop] - Membuat tab taskbar yang menyinkronkan state minimize, fokus, dan pemulihan window
        createTaskbarTab(appId) {
            const winState = this.windows.get(appId);
            if (!winState || winState.tabEl) return;

            const cfg = this.appConfigs[appId] || { title: appId, icon: "" };
            const tab = document.createElement("button");
            tab.className = "taskbar-tab active";
            tab.innerHTML = `<span class="tab-icon">${cfg.icon}</span><span class="tab-title">${cfg.title}</span>`;
            tab.title = cfg.title;

            tab.addEventListener("click", () => {
                sfx.playClick();
                if (winState.isMinimized) {
                    this.restoreWindow(appId);
                } else if (this.activeWindowId === appId) {
                    this.minimizeWindow(appId);
                } else {
                    this.focusWindow(appId);
                }
            });

            this.taskbarTabsContainer.appendChild(tab);
            winState.tabEl = tab;
        }

        // [Manajemen Window & Ikon Desktop] - Menghapus tab taskbar milik window saat jendela tersebut ditutup
        removeTaskbarTab(appId) {
            const winState = this.windows.get(appId);
            if (!winState || !winState.tabEl) return;

            if (winState.tabEl.parentNode) {
                winState.tabEl.parentNode.removeChild(winState.tabEl);
            }
            winState.tabEl = null;
        }
    }

    const windowManager = new WindowManager();
    window.windowManager = windowManager;

    // =========================================================================
    // 2. DESKTOP ENVIRONMENT & UI MANAGER
    // =========================================================================
    // [Boot Screen & Power System] - Mengelola lingkungan desktop: boot, ikon, start menu, jam, kalender, dan system tray
    class DesktopManager {
        // [Boot Screen & Power System] - Menginisialisasi seluruh komponen desktop sekaligus memulai boot screen dan pemantauan sistem
        constructor() {
            this.desktopIcons = document.querySelectorAll(".desktop-icon");
            this.startBtn = document.getElementById("startBtn");
            this.startMenu = document.getElementById("startMenu");
            this.contextMenu = document.getElementById("desktopContextMenu");
            this.trayClock = document.getElementById("trayClock");
            this.calendarPopover = document.getElementById("calendarPopover");
            this.volumePopover = document.getElementById("volumePopover");
            this.wifiPopover = document.getElementById("wifiPopover");
            this.batteryStatusText = "100% (Mode Standar)";
            this.initBootScreen();
            this.initEvents();
            this.startClock();
            this.initCalendar();
            this.initBatteryMonitor();
            this.initVolumeControl();
            this.initWifiControl();
            this.loadSavedWallpaper();
        }

        // [Boot Screen & Power System] - Menyiapkan animasi progress bar dan log booting selama 3 detik sebelum layar utama tampil
        initBootScreen() {
            const bootScreen = document.getElementById("bootScreen");
            const btnStart = document.getElementById("btnBootStart");
            const progressWrap = document.getElementById("bootProgressWrap");
            const progressBar = document.getElementById("bootProgressBar");
            const percentEl = document.getElementById("bootPercent");
            const logBox = document.getElementById("bootLogBox");

            if (!bootScreen || !btnStart) return;

            // [Boot Screen & Power System] - Lima tahap pesan loading yang ditampilkan berurutan sesuai persentase progres boot
            const bootSteps = [
                { pct: 0, text: ">_< Memuat kernel Zyutta OS..." },
                { pct: 22, text: "( •_•)>⌐■-■ Menyinkronkan antarmuka & window manager..." },
                { pct: 48, text: "(* ^ ω ^) Menginisialisasi sistem file & modul aplikasi..." },
                { pct: 74, text: "(⌐■_■) Memeriksa koneksi jaringan & perangkat..." },
                { pct: 100, text: ">_< Sistem Siap! [100%]", done: true }
            ];

            let booted = false;

            // [Boot Screen & Power System] - Memulai proses boot saat tombol Power ditekan, mencegah eksekusi ulang, lalu memutar suara klik
            const startBootSequence = () => {
                if (booted) return;
                booted = true;
                sfx.playClick();

                btnStart.style.display = "none";
                if (progressWrap) progressWrap.style.display = "flex";

                const duration = 3000; // Exact 3 seconds
                const startTime = performance.now();
                let lastLoggedIdx = -1;

                // [Boot Screen & Power System] - Menghitung persentase progres tiap frame, memperbarui log, lalu menghilangkan layar boot setelah selesai
                const tick = (now) => {
                    const elapsed = now - startTime;
                    const ratio = Math.min(1, elapsed / duration);
                    const pct = Math.floor(ratio * 100);

                    if (progressBar) progressBar.style.width = `${pct}%`;
                    if (percentEl) percentEl.textContent = `${pct}%`;

                    for (let i = lastLoggedIdx + 1; i < bootSteps.length; i++) {
                        if (pct >= bootSteps[i].pct) {
                            lastLoggedIdx = i;
                            if (logBox) {
                                const line = document.createElement("div");
                                line.className = `boot-log-line${bootSteps[i].done ? " done" : ""}`;
                                line.textContent = bootSteps[i].text;
                                logBox.appendChild(line);
                                if (logBox.children.length > 4) {
                                    logBox.removeChild(logBox.firstChild);
                                }
                            }
                        }
                    }

                    if (ratio < 1) {
                        requestAnimationFrame(tick);
                    } else {
                        setTimeout(() => {
                            bootScreen.classList.add("fade-out");
                            setTimeout(() => {
                                bootScreen.style.display = "none";
                                showToast("Selamat datang di Zyutta OS Desktop! Klik ikon di kiri untuk mulai.", "rocket");
                            }, 450);
                        }, 180);
                    }
                };

                requestAnimationFrame(tick);
            };

            btnStart.addEventListener("click", startBootSequence);
        }

        // [Manajemen Window & Ikon Desktop] - Memasang seluruh event desktop: ikon, start menu, kalender, tray, wallpaper, dan menu konteks
        initEvents() {
            // Desktop Icon Double-click or Single-click handling
            let lastClickTime = 0;
            let lastClickedId = null;

            this.desktopIcons.forEach((icon) => {
                const appId = icon.dataset.appid;

                // [Manajemen Window & Ikon Desktop] - Membuka aplikasi saat ikon diklik dua kali (atau sekali di layar sentuh) dan menandai ikon terpilih
                icon.addEventListener("click", () => {
                    this.desktopIcons.forEach((i) => i.classList.remove("selected"));
                    icon.classList.add("selected");

                    const now = Date.now();
                    // Mobile single-tap or double click detection
                    if (window.innerWidth <= 768 || (now - lastClickTime < 380 && lastClickedId === appId)) {
                        windowManager.openWindow(appId);
                        lastClickTime = 0;
                        lastClickedId = null;
                    } else {
                        lastClickTime = now;
                        lastClickedId = appId;
                    }
                });

                // [Manajemen Window & Ikon Desktop] - Membuka aplikasi dari ikon lewat tombol Enter atau Spasi untuk aksesibilitas keyboard
                // Keyboard accessibility
                icon.addEventListener("keydown", (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        windowManager.openWindow(appId);
                    }
                });
            });

            // [Tombol Start & Start Menu] - Menutup Start Menu dan popover lain saat pengguna mengklik di luar area yang relevan
            // Clear icon selection on empty desktop click
            document.getElementById("desktop").addEventListener("click", (e) => {
                if (!e.target.closest(".desktop-icon") && !e.target.closest(".start-menu") && !e.target.closest(".taskbar")) {
                    this.desktopIcons.forEach((i) => i.classList.remove("selected"));
                }
                if (!e.target.closest("#startMenu") && !e.target.closest("#startBtn")) {
                    this.closeStartMenu();
                }
                if (!e.target.closest("#desktopContextMenu")) {
                    this.closeContextMenu();
                }
                if (!e.target.closest("#calendarPopover") && !e.target.closest("#trayClock")) {
                    this.closeCalendar();
                }
                if (!e.target.closest("#volumePopover") && !e.target.closest("#trayVolume")) {
                    this.closeVolumePopover();
                }
                if (!e.target.closest("#wifiPopover") && !e.target.closest("#trayWifi")) {
                    this.closeWifiPopover();
                }
            });

            // [Tombol Start & Start Menu] - Mengubah tampilan tombol Start dan membuka atau menutup popup Start Menu
            // Start Button & Menu
            this.startBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                sfx.playClick();
                this.toggleStartMenu();
            });

            // [Tombol Start & Start Menu] - Membuka aplikasi yang dipilih dari Start Menu lalu menutup menu tersebut
            // Start Menu App Items
            document.querySelectorAll(".start-app-item").forEach((item) => {
                item.addEventListener("click", () => {
                    const appId = item.dataset.appid;
                    if (appId) {
                        windowManager.openWindow(appId);
                        this.closeStartMenu();
                    }
                });
            });

            // [Tombol Start & Start Menu] - Menyaring daftar aplikasi Start Menu secara real-time berdasarkan judul atau subjudul
            // Start Menu Search live filter
            const startSearch = document.getElementById("startSearchInput");
            if (startSearch) {
                startSearch.addEventListener("input", (e) => {
                    const q = e.target.value.toLowerCase().trim();
                    document.querySelectorAll(".start-app-item").forEach((item) => {
                        const title = item.querySelector(".start-app-title").textContent.toLowerCase();
                        const sub = item.querySelector(".start-app-sub").textContent.toLowerCase();
                        if (title.includes(q) || sub.includes(q)) {
                            item.style.display = "flex";
                        } else {
                            item.style.display = "none";
                        }
                    });
                });
            }

            // [Boot Screen & Power System] - Menutup Start Menu, menampilkan layar shutdown, lalu menutup jendela browser setelah 1,5 detik
            // Shutdown OS button
            const btnShutdown = document.getElementById("btnShutdownOS");
            const shutdownScreen = document.getElementById("shutdownScreen");
            const shutdownContent = document.getElementById("shutdownContent");
            if (btnShutdown && shutdownScreen) {
                btnShutdown.addEventListener("click", () => {
                    sfx.playClick();
                    this.closeStartMenu();
                    shutdownScreen.style.display = "flex";

                    setTimeout(() => {
                        window.close();
                        // Fallback if browser blocks window.close()
                        setTimeout(() => {
                            if (shutdownContent) shutdownContent.style.display = "none";
                            try {
                                window.location.href = "about:blank";
                            } catch (e) { }
                        }, 150);
                    }, 1500);
                });
            }

            // [Boot Screen & Power System] - Menampilkan notifikasi restart lalu memuat ulang halaman setelah 450 milidetik
            // Restart OS button
            const btnRestart = document.getElementById("btnRestartOS");
            if (btnRestart) {
                btnRestart.addEventListener("click", () => {
                    sfx.playClick();
                    this.closeStartMenu();
                    showToast("Restarting Zyutta OS...", "refresh");
                    setTimeout(() => location.reload(), 450);
                });
            }

            // [Manajemen Window & Ikon Desktop] - Membuka menu konteks di posisi kursor saat pengguna mengklik kanan area desktop
            // Desktop Context Menu (Right Click)
            document.getElementById("desktop").addEventListener("contextmenu", (e) => {
                if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
                e.preventDefault();
                this.openContextMenu(e.clientX, e.clientY);
            });

            // [Manajemen Window & Ikon Desktop] - Menjalankan aksi menu konteks seperti membuka aplikasi atau mengubah mode fullscreen
            // Context Menu Actions
            document.querySelectorAll(".context-item").forEach((item) => {
                item.addEventListener("click", () => {
                    const action = item.dataset.action;
                    this.closeContextMenu();
                    if (action === "open-about") windowManager.openWindow("about");
                    if (action === "open-projects") windowManager.openWindow("projects");
                    if (action === "open-terminal") windowManager.openWindow("terminal");
                    if (action === "open-contact") windowManager.openWindow("contact");
                    if (action === "open-game") windowManager.openWindow("game");
                    if (action === "open-settings") windowManager.openWindow("settings");
                    if (action === "toggle-fullscreen") {
                        if (!document.fullscreenElement) {
                            document.documentElement.requestFullscreen().catch(() => { });
                        } else {
                            document.exitFullscreen().catch(() => { });
                        }
                    }
                });
            });

            // [Logika Internal Aplikasi] - Membuka jendela Contact.exe dari tombol yang tersedia di dalam About.me
            // Button in About.me to open Contact.exe
            const btnOpenContact = document.getElementById("btnOpenContactFromAbout");
            if (btnOpenContact) {
                btnOpenContact.addEventListener("click", () => {
                    windowManager.openWindow("contact");
                });
            }

            // [Jam & Kalender] - Membuka atau menutup popup kalender saat jam di taskbar diklik
            // Tray Clock & Calendar Toggle
            this.trayClock.addEventListener("click", (e) => {
                e.stopPropagation();
                sfx.playClick();
                this.toggleCalendar();
            });

            // [Logika Internal Aplikasi] - Mengganti wallpaper desktop sesuai kartu pilihan di panel Settings.sys
            // Wallpaper Cards & Custom URL in Settings.sys
            document.querySelectorAll(".wallpaper-card").forEach((card) => {
                card.addEventListener("click", () => {
                    sfx.playClick();
                    const wpUrl = card.dataset.wallpaper;
                    if (wpUrl) {
                        this.applyWallpaper(wpUrl);
                    }
                });
            });

            const btnApplyWpUrl = document.getElementById("btnApplyWallpaperUrl");
            const customWpInput = document.getElementById("customWallpaperUrl");
            if (btnApplyWpUrl && customWpInput) {
                // [Logika Internal Aplikasi] - Memvalidasi URL wallpaper kustom lalu menerapkannya ke desktop melalui Settings.sys
                const submitCustomWallpaper = () => {
                    const url = customWpInput.value.trim();
                    if (!url) {
                        showToast("Mohon masukkan URL gambar wallpaper terlebih dahulu.", "alert");
                        customWpInput.focus();
                        return;
                    }
                    sfx.playClick();
                    this.applyWallpaper(url, true);
                };
                btnApplyWpUrl.addEventListener("click", submitCustomWallpaper);
                customWpInput.addEventListener("keydown", (e) => {
                    if (e.key === "Enter") {
                        e.preventDefault();
                        submitCustomWallpaper();
                    }
                });
            }

            // [System Tray] - Membuka atau menutup popover status jaringan saat ikon Wi-Fi di taskbar diklik
            // Tray Interactive Popovers (Wi-Fi, Volume, Battery)
            const trayWifi = document.getElementById("trayWifi");
            if (trayWifi) {
                trayWifi.addEventListener("click", (e) => {
                    e.stopPropagation();
                    sfx.playClick();
                    this.toggleWifiPopover();
                });
            }
            // [System Tray] - Menampilkan toast berisi persentase dan status pengisian baterai saat ikon baterai diklik
            const trayBattery = document.getElementById("trayBattery");
            if (trayBattery) {
                trayBattery.addEventListener("click", () => {
                    sfx.playClick();
                    showToast(`Battery: ${this.batteryStatusText}`, "battery");
                });
            }
            // [System Tray] - Membuka atau menutup popover pengaturan volume saat ikon speaker di taskbar diklik
            const trayVolume = document.getElementById("trayVolume");
            if (trayVolume) {
                trayVolume.addEventListener("click", (e) => {
                    e.stopPropagation();
                    sfx.playClick();
                    this.toggleVolumePopover();
                });
            }
        }

        // [System Tray] - Menyiapkan slider volume, tombol mute, dan ikon suara yang menyesuaikan level volume sistem
        initVolumeControl() {
            const slider = document.getElementById("systemVolumeSlider");
            const pctLabel = document.getElementById("volPopoverPct");
            const muteBtn = document.getElementById("btnMuteToggle");
            const trayIcon = document.getElementById("trayVolIcon");
            const popIcon = document.getElementById("volPopoverIcon");

            const VOL_PATHS = {
                mute: `<path fill="currentColor" d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>`,
                low: `<path fill="currentColor" d="M18.5 12c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM5 9v6h4l5 5V4L9 9H5z"/>`,
                full: `<path fill="currentColor" d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>`
            };

            let lastNonZeroVol = Math.round(sfx.volume * 100) || 100;

            // [System Tray] - Menerapkan nilai volume ke SoundFX, label persentase, dan ikon mute/low/full di tray serta popover
            const applyVolUI = (val) => {
                const num = Math.max(0, Math.min(100, Number(val)));
                sfx.setVolume(num);
                if (num > 0) lastNonZeroVol = num;

                if (slider) slider.value = num;
                if (pctLabel) pctLabel.textContent = `${num}%`;

                const iconKey = num === 0 ? "mute" : num < 50 ? "low" : "full";
                if (trayIcon) trayIcon.innerHTML = VOL_PATHS[iconKey];
                if (popIcon) popIcon.innerHTML = VOL_PATHS[iconKey];
            };

            applyVolUI(Math.round(sfx.volume * 100));

            if (slider) {
                slider.addEventListener("input", (e) => {
                    applyVolUI(e.target.value);
                });
            }

            if (muteBtn) {
                muteBtn.addEventListener("click", () => {
                    const current = slider ? Number(slider.value) : Math.round(sfx.volume * 100);
                    if (current > 0) {
                        applyVolUI(0);
                    } else {
                        applyVolUI(lastNonZeroVol || 80);
                        sfx.playClick();
                    }
                });
            }
        }

        // [System Tray] - Memantau status koneksi, kecepatan jaringan, dan ping setiap 3 detik untuk popover Wi-Fi
        initWifiControl() {
            const nameDisplay = document.getElementById("wifiNameDisplay");
            const detailsText = document.getElementById("wifiDetailsText");
            const statusPill = document.getElementById("wifiStatusPill");
            const trayWifiEl = document.getElementById("trayWifi");

            let currentPingMs = null;

            // [System Tray] - Memperbarui teks status Online/Offline, kecepatan koneksi, dan nilai ping pada antarmuka Wi-Fi
            const updateWifiUI = () => {
                const online = navigator.onLine;
                const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
                let speedInfo = "Koneksi Stabil";
                if (conn) {
                    const parts = [];
                    if (conn.effectiveType) parts.push(conn.effectiveType.toUpperCase());
                    if (conn.downlink) parts.push(`${conn.downlink} Mbps`);
                    if (parts.length) speedInfo = parts.join(" • ");
                }

                const networkText = online ? "Zyutta Net • Connected" : "Offline";
                if (nameDisplay) nameDisplay.textContent = networkText;
                if (trayWifiEl) trayWifiEl.title = `Wi-Fi: ${networkText}`;

                if (statusPill) {
                    statusPill.textContent = online ? "Connected" : "Offline";
                    statusPill.classList.toggle("offline", !online);
                }
                if (detailsText) {
                    if (!online) {
                        detailsText.textContent = "Offline • Tidak ada koneksi";
                    } else {
                        const pingPart = currentPingMs !== null ? `${currentPingMs} ms` : "-- ms";
                        detailsText.textContent = `Online • ${pingPart} • ${speedInfo}`;
                    }
                }
            };

            // [System Tray] - Mengukur latensi jaringan dalam milidetik melalui permintaan HEAD ke berkas lokal
            const measurePing = () => {
                if (!navigator.onLine) {
                    currentPingMs = null;
                    updateWifiUI();
                    return;
                }
                const start = performance.now();
                fetch("wallpaper/gemini-svg%20(1).svg", { method: "HEAD", cache: "no-store" })
                    .then(() => {
                        currentPingMs = Math.max(1, Math.round(performance.now() - start));
                        updateWifiUI();
                    })
                    .catch(() => {
                        currentPingMs = null;
                        updateWifiUI();
                    });
            };

            updateWifiUI();
            measurePing();
            setInterval(measurePing, 3000);
            window.addEventListener("online", () => {
                updateWifiUI();
                measurePing();
            });
            window.addEventListener("offline", updateWifiUI);
        }

        // [System Tray] - Membaca persentase dan status pengisian baterai memakai Battery API dengan fallback 100%
        initBatteryMonitor() {
            const batteryPctEl = document.getElementById("batteryPct");
            const trayBatteryEl = document.getElementById("trayBattery");
            const batteryFillEl = document.getElementById("batteryFillBar");

            // [System Tray] - Memperbarui teks persentase, tooltip, class indikator, dan lebar progress bar visual baterai
            const setBatteryVisuals = (pct, charging, statusLabel) => {
                this.batteryStatusText = `${pct}% (${statusLabel})`;
                if (batteryPctEl) batteryPctEl.textContent = `${pct}%`;
                if (trayBatteryEl) {
                    trayBatteryEl.title = `Baterai: ${this.batteryStatusText}`;
                    trayBatteryEl.classList.toggle("charging", Boolean(charging));
                    trayBatteryEl.classList.toggle("low-battery", pct < 20 && !charging);
                }
                if (batteryFillEl) {
                    const fillWidth = Math.max(1, (pct / 100) * 18);
                    batteryFillEl.setAttribute("width", fillWidth.toFixed(2));
                }
            };

            // [System Tray] - Menampilkan nilai baterai standar 100% saat Battery API tidak tersedia atau gagal diakses
            const applyFallback = () => {
                setBatteryVisuals(100, false, "Mode Standar");
            };

            if (!("getBattery" in navigator) || typeof navigator.getBattery !== "function") {
                applyFallback();
                return;
            }

            navigator.getBattery()
                .then((battery) => {
                    // [System Tray] - Menghitung persentase daya dari level baterai dan menerapkannya setiap kali status berubah
                    const updateBatteryUI = () => {
                        const pct = Math.round(battery.level * 100);
                        const statusLabel = battery.charging ? "Sedang Mengisi Daya" : "Menggunakan Baterai";
                        setBatteryVisuals(pct, battery.charging, statusLabel);
                    };

                    updateBatteryUI();
                    battery.addEventListener("levelchange", updateBatteryUI);
                    battery.addEventListener("chargingchange", updateBatteryUI);
                })
                .catch(() => {
                    applyFallback();
                });
        }

        // [Jam & Kalender] - Menjalankan pembaruan jam dan tanggal setiap detik di widget desktop maupun taskbar
        startClock() {
            // [Jam & Kalender] - Membaca waktu sistem lalu menulis jam HH:MM:SS dan tanggal lokal Indonesia ke elemen terkait
            const update = () => {
                const now = new Date();
                const hrs = String(now.getHours()).padStart(2, "0");
                const mins = String(now.getMinutes()).padStart(2, "0");
                const secs = String(now.getSeconds()).padStart(2, "0");

                // Tray clock
                const timeEl = document.getElementById("clockTime");
                const dateEl = document.getElementById("clockDate");
                if (timeEl) timeEl.textContent = `${hrs}:${mins}`;
                if (dateEl) dateEl.textContent = `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;

                // Desktop Big Widget clock
                const widgetClock = document.getElementById("widgetClock");
                const widgetDate = document.getElementById("widgetDate");
                if (widgetClock) widgetClock.textContent = `${hrs}:${mins}:${secs}`;
                if (widgetDate) {
                    const options = { weekday: "long", year: "numeric", month: "short", day: "numeric" };
                    widgetDate.textContent = now.toLocaleDateString("id-ID", options);
                }
            };

            update();
            setInterval(update, 1000);
        }

        // [Jam & Kalender] - Merender grid kalender bulanan beserta nama bulan, tanggal, dan penanda hari ini
        initCalendar() {
            const now = new Date();
            const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
            const calTitle = document.getElementById("calCurrentMonth");
            if (calTitle) calTitle.textContent = `${monthNames[now.getMonth()]} ${now.getFullYear()}`;

            const grid = document.getElementById("calDaysGrid");
            if (!grid) return;
            grid.innerHTML = "";

            const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).getDay();
            const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();

            // Empty padding days
            for (let i = 0; i < firstDay; i++) {
                const span = document.createElement("span");
                span.className = "cal-day empty";
                grid.appendChild(span);
            }

            // Actual days
            for (let day = 1; day <= daysInMonth; day++) {
                const span = document.createElement("span");
                span.className = "cal-day";
                span.textContent = day;
                if (day === now.getDate()) {
                    span.classList.add("today");
                }
                grid.appendChild(span);
            }
        }

        // [Tombol Start & Start Menu] - Membuka atau menutup Start Menu dan menutup popover lain yang sedang tampil
        toggleStartMenu() {
            const isVisible = this.startMenu.style.display === "flex";
            if (isVisible) {
                this.closeStartMenu();
            } else {
                this.startMenu.style.display = "flex";
                this.startBtn.classList.add("active");
                this.closeCalendar();
                this.closeVolumePopover();
                this.closeWifiPopover();
                this.closeContextMenu();
            }
        }

        // [Tombol Start & Start Menu] - Menyembunyikan Start Menu dan menghapus status aktif pada tombol Start
        closeStartMenu() {
            this.startMenu.style.display = "none";
            this.startBtn.classList.remove("active");
        }

        // [Jam & Kalender] - Membuka atau menutup popup kalender dari taskbar dan menutup popover yang bersaing
        toggleCalendar() {
            const isVisible = this.calendarPopover.style.display === "flex";
            if (isVisible) {
                this.closeCalendar();
            } else {
                this.calendarPopover.style.display = "flex";
                this.closeStartMenu();
                this.closeVolumePopover();
                this.closeWifiPopover();
                this.closeContextMenu();
            }
        }

        // [Jam & Kalender] - Menyembunyikan popup kalender dari taskbar
        closeCalendar() {
            if (this.calendarPopover) this.calendarPopover.style.display = "none";
        }

        // [System Tray] - Membuka atau menutup popover volume dan menutup menu/popover lain yang sedang aktif
        toggleVolumePopover() {
            if (!this.volumePopover) return;
            const isVisible = this.volumePopover.style.display === "flex";
            if (isVisible) {
                this.closeVolumePopover();
            } else {
                this.volumePopover.style.display = "flex";
                this.closeStartMenu();
                this.closeCalendar();
                this.closeWifiPopover();
                this.closeContextMenu();
            }
        }

        // [System Tray] - Menyembunyikan popover pengaturan volume
        closeVolumePopover() {
            if (this.volumePopover) this.volumePopover.style.display = "none";
        }

        // [System Tray] - Membuka atau menutup popover status jaringan dan menutup popover lain yang sedang aktif
        toggleWifiPopover() {
            if (!this.wifiPopover) return;
            const isVisible = this.wifiPopover.style.display === "flex";
            if (isVisible) {
                this.closeWifiPopover();
            } else {
                this.wifiPopover.style.display = "flex";
                this.closeStartMenu();
                this.closeCalendar();
                this.closeVolumePopover();
                this.closeContextMenu();
            }
        }

        // [System Tray] - Menyembunyikan popover status jaringan
        closeWifiPopover() {
            if (this.wifiPopover) this.wifiPopover.style.display = "none";
        }

        // [Manajemen Window & Ikon Desktop] - Menampilkan menu konteks di posisi kursor dengan pembatasan agar tetap berada di dalam layar
        openContextMenu(x, y) {
            this.contextMenu.style.display = "block";
            const w = this.contextMenu.offsetWidth || 200;
            const h = this.contextMenu.offsetHeight || 240;

            const posX = Math.min(x, window.innerWidth - w - 10);
            const posY = Math.min(y, window.innerHeight - h - 10);

            this.contextMenu.style.left = `${posX}px`;
            this.contextMenu.style.top = `${posY}px`;
            this.closeStartMenu();
            this.closeCalendar();
        }

        // [Manajemen Window & Ikon Desktop] - Menyembunyikan menu konteks desktop
        closeContextMenu() {
            this.contextMenu.style.display = "none";
        }

        // [Logika Internal Aplikasi] - Menerapkan URL wallpaper ke desktop dan layar boot, menyimpannya ke localStorage, lalu menandai kartu aktif di Settings.sys
        applyWallpaper(wallpaperUrl, isCustom = false, silent = false) {
            const wpBg = document.getElementById("desktopWallpaperBg");
            const bootWpBg = document.getElementById("bootWallpaperLayer");
            if (!wpBg) return;

            const safeUrl = wallpaperUrl.replace(/["'()\\]/g, "\\$&");
            wpBg.style.backgroundImage = `url("${safeUrl}")`;
            wpBg.style.backgroundSize = "cover";
            wpBg.style.backgroundPosition = "center";
            wpBg.classList.add("has-custom-wallpaper");

            if (bootWpBg) {
                bootWpBg.style.backgroundImage = `url("${safeUrl}")`;
                bootWpBg.style.backgroundSize = "cover";
                bootWpBg.style.backgroundPosition = "center";
            }

            localStorage.setItem("zyutta_os_wallpaper", wallpaperUrl);

            document.querySelectorAll(".wallpaper-card").forEach((card) => {
                if (card.dataset.wallpaper === wallpaperUrl) {
                    card.classList.add("active");
                } else {
                    card.classList.remove("active");
                }
            });

            if (isCustom) {
                const customInput = document.getElementById("customWallpaperUrl");
                if (customInput) customInput.value = wallpaperUrl;
            }

            if (!silent) {
                showToast("Wallpaper desktop berhasil diperbarui.", "image");
            }
        }

        // [Logika Internal Aplikasi] - Memuat wallpaper yang tersimpan di localStorage saat desktop pertama kali dimulai
        loadSavedWallpaper() {
            document.body.className = "theme-cyber";
            const savedWp = localStorage.getItem("zyutta_os_wallpaper") || localStorage.getItem("neura_os_wallpaper");
            if (savedWp) {
                const presets = ["wallpaper/w1.png", "wallpaper/w2miku.png", "wallpaper/w3jeskoattcak.jpeg", "wallpaper/w11.png"];
                const isCustom = !presets.includes(savedWp);
                this.applyWallpaper(savedWp, isCustom, true);
            }
        }
    }

    const desktopManager = new DesktopManager();

    // =========================================================================
    // 3. CONTACT APPLICATION (Direct Links & Forwarding Form)
    // =========================================================================
    // [Logika Internal Aplikasi] - Mengelola form Contact.exe untuk meneruskan pesan ke Gmail Web dan WhatsApp
    class ContactApp {
        // [Logika Internal Aplikasi] - Menghubungkan elemen form kontak dan memasang event pada tombol kirim
        constructor() {
            this.nameInput = document.getElementById("contactName");
            this.emailInput = document.getElementById("contactEmail");
            this.messageInput = document.getElementById("contactMessage");
            this.btnSendGmail = document.getElementById("btnSendGmail");
            this.btnSendWA = document.getElementById("btnSendWA");

            this.initEvents();
        }

        // [Logika Internal Aplikasi] - Memasang handler klik tombol Gmail dan WhatsApp agar form divalidasi sebelum dikirim
        initEvents() {
            if (this.btnSendGmail) {
                this.btnSendGmail.addEventListener("click", (e) => {
                    e.preventDefault();
                    this.handleSendGmail();
                });
            }

            if (this.btnSendWA) {
                this.btnSendWA.addEventListener("click", (e) => {
                    e.preventDefault();
                    this.handleSendWA();
                });
            }
        }

        // [Logika Internal Aplikasi] - Mengambil nilai nama, email, dan pesan dari form lalu membuang spasi di sekitarnya
        getFormData() {
            const name = (this.nameInput?.value || "").trim();
            const email = (this.emailInput?.value || "").trim();
            const message = (this.messageInput?.value || "").trim();
            return { name, email, message };
        }

        // [Logika Internal Aplikasi] - Memastikan ketiga field form terisi dan menampilkan toast serta fokus pada field yang kosong
        validate() {
            const { name, email, message } = this.getFormData();
            if (!name) {
                showToast("Mohon isi Nama Lengkap Anda terlebih dahulu.", "alert");
                this.nameInput?.focus();
                return false;
            }
            if (!email) {
                showToast("Mohon isi Alamat Email Anda terlebih dahulu.", "alert");
                this.emailInput?.focus();
                return false;
            }
            if (!message) {
                showToast("Mohon tuliskan Pesan yang ingin disampaikan.", "alert");
                this.messageInput?.focus();
                return false;
            }
            return true;
        }

        // [Logika Internal Aplikasi] - Menyusun URL compose Gmail berisi subjek dan isi pesan terenkode, lalu membukanya di tab baru
        handleSendGmail() {
            if (!this.validate()) return;
            sfx.playClick();
            const { name, email, message } = this.getFormData();

            const su = encodeURIComponent(`Pesan Portofolio dari ${name}`);
            const body = encodeURIComponent(`Nama: ${name}\nEmail: ${email}\n\n${message}`);

            const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT_CONFIG.emailAddress}&su=${su}&body=${body}`;
            window.open(gmailUrl, "_blank", "noopener,noreferrer");
            showToast(`Membuka Gmail Web untuk ${CONTACT_CONFIG.emailAddress}...`, "mail");
        }

        // [Logika Internal Aplikasi] - Menyusun tautan WhatsApp Web berisi pesan terenkode, lalu membukanya di tab baru
        handleSendWA() {
            if (!this.validate()) return;
            sfx.playClick();
            const { name, email, message } = this.getFormData();

            const text = encodeURIComponent(
                `Halo! Saya ${name} (${email}).\n\n${message}`
            );

            const waUrl = `https://wa.me/${CONTACT_CONFIG.whatsappNumber}?text=${text}`;
            window.open(waUrl, "_blank", "noopener,noreferrer");
            showToast("Meneruskan pesan ke WhatsApp...", "message");
        }
    }

    const contactApp = new ContactApp();

    // =========================================================================
    // 4. PROJECTS APPLICATION (Horizontal Alternating Cards)
    // =========================================================================
    // [Logika Internal Aplikasi] - Merender kartu portofolio Projects.dir dengan kemampuan pencarian langsung
    class ProjectsApp {
        // [Logika Internal Aplikasi] - Menyiapkan daftar proyek, kata kunci pencarian, dan elemen grid sebelum merender kartu
        constructor() {
            this.projects = [
                {
                    id: "umkm-miepedas",
                    number: "01",
                    title: "Hot Noddle",
                    desc: "Aplikasi Point of Sale berbasis web untuk mengelola operasional harian gerai mie pedas, dilengkapi manajemen menu, kustomisasi level pedas tanpa batas, pelacakan stok bahan secara real-time, cetak struk otomatis, serta hak akses terpisah untuk Admin dan Kasir.",
                    image: "asset/miepedas.png",
                    tags: ["Laravel", "Bootstrap", "MySQL", "JavaScript"],
                    url: "https://github.com/arvabizzy/mie-pedas"
                },
                {
                    id: "golan-invited",
                    number: "02",
                    title: "Golan Invited",
                    desc: "Aplikasi pembuat undangan digital berbasis web untuk memproses data pesanan dari WhatsApp ke dalam template siap pakai secara dinamis, dilengkapi pemisahan hak akses Admin dan User serta pembuatan tautan undangan otomatis.",
                    image: "asset/golaninvited.png",
                    tags: ["Next.js", "Tailwind", "Node.js", "JavaScript"],
                    url: "https://golaninvited.skyxserver.online"
                }
            ];

            this.searchQuery = "";
            this.gridEl = document.getElementById("projectsGrid");
            this.initEvents();
            this.render();
        }

        // [Logika Internal Aplikasi] - Menyaring daftar proyek secara real-time saat pengguna mengetik di kolom pencarian
        initEvents() {
            // Search input live filtering
            const searchInput = document.getElementById("projectSearchInput");
            if (searchInput) {
                searchInput.addEventListener("input", (e) => {
                    this.searchQuery = e.target.value.toLowerCase().trim();
                    this.render();
                });
            }
        }

        // [Logika Internal Aplikasi] - Menggambar ulang grid kartu proyek sesuai kata kunci, lengkap dengan tag dan tautan proyek
        render() {
            if (!this.gridEl) return;
            this.gridEl.innerHTML = "";

            const filtered = this.projects.filter((p) => {
                if (this.searchQuery === "") return true;
                return (
                    p.title.toLowerCase().includes(this.searchQuery) ||
                    p.desc.toLowerCase().includes(this.searchQuery) ||
                    p.tags.some((t) => t.toLowerCase().includes(this.searchQuery))
                );
            });

            if (filtered.length === 0) {
                this.gridEl.innerHTML = `
          <div style="padding: 40px; text-align: center; color: var(--text-muted);">
            <p style="font-size: 0.9rem;">Tidak ada proyek yang sesuai dengan kriteria pencarian.</p>
          </div>
        `;
                return;
            }

            filtered.forEach((p, index) => {
                const card = document.createElement("article");
                card.className = `project-card${index % 2 === 1 ? " is-reversed" : ""}`;

                const tagsHtml = p.tags.map((t) => `<span class="proj-tag">${t}</span>`).join("");

                card.innerHTML = `
          <div class="card-media">
            <span class="project-number-badge">${p.number}</span>
            <!-- Taruh gambar proyek di bawah ini -->
            <img src="${p.image}" alt="Preview Proyek ${p.title}">
          </div>
          <div class="card-content">
            <h4 class="project-title">${p.title}</h4>
            <p class="project-desc">${p.desc}</p>
            <div class="project-tags">${tagsHtml}</div>
            <a href="${p.url}" target="_blank" rel="noopener noreferrer" class="project-view-link">View Project →</a>
          </div>
        `;

                this.gridEl.appendChild(card);
            });
        }
    }

    const projectsApp = new ProjectsApp();

    // =========================================================================
    // 5. TERMINAL APPLICATION (Interactive CLI)
    // =========================================================================
    // [Logika Internal Aplikasi] - Menyediakan emulator terminal dengan parser perintah, riwayat, dan berbagai perintah bawaan
    class TerminalApp {
        // [Logika Internal Aplikasi] - Menyiapkan elemen input/output, riwayat perintah, dan peta perintah yang tersedia
        constructor() {
            this.inputEl = document.getElementById("terminalInput");
            this.outputEl = document.getElementById("terminalOutput");
            this.terminalBody = document.getElementById("terminalBody");
            this.history = [];
            this.historyIndex = -1;

            this.commands = {
                help: () => this.cmdHelp(),
                whoami: () => this.cmdWhoami(),
                projects: () => this.cmdProjects(),
                skills: () => this.cmdSkills(),
                socials: () => this.cmdSocials(),
                contact: () => this.cmdContact(),
                clear: () => this.cmdClear(),
                game: () => this.cmdGame(),
                about: () => this.cmdAbout(),
                neofetch: () => this.cmdNeofetch(),
                fetch: () => this.cmdNeofetch(),
                date: () => this.cmdDate(),
                echo: (args) => this.cmdEcho(args),
                sudo: () => `[SECURITY ALERT] visitor is not in the sudoers file. This incident has been logged.`
            };

            this.initEvents();
        }

        // [Logika Internal Aplikasi] - Menangani Enter untuk menjalankan perintah serta ArrowUp/ArrowDown untuk menelusuri riwayat
        initEvents() {
            if (!this.inputEl) return;

            this.inputEl.addEventListener("keydown", (e) => {
                if (e.key === "Enter") {
                    const raw = this.inputEl.value.trim();
                    this.executeCommand(raw);
                    if (raw) {
                        this.history.push(raw);
                        this.historyIndex = this.history.length;
                    }
                    this.inputEl.value = "";
                } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    if (this.history.length > 0 && this.historyIndex > 0) {
                        this.historyIndex--;
                        this.inputEl.value = this.history[this.historyIndex];
                    }
                } else if (e.key === "ArrowDown") {
                    e.preventDefault();
                    if (this.historyIndex < this.history.length - 1) {
                        this.historyIndex++;
                        this.inputEl.value = this.history[this.historyIndex];
                    } else {
                        this.historyIndex = this.history.length;
                        this.inputEl.value = "";
                    }
                }
            });

            // Keep focus when clicking inside terminal
            if (this.terminalBody) {
                this.terminalBody.addEventListener("click", () => {
                    this.inputEl.focus();
                });
            }
        }

        // [Logika Internal Aplikasi] - Memecah input menjadi perintah dan argumen, menjalankannya, lalu menampilkan hasil di output
        executeCommand(rawCmd) {
            if (!rawCmd) return;
            sfx.playClick();

            // Append command prompt echo
            const promptLine = document.createElement("div");
            promptLine.className = "term-line";
            promptLine.innerHTML = `<span class="term-prompt">visitor@retro-os:~$</span> <span class="term-cmd-echo">${this.escapeHTML(rawCmd)}</span>`;
            this.outputEl.appendChild(promptLine);

            const parts = rawCmd.split(" ");
            const cmdName = parts[0].toLowerCase();
            const args = parts.slice(1);

            let responseHTML = "";

            if (this.commands[cmdName]) {
                responseHTML = this.commands[cmdName](args);
            } else {
                responseHTML = `<div class="term-response" style="color: #f87171;">Command not found: '${this.escapeHTML(cmdName)}'. Type <span class="term-highlight">'help'</span> for instructions.</div>`;
            }

            if (responseHTML) {
                const resEl = document.createElement("div");
                resEl.innerHTML = responseHTML;
                this.outputEl.appendChild(resEl);
            }

            // Auto scroll to bottom
            if (this.terminalBody) {
                this.terminalBody.scrollTop = this.terminalBody.scrollHeight;
            }
        }

        // [Logika Internal Aplikasi] - Menampilkan daftar seluruh perintah Terminal.sh beserta deskripsinya
        cmdHelp() {
            return `
        <div class="term-response">
          <div style="margin-bottom: 6px; color: var(--accent-cyan); font-weight: 600;">DAFTAR PERINTAH RESMI:</div>
          <div class="term-table">
            <span class="term-highlight">help</span> <span>Menampilkan daftar perintah yang tersedia</span>
            <span class="term-highlight">whoami</span> <span>Profil pengembang, peran, dan bio singkat</span>
            <span class="term-highlight">projects</span> <span>Daftar portofolio proyek unggulan</span>
            <span class="term-highlight">skills</span> <span>Daftar keahlian teknis (Languages, Frameworks, Tools)</span>
            <span class="term-highlight">socials</span> <span>Tautan profil sosial (Gmail, IG, WhatsApp, GitHub)</span>
            <span class="term-highlight">contact</span> <span>Membuka jendela Contact.exe</span>
            <span class="term-highlight">game</span> <span>Membuka jendela GeoDash.game seketika</span>
            <span class="term-highlight">about</span> <span>Membuka jendela profil About.me</span>
            <span class="term-highlight">neofetch</span> <span>Menampilkan informasi sistem Zyutta OS</span>
            <span class="term-highlight">date</span> <span>Mencetak tanggal dan waktu server lokal</span>
            <span class="term-highlight">clear</span> <span>Membersihkan riwayat layar konsol</span>
          </div>
        </div>
      `;
        }

        // [Logika Internal Aplikasi] - Menampilkan profil pengembang, peran, lokasi, dan status ketersediaan
        cmdWhoami() {
            return `
        <div class="term-response">
          <div style="font-weight: 700; color: #ffffff;">Arvarizzy Chandrawinata</div>
          <div>Role: Web Developer & Creative Technologist</div>
          <div>Location: Indonesia (Available for Remote Work)</div>
          <div>Status: <span class="term-badge-success">● Available for Hire</span></div>
          <p style="margin-top: 4px; font-size: 0.8rem; color: var(--text-muted);">
            Fokus pada pengembangan aplikasi web modern, performa tinggi, dan pengalaman pengguna interaktif.
          </p>
        </div>
      `;
        }

        // [Logika Internal Aplikasi] - Menampilkan daftar repositori proyek unggulan di Terminal.sh
        cmdProjects() {
            return `
        <div class="term-response">
          <div style="color: var(--accent-cyan); font-weight: 600; margin-bottom: 4px;">REPOSITORI PROYEK UNGGULAN:</div>
          <div>01. <strong>UMKM Traditional Jamu</strong> — Laravel, Bootstrap, MySQL, JavaScript</div>
          <div>02. <strong>Velveta Coffee</strong> — Next.js, Tailwind, Node.js, JavaScript</div>
          <div style="margin-top: 6px; font-size: 0.78rem; color: var(--text-muted);">Buka 'Projects.dir' di desktop untuk melihat pratinjau visual lengkap.</div>
        </div>
      `;
        }

        // [Logika Internal Aplikasi] - Menampilkan keahlian dan tumpukan teknologi yang dikuasai pengembang
        cmdSkills() {
            return `
        <div class="term-response">
          <div style="color: var(--accent-cyan); font-weight: 600; margin-bottom: 6px;">MY SKILLS &amp; TECH STACK:</div>
          <div>[Languages]            : HTML, CSS, JavaScript, Java</div>
          <div>[Frameworks &amp; Runtime]: Laravel, Bootstrap, Next.js, Node.js</div>
          <div>[Tools &amp; Design]      : Canva, GitHub, VSCode</div>
        </div>
      `;
        }

        // [Logika Internal Aplikasi] - Menampilkan tautan kontak email, Instagram, WhatsApp, dan GitHub
        cmdSocials() {
            return `
        <div class="term-response">
          <div>Email    : <a href="https://mail.google.com/mail/?view=cm&fs=1&to=${CONTACT_CONFIG.emailAddress}" target="_blank" rel="noopener noreferrer" style="color: var(--accent-cyan);">${CONTACT_CONFIG.emailAddress}</a></div>
          <div>Instagram: <a href="${CONTACT_CONFIG.instagramUrl}" target="_blank" rel="noopener noreferrer" style="color: var(--accent-cyan);">@arzz_krz</a></div>
          <div>WhatsApp : <a href="https://wa.me/${CONTACT_CONFIG.whatsappNumber}" target="_blank" rel="noopener noreferrer" style="color: var(--accent-emerald);">+62 812-1173-9840</a></div>
          <div>GitHub   : <a href="https://github.com/arvabizzy" target="_blank" rel="noopener noreferrer" style="color: var(--accent-cyan);">github.com/arvabizzy</a></div>
        </div>
      `;
        }

        // [Logika Internal Aplikasi] - Membuka jendela Contact.exe setelah jeda singkat
        cmdContact() {
            setTimeout(() => windowManager.openWindow("contact"), 100);
            return `<div class="term-response" style="color: #38bdf8;">Membuka Contact.exe...</div>`;
        }

        // [Logika Internal Aplikasi] - Mengosongkan seluruh keluaran Terminal.sh
        cmdClear() {
            this.outputEl.innerHTML = "";
            return "";
        }

        // [Logika Internal Aplikasi] - Membuka jendela game Square Run/GeoDash setelah jeda singkat
        cmdGame() {
            setTimeout(() => windowManager.openWindow("game"), 100);
            return `<div class="term-response" style="color: var(--accent-emerald);">Meluncurkan GeoDash.game ke desktop...</div>`;
        }

        // [Logika Internal Aplikasi] - Membuka jendela About.me setelah jeda singkat
        cmdAbout() {
            setTimeout(() => windowManager.openWindow("about"), 100);
            return `<div class="term-response" style="color: var(--accent-cyan);">Membuka About.me...</div>`;
        }

        // [Logika Internal Aplikasi] - Menampilkan informasi sistem Zyutta OS dalam tampilan ASCII art
        cmdNeofetch() {
            return `
        <div class="term-response" style="font-family: var(--font-mono); font-size: 0.8rem; line-height: 1.35;">
<span style="color: var(--accent-cyan);">      /\_/\      </span> <span style="font-weight:700;">visitor@zyutta-os</span>
<span style="color: var(--accent-cyan);">     ( o.o )     </span> -----------------
<span style="color: var(--accent-cyan);">      > ^ <      </span> <strong>OS</strong>: Zyutta OS Web Edition 2.4 (x86_64)
<span style="color: var(--accent-cyan);">     /|   |\     </span> <strong>Host</strong>: Browser V8 JavaScript Engine
<span style="color: var(--accent-cyan);">    (_|   |_)    </span> <strong>Uptime</strong>: Active Session
                 <strong>Shell</strong>: ZyuttaBash 5.2-web
                 <strong>Resolution</strong>: ${window.innerWidth}x${window.innerHeight}
                 <strong>Theme</strong>: Cyber Dark (Default)
                 <strong>CPU</strong>: Multi-Core Virtual Worker
                 <strong>Memory</strong>: 512MB / 16384MB Allocated
        </div>
      `;
        }

        // [Logika Internal Aplikasi] - Mencetak tanggal dan waktu lokal saat perintah dijalankan
        cmdDate() {
            return `<div class="term-response">${new Date().toString()}</div>`;
        }

        // [Logika Internal Aplikasi] - Mengembalikan argumen yang diketikkan pengguna sebagai teks biasa
        cmdEcho(args) {
            return `<div class="term-response">${this.escapeHTML(args.join(" "))}</div>`;
        }

        // [Logika Internal Aplikasi] - Mengganti karakter khusus HTML dengan entity agar keluaran terminal aman dari injeksi
        escapeHTML(str) {
            return str.replace(/[&<>'"]/g,
                tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
            );
        }
    }

    const terminalApp = new TerminalApp();

    // =========================================================================
    // 6. GEODASH.GAME (Geometry Dash HTML5 Canvas Arcade)
    // =========================================================================
    // [Logika Internal Aplikasi] - Mengimplementasikan game Square Run/GeoDash di atas canvas dengan fisika, rintangan, dan skor
    class GeoDashApp {
        // [Logika Internal Aplikasi] - Menyiapkan canvas, state permainan, pemain, rintangan, partikel, dan skor tertinggi dari localStorage
        constructor() {
            this.wrapperEl = document.getElementById("gameCanvasWrapper");
            this.canvas = document.getElementById("geoDashCanvas");
            this.ctx = this.canvas ? this.canvas.getContext("2d") : null;
            this.scoreEl = document.getElementById("gameScore");
            this.timeEl = document.getElementById("gameTime");
            this.highScoreEl = document.getElementById("gameHighScore");
            this.speedEl = document.getElementById("gameSpeed");
            this.overlayGameOver = document.getElementById("gameOverOverlay");
            this.overlayStart = document.getElementById("gameStartOverlay");
            this.overlayFinalScore = document.getElementById("overlayFinalScore");
            this.overlayFinalTime = document.getElementById("overlayFinalTime");
            this.overlayHighScore = document.getElementById("overlayHighScore");
            this.btnRestart = document.getElementById("btnRestartGame");
            this.btnStart = document.getElementById("btnStartGame");

            // Internal Canvas Resolution (synced to container)
            this.width = 680;
            this.height = 340;
            this.unit = 32;
            this.groundY = 270;

            // Game States
            this.isRunning = false;
            this.isGameOver = false;
            this.animationFrameId = null;
            this.rawDistance = 0;
            this.distance = 0;
            this.elapsedTime = 0;
            this.lastFrameTime = 0;
            this.highScore = parseInt(localStorage.getItem("geodash_highscore") || "0", 10);
            this.speed = 5.2;

            // Player State
            this.player = {
                x: 90,
                y: this.groundY - 32,
                w: 32,
                h: 32,
                vy: 0,
                gravity: 0.72,
                jumpForce: -11.6,
                isGrounded: true,
                rotation: 0
            };

            // Input tracking for continuous jump
            this.isJumpHeld = false;

            // Obstacles & Particles
            this.obstacles = [];
            this.particles = [];
            this.groundOffset = 0;
            this.spawnTimer = 0;

            this.updateHighScoreDisplay();
            this.initResizeObserver();
            this.initEvents();
        }

        // [Logika Internal Aplikasi] - Menyesuaikan ukuran canvas otomatis saat wadah game atau jendela browser diubah
        initResizeObserver() {
            if (typeof ResizeObserver !== "undefined" && this.wrapperEl) {
                const observer = new ResizeObserver(() => {
                    this.resizeCanvas();
                });
                observer.observe(this.wrapperEl);
            }
            window.addEventListener("resize", () => this.resizeCanvas());
        }

        // [Logika Internal Aplikasi] - Menyesuaikan resolusi canvas serta proporsi unit, tanah, dan posisi entitas dengan ukuran wadah
        resizeCanvas() {
            if (!this.canvas || !this.wrapperEl) return;
            const w = this.wrapperEl.clientWidth;
            const h = this.wrapperEl.clientHeight;
            if (w <= 0 || h <= 0) return;

            this.canvas.width = w;
            this.canvas.height = h;
            this.width = w;
            this.height = h;

            this.unit = Math.max(22, Math.min(34, Math.round(h * 0.11)));
            this.groundY = Math.round(h * 0.78);

            this.player.w = this.unit;
            this.player.h = this.unit;
            this.player.x = Math.round(Math.min(90, w * 0.16));
            this.player.gravity = this.unit * 0.0225;
            this.player.jumpForce = -(this.unit * 0.365);

            if (this.player.isGrounded || this.player.y > this.groundY - this.player.h) {
                this.player.y = this.groundY - this.player.h;
            }

            this.obstacles.forEach((obs) => {
                obs.y = this.groundY - obs.h;
            });

            if (!this.isRunning) {
                this.drawScene();
            }
        }

        // [Logika Internal Aplikasi] - Memasang input keyboard, mouse, dan sentuh untuk lompat, mulai, serta ulang game
        initEvents() {
            window.addEventListener("keydown", (e) => {
                if (e.code === "Space" || e.code === "ArrowUp") {
                    const gameWin = document.getElementById("win-game");
                    if (gameWin && gameWin.classList.contains("active-window")) {
                        e.preventDefault();
                        this.isJumpHeld = true;
                        if (this.isGameOver) {
                            this.restartGame();
                        } else if (!this.isRunning && this.overlayStart.style.display !== "none") {
                            this.startGame();
                        }
                    }
                }
            });

            window.addEventListener("keyup", (e) => {
                if (e.code === "Space" || e.code === "ArrowUp") {
                    this.isJumpHeld = false;
                }
            });

            if (this.canvas) {
                this.canvas.addEventListener("mousedown", (e) => {
                    e.preventDefault();
                    this.isJumpHeld = true;
                    if (this.isGameOver) {
                        this.restartGame();
                    } else if (!this.isRunning && this.overlayStart.style.display !== "none") {
                        this.startGame();
                    }
                });
                window.addEventListener("mouseup", () => {
                    this.isJumpHeld = false;
                });

                // Touch support
                this.canvas.addEventListener("touchstart", (e) => {
                    e.preventDefault();
                    this.isJumpHeld = true;
                    if (this.isGameOver) {
                        this.restartGame();
                    } else if (!this.isRunning && this.overlayStart.style.display !== "none") {
                        this.startGame();
                    }
                }, { passive: false });

                window.addEventListener("touchend", () => {
                    this.isJumpHeld = false;
                });
            }

            if (this.btnStart) {
                this.btnStart.addEventListener("click", () => this.startGame());
            }
            if (this.btnRestart) {
                this.btnRestart.addEventListener("click", () => this.restartGame());
            }
        }

        // [Logika Internal Aplikasi] - Menyiapkan ulang ukuran canvas dan menggambar adegan saat jendela game dibuka
        onWindowOpened() {
            this.resizeCanvas();
            if (!this.isRunning && !this.isGameOver) {
                this.drawScene();
            }
        }

        // [Logika Internal Aplikasi] - Memulai permainan baru dengan mereset entitas dan menjalankan loop animasi
        startGame() {
            sfx.playClick();
            this.resizeCanvas();
            this.overlayStart.style.display = "none";
            this.overlayGameOver.style.display = "none";
            this.resetEntities();
            this.isRunning = true;
            this.isGameOver = false;
            this.lastFrameTime = performance.now();
            this.loop(this.lastFrameTime);
        }

        // [Logika Internal Aplikasi] - Memulai ulang permainan setelah kondisi game over
        restartGame() {
            sfx.playClick();
            this.resizeCanvas();
            this.overlayGameOver.style.display = "none";
            this.resetEntities();
            this.isRunning = true;
            this.isGameOver = false;
            this.lastFrameTime = performance.now();
            this.loop(this.lastFrameTime);
        }

        // [Logika Internal Aplikasi] - Menjeda permainan dan membatalkan frame animasi yang sedang berjalan
        pauseGame() {
            this.isRunning = false;
            if (this.animationFrameId) {
                cancelAnimationFrame(this.animationFrameId);
                this.animationFrameId = null;
            }
        }

        // [Logika Internal Aplikasi] - Melanjutkan permainan yang dijeda selama belum mencapai kondisi game over
        resumeGame() {
            if (!this.isGameOver && !this.isRunning) {
                this.isRunning = true;
                this.lastFrameTime = performance.now();
                this.loop(this.lastFrameTime);
            }
        }

        // [Logika Internal Aplikasi] - Menghentikan loop animasi sepenuhnya saat jendela game ditutup
        stopGameLoop() {
            this.isRunning = false;
            this.isJumpHeld = false;
            if (this.animationFrameId) {
                cancelAnimationFrame(this.animationFrameId);
                this.animationFrameId = null;
            }
        }

        // [Logika Internal Aplikasi] - Mengembalikan jarak, kecepatan, posisi pemain, serta membersihkan rintangan dan partikel ke kondisi awal
        resetEntities() {
            this.rawDistance = 0;
            this.distance = 0;
            this.elapsedTime = 0;
            this.speed = 5.2;
            this.player.y = this.groundY - this.player.h;
            this.player.vy = 0;
            this.player.isGrounded = true;
            this.player.rotation = 0;
            this.obstacles = [];
            this.particles = [];
            this.spawnTimer = 40;
            if (this.scoreEl) this.scoreEl.textContent = "0m";
            if (this.timeEl) this.timeEl.textContent = "0.0s";
            if (this.speedEl) this.speedEl.textContent = "1.0x";
        }

        // [Logika Internal Aplikasi] - Membuat pemain melompat saat menyentuh tanah disertai suara dan partikel lompat
        jump() {
            if (this.player.isGrounded) {
                this.player.vy = this.player.jumpForce;
                this.player.isGrounded = false;
                sfx.playJump();
                this.createJumpParticles();
            }
        }

        // [Logika Internal Aplikasi] - Memperbarui gravitasi, lompat, jarak, kecepatan, skor, rintangan, tabrakan, dan partikel setiap frame
        update(dt) {
            const frameScale = dt * 60;

            if (this.isJumpHeld && this.player.isGrounded) {
                this.jump();
            }

            this.player.vy += this.player.gravity * frameScale;
            this.player.y += this.player.vy * frameScale;

            if (!this.player.isGrounded) {
                this.player.rotation += 8.2 * frameScale;
            } else {
                this.player.rotation = Math.round(this.player.rotation / 90) * 90;
            }

            if (this.player.y >= this.groundY - this.player.h) {
                this.player.y = this.groundY - this.player.h;
                this.player.vy = 0;
                this.player.isGrounded = true;
            }

            this.elapsedTime += dt;
            this.rawDistance += this.speed * dt * 2.5;
            this.distance = Math.floor(this.rawDistance);
            this.speed = Math.min(10.5, 5.2 + this.distance * 0.012);

            if (this.scoreEl) this.scoreEl.textContent = `${this.distance}m`;
            if (this.timeEl) this.timeEl.textContent = `${this.elapsedTime.toFixed(1)}s`;
            if (this.speedEl) this.speedEl.textContent = `${(this.speed / 5.2).toFixed(1)}x`;

            this.spawnTimer -= frameScale;
            if (this.spawnTimer <= 0) {
                this.spawnObstaclePattern();
                this.spawnTimer = Math.floor(Math.random() * 35) + Math.max(45, 95 - this.speed * 4);
            }

            for (let i = this.obstacles.length - 1; i >= 0; i--) {
                const obs = this.obstacles[i];
                obs.x -= this.speed * frameScale;

                if (obs.type === "block") {
                    const px = this.player.x;
                    const py = this.player.y;
                    const pw = this.player.w;
                    const ph = this.player.h;

                    if (
                        px + pw > obs.x + 4 &&
                        px < obs.x + obs.w - 4 &&
                        py + ph >= obs.y &&
                        py + ph <= obs.y + 14 &&
                        this.player.vy >= 0
                    ) {
                        this.player.y = obs.y - ph;
                        this.player.vy = 0;
                        this.player.isGrounded = true;
                    } else if (
                        px + pw > obs.x + 6 &&
                        px < obs.x + obs.w - 6 &&
                        py + ph > obs.y + 8 &&
                        py < obs.y + obs.h
                    ) {
                        this.triggerCrash();
                        return;
                    }
                } else if (obs.type === "spike") {
                    if (this.checkSpikeCollision(this.player, obs)) {
                        this.triggerCrash();
                        return;
                    }
                }

                if (obs.x + obs.w < -60) {
                    this.obstacles.splice(i, 1);
                }
            }

            for (let i = this.particles.length - 1; i >= 0; i--) {
                const p = this.particles[i];
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.2;
                p.life -= 0.03;
                if (p.life <= 0) {
                    this.particles.splice(i, 1);
                }
            }

            this.groundOffset = (this.groundOffset + this.speed) % 30;
        }

        // [Logika Internal Aplikasi] - Memunculkan pola rintangan acak berupa satu/dua spike atau balok disertai spike
        spawnObstaclePattern() {
            const spikeW = Math.round(this.unit * 0.88);
            const spikeH = Math.round(this.unit * 0.94);
            const blockW = Math.round(this.unit * 1.3);
            const blockH = Math.round(this.unit * 1.12);

            const r = Math.random();
            if (r < 0.45) {
                this.obstacles.push({
                    type: "spike",
                    x: this.width + 20,
                    y: this.groundY - spikeH,
                    w: spikeW,
                    h: spikeH
                });
            } else if (r < 0.72) {
                this.obstacles.push({
                    type: "spike",
                    x: this.width + 20,
                    y: this.groundY - spikeH,
                    w: spikeW,
                    h: spikeH
                });
                this.obstacles.push({
                    type: "spike",
                    x: this.width + 20 + spikeW,
                    y: this.groundY - spikeH,
                    w: spikeW,
                    h: spikeH
                });
            } else {
                this.obstacles.push({
                    type: "block",
                    x: this.width + 20,
                    y: this.groundY - blockH,
                    w: blockW,
                    h: blockH
                });
                if (Math.random() > 0.4) {
                    this.obstacles.push({
                        type: "spike",
                        x: this.width + 20 + blockW + 4,
                        y: this.groundY - spikeH,
                        w: spikeW,
                        h: spikeH
                    });
                }
            }
        }

        // [Logika Internal Aplikasi] - Mendeteksi tabrakan kotak antara pemain dan spike dengan sedikit penyusutan area bentuk
        checkSpikeCollision(player, spike) {
            const px = player.x + 4;
            const py = player.y + 4;
            const pw = player.w - 8;
            const ph = player.h - 8;

            const sx = spike.x + 5;
            const sy = spike.y + 6;
            const sw = spike.w - 10;
            const sh = spike.h - 6;

            return (
                px < sx + sw &&
                px + pw > sx &&
                py < sy + sh &&
                py + ph > sy
            );
        }

        // [Logika Internal Aplikasi] - Mengakhiri permainan, memainkan suara tabrakan, menyimpan skor tertinggi, dan menampilkan overlay game over
        triggerCrash() {
            this.isRunning = false;
            this.isGameOver = true;
            sfx.playCrash();
            this.createCrashParticles(this.player.x + this.player.w / 2, this.player.y + this.player.h / 2);

            if (this.distance > this.highScore) {
                this.highScore = this.distance;
                localStorage.setItem("geodash_highscore", this.highScore.toString());
                this.updateHighScoreDisplay();
            }

            if (this.overlayFinalScore) this.overlayFinalScore.textContent = `${this.distance}m`;
            if (this.overlayFinalTime) this.overlayFinalTime.textContent = `${this.elapsedTime.toFixed(1)}s`;
            if (this.overlayHighScore) this.overlayHighScore.textContent = `${this.highScore}m`;
            if (this.overlayGameOver) this.overlayGameOver.style.display = "flex";

            this.drawScene();
        }

        // [Logika Internal Aplikasi] - Memancarkan 36 partikel dari titik tabrakan sebagai efek visual game over
        createCrashParticles(x, y) {
            for (let i = 0; i < 36; i++) {
                const angle = Math.random() * Math.PI * 2;
                const spd = Math.random() * 7 + 2;
                this.particles.push({
                    x: x,
                    y: y,
                    vx: Math.cos(angle) * spd,
                    vy: Math.sin(angle) * spd - 2,
                    size: Math.random() * 5 + 3,
                    color: i % 2 === 0 ? "#00f2fe" : "#f43f5e",
                    life: 1.0
                });
            }
        }

        // [Logika Internal Aplikasi] - Memancarkan 6 partikel dari posisi pemain saat lompat sebagai efek debu
        createJumpParticles() {
            for (let i = 0; i < 6; i++) {
                this.particles.push({
                    x: this.player.x + Math.random() * 20,
                    y: this.groundY,
                    vx: -Math.random() * 3 - 1,
                    vy: -Math.random() * 2,
                    size: Math.random() * 3 + 2,
                    color: "rgba(0, 242, 254, 0.8)",
                    life: 0.6
                });
            }
        }

        // [Logika Internal Aplikasi] - Menampilkan nilai skor tertinggi pada elemen penanda di antarmuka game
        updateHighScoreDisplay() {
            if (this.highScoreEl) this.highScoreEl.textContent = `${this.highScore}m`;
        }

        // [Logika Internal Aplikasi] - Menggambar latar, grid, tanah bergulir, rintangan, partikel, dan kubus pemain ke canvas
        drawScene() {
            if (!this.ctx) return;
            const ctx = this.ctx;
            const w = this.width;
            const h = this.height;

            // Background
            ctx.fillStyle = "#030712";
            ctx.fillRect(0, 0, w, h);

            // Grid Lines
            ctx.strokeStyle = "rgba(0, 242, 254, 0.08)";
            ctx.lineWidth = 1;
            for (let x = 0; x < w; x += 36) {
                ctx.beginPath();
                ctx.moveTo(x, 0);
                ctx.lineTo(x, this.groundY);
                ctx.stroke();
            }
            for (let y = 0; y < this.groundY; y += 36) {
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(w, y);
                ctx.stroke();
            }

            // Ground Plane
            ctx.fillStyle = "#090d16";
            ctx.fillRect(0, this.groundY, w, h - this.groundY);

            // Glowing Ground Line
            ctx.strokeStyle = "#00f2fe";
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(0, this.groundY);
            ctx.lineTo(w, this.groundY);
            ctx.stroke();

            // Scrolling Ground Lines
            ctx.strokeStyle = "rgba(0, 242, 254, 0.25)";
            ctx.lineWidth = 1;
            for (let gx = -this.groundOffset; gx < w; gx += 30) {
                ctx.beginPath();
                ctx.moveTo(gx, this.groundY);
                ctx.lineTo(gx - 14, h);
                ctx.stroke();
            }

            // Obstacles
            this.obstacles.forEach((obs) => {
                if (obs.type === "spike") {
                    ctx.fillStyle = "#f43f5e";
                    ctx.beginPath();
                    ctx.moveTo(obs.x + obs.w / 2, obs.y);
                    ctx.lineTo(obs.x + obs.w, obs.y + obs.h);
                    ctx.lineTo(obs.x, obs.y + obs.h);
                    ctx.closePath();
                    ctx.fill();

                    ctx.fillStyle = "#ffffff";
                    ctx.beginPath();
                    ctx.moveTo(obs.x + obs.w / 2, obs.y + 4);
                    ctx.lineTo(obs.x + obs.w / 2 + 3, obs.y + obs.h - 2);
                    ctx.lineTo(obs.x + obs.w / 2 - 3, obs.y + obs.h - 2);
                    ctx.closePath();
                    ctx.fill();
                } else if (obs.type === "block") {
                    ctx.fillStyle = "#1e293b";
                    ctx.fillRect(obs.x, obs.y, obs.w, obs.h);
                    ctx.strokeStyle = "#00f2fe";
                    ctx.lineWidth = 2;
                    ctx.strokeRect(obs.x, obs.y, obs.w, obs.h);

                    ctx.strokeStyle = "rgba(0, 242, 254, 0.35)";
                    ctx.lineWidth = 1;
                    ctx.strokeRect(obs.x + 6, obs.y + 6, obs.w - 12, obs.h - 12);
                }
            });

            // Particles
            this.particles.forEach((p) => {
                ctx.save();
                ctx.globalAlpha = Math.max(0, p.life);
                ctx.fillStyle = p.color;
                ctx.fillRect(p.x, p.y, p.size, p.size);
                ctx.restore();
            });

            // Player Cube
            if (!this.isGameOver) {
                ctx.save();
                ctx.translate(this.player.x + this.player.w / 2, this.player.y + this.player.h / 2);
                ctx.rotate((this.player.rotation * Math.PI) / 180);

                ctx.fillStyle = "#00f2fe";
                ctx.fillRect(-this.player.w / 2, -this.player.h / 2, this.player.w, this.player.h);

                ctx.fillStyle = "#0f172a";
                ctx.fillRect(-this.player.w / 2 + 5, -this.player.h / 2 + 5, this.player.w - 10, this.player.h - 10);

                ctx.fillStyle = "#ffffff";
                ctx.fillRect(-this.player.w / 2 + 7, -this.player.h / 2 + 8, 4, 6);
                ctx.fillRect(this.player.w / 2 - 11, -this.player.h / 2 + 8, 4, 6);

                ctx.fillStyle = "#00f2fe";
                ctx.fillRect(-this.player.w / 2 + 8, this.player.h / 2 - 10, this.player.w - 16, 3);

                ctx.restore();
            }
        }

        // [Logika Internal Aplikasi] - Menghitung delta waktu, memperbarui logika, menggambar adegan, dan menjadwalkan frame berikutnya
        loop(now) {
            if (!this.isRunning) return;
            const currentTime = typeof now === "number" ? now : performance.now();
            const dt = Math.min(0.05, Math.max(0.001, (currentTime - (this.lastFrameTime || currentTime)) / 1000));
            this.lastFrameTime = currentTime;

            this.update(dt);
            this.drawScene();
            this.animationFrameId = requestAnimationFrame((t) => this.loop(t));
        }
    }

    const geoDashApp = new GeoDashApp();
    window.geoDashApp = geoDashApp;
});
