// Address helpers for uploaded pictures. Safe to use in the browser.
export const imageUrl = (image, width) => `/media/${image.id}-${width}.webp`;
export const ogImage = (image) => `/media/${image.id}-og.jpg`;
export const srcSet = (image) => image.widths.map((width) => `${imageUrl(image, width)} ${width}w`).join(', ');
