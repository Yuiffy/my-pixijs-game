// Avoid 32-bit conversion. The same flags work for compact and long routes.
export const hereBit = (mask: number, j: number) => Math.floor(mask / 2 ** j) % 2 === 1;
export const addBit = (mask: number, j: number) => (hereBit(mask, j) ? mask : mask + 2 ** j);
