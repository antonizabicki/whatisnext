/* ============================================================================
   what-is-next™ creative - Interactive Engine
   WebGL Animated Aurora + 24fps Grain · Smooth Scroll · Bilingual EN/PL · Modal
   ============================================================================ */

(() => {
  'use strict';

  const PALETTES = [
    // 0: Hero - SPECTA Electric Blue
    { primary: [46, 91, 255], mid: [77, 122, 255], pale: [220, 230, 255] },
    // 1: Philosophy - Deep Indigo
    { primary: [62, 86, 224], mid: [104, 126, 255], pale: [224, 230, 255] },
    // 2: M4L Devices - Cool Studio Teal-Blue
    { primary: [28, 138, 186], mid: [66, 184, 218], pale: [212, 244, 255] },
    // 3: Classic Racks - Subtle Spectral Violet
    { primary: [118, 72, 235], mid: [158, 118, 255], pale: [236, 224, 255] },
  ];

  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpRGB = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = () => window.innerWidth <= 980 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  // ==========================================================================
  // 1. WEBGL ANIMATED AURORA + 24FPS FILM GRAIN (Matching SPECTA)
  // ==========================================================================
  class CreativeAurora {
    constructor(canvas) {
      this.canvas = canvas;
      this.curP = [...PALETTES[0].primary];
      this.curM = [...PALETTES[0].mid];
      this.curL = [...PALETTES[0].pale];
      this.tgtP = [...PALETTES[0].primary];
      this.tgtM = [...PALETTES[0].mid];
      this.tgtL = [...PALETTES[0].pale];

      this.mouse = { x: 0, y: 0 };
      this.smoothMouse = { x: 0, y: 0 };
      this.startTime = performance.now();
      this.lastDraw = 0;
      this.isWebGL = false;
      this.hidden = document.hidden;
      this.lastW = 0;
      this.lastH = 0;

      this.initGL();
      this.resize(true);

      window.addEventListener('resize', () => this.resize(false), { passive: true });
      document.addEventListener('visibilitychange', () => {
        this.hidden = document.hidden;
        if (!this.hidden && !reducedMotion) {
          this.lastDraw = 0;
          this.loop(performance.now());
        }
      });

      if (!isTouchDevice()) {
        window.addEventListener('pointermove', (e) => {
          if (e.pointerType === 'touch') return;
          this.mouse.x = (e.clientX / window.innerWidth - 0.5) * 2.0;
          this.mouse.y = (e.clientY / window.innerHeight - 0.5) * 2.0;
        }, { passive: true });
      }

      if (reducedMotion) {
        this.drawFrame(0);
      } else {
        requestAnimationFrame((now) => this.loop(now));
      }
    }

    setPalette(idx) {
      const p = PALETTES[idx] || PALETTES[0];
      this.tgtP = p.primary;
      this.tgtM = p.mid;
      this.tgtL = p.pale;
      if (reducedMotion) {
        this.curP = [...p.primary];
        this.curM = [...p.mid];
        this.curL = [...p.pale];
        this.drawFrame(0);
      }
    }

    initGL() {
      const gl = this.canvas.getContext('webgl', {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: isTouchDevice() ? 'low-power' : 'high-performance',
      });
      if (!gl) {
        this.ctx2d = this.canvas.getContext('2d');
        return;
      }

      const vsSrc = `attribute vec2 aPos;varying vec2 vUv;void main(){vUv=aPos*0.5+0.5;gl_Position=vec4(aPos,0.0,1.0);}`;
      const fsSrc = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 vUv;
uniform float uTime;
uniform vec2 uMouse;
uniform vec3 uPrimary;
uniform vec3 uMid;
uniform vec3 uPale;
float hash12(vec2 p){vec3 p3=fract(vec3(p.xyx)*0.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float blob(vec2 p,vec2 c,vec2 r,float ang,float w){vec2 d=p-c;float ca=cos(ang);float sa=sin(ang);vec2 rot=vec2(d.x*ca+d.y*sa,-d.x*sa+d.y*ca)/r;return w*exp(-0.5*dot(rot,rot));}
vec3 mapGrad(float v){vec3 c0=vec3(6.0,7.0,10.0)/255.0;vec3 c1=vec3(10.0,11.0,15.0)/255.0;vec3 c2=uPrimary*0.64;vec3 c3=(uPrimary+uMid)*0.40;vec3 c4=(uMid+uPale)*0.36;if(v<0.28)return mix(c0,c1,smoothstep(0.0,0.28,v));if(v<0.60)return mix(c1,c2,smoothstep(0.28,0.60,v));if(v<0.86)return mix(c2,c3,smoothstep(0.60,0.86,v));return mix(c3,c4,smoothstep(0.86,1.0,v));}
void main(){
  vec2 uv=vec2(vUv.x,1.0-vUv.y);
  float t=uTime;
  vec2 m=uMouse*0.04;
  vec2 wuv=uv;
  wuv.x+=0.075*sin(uv.y*4.2+t*0.52)+0.032*cos(uv.x*3.1-t*0.36);
  wuv.y+=0.075*cos(uv.x*3.8-t*0.45)+0.032*sin(uv.y*2.9+t*0.40);
  float f=0.0;
  f+=blob(wuv,vec2(0.18+0.14*sin(t*0.34)+m.x,0.16+0.11*cos(t*0.28)+m.y),vec2(0.28+0.03*sin(t*0.41),0.16+0.02*cos(t*0.33)),0.52+0.22*sin(t*0.22),0.86);
  f+=blob(wuv,vec2(0.82+0.14*cos(t*0.30)+m.x*0.8,0.22+0.13*sin(t*0.36)+m.y*0.8),vec2(0.29+0.03*cos(t*0.35),0.15+0.02*sin(t*0.28)),-0.44+0.20*cos(t*0.19),0.82);
  f+=blob(wuv,vec2(0.84+0.15*sin(t*0.27+1.4)-m.x*0.7,0.82+0.12*cos(t*0.33)+m.y*0.6),vec2(0.31,0.17+0.025*sin(t*0.45)),0.40-0.18*sin(t*0.25),0.82);
  f+=blob(wuv,vec2(0.16+0.13*cos(t*0.31+2.1)+m.x*0.6,0.78+0.13*sin(t*0.26)-m.y*0.6),vec2(0.25,0.16),-0.32+0.24*cos(t*0.21),0.64);
  f+=blob(wuv,vec2(0.50+0.18*sin(t*0.23+0.7)-m.x*0.4,0.48+0.15*cos(t*0.30)-m.y*0.4),vec2(0.24,0.13),0.18+0.30*sin(t*0.18),0.36);
  float intensity=clamp((1.0-exp(-f*1.04))*0.92,0.0,1.0);
  vec3 col=mapGrad(intensity);
  vec2 vc=(uv-0.5)*2.0;
  float vig=1.0-0.28*clamp(dot(vc*vec2(0.76,0.92),vc*vec2(0.76,0.92))-0.28,0.0,1.0);
  col*=vig;
  float grainFrame=floor(t*24.0);
  vec2 gCoord=gl_FragCoord.xy+vec2(fract(grainFrame*0.173)*191.0,fract(grainFrame*0.291)*317.0);
  float grain=(hash12(gCoord)+hash12(gCoord+17.31)-1.0);
  col+=vec3(grain*0.032);
  gl_FragColor=vec4(clamp(col,0.0,1.0),1.0);
}`;

      const compile = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
      };

      const vs = compile(gl.VERTEX_SHADER, vsSrc);
      const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) {
        this.ctx2d = this.canvas.getContext('2d');
        return;
      }

      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        this.ctx2d = this.canvas.getContext('2d');
        return;
      }

      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'aPos');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      this.gl = gl;
      this.uTime = gl.getUniformLocation(prog, 'uTime');
      this.uMouse = gl.getUniformLocation(prog, 'uMouse');
      this.uPrimary = gl.getUniformLocation(prog, 'uPrimary');
      this.uMid = gl.getUniformLocation(prog, 'uMid');
      this.uPale = gl.getUniformLocation(prog, 'uPale');
      this.isWebGL = true;
    }

    resize(force) {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (!force && w === this.lastW && Math.abs(h - this.lastH) < 150) return;
      this.lastW = w;
      this.lastH = h;

      const maxDpr = w <= 768 ? 1.0 : 1.75;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      this.canvas.width = Math.max(300, Math.floor(w * dpr));
      this.canvas.height = Math.max(200, Math.floor(h * dpr));
      if (this.isWebGL) {
        this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      }
      if (reducedMotion) this.drawFrame(0);
    }

    drawFrame(t) {
      if (this.isWebGL) {
        const gl = this.gl;
        gl.uniform1f(this.uTime, t);
        gl.uniform2f(this.uMouse, this.smoothMouse.x, this.smoothMouse.y);
        gl.uniform3f(this.uPrimary, this.curP[0] / 255, this.curP[1] / 255, this.curP[2] / 255);
        gl.uniform3f(this.uMid, this.curM[0] / 255, this.curM[1] / 255, this.curM[2] / 255);
        gl.uniform3f(this.uPale, this.curL[0] / 255, this.curL[1] / 255, this.curL[2] / 255);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else if (this.ctx2d) {
        const ctx = this.ctx2d;
        const w = this.canvas.width;
        const h = this.canvas.height;
        ctx.fillStyle = '#06070a';
        ctx.fillRect(0, 0, w, h);
        const [r, g, b] = this.curP.map(Math.round);
        const grd = ctx.createRadialGradient(w * 0.28, h * 0.22, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
        grd.addColorStop(0, `rgba(${r},${g},${b},0.34)`);
        grd.addColorStop(1, 'rgba(6,7,10,0)');
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, w, h);
      }
    }

    loop(now) {
      if (this.hidden) return;
      requestAnimationFrame((ts) => this.loop(ts));

      const frameInterval = isTouchDevice() ? 33 : 16;
      if (now - this.lastDraw < frameInterval) return;
      this.lastDraw = now;

      this.curP = lerpRGB(this.curP, this.tgtP, 0.045);
      this.curM = lerpRGB(this.curM, this.tgtM, 0.045);
      this.curL = lerpRGB(this.curL, this.tgtL, 0.045);
      this.smoothMouse.x = lerp(this.smoothMouse.x, this.mouse.x, 0.06);
      this.smoothMouse.y = lerp(this.smoothMouse.y, this.mouse.y, 0.06);

      this.drawFrame((now - this.startTime) * 0.001);
    }
  }

  // ==========================================================================
  // 2. TRANSLATIONS (EN / PL - Strict hyphen "-" usage, no en/em-dashes)
  // ==========================================================================
  const TRANSLATIONS = {
    en: {
      nav_devices: 'Devices',
      nav_racks: 'Racks',
      nav_tools: 'Tools',
      nav_contact: 'Contact',
      nav_download: 'Download',

      hero_title: 'Our First VST. Ever.',
      hero_meet: 'Meet',
      hero_cta_specta: 'Explore SPECTA',
      hero_cta_free: 'Free Devices & Racks',
      vst_bar_desc: 'Six real-time FFT spectral modules for macOS & Windows',

      phil_kicker: 'PHILOSOPHY',
      phil_title: 'Music tools should be affordable - or free.',
      phil_copy: "Great sound design shouldn't be locked behind overpriced subscriptions or massive studio budgets. At what-is-next™ creative, we build fairly priced VST plugins alongside completely free Max for Live devices and Ableton racks - so every artist can create without limits.",
      pillar1_title: 'SPECTA™ VST',
      pillar1_desc: 'Our flagship 6-module spectral processing suite for macOS & Windows, priced fairly for independent artists.',
      pillar2_title: 'Free M4L Devices',
      pillar2_desc: 'Custom Max for Live utilities built for stereo imaging, mid/side splitting, MIDI pitch shifting, and real-time metering.',
      pillar3_title: 'Free Ableton Racks',
      pillar3_desc: 'Lightweight native Ableton effect racks for instant workflow - reverb, modulation, delay, lo-fi, bitcrushing, and risers.',

      devices_kicker: 'FREE COLLECTION',
      m4l_section_title: 'Max for Live Devices',
      btn_get_m4l: 'Download M4L Pack',
      tooltip_m4l: "Max for Live devices are custom instruments and effects that extend Ableton Live's capabilities, created by the community.",
      tooltip_mpe: "Known Issue: MPE is currently not working as we couldn't make Meedysheeft pass the signal of modulation.",

      haazz_desc: 'A simple Haas effect device with added dry/wet control, allowing you to create more stereo width and a controlled sense of chaos.',
      meedside_desc: 'A straightforward mid/side splitter, letting you separate and process the center (mid) and sides of your stereo signal independently.',
      meedysheeft_desc: 'A MIDI shifter with added octave modulation buttons, perfect for exploring different pitches and finding the right sound without editing the original MIDI.',
      oscil_desc: 'A real-time oscilloscope for viewing waveforms, featuring adjustable sampling and gain. It displays mids in blue and sides in orange.',

      racks_kicker: 'LEGACY COLLECTION',
      racks_title: 'Classic Ableton Racks',
      btn_get_racks: 'Download Rack Pack',

      rack1_short: 'Hit-ready reverb built for ultra-fast workflow.',
      rack2_short: 'Lightweight LFO rack for fast modulation.',
      rack3_short: 'Focused EQ tool for phone-like band sounds.',
      rack4_short: 'Tension-boosting micro-riser for drops.',
      rack5_desc: 'Revamped classic delay with two modes.',
      rack6_desc: 'Bitcrusher with added flavor options.',
      rack7_desc: 'Instant atmosphere generator.',
      rack8_desc: 'Unique space creator for deep backgrounds.',

      footer_kicker: 'START CREATING',
      footer_cta: 'Create more. Spend less.',
      footer_sub: 'Grab our free Ableton packs or step into spectral processing with SPECTA™.',
      btn_download: 'Download Free Packs',
      btn_meet_specta: 'Meet SPECTA™',
      footer_notes: 'Release Notes',

      modal_kicker: 'FREE DOWNLOADS',
      modal_title: 'Choose what you want to download',
      modal_m4l: 'Max for Live Devices',
      modal_m4l_req: 'Free - Ableton 12 Suite or Standard with M4L required',
      modal_racks: 'Ableton Racks',
      modal_racks_req: 'Free - Ableton Live 12 Standard or higher required',
    },
    pl: {
      nav_devices: 'Urządzenia',
      nav_racks: 'Racki',
      nav_tools: 'Narzędzia',
      nav_contact: 'Kontakt',
      nav_download: 'Pobierz',

      hero_title: 'Our First VST. Ever.',
      hero_meet: 'Poznaj',
      hero_cta_specta: 'Zobacz SPECTA',
      hero_cta_free: 'Darmowe urządzenia i racki',
      vst_bar_desc: 'Sześć modułów spektralnych FFT w czasie rzeczywistym na macOS i Windows',

      phil_kicker: 'FILOZOFIA',
      phil_title: 'Narzędzia muzyczne powinny być tanie - albo darmowe.',
      phil_copy: 'Świetny sound design nie powinien wymagać drogich subskrypcji ani wielkiego budżetu. W what-is-next™ creative tworzymy wtyczki VST w uczciwej cenie oraz w pełni darmowe urządzenia Max for Live i racki do Abletona - żeby każdy artysta mógł tworzyć bez barier.',
      pillar1_title: 'SPECTA™ VST',
      pillar1_desc: 'Nasza flagowa 6-modułowa wtyczka spektralna na macOS i Windows, wyceniona uczciwie dla niezależnych twórców.',
      pillar2_title: 'Darmowe urządzenia M4L',
      pillar2_desc: 'Autorskie narzędzia Max for Live do szerokości stereo, podziału mid/side, transpozycji MIDI i podglądu fali.',
      pillar3_title: 'Darmowe racki do Abletona',
      pillar3_desc: 'Lekkie natywne racki do szybkiego workflow - pogłos, modulacja, delay, lo-fi, bitcrusher i risery.',

      devices_kicker: 'DARMOWA KOLEKCJA',
      m4l_section_title: 'Urządzenia Max for Live',
      btn_get_m4l: 'Pobierz paczkę M4L',
      tooltip_m4l: 'Urządzenia Max for Live to niestandardowe instrumenty i efekty rozszerzające możliwości Ableton Live.',
      tooltip_mpe: 'Znany problem: MPE aktualnie nie działa, ponieważ Meedysheeft nie przepuszcza sygnału modulacji.',

      haazz_desc: 'Prosty efekt Haas z kontrolą dry/wet, pozwalający na tworzenie szerszego stereo i kontrolowanego chaosu.',
      meedside_desc: 'Prosty splitter mid/side, pozwalający na niezależne przetwarzanie środka (mid) i boków (side) sygnału stereo.',
      meedysheeft_desc: 'Shifter MIDI z przyciskami modulacji oktaw, idealny do eksploracji różnych tonacji i znajdowania właściwego brzmienia bez edycji oryginalnego MIDI.',
      oscil_desc: 'Oscyloskop w czasie rzeczywistym do podglądu fal, z regulowanym próbkowaniem i wzmocnieniem. Wyświetla mid na niebiesko i side na pomarańczowo.',

      racks_kicker: 'KLASYCZNA KOLEKCJA',
      racks_title: 'Klasyczne racki Ableton',
      btn_get_racks: 'Pobierz paczkę racków',

      rack1_short: 'Gotowy na hity pogłos stworzony pod ultra-szybki workflow.',
      rack2_short: 'Lekki rack LFO do szybkiej modulacji.',
      rack3_short: 'Precyzyjne narzędzie EQ do brzmienia w stylu telefonu.',
      rack4_short: 'Budujący napięcie micro-riser idealny przed dropem.',
      rack5_desc: 'Odświeżony klasyczny delay z dwoma trybami.',
      rack6_desc: 'Bitcrusher z dodatkowymi opcjami charakteru.',
      rack7_desc: 'Generator natychmiastowej atmosfery.',
      rack8_desc: 'Kreator unikalnej przestrzeni dla głębokich teł.',

      footer_kicker: 'ZACZNIJ TWORZYĆ',
      footer_cta: 'Twórz więcej. Wydawaj mniej.',
      footer_sub: 'Pobierz darmowe paczki do Abletona albo wejdź w przetwarzanie spektralne ze SPECTA™.',
      btn_download: 'Pobierz darmowe paczki',
      btn_meet_specta: 'Poznaj SPECTA™',
      footer_notes: 'Lista zmian',

      modal_kicker: 'DARMOWE PLIKI',
      modal_title: 'Wybierz co chcesz pobrać',
      modal_m4l: 'Urządzenia Max for Live',
      modal_m4l_req: 'Darmowe - wymagany Ableton 12 Suite lub Standard z M4L',
      modal_racks: 'Racki do Abletona',
      modal_racks_req: 'Darmowe - wymagany Ableton Live 12 Standard lub wyższy',
    },
  };

  // ==========================================================================
  // 3. INIT
  // ==========================================================================
  function init() {
    const canvas = document.getElementById('aurora-canvas');
    const aurora = canvas ? new CreativeAurora(canvas) : null;

    // Smooth scroll with Lenis on desktop
    let lenis = null;
    if (!reducedMotion && !isTouchDevice() && typeof window.Lenis === 'function') {
      lenis = new window.Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }

    // Smooth anchor links
    document.querySelectorAll('[data-scroll-to]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const selector = link.getAttribute('data-scroll-to');
        const target = selector ? document.querySelector(selector) : null;
        if (!target) return;
        e.preventDefault();
        if (lenis) {
          lenis.scrollTo(target, { offset: -78 });
        } else {
          target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
        }
      });
    });

    // Reveal on scroll
    const reveals = document.querySelectorAll('.reveal');
    if (reducedMotion || !('IntersectionObserver' in window)) {
      reveals.forEach((el) => el.classList.add('is-visible'));
    } else {
      const revealObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );
      reveals.forEach((el) => revealObs.observe(el));
    }

    // Section-based Aurora palette shifts
    if (aurora && 'IntersectionObserver' in window) {
      const sections = document.querySelectorAll('[data-aurora]');
      const auroraObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const idx = Number(entry.target.getAttribute('data-aurora') || 0);
              aurora.setPalette(idx);
            }
          });
        },
        { threshold: 0.35 }
      );
      sections.forEach((sec) => auroraObs.observe(sec));
    }

    // Accessible tap/click tooltips
    const tipButtons = document.querySelectorAll('.tip-btn');
    tipButtons.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const wasOpen = btn.classList.contains('is-open');
        tipButtons.forEach((b) => b.classList.remove('is-open'));
        if (!wasOpen) btn.classList.add('is-open');
      });
    });
    document.addEventListener('click', () => {
      tipButtons.forEach((b) => b.classList.remove('is-open'));
    });

    // Language toggle
    let currentLang = 'en';
    const langBtn = document.getElementById('langBtn');
    if (langBtn) {
      langBtn.addEventListener('click', () => {
        currentLang = currentLang === 'en' ? 'pl' : 'en';
        document.documentElement.lang = currentLang;
        langBtn.textContent = currentLang === 'en' ? 'PL' : 'EN';
        const dict = TRANSLATIONS[currentLang];
        document.querySelectorAll('[data-lang]').forEach((el) => {
          const key = el.getAttribute('data-lang');
          if (key && Object.prototype.hasOwnProperty.call(dict, key)) {
            el.textContent = dict[key];
          }
        });
      });
    }

    // Download modal
    const modal = document.getElementById('downloadModal');
    const closeBtn = document.getElementById('closeModalBtn');

    const openModal = () => {
      if (!modal) return;
      modal.classList.add('is-active');
      modal.setAttribute('aria-hidden', 'false');
      if (lenis) lenis.stop();
    };

    const closeModal = () => {
      if (!modal) return;
      modal.classList.remove('is-active');
      modal.setAttribute('aria-hidden', 'true');
      if (lenis) lenis.start();
    };

    document.querySelectorAll('[data-open-modal]').forEach((btn) => {
      btn.addEventListener('click', openModal);
    });
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal && modal.classList.contains('is-active')) {
        closeModal();
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
