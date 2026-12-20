# GoldOMR browser extension · إضافة المتصفح

Chrome / Edge (Manifest V3). Shows live 24/22/21/18K gold prices in Omani rials from the same API as the website, a 24K price badge, a voice reader, text size and Arabic/English. Shortcut: `Alt+Shift+G`.

## Install (developer mode)
1. Open `chrome://extensions` (or `edge://extensions`) and turn on **Developer mode**.
2. **Load unpacked** → choose this `browser-extension` folder.

## Notes
- Only permission requests: `storage`, `alarms`, and access to `oman-gold-tracker.vercel.app`. No tracking, no accounts.
- Prices come only from the project's own API; nothing is made up if it is unreachable (cached prices + an error message).
