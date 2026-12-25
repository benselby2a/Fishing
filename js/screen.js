// How tall the screen really is: worked out in index.html, before anything is drawn.
export const tall = () => globalThis.tallest?.() ?? innerHeight;
