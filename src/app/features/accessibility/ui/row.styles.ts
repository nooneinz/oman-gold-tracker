/** Shared look of every settings row (Apple-style grouped list). */
export const ROW_STYLES = `
  :host { display: block; min-width: 0; }
  .row { box-sizing: border-box; display: flex; align-items: center; gap: .9rem; width: 100%; min-height: 3.6rem; padding: .7rem 1rem; background: transparent;
    border: 0; color: var(--a-ink); text-align: start; font: inherit; }
  button.row { cursor: pointer; transition: background var(--dur-press) ease; }
  button.row:active { background: rgba(232, 196, 138, .16); }
  @media (hover: hover) and (pointer: fine) { button.row:hover { background: rgba(232, 196, 138, .08); } }
  button.row:focus-visible { outline: 2px solid var(--a-gold); outline-offset: -2px; }
  .ic { flex: none; width: 2.2rem; height: 2.2rem; border-radius: .65rem; display: grid; place-items: center;
    background: linear-gradient(145deg, #F1D9A8, #D6B266 55%, #B98532); color: #1b140c; }
  .ic app-a11y-icon { display: block; width: 1.25rem; height: 1.25rem; }
  .txt { flex: 1; min-width: 0; display: grid; gap: .12rem; }
  .t { font-size: .95rem; font-weight: 600; line-height: 1.35; }
  .d { font-size: .78rem; color: var(--a-mut); line-height: 1.45; }
  .v { flex: none; font-size: .85rem; color: var(--a-mut); }
`;
