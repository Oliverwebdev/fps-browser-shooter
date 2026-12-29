/** Eingaben: 9 Byte je Schritt. Winkel werden schon beim Spieler gerundet, damit Vorhersage und Server dasselbe rechnen. */
import { type Input, emptyInput } from '../sim/player';
import { clamp } from '../sim/core';
const TAU = Math.PI * 2;
export function quantize(i: Input): Input { return { ...i, yaw: (Math.round((((i.yaw % TAU) + TAU) % TAU) / TAU * 65535) / 65535) * TAU, pitch: Math.round(clamp(i.pitch, -1.55, 1.55) * 20000) / 20000, mx: Math.round(clamp(i.mx, -1, 1) * 7) / 7, mz: Math.round(clamp(i.mz, -1, 1) * 7) / 7 }; }
export const INPUT_BYTES = 9;
export function writeInput(v: DataView, o: number, i: Input, view: number) { v.setUint16(o, Math.round((i.yaw / TAU) * 65535)); v.setInt16(o + 2, Math.round(i.pitch * 20000)); v.setUint8(o + 4, (Math.round(i.mx * 7) + 7) | ((Math.round(i.mz * 7) + 7) << 4)); v.setUint8(o + 5, +i.fire | (+i.ads << 1) | (+i.sprint << 2) | (+i.crouch << 3) | (+i.jump << 4) | (+i.reload << 5)); v.setUint8(o + 6, i.swap + 1); v.setUint16(o + 7, view & 65535); }
export function readInput(v: DataView, o: number): { i: Input; view: number } { const i = emptyInput(), b = v.getUint8(o + 5), m = v.getUint8(o + 4); i.yaw = (v.getUint16(o) / 65535) * TAU; i.pitch = v.getInt16(o + 2) / 20000; i.mx = ((m & 15) - 7) / 7; i.mz = ((m >> 4) - 7) / 7; i.fire = !!(b & 1); i.ads = !!(b & 2); i.sprint = !!(b & 4); i.crouch = !!(b & 8); i.jump = !!(b & 16); i.reload = !!(b & 32); i.swap = v.getUint8(o + 6) - 1; return { i, view: v.getUint16(o + 7) }; }
/** Zustand eines Spielers im Schnappschuss: 17 Byte. */
export const STATE_BYTES = 17;
export interface NetState { id: number; x: number; y: number; z: number; vx: number; vy: number; vz: number; yaw: number; flags: number; hp: number }
export function writeState(v: DataView, o: number, s: NetState) { v.setUint8(o, s.id); v.setInt16(o + 1, Math.round(s.x * 256)); v.setInt16(o + 3, Math.round(s.y * 256)); v.setInt16(o + 5, Math.round(s.z * 256)); v.setInt16(o + 7, Math.round(s.vx * 1000)); v.setInt16(o + 9, Math.round(s.vy * 1000)); v.setInt16(o + 11, Math.round(s.vz * 1000)); v.setUint16(o + 13, Math.round((((s.yaw % TAU) + TAU) % TAU) / TAU * 65535)); v.setUint8(o + 15, s.flags); v.setUint8(o + 16, s.hp); }
export function readState(v: DataView, o: number): NetState { return { id: v.getUint8(o), x: v.getInt16(o + 1) / 256, y: v.getInt16(o + 3) / 256, z: v.getInt16(o + 5) / 256, vx: v.getInt16(o + 7) / 1000, vy: v.getInt16(o + 9) / 1000, vz: v.getInt16(o + 11) / 1000, yaw: (v.getUint16(o + 13) / 65535) * TAU, flags: v.getUint8(o + 15), hp: v.getUint8(o + 16) }; }
