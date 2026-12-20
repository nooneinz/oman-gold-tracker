/**
 * Accessibility Widget — إضافة / أداة ويب لإمكانية الوصول
 * ---------------------------------------------------------------
 * Zero-dependency, embeddable accessibility toolkit (AR/EN, RTL/LTR).
 * Works as (1) a <script> tag on any site and (2) a Chrome MV3 content script.
 *
 * Architecture:
 *   Store     – persisted user preferences (localStorage, fail-safe)
 *   Styler    – turns preferences into ONE injected <style> + SVG filters
 *   Speaker   – Web Speech API wrapper (chunked, auto Arabic/English voice)
 *   Guides    – reading ruler / focus mask that follow the pointer
 *   Panel     – UI rendered inside a Shadow DOM (no CSS clashes with host page)
 *
 * Shortcuts: Alt+A panel · Alt+R read page · Alt+C contrast · Alt +/- text · Alt+0 reset
 */
(() => {
  'use strict';
  if (window.__a11yWidget) return;
  window.__a11yWidget = true;

  /* ------------------------------------------------------------------ i18n */
  const I18N = {
    en: {
      dir: 'ltr', title: 'Accessibility', open: 'Open accessibility menu', close: 'Close',
      reset: 'Reset all', textSize: 'Text size', letter: 'Letter spacing', line: 'Line height',
      contrast: 'Contrast & theme', none: 'Default', high: 'High contrast', dark: 'Dark', invert: 'Invert',
      colorblind: 'Color blindness', normal: 'Normal', protan: 'Protanopia (red)', deutan: 'Deuteranopia (green)',
      tritan: 'Tritanopia (blue)', mono: 'Monochromacy',
      reader: 'Voice reader', read: 'Read page', pause: 'Pause', resume: 'Resume', stop: 'Stop',
      speed: 'Speech speed', voiceAr: 'Arabic voice', voiceEn: 'English voice', auto: 'Auto (best quality)', voiceHint: 'For a more natural voice open this site in Microsoft Edge (Natural voices) or install better system voices.', hover: 'Read on hover / selection',
      profiles: 'Smart profiles', epilepsy: 'Epilepsy safe', dyslexia: 'Dyslexia friendly', adhd: 'Focus (ADHD)',
      more: 'More', links: 'Highlight links', ruler: 'Reading ruler',
      shortcuts: 'Keyboard shortcuts',
      sc: ['Alt + A — open / close menu', 'Alt + R — read page / stop', 'Alt + C — cycle contrast',
        'Alt + “+” / “−” — text size', 'Alt + 0 — reset all', 'Esc — close menu'],
      langBtn: 'العربية', noSpeech: 'Speech is not supported in this browser.',
      reading: 'Reading…', stopped: 'Stopped.', resetDone: 'All settings reset.', size: 'Text size'
    },
    ar: {
      dir: 'rtl', title: 'إمكانية الوصول', open: 'فتح قائمة إمكانية الوصول', close: 'إغلاق',
      reset: 'إعادة ضبط الكل', textSize: 'حجم النص', letter: 'المسافة بين الحروف', line: 'المسافة بين الأسطر',
      contrast: 'التباين والمظهر', none: 'افتراضي', high: 'تباين عالٍ', dark: 'ليلي', invert: 'عكس الألوان',
      colorblind: 'عمى الألوان', normal: 'عادي', protan: 'بروتانوبيا (الأحمر)', deutan: 'ديوتيرانوبيا (الأخضر)',
      tritan: 'ترايتانوبيا (الأزرق)', mono: 'أحادي اللون',
      reader: 'القارئ الصوتي', read: 'قراءة الصفحة', pause: 'إيقاف مؤقت', resume: 'متابعة', stop: 'إيقاف',
      speed: 'سرعة القراءة', voiceAr: 'الصوت العربي', voiceEn: 'الصوت الإنجليزي', auto: 'تلقائي (أفضل جودة)', voiceHint: 'للحصول على صوت أكثر طبيعية افتح الموقع في متصفح Microsoft Edge (أصوات Natural) أو ثبّت أصواتًا أفضل في النظام.', hover: 'القراءة عند التمرير / التحديد',
      profiles: 'الأوضاع الذكية', epilepsy: 'وضع الصرع', dyslexia: 'وضع عسر القراءة', adhd: 'وضع التركيز (ADHD)',
      more: 'المزيد', links: 'تمييز الروابط', ruler: 'مسطرة القراءة',
      shortcuts: 'اختصارات لوحة المفاتيح',
      sc: ['Alt + A — فتح / إغلاق القائمة', 'Alt + R — قراءة الصفحة / إيقاف', 'Alt + C — تبديل التباين',
        'Alt + «+» / «−» — حجم النص', 'Alt + 0 — إعادة ضبط الكل', 'Esc — إغلاق القائمة'],
      langBtn: 'English', noSpeech: 'المتصفح لا يدعم القراءة الصوتية.',
      reading: 'جارٍ القراءة…', stopped: 'تم الإيقاف.', resetDone: 'تمت إعادة ضبط كل الإعدادات.', size: 'حجم النص'
    }
  };

  /**
   * Host-app integration (optional), set before loading this script:
   *   window.A11yWidgetConfig = { nativeDark: true }
   * nativeDark: "Dark" uses the host's own `html.dark` theme instead of colour inversion.
   * Events fired on window: 'a11y-widget:lang' and 'a11y-widget:theme' (detail = value).
   * Host → widget: set <html lang> (observed) and toggle the `dark` class (observed).
   */
  const CFG = window.A11yWidgetConfig || {};
  const emit = (name, detail) => window.dispatchEvent(new CustomEvent('a11y-widget:' + name, { detail }));

  /* ----------------------------------------------------------------- Store */
  const KEY = 'a11y-widget:v1';
  const DEFAULTS = {
    lang: (document.documentElement.lang || navigator.language || 'en').toLowerCase().startsWith('ar') ? 'ar' : 'en',
    size: 100, letter: 0, line: 0, contrast: 'none', cb: 'none', rate: 0.9, voiceAr: '', voiceEn: '',
    hover: false, links: false, ruler: false, epilepsy: false, dyslexia: false, adhd: false
  };
  const Store = {
    load() {
      try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
      catch { return { ...DEFAULTS }; }
    },
    save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage blocked */ } }
  };
  const state = Store.load();
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const t = () => I18N[state.lang];

  /* ---------------------------------------------------------------- Styler */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const MATRICES = {
    protan: '0.567 0.433 0 0 0  0.558 0.442 0 0 0  0 0.242 0.758 0 0  0 0 0 1 0',
    deutan: '0.625 0.375 0 0 0  0.7 0.3 0 0 0  0 0.3 0.7 0 0  0 0 0 1 0',
    tritan: '0.95 0.05 0 0 0  0 0.433 0.567 0 0  0 0.475 0.525 0 0  0 0 0 1 0',
    mono: '0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0.299 0.587 0.114 0 0  0 0 0 1 0'
  };

  const Styler = {
    styleEl: null,
    init() {
      this.styleEl = document.createElement('style');
      this.styleEl.id = 'a11y-widget-style';
      document.documentElement.appendChild(this.styleEl);
      const svg = document.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('aria-hidden', 'true');
      svg.setAttribute('focusable', 'false');
      svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      svg.innerHTML = '<defs>' + Object.entries(MATRICES).map(([id, m]) =>
        `<filter id="a11y-${id}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${m}"/></filter>`
      ).join('') + '</defs>';
      document.documentElement.appendChild(svg);
    },
    apply() {
      const root = document.documentElement;
      // Scale from the page's own responsive base size (keeps host media-query sizing).
      root.style.fontSize = '';
      if (state.size !== 100) {
        const base = parseFloat(getComputedStyle(root).fontSize) || 16;
        root.style.fontSize = (base * state.size / 100) + 'px';
      }

      const css = [];
      const filters = [];
      if (state.cb !== 'none') filters.push(`url(#a11y-${state.cb})`);
      // With CFG.nativeDark the host app owns its dark theme; otherwise emulate by inversion.
      if (state.contrast === 'dark' && !CFG.nativeDark) {
        filters.push('invert(1) hue-rotate(180deg)');
        css.push('img,picture,video,canvas,svg image{filter:invert(1) hue-rotate(180deg)!important}');
      }
      if (state.contrast === 'invert') filters.push('invert(1)');
      if (state.epilepsy) filters.push('saturate(.75)');
      if (filters.length) css.push(`html{filter:${filters.join(' ')}!important}`);

      if (state.contrast === 'high') {
        css.push('html,body,body *{background-color:#000!important;background-image:none!important;color:#ffeb3b!important;border-color:#ffeb3b!important;text-shadow:none!important;box-shadow:none!important}' +
          'body a,body a *{color:#00e5ff!important;text-decoration:underline!important}' +
          'body img,body video{filter:contrast(1.2)}');
      }
      if (state.letter) css.push(`body *{letter-spacing:${state.letter * 0.04}em!important;word-spacing:${state.letter * 0.08}em!important}`);
      if (state.line) css.push(`body *{line-height:${1.5 + state.line * 0.3}!important}`);
      if (state.dyslexia) {
        css.push('body *{font-family:"Atkinson Hyperlegible","Comic Sans MS","Verdana",Tahoma,sans-serif!important;letter-spacing:.06em!important;word-spacing:.18em!important;line-height:1.9!important;text-align:start!important;font-style:normal!important}');
      }
      if (state.epilepsy) {
        css.push('*,*::before,*::after{animation:none!important;transition:none!important;scroll-behavior:auto!important}');
        document.querySelectorAll('video').forEach(v => { try { v.pause(); } catch { /* ignore */ } });
      }
      if (state.links) css.push('a{background:#fff59d!important;color:#000!important;text-decoration:underline!important;outline:2px solid #000!important;outline-offset:1px}');
      // Always-on, clearly visible focus ring for keyboard users
      css.push(':focus-visible{outline:3px solid #ff9f1c!important;outline-offset:3px!important}');

      root.toggleAttribute('data-a11y-calm', !!state.epilepsy); // lets host animations stand down
      this.styleEl.textContent = css.join('\n');
      Guides.update();
      Panel.host && Panel.host.toggleAttribute('data-calm', !!state.epilepsy);
    }
  };

  /* --------------------------------------------------------------- Speaker */
  const Speaker = {
    supported: 'speechSynthesis' in window,
    paused: false,
    keepAlive: null,
    /** All voices for a language ('ar' | 'en'), best first. */
    voices(lang) {
      if (!this.supported) return [];
      const score = v => {
        const n = v.name || '';
        let sc = 0;
        if (/natural|neural|online/i.test(n)) sc += 50;          // Microsoft Edge neural voices
        if (/google/i.test(n)) sc += 35;                           // Chrome's Google voices
        if (/premium|enhanced/i.test(n)) sc += 30;                 // Apple high-quality voices
        if (!v.localService) sc += 8;
        if (/espeak|compact/i.test(n)) sc -= 40;                   // robotic engines
        if (lang === 'ar' && /ar-SA/i.test(v.lang)) sc += 6;
        if (lang === 'en' && /en-US|en-GB/i.test(v.lang)) sc += 4;
        return sc;
      };
      return speechSynthesis.getVoices()
        .filter(v => v.lang.toLowerCase().replace('_', '-').startsWith(lang))
        .sort((x, y) => score(y) - score(x));
    },
    /** The user's chosen voice for a language, else the best available. */
    voiceFor(lang) {
      const list = this.voices(lang);
      const chosen = state[lang === 'ar' ? 'voiceAr' : 'voiceEn'];
      return list.find(v => v.name === chosen) || list[0] || null;
    },
    /** Clean text for speech: drop icons/emoji, expand units, keep decimals like 34.595 intact. */
    clean(text) {
      return text
        .replace(/[\u{1F000}-\u{1FAFF}\u2190-\u21FF\u25A0-\u27BF\uFE0F]/gu, ' ')
        .replace(/([^.!?؟۔…،,:;\s])[ \t]*\n+\s*/g, '$1. ')
        .replace(/\s*\n+\s*/g, ' ')
        .replace(/\s+/g, ' ').trim();
    },
    /** Split into sentences, then into same-language runs (Arabic / English), each ≤ ~220 chars. */
    segments(text) {
      const out = [];
      const sentences = this.clean(text).split(/(?<=[.!?؟۔…])\s+/).filter(Boolean);
      for (const sentence of sentences) {
        let cur = null;
        let prev = /[؀-ۿ]/.test(sentence) ? 'ar' : 'en';
        for (const tok of sentence.split(' ')) {
          const lang = /[؀-ۿ]/.test(tok) ? 'ar' : /[A-Za-z]/.test(tok) ? 'en' : prev; // digits/punctuation follow neighbours
          prev = lang;
          if (!cur || cur.lang !== lang || cur.text.length > 220) { cur = { lang, text: '' }; out.push(cur); }
          cur.text += (cur.text ? ' ' : '') + tok;
        }
      }
      return out.map(seg => ({
        lang: seg.lang,
        text: seg.text
          .replace(/\bOMR\b/g, seg.lang === 'ar' ? 'ريال عماني' : 'Omani rials')
          .replace(/%/g, seg.lang === 'ar' ? ' بالمئة' : ' percent')
          .replace(/\s*\/\s*/g, seg.lang === 'ar' ? ' لكل ' : ' per ')
      })).filter(seg => /[\p{L}\p{N}]/u.test(seg.text));
    },
    speak(text, onEnd) {
      if (!this.supported) { Panel.say(t().noSpeech); return; }
      this.stop(true);
      const segs = this.segments(text);
      if (!segs.length) return;
      segs.forEach((seg, i) => {
        const u = new SpeechSynthesisUtterance(seg.text);
        u.lang = seg.lang === 'ar' ? 'ar-SA' : 'en-US';
        const v = this.voiceFor(seg.lang);
        if (v) { u.voice = v; u.lang = v.lang; }
        u.rate = state.rate;
        u.pitch = 1;
        if (i === segs.length - 1) u.onend = () => { this.endKeepAlive(); Panel.say(t().stopped); Panel.syncReader(); onEnd && onEnd(); };
        speechSynthesis.speak(u);
      });
      this.startKeepAlive();
      Panel.say(t().reading);
    },
    /** Chrome silently stops long speech with online voices after ~15s; a pause/resume nudge prevents it. */
    startKeepAlive() {
      this.endKeepAlive();
      this.keepAlive = setInterval(() => {
        if (speechSynthesis.speaking && !speechSynthesis.paused) { speechSynthesis.pause(); speechSynthesis.resume(); }
      }, 10000);
    },
    endKeepAlive() { clearInterval(this.keepAlive); this.keepAlive = null; },
    pauseToggle() {
      if (!this.supported) return;
      if (speechSynthesis.speaking && !speechSynthesis.paused) { speechSynthesis.pause(); this.paused = true; }
      else if (speechSynthesis.paused) { speechSynthesis.resume(); this.paused = false; }
      Panel.syncReader();
    },
    stop(silent) {
      if (!this.supported) return;
      this.endKeepAlive();
      speechSynthesis.cancel(); this.paused = false;
      if (!silent) Panel.say(t().stopped);
      Panel.syncReader();
    },
    get active() { return this.supported && (speechSynthesis.speaking || speechSynthesis.paused); },
    readPage() {
      if (this.active) { this.stop(); return; }
      const main = document.querySelector('main') || document.body;
      this.speak(main.innerText || '');
    }
  };
  if (Speaker.supported) {
    speechSynthesis.getVoices(); // warm up voice list
    speechSynthesis.addEventListener('voiceschanged', () => Panel.fillVoices && Panel.fillVoices());
  }

  /* ---------------------------------------------------------------- Guides */
  const Guides = {
    ruler: null, top: null, bottom: null, y: 200,
    build(root) {
      this.ruler = root.querySelector('.ruler');
      this.top = root.querySelector('.mask-top');
      this.bottom = root.querySelector('.mask-bottom');
    },
    update() {
      if (!this.ruler) return;
      const showRuler = state.ruler || state.dyslexia;
      this.ruler.hidden = !showRuler;
      this.top.hidden = this.bottom.hidden = !state.adhd;
      this.move(this.y);
    },
    move(y) {
      this.y = y;
      if (!this.ruler) return;
      this.ruler.style.top = (y - 20) + 'px';
      this.top.style.height = Math.max(0, y - 45) + 'px';
      this.bottom.style.top = (y + 45) + 'px';
    }
  };

  /* ----------------------------------------------------------------- Panel */
  const CSS = `
    :host{all:initial;
      --bg:var(--card,#FBF7F2);--fg:var(--ink,#1D1D1B);--soft:var(--field,#F3EADF);--mut:var(--muted,#7A6A5A);
      --ln:var(--line,rgba(190,160,120,.35));--au:var(--gold,#C79A5E);--au2:var(--gold-strong,#A9763A);
      --on-au:#1b140c;--ease:cubic-bezier(.2,.8,.2,1)}
    *{box-sizing:border-box;font-family:'IBM Plex Sans Arabic',system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif;-webkit-tap-highlight-color:transparent}
    button,input{font:inherit;color:inherit}
    :focus-visible{outline:3px solid #ff9f1c;outline-offset:2px}
    [hidden]{display:none!important}

    /* floating button */
    :host([data-nofab]) .fab{display:none!important}
    .fab{position:fixed;inset-block-end:var(--a11y-offset-bottom,16px);inset-inline-end:16px;width:58px;height:58px;border-radius:50%;
      border:0;cursor:pointer;z-index:2147483646;display:grid;place-items:center;color:var(--on-au);
      background:linear-gradient(145deg,#E2BE8A,var(--au) 55%,var(--au2));
      box-shadow:0 10px 26px -8px rgba(120,80,30,.55),inset 0 1px 0 rgba(255,255,255,.5);
      transition:transform .25s var(--ease),box-shadow .25s var(--ease)}
    .fab:hover{transform:translateY(-3px) scale(1.05);box-shadow:0 16px 30px -8px rgba(120,80,30,.6),inset 0 1px 0 rgba(255,255,255,.5)}
    .fab:active{transform:scale(.94)}
    .fab svg{width:28px;height:28px;transition:transform .4s var(--ease)}
    .fab[aria-expanded="true"] svg{transform:scale(.88)}
    .fab::after{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid var(--au);opacity:0;animation:ring 2.4s var(--ease) 1.2s 2}
    @keyframes ring{0%{opacity:.7;transform:scale(1)}100%{opacity:0;transform:scale(1.7)}}

    /* panel */
    .panel{position:fixed;inset-block-end:calc(var(--a11y-offset-bottom,16px) + 70px);inset-inline-end:16px;width:min(392px,calc(100vw - 24px));
      max-height:calc(100vh - var(--a11y-offset-bottom,16px) - 96px);overflow:auto;overscroll-behavior:contain;
      background:var(--bg);color:var(--fg);border:1px solid var(--ln);border-radius:22px;z-index:2147483647;
      box-shadow:0 30px 60px -20px rgba(60,40,15,.45),0 2px 0 rgba(255,255,255,.4) inset;font-size:14.5px;line-height:1.55;
      scrollbar-width:thin;scrollbar-color:var(--au) transparent;
      opacity:0;visibility:hidden;transform:translateY(14px) scale(.97);transform-origin:bottom right;
      transition:opacity .22s var(--ease),transform .28s var(--ease),visibility 0s linear .28s}
    :host-context([dir=rtl]) .panel{transform-origin:bottom left}
    .panel.open{opacity:1;visibility:visible;transform:none;transition-delay:0s}
    header{display:flex;align-items:center;gap:8px;padding:14px 16px;position:sticky;top:0;z-index:2;
      background:linear-gradient(135deg,var(--au2),var(--au));color:var(--on-au)}
    header h2{margin:0;font-size:17px;font-weight:700;flex:1;letter-spacing:.2px}
    header button{border:0;cursor:pointer;background:rgba(255,255,255,.4);color:var(--on-au);border-radius:999px;min-height:34px;padding:0 12px;font-weight:600;
      transition:background .2s,transform .2s var(--ease)}
    header button:hover{background:rgba(255,255,255,.65)}
    header button:active{transform:scale(.94)}
    .x{width:34px;padding:0!important;display:grid;place-items:center;font-size:15px}
    .body{padding:12px;display:grid;gap:10px}
    section{background:var(--soft);border:1px solid var(--ln);border-radius:16px;padding:12px 12px 13px}
    h3{margin:0 0 10px;font-size:13px;font-weight:700;color:var(--mut);display:flex;align-items:center;gap:8px;letter-spacing:.3px}
    h3::before{content:"";width:4px;height:14px;border-radius:4px;background:linear-gradient(var(--au),var(--au2))}
    .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
    .grid2{display:grid;grid-template-columns:1fr 1fr;gap:8px}

    /* buttons & chips */
    .chip{display:flex;align-items:center;gap:8px;min-height:42px;padding:6px 10px;border-radius:12px;cursor:pointer;text-align:start;
      background:var(--bg);border:1.5px solid var(--ln);color:var(--fg);font-size:13.5px;
      transition:background .2s,border-color .2s,transform .2s var(--ease),color .2s}
    .chip:hover{border-color:var(--au);transform:translateY(-1px)}
    .chip:active{transform:scale(.97)}
    .chip[aria-pressed="true"]{background:var(--fg);color:var(--bg);border-color:var(--fg)}
    .sw{flex:none;width:20px;height:20px;border-radius:50%;border:1.5px solid rgba(128,128,128,.5);position:relative}
    .chip[aria-pressed="true"] .sw::after{content:"✓";position:absolute;inset:0;display:grid;place-items:center;font-size:12px;font-weight:700;color:#fff;
      text-shadow:0 0 3px #000;animation:pop .3s var(--ease)}
    @keyframes pop{from{transform:scale(.3);opacity:0}}

    /* stepper */
    .stepper{display:flex;align-items:center;gap:10px}
    .rnd{flex:none;width:44px;height:44px;border-radius:14px;border:1.5px solid var(--ln);background:var(--bg);cursor:pointer;font-weight:700;font-size:16px;
      transition:background .2s,transform .2s var(--ease),border-color .2s}
    .rnd:hover{border-color:var(--au);background:var(--soft)}
    .rnd:active{transform:scale(.92)}
    .meter{flex:1;display:grid;gap:5px;text-align:center}
    output{font-weight:700;font-size:16px;font-variant-numeric:tabular-nums}
    .bar{height:6px;border-radius:6px;background:var(--ln);overflow:hidden}
    .bar i{display:block;height:100%;width:0;border-radius:6px;background:linear-gradient(90deg,var(--au),var(--au2));transition:width .35s var(--ease)}
    .mini{display:grid;grid-template-columns:1fr auto;gap:8px;align-items:center;margin-top:10px}
    .mini .stepper{gap:6px}
    .mini .rnd{width:36px;height:36px;border-radius:11px}
    .mini span.l{font-size:13px}
    .dots{display:flex;gap:4px;min-width:42px;justify-content:center}
    .dots i{width:7px;height:7px;border-radius:50%;background:var(--ln);transition:background .25s,transform .25s var(--ease)}
    .dots i.on{background:var(--au2);transform:scale(1.2)}

    /* switches */
    .sw-row{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:44px;padding:6px 10px;border-radius:12px;
      background:var(--bg);border:1.5px solid var(--ln);cursor:pointer;text-align:start;transition:border-color .2s}
    .sw-row:hover{border-color:var(--au)}
    .sw-row+.sw-row{margin-top:8px}
    .track{flex:none;width:46px;height:26px;border-radius:26px;background:var(--ln);border:1.5px solid rgba(128,128,128,.4);position:relative;transition:background .25s}
    .track::after{content:"";position:absolute;top:2px;inset-inline-start:2px;width:19px;height:19px;border-radius:50%;background:#fff;
      box-shadow:0 1px 4px rgba(0,0,0,.35);transition:transform .28s var(--ease)}
    .sw-row[aria-checked="true"] .track{background:var(--au2);border-color:var(--au2)}
    .sw-row[aria-checked="true"] .track::after{transform:translateX(20px)}
    :host-context([dir=rtl]) .sw-row[aria-checked="true"] .track::after{transform:translateX(-20px)}

    /* reader */
    .play{flex:1;min-height:46px;border:0;border-radius:14px;cursor:pointer;font-weight:700;color:var(--on-au);
      background:linear-gradient(135deg,#E2BE8A,var(--au));box-shadow:0 8px 18px -10px rgba(120,80,30,.8);
      transition:transform .2s var(--ease),box-shadow .2s}
    .play:hover{transform:translateY(-1px)}.play:active{transform:scale(.97)}
    .play[data-on="true"]{background:var(--fg);color:var(--bg)}
    .ghost{min-height:46px;padding:0 14px;border-radius:14px;border:1.5px solid var(--ln);background:var(--bg);cursor:pointer;font-weight:600;
      transition:border-color .2s,transform .2s var(--ease)}
    .ghost:hover{border-color:var(--au)}.ghost:active{transform:scale(.96)}
    label.rate{display:flex;align-items:center;gap:10px;margin-top:12px;font-size:13px;color:var(--mut)}
    .hint{margin:10px 0 0;padding:8px 10px;border-radius:10px;background:var(--bg);border:1px dashed var(--au);font-size:12.5px;color:var(--mut)}
    .sel{flex:1;min-width:0;min-height:38px;border-radius:10px;border:1.5px solid var(--ln);background:var(--bg);color:var(--fg);padding:0 8px;cursor:pointer}
    input[type=range]{flex:1;accent-color:var(--au2);height:28px;cursor:pointer}

    /* shortcuts + reset */
    details{margin-top:2px}
    summary{cursor:pointer;font-weight:700;font-size:13px;color:var(--mut);padding:6px 4px;list-style:none;display:flex;justify-content:space-between;align-items:center}
    summary::-webkit-details-marker{display:none}
    summary::after{content:"▾";transition:transform .25s var(--ease)}
    details[open] summary::after{transform:rotate(180deg)}
    ul{margin:6px 0 0;padding:0;list-style:none;display:grid;gap:6px;font-size:13px;color:var(--fg)}
    kbd{display:inline-block;padding:1px 7px;border-radius:6px;background:var(--bg);border:1px solid var(--ln);border-bottom-width:2px;font:600 12px ui-monospace,Consolas,monospace}
    .danger{width:100%;min-height:44px;border-radius:14px;border:1.5px solid var(--down,#C2543F);background:transparent;color:var(--down,#C2543F);cursor:pointer;font-weight:700;
      transition:background .2s,color .2s,transform .2s var(--ease)}
    .danger:hover{background:var(--down,#C2543F);color:#fff}.danger:active{transform:scale(.98)}
    .status{position:sticky;bottom:0;margin:0 12px 12px;padding:8px 12px;border-radius:12px;background:var(--fg);color:var(--bg);font-size:13px;
      opacity:0;transform:translateY(8px);transition:opacity .25s,transform .25s var(--ease);pointer-events:none}
    .status.show{opacity:1;transform:none}

    /* reading guides */
    .ruler{position:fixed;inset-inline:0;height:40px;background:rgba(255,235,59,.22);border-block:2px solid rgba(180,130,0,.8);pointer-events:none;z-index:2147483645;transition:top .08s linear}
    .mask-top,.mask-bottom{position:fixed;inset-inline:0;background:rgba(0,0,0,.72);pointer-events:none;z-index:2147483645}
    .mask-top{top:0}.mask-bottom{bottom:0}

    /* keep everything inside the panel: grid/flex children may shrink, long labels wrap */
    .panel{overflow-x:hidden}
    .body{grid-template-columns:minmax(0,1fr)}
    section,.grid2>*,.row>*,.mini>*,.stepper>.meter{min-width:0}
    .grid2{grid-template-columns:repeat(2,minmax(0,1fr))}
    .mini{grid-template-columns:minmax(0,1fr) auto}
    .chip{min-width:0;overflow-wrap:anywhere;line-height:1.35}
    .chip>*:not(.sw){min-width:0}
    .sw-row{min-width:0}
    .stepper{min-width:0;flex-wrap:nowrap}
    .rnd{max-width:100%}
    .dots{min-width:0}
    header h2{min-width:0;overflow-wrap:anywhere}
    header{flex-wrap:nowrap}
    header button{flex:none}
    @media (max-width:520px){.panel{inset-inline:12px;width:auto;border-radius:22px 22px 18px 18px}.fab{inset-inline-end:12px}}
    @media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
    :host([data-calm]) *,:host([data-calm]) *::before,:host([data-calm]) *::after{animation:none!important;transition:none!important}
  `;

  const ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a2.2 2.2 0 110 4.4A2.2 2.2 0 0112 2zM4 8.2c0-.7.6-1.2 1.2-1.1l6.8.9 6.8-.9c.7-.1 1.2.4 1.2 1.1s-.5 1.1-1.1 1.2l-4.4.6v3.2l1.9 6.2c.2.7-.2 1.3-.9 1.5-.6.2-1.3-.1-1.5-.8L12 15.7l-2 6.4c-.2.7-.9 1-1.5.8-.7-.2-1.1-.8-.9-1.5l1.9-6.2V9.9l-4.4-.6C4.500 9.300 4 8.900 4 8.200z"/></svg>';

  const Panel = {
    host: null, root: null, fab: null, panel: null, statusEl: null,
    build() {
      this.host = document.createElement('a11y-widget-host');
      this.host.setAttribute('data-a11y-widget', '');
      document.documentElement.appendChild(this.host);
      this.root = this.host.attachShadow({ mode: 'open' });
      this.render();
      // Delegated events
      this.root.addEventListener('click', e => this.onClick(e));
      this.root.addEventListener('change', e => {
        const k = e.target.dataset.voice;
        if (k) { state[k] = e.target.value; Store.save(state); }
      });
      this.root.addEventListener('input', e => {
        if (e.target.dataset.range === 'rate') { state.rate = +e.target.value; Store.save(state); this.sync(); }
      });
    },
    render(focusSel) {
      const L = t();
      const sw = {
        none: 'linear-gradient(135deg,#fff 50%,#222 50%)', high: 'linear-gradient(135deg,#000 50%,#ffeb3b 50%)',
        dark: 'linear-gradient(135deg,#0e0f0e 50%,#C99A5B 50%)', invert: 'linear-gradient(135deg,#222 50%,#fff 50%)',
        normal: 'conic-gradient(#e53935,#fdd835,#43a047,#1e88e5,#e53935)', protan: 'conic-gradient(#8a7a2b,#c9b84a,#6b7fa8,#3a5aa0,#8a7a2b)',
        deutan: 'conic-gradient(#9a7a30,#d0b64a,#7f84a8,#3d55a0,#9a7a30)', tritan: 'conic-gradient(#d44,#e08a9a,#3aa0a0,#5a8a8a,#d44)',
        mono: 'linear-gradient(135deg,#eee,#555)'
      };
      const choice = (key, items) => items.map(([v, label]) =>
        `<button type="button" class="chip" data-set="${key}:${v}" aria-pressed="false"><span class="sw" style="background:${sw[v === 'none' && key === 'cb' ? 'normal' : v]}"></span>${label}</button>`).join('');
      const toggle = (key, label) =>
        `<button type="button" class="sw-row" role="switch" aria-checked="false" data-toggle="${key}"><span>${label}</span><span class="track" aria-hidden="true"></span></button>`;
      const stepRow = (key, label) =>
        `<div class="mini"><span class="l">${label}</span><div class="stepper">
           <button type="button" class="rnd" data-step="${key}:-1" aria-label="${label} −">−</button>
           <span class="dots" id="d-${key}" aria-hidden="true"><i></i><i></i><i></i></span>
           <button type="button" class="rnd" data-step="${key}:1" aria-label="${label} +">+</button></div></div>`;
      this.root.innerHTML = `
        <style>${CSS}</style>
        <button class="fab" type="button" aria-label="${L.open} (Alt+A)" aria-expanded="false" aria-controls="panel" data-cmd="toggle">${ICON}</button>
        <div class="panel" id="panel" role="dialog" aria-modal="false" aria-labelledby="ttl" dir="${L.dir}">
          <header><h2 id="ttl">${L.title}</h2>
            <button type="button" data-cmd="lang" lang="${state.lang === 'ar' ? 'en' : 'ar'}">${L.langBtn}</button>
            <button type="button" class="x" data-cmd="close" aria-label="${L.close}">✕</button></header>
          <div class="body">
            <section aria-labelledby="h-size"><h3 id="h-size">${L.textSize}</h3>
              <div class="stepper">
                <button type="button" class="rnd" data-step="size:-10" aria-label="${L.textSize} −">A−</button>
                <div class="meter"><output id="sizeOut" aria-live="polite"></output><div class="bar"><i id="sizeBar"></i></div></div>
                <button type="button" class="rnd" data-step="size:10" aria-label="${L.textSize} +">A+</button></div>
              ${stepRow('letter', L.letter)}${stepRow('line', L.line)}</section>

            <section aria-labelledby="h-ct"><h3 id="h-ct">${L.contrast}</h3><div class="grid2">
              ${choice('contrast', [['none', L.none], ['high', L.high], ['dark', L.dark], ['invert', L.invert]])}</div></section>

            <section aria-labelledby="h-cb"><h3 id="h-cb">${L.colorblind}</h3><div class="grid2">
              ${choice('cb', [['none', L.normal], ['protan', L.protan], ['deutan', L.deutan], ['tritan', L.tritan], ['mono', L.mono]])}</div></section>

            <section aria-labelledby="h-rd"><h3 id="h-rd">${L.reader}</h3>
              <div class="row"><button type="button" class="play" data-cmd="read" id="readBtn">${L.read}</button>
                <button type="button" class="ghost" data-cmd="pause" id="pauseBtn">${L.pause}</button></div>
              <label class="rate" for="rate"><span>${L.speed}</span><input id="rate" type="range" min="0.5" max="1.5" step="0.1" data-range="rate"></label>
              <label class="rate" for="vAr"><span>${L.voiceAr}</span><select id="vAr" class="sel" data-voice="voiceAr"></select></label>
              <label class="rate" for="vEn"><span>${L.voiceEn}</span><select id="vEn" class="sel" data-voice="voiceEn"></select></label>
              <p class="hint" id="voiceHint" hidden>${L.voiceHint}</p>
              <div style="margin-top:10px">${toggle('hover', L.hover)}</div></section>

            <section aria-labelledby="h-pr"><h3 id="h-pr">${L.profiles}</h3>
              ${toggle('epilepsy', L.epilepsy)}${toggle('dyslexia', L.dyslexia)}${toggle('adhd', L.adhd)}</section>

            <section aria-labelledby="h-mo"><h3 id="h-mo">${L.more}</h3>
              ${toggle('links', L.links)}${toggle('ruler', L.ruler)}</section>

            <details><summary>${L.shortcuts}</summary>
              <ul>${L.sc.map(s => `<li>${s.replace(/^([^—]+)—/, '<kbd>$1</kbd> —')}</li>`).join('')}</ul></details>
            <button type="button" class="danger" data-cmd="reset">${L.reset}</button>
          </div>
          <div class="status" role="status" aria-live="polite" id="status"></div>
        </div>
        <div class="ruler" hidden></div><div class="mask-top" hidden></div><div class="mask-bottom" hidden></div>`;
      this.fab = this.root.querySelector('.fab');
      if (CFG.hideFab) this.host.setAttribute('data-nofab', '');
      this.panel = this.root.getElementById('panel');
      this.statusEl = this.root.getElementById('status');
      Guides.build(this.root);
      this.sync();
      Guides.update();
      if (focusSel) this.root.querySelector(focusSel)?.focus();
    },
    /** Reflect state onto controls without re-rendering (keeps keyboard focus). */
    /** Fill the Arabic / English voice pickers (best-quality voice first). */
    fillVoices() {
      if (!this.root) return;
      [['vAr', 'ar', 'voiceAr'], ['vEn', 'en', 'voiceEn']].forEach(([id, lang, key]) => {
        const sel = this.root.getElementById(id); if (!sel) return;
        const list = Speaker.voices(lang);
        sel.innerHTML = `<option value="">${t().auto}</option>` +
          list.map(v => `<option value="${v.name.replace(/"/g, '&quot;')}">${v.name}</option>`).join('');
        sel.value = list.some(v => v.name === state[key]) ? state[key] : '';
        sel.disabled = !list.length;
      });
      const hint = this.root.getElementById('voiceHint');
      if (hint) hint.hidden = ['ar', 'en'].every(l => Speaker.voices(l).some(v => /natural|neural|online|google|premium|enhanced/i.test(v.name)));
    },
    sync() {
      const r = this.root;
      this.fillVoices();
      r.querySelectorAll('[data-set]').forEach(b => {
        const [k, v] = b.dataset.set.split(':'); b.setAttribute('aria-pressed', String(state[k] === v));
      });
      r.querySelectorAll('[data-toggle]').forEach(b => b.setAttribute('aria-checked', String(!!state[b.dataset.toggle])));
      r.getElementById('sizeOut').textContent = state.size + '%';
      r.getElementById('sizeBar').style.width = (state.size - 100) + '%';
      ['letter', 'line'].forEach(k => r.querySelectorAll(`#d-${k} i`).forEach((d, i) => d.classList.toggle('on', i < state[k])));
      r.getElementById('rate').value = state.rate;
      this.syncReader();
    },
    syncReader() {
      if (!this.root) return;
      const p = this.root.getElementById('pauseBtn'), rd = this.root.getElementById('readBtn');
      if (p) { p.textContent = Speaker.paused ? t().resume : t().pause; p.hidden = !Speaker.active; }
      if (rd) { rd.textContent = Speaker.active ? t().stop : t().read; rd.dataset.on = String(Speaker.active); }
    },
    say(msg) {
      if (!this.statusEl) return;
      this.statusEl.textContent = msg; this.statusEl.classList.add('show');
      clearTimeout(this._st); this._st = setTimeout(() => this.statusEl.classList.remove('show'), 2500);
    },
    isOpen() { return this.panel.classList.contains('open'); },
    toggle(force) {
      const open = force ?? !this.isOpen();
      this.panel.classList.toggle('open', open);
      this.fab.setAttribute('aria-expanded', String(open));
      if (open) this.root.querySelector('[data-cmd="close"]').focus(); else this.fab.focus();
    },
    change(patch) {
      const wasDark = state.contrast === 'dark';
      Object.assign(state, patch); Store.save(state); Styler.apply(); this.sync();
      if (CFG.nativeDark && 'contrast' in patch && (wasDark || state.contrast === 'dark')) {
        emit('theme', state.contrast === 'dark' ? 'dark' : 'light');
      }
    },
    reset() {
      Speaker.stop(true);
      const wasDark = state.contrast === 'dark';
      Object.assign(state, { ...DEFAULTS, lang: state.lang });
      Store.save(state); Styler.apply(); this.sync(); this.say(t().resetDone);
      if (CFG.nativeDark && wasDark) emit('theme', 'light');
    },
    onClick(e) {
      const b = e.target.closest('button'); if (!b) return;
      const d = b.dataset;
      if (d.set) { const [k, v] = d.set.split(':'); this.change({ [k]: v }); }
      else if (d.toggle) this.change({ [d.toggle]: !state[d.toggle] });
      else if (d.step) {
        const [k, n] = d.step.split(':'); const lim = k === 'size' ? [100, 200] : [0, 3];
        this.change({ [k]: clamp(state[k] + +n, lim[0], lim[1]) });
      } else if (d.cmd === 'toggle') this.toggle();
      else if (d.cmd === 'close') this.toggle(false);
      else if (d.cmd === 'read') Speaker.readPage();
      else if (d.cmd === 'pause') Speaker.pauseToggle();
      else if (d.cmd === 'stop') Speaker.stop();
      else if (d.cmd === 'reset') this.reset();
      else if (d.cmd === 'lang') {
        state.lang = state.lang === 'ar' ? 'en' : 'ar'; Store.save(state); emit('lang', state.lang);
        const wasOpen = this.isOpen(); this.render('[data-cmd="lang"]'); this.panel.classList.toggle('open', wasOpen);
      }
    }
  };

  /* ------------------------------------------------------- Global behaviour */
  function bindGlobal() {
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && Panel.isOpen()) { Panel.toggle(false); return; }
      if (!e.altKey || e.ctrlKey || e.metaKey) return;
      const c = e.code; let handled = true;
      if (c === 'KeyA') Panel.toggle();
      else if (c === 'KeyR') Speaker.readPage();
      else if (c === 'KeyC') {
        const order = ['none', 'high', 'dark', 'invert'];
        Panel.change({ contrast: order[(order.indexOf(state.contrast) + 1) % order.length] });
      }
      else if (c === 'Equal' || c === 'NumpadAdd') Panel.change({ size: clamp(state.size + 10, 100, 200) });
      else if (c === 'Minus' || c === 'NumpadSubtract') Panel.change({ size: clamp(state.size - 10, 100, 200) });
      else if (c === 'Digit0' || c === 'Numpad0') Panel.reset();
      else handled = false;
      if (handled) e.preventDefault();
    });

    document.addEventListener('mousemove', e => Guides.move(e.clientY), { passive: true });

    // Read on hover (debounced) and on text selection
    let timer;
    document.addEventListener('mouseover', e => {
      if (!state.hover || e.target.closest('a11y-widget-host')) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        const el = e.target;
        const txt = el.getAttribute('aria-label') || el.getAttribute('alt') ||
          (el.children.length <= 3 ? (el.innerText || '').trim() : '');
        if (txt) Speaker.speak(txt.slice(0, 300));
      }, 350);
    });
    document.addEventListener('mouseup', () => {
      if (!state.hover) return;
      const s = String(window.getSelection() || '').trim();
      if (s) Speaker.speak(s);
    });
    window.addEventListener('beforeunload', () => Speaker.stop(true));
  }

  function init() {
    Styler.init();
    Panel.build();
    syncFromHost(true);
    Styler.apply();
    bindGlobal();
    // Host app can open the panel from its own settings menu
    window.addEventListener('a11y-widget:open', () => Panel.toggle(true));
    // Follow the host app's language / theme changes
    new MutationObserver(syncFromHost).observe(document.documentElement, { attributes: true, attributeFilter: ['lang', 'class'] });
    // Re-derive scaled base size when the host's responsive root size changes
    let rt; window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => state.size !== 100 && Styler.apply(), 200); });
  }

  /** Align widget state with the host page (<html lang>, html.dark). */
  function syncFromHost(initial) {
    const root = document.documentElement;
    const lang = (root.lang || '').toLowerCase().startsWith('ar') ? 'ar' : (root.lang ? 'en' : state.lang);
    let changed = false;
    // On first load keep the user's saved widget language; afterwards follow the host.
    if ((!initial || CFG.followHostLang) && lang !== state.lang) { state.lang = lang; changed = true; }
    if (CFG.nativeDark) {
      const dark = root.classList.contains('dark');
      if (dark && state.contrast !== 'dark') { state.contrast = 'dark'; changed = true; }
      else if (!dark && state.contrast === 'dark') { state.contrast = 'none'; changed = true; }
    }
    if (changed && Panel.root) {
      Store.save(state);
      const wasOpen = Panel.isOpen(); Panel.render(); Panel.panel.classList.toggle('open', wasOpen);
      Styler.apply();
    } else if (changed) Store.save(state);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  /** Small public API for embedders. */
  window.A11yWidget = {
    open: () => Panel.toggle(true), close: () => Panel.toggle(false),
    reset: () => Panel.reset(), getState: () => ({ ...state })
  };
})();
