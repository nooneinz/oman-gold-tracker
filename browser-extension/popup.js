'use strict';
const API = 'https://oman-gold-tracker.vercel.app/api/goldprices';
const T = {
  ar: { sub: 'سعر الجرام بالريال العُماني', karat: 'عيار', unit: 'ر.ع / جرام', read: 'اقرأ الأسعار', stop: 'إيقاف', open: 'افتح الموقع', loading: 'جارٍ التحميل…', err: 'تعذّر جلب الأسعار. تحقق من الاتصال.', updated: 'آخر تحديث', speak: 'عيار %k، %p ريال عماني للجرام', other: 'EN' },
  en: { sub: 'Price per gram in Omani rials', karat: 'Karat', unit: 'OMR / g', read: 'Read prices', stop: 'Stop', open: 'Open the site', loading: 'Loading…', err: 'Could not load prices. Check your connection.', updated: 'Updated', speak: '%k karat, %p Omani rials per gram', other: 'ع' }
};
const $ = id => document.getElementById(id);
let lang = 'ar', size = 16, prices = [];

function render() {
  const t = T[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.style.setProperty('--fs', size + 'px');
  $('sub').textContent = t.sub; $('open').textContent = t.open; $('lang').textContent = t.other;
  $('read').textContent = speechSynthesis.speaking ? t.stop : t.read;
  $('smaller').disabled = size <= 14; $('bigger').disabled = size >= 26;
  const list = $('list'); list.textContent = '';
  prices.forEach(p => {
    const li = document.createElement('li');
    const k = document.createElement('span'); k.className = 'k'; k.textContent = t.karat + ' ' + p.karat;
    const v = document.createElement('span'); v.className = 'p'; v.textContent = p.pricePerGram.toFixed(3) + ' ';
    const u = document.createElement('small'); u.textContent = t.unit; v.appendChild(u);
    li.append(k, v); list.appendChild(li);
  });
}

async function load() {
  $('status').textContent = T[lang].loading;
  try {
    const res = await fetch(API, { cache: 'no-store' });
    if (!res.ok) { throw new Error(String(res.status)); }
    prices = await res.json();
    $('status').textContent = T[lang].updated + ': ' + new Date().toLocaleTimeString(lang === 'ar' ? 'ar-OM' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
    chrome.storage.local.set({ prices, at: Date.now() });
  } catch (e) {
    const cached = await chrome.storage.local.get(['prices']);
    prices = cached.prices || [];
    $('status').textContent = T[lang].err;
  }
  render();
}

function read() {
  if (speechSynthesis.speaking) { speechSynthesis.cancel(); render(); return; }
  const t = T[lang];
  const text = prices.map(p => t.speak.replace('%k', p.karat).replace('%p', p.pricePerGram.toFixed(3))).join('. ');
  if (!text) { return; }
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang === 'ar' ? 'ar-SA' : 'en-US';
  u.onend = render;
  speechSynthesis.speak(u); render();
}

function save() { chrome.storage.local.set({ lang, size }); }
$('lang').addEventListener('click', () => { lang = lang === 'ar' ? 'en' : 'ar'; save(); render(); });
$('bigger').addEventListener('click', () => { size = Math.min(26, size + 2); save(); render(); });
$('smaller').addEventListener('click', () => { size = Math.max(14, size - 2); save(); render(); });
$('read').addEventListener('click', read);

chrome.storage.local.get(['lang', 'size'], s => { lang = s.lang || lang; size = s.size || size; render(); load(); });
