/** True when the user asked for less motion (OS setting or the accessibility widget's epilepsy mode). */
export function prefersCalm(): boolean {
  return (
    window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.hasAttribute('data-a11y-calm')
  );
}
