import type { Person } from "./castBody";

// Keep the woman from the street separate from all three appointments.
// Variant is part of the mesh cache key, including the skeleton's bind pose.
export const passerBy = 6;
export const flowerGuest = 7;
const appointments = [
  { look: 0, skin: 0xffd1b8, coat: 0x7babcc, accent: 0xdceaf4, trousers: 0x393846, hair: 0x643726 },
  { look: 1, skin: 0xf5c2a4, coat: 0xefaf40, accent: 0x2e486c, trousers: 0x8b6857, hair: 0x211e28 },
  { look: 2, skin: 0xffd6be, coat: 0xb14a2f, accent: 0xffe4b4, trousers: 0x392532, hair: 0x49232a },
  { look: 2, skin: 0xf4c3a4, coat: 0x577976, accent: 0xf0d6a8, trousers: 0x34303a, hair: 0x2e2020 },
];

export const visitor = (p: Person) => p.kind === "date" && p.i >= 4 && p.i <= flowerGuest;
export const dateStyle = (p: Person) => (visitor(p) ? { ...p, ...appointments[p.i - 4] } : p);
