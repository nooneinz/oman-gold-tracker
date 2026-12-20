import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { A11yStateService } from './a11y-state.service';
import { A11yUiService } from './a11y-ui.service';
import { I18nService } from '../../core/i18n.service';

export type SpeechStatus = 'idle' | 'speaking' | 'paused';
type VoiceLang = 'ar' | 'en';

interface Segment { lang: VoiceLang; text: string; }

const ARABIC = /[؀-ۿ]/;

/**
 * Text-to-speech wrapper (Web Speech API). It only ever speaks when asked: there is no
 * autoplay anywhere. Text is cleaned, split into same-language runs (Arabic / English)
 * and spoken with the user's chosen voice and speed.
 */
@Injectable({ providedIn: 'root' })
export class A11ySpeechService {
  readonly supported = 'speechSynthesis' in window;
  private readonly statusSubject = new BehaviorSubject<SpeechStatus>('idle');
  readonly status$ = this.statusSubject.asObservable();
  /** Bumped when the browser finishes loading its voice list. */
  private readonly voicesSubject = new BehaviorSubject<number>(0);
  readonly voicesChanged$ = this.voicesSubject.asObservable();

  private token = 0;
  private keepAlive?: ReturnType<typeof setInterval>;

  constructor(
    private readonly state: A11yStateService,
    private readonly ui: A11yUiService,
    private readonly i18n: I18nService
  ) {
    if (this.supported) {
      speechSynthesis.getVoices(); // warm up the list
      speechSynthesis.addEventListener('voiceschanged', () => this.voicesSubject.next(this.voicesSubject.value + 1));
    }
  }

  get status(): SpeechStatus {
    return this.statusSubject.value;
  }

  get active(): boolean {
    return this.status !== 'idle';
  }

  /** All voices for a language, best quality first. */
  voices(lang: VoiceLang): SpeechSynthesisVoice[] {
    if (!this.supported) { return []; }
    const score = (v: SpeechSynthesisVoice): number => {
      const n = v.name || '';
      let sc = 0;
      if (/natural|neural|online/i.test(n)) { sc += 50; }   // Microsoft Edge neural voices
      if (/google/i.test(n)) { sc += 35; }                  // Chrome's Google voices
      if (/premium|enhanced/i.test(n)) { sc += 30; }        // Apple high-quality voices
      if (!v.localService) { sc += 8; }
      if (/espeak|compact/i.test(n)) { sc -= 40; }          // robotic engines
      if (lang === 'ar' && /ar-SA/i.test(v.lang)) { sc += 6; }
      if (lang === 'en' && /en-US|en-GB/i.test(v.lang)) { sc += 4; }
      return sc;
    };
    return speechSynthesis.getVoices()
      .filter(v => v.lang.toLowerCase().replace('_', '-').startsWith(lang))
      .sort((a, b) => score(b) - score(a));
  }

  /** Speak text. Anything already being read is replaced. */
  speak(text: string): void {
    if (!this.supported) {
      this.ui.say(this.i18n.translate('a.nospeech'));
      return;
    }
    this.cancelQuietly();
    const segments = this.segments(text);
    if (!segments.length) { return; }

    const id = ++this.token;
    segments.forEach((seg, i) => {
      const u = new SpeechSynthesisUtterance(seg.text);
      u.lang = seg.lang === 'ar' ? 'ar-SA' : 'en-US';
      const voice = this.voiceFor(seg.lang);
      if (voice) { u.voice = voice; u.lang = voice.lang; }
      u.rate = this.state.value.rate;
      if (i === segments.length - 1) {
        u.onend = () => { if (id === this.token) { this.finish(); } };
      }
      u.onerror = () => { if (id === this.token && !speechSynthesis.speaking) { this.finish(); } };
      speechSynthesis.speak(u);
    });
    this.statusSubject.next('speaking');
    this.startKeepAlive();
  }

  pauseToggle(): void {
    if (!this.supported) { return; }
    if (this.status === 'speaking') {
      speechSynthesis.pause();
      this.statusSubject.next('paused');
    } else if (this.status === 'paused') {
      speechSynthesis.resume();
      this.statusSubject.next('speaking');
    }
  }

  stop(): void {
    if (!this.supported) { return; }
    this.cancelQuietly();
    this.finish();
  }

  /** Voice for a language: the user's choice, else the best available. */
  private voiceFor(lang: VoiceLang): SpeechSynthesisVoice | null {
    const list = this.voices(lang);
    const chosen = lang === 'ar' ? this.state.value.voiceAr : this.state.value.voiceEn;
    return list.find(v => v.name === chosen) || list[0] || null;
  }

  private cancelQuietly(): void {
    this.token++; // stale end/error callbacks of the cancelled speech are ignored
    clearInterval(this.keepAlive);
    speechSynthesis.cancel();
  }

  private finish(): void {
    clearInterval(this.keepAlive);
    this.statusSubject.next('idle');
  }

  /** Chrome silently stops long speech with online voices after ~15 s; a pause/resume nudge prevents it. */
  private startKeepAlive(): void {
    clearInterval(this.keepAlive);
    this.keepAlive = setInterval(() => {
      if (speechSynthesis.speaking && !speechSynthesis.paused) {
        speechSynthesis.pause();
        speechSynthesis.resume();
      }
    }, 10000);
  }

  /** Drop icons/emoji and line breaks so the voice does not stumble over them. */
  private clean(text: string): string {
    return text
      .replace(/[\u{1F000}-\u{1FAFF}\u2190-\u21FF\u25A0-\u27BF\uFE0F]/gu, ' ')
      .replace(/([^.!?؟۔…،,:;\s])[ \t]*\n+\s*/g, '$1. ')
      .replace(/\s*\n+\s*/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /** Sentences, then same-language runs (each at most about 220 characters), with units spelled out. */
  private segments(text: string): Segment[] {
    const out: Segment[] = [];
    const sentences = this.clean(text).split(/(?<=[.!?؟۔…])\s+/).filter(Boolean);
    for (const sentence of sentences) {
      let cur: Segment | null = null;
      let prev: VoiceLang = ARABIC.test(sentence) ? 'ar' : 'en';
      for (const token of sentence.split(' ')) {
        const lang: VoiceLang = ARABIC.test(token) ? 'ar' : /[A-Za-z]/.test(token) ? 'en' : prev; // digits follow neighbours
        prev = lang;
        if (!cur || cur.lang !== lang || cur.text.length > 220) {
          cur = { lang, text: '' };
          out.push(cur);
        }
        cur.text += (cur.text ? ' ' : '') + token;
      }
    }
    return out
      .map(seg => ({
        lang: seg.lang,
        text: seg.text
          .replace(/\bOMR\b/g, seg.lang === 'ar' ? 'ريال عماني' : 'Omani rials')
          .replace(/%/g, seg.lang === 'ar' ? ' بالمئة' : ' percent')
          .replace(/\s*\/\s*/g, seg.lang === 'ar' ? ' لكل ' : ' per ')
      }))
      .filter(seg => /[\p{L}\p{N}]/u.test(seg.text));
  }
}
