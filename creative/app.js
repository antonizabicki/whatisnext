/* ============================================================================
   what-is-next™ creative - Interactive Engine
   Monochrome WebGL Aurora + 24fps Film Grain · Smooth Scroll · Modal
   ============================================================================ */

(() => {
  'use strict';

  const lerp = (a, b, t) => a + (b - a) * t;
  const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouchDevice = () => window.innerWidth <= 980 || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);

  // ==========================================================================
  // 1. WEBGL MONOCHROME AURORA + 24FPS FILM GRAIN
  // ==========================================================================
  class MonochromeAurora {
    constructor(canvas) {
      this.canvas = canvas;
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
float hash12(vec2 p){vec3 p3=fract(vec3(p.xyx)*0.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float blob(vec2 p,vec2 c,vec2 r,float ang,float w){vec2 d=p-c;float ca=cos(ang);float sa=sin(ang);vec2 rot=vec2(d.x*ca+d.y*sa,-d.x*sa+d.y*ca)/r;return w*exp(-0.5*dot(rot,rot));}
float mapMono(float v){
  float c0=0.020;
  float c1=0.042;
  float c2=0.115;
  float c3=0.185;
  float c4=0.265;
  if(v<0.28)return mix(c0,c1,smoothstep(0.0,0.28,v));
  if(v<0.60)return mix(c1,c2,smoothstep(0.28,0.60,v));
  if(v<0.86)return mix(c2,c3,smoothstep(0.60,0.86,v));
  return mix(c3,c4,smoothstep(0.86,1.0,v));
}
void main(){
  vec2 uv=vec2(vUv.x,1.0-vUv.y);
  float t=uTime;
  vec2 m=uMouse*0.04;
  vec2 wuv=uv;
  wuv.x+=0.075*sin(uv.y*4.2+t*0.48)+0.032*cos(uv.x*3.1-t*0.34);
  wuv.y+=0.075*cos(uv.x*3.8-t*0.42)+0.032*sin(uv.y*2.9+t*0.38);
  float f=0.0;
  f+=blob(wuv,vec2(0.18+0.14*sin(t*0.32)+m.x,0.16+0.11*cos(t*0.26)+m.y),vec2(0.28+0.03*sin(t*0.39),0.16+0.02*cos(t*0.31)),0.52+0.22*sin(t*0.20),0.86);
  f+=blob(wuv,vec2(0.82+0.14*cos(t*0.28)+m.x*0.8,0.22+0.13*sin(t*0.34)+m.y*0.8),vec2(0.29+0.03*cos(t*0.33),0.15+0.02*sin(t*0.26)),-0.44+0.20*cos(t*0.17),0.82);
  f+=blob(wuv,vec2(0.84+0.15*sin(t*0.25+1.4)-m.x*0.7,0.82+0.12*cos(t*0.31)+m.y*0.6),vec2(0.31,0.17+0.025*sin(t*0.43)),0.40-0.18*sin(t*0.23),0.80);
  f+=blob(wuv,vec2(0.16+0.13*cos(t*0.29+2.1)+m.x*0.6,0.78+0.13*sin(t*0.24)-m.y*0.6),vec2(0.25,0.16),-0.32+0.24*cos(t*0.19),0.62);
  f+=blob(wuv,vec2(0.50+0.18*sin(t*0.21+0.7)-m.x*0.4,0.48+0.15*cos(t*0.28)-m.y*0.4),vec2(0.24,0.13),0.18+0.30*sin(t*0.16),0.36);
  float intensity=clamp((1.0-exp(-f*1.04))*0.92,0.0,1.0);
  float lum=mapMono(intensity);
  vec2 vc=(uv-0.5)*2.0;
  float vig=1.0-0.30*clamp(dot(vc*vec2(0.76,0.92),vc*vec2(0.76,0.92))-0.28,0.0,1.0);
  lum*=vig;
  float grainFrame=floor(t*24.0);
  vec2 gCoord=gl_FragCoord.xy+vec2(fract(grainFrame*0.173)*191.0,fract(grainFrame*0.291)*317.0);
  float grain=(hash12(gCoord)+hash12(gCoord+17.31)-1.0);
  vec3 col=vec3(clamp(lum+grain*0.030,0.0,1.0));
  gl_FragColor=vec4(col,1.0);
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
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else if (this.ctx2d) {
        const ctx = this.ctx2d;
        const w = this.canvas.width;
        const h = this.canvas.height;
        ctx.fillStyle = '#050505';
        ctx.fillRect(0, 0, w, h);
        const grd = ctx.createRadialGradient(w * 0.3, h * 0.2, 10, w * 0.5, h * 0.5, Math.max(w, h) * 0.85);
        grd.addColorStop(0, 'rgba(255,255,255,0.12)');
        grd.addColorStop(1, 'rgba(5,5,5,0)');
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

      this.smoothMouse.x = lerp(this.smoothMouse.x, this.mouse.x, 0.06);
      this.smoothMouse.y = lerp(this.smoothMouse.y, this.mouse.y, 0.06);

      this.drawFrame((now - this.startTime) * 0.001);
    }
  }

  // ==========================================================================
  // 2. INIT
  // ==========================================================================
  function init() {
    const canvas = document.getElementById('aurora-canvas');
    if (canvas) new MonochromeAurora(canvas);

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
