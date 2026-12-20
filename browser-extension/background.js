'use strict';
// Keeps the toolbar badge on the 24K price per gram, refreshed every 30 minutes.
const API = 'https://oman-gold-tracker.vercel.app/api/goldprices';

async function refresh() {
  try {
    const res = await fetch(API, { cache: 'no-store' });
    if (!res.ok) { return; }
    const prices = await res.json();
    const k24 = prices.find(p => p.karat === 24);
    if (k24) {
      await chrome.action.setBadgeBackgroundColor({ color: '#B98532' });
      await chrome.action.setBadgeText({ text: k24.pricePerGram.toFixed(1) });
      await chrome.storage.local.set({ prices, at: Date.now() });
    }
  } catch (e) { /* offline: keep the last badge */ }
}

chrome.runtime.onInstalled.addListener(() => { chrome.alarms.create('refresh', { periodInMinutes: 30 }); refresh(); });
chrome.runtime.onStartup.addListener(refresh);
chrome.alarms.onAlarm.addListener(a => { if (a.name === 'refresh') { refresh(); } });
