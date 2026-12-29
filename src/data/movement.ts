/** Bewegungswerte in Metern und Sekunden. */
export const MOVE = {
  walk: 4.5, sprint: 6.5, crouch: 2.3, accel: 70, decel: 58, airAccel: 14,
  gravity: 19, jump: 6.3, step: 0.45, radius: 0.35,
  height: 1.8, crouchHeight: 1.2, eye: 1.64, crouchEye: 1.05, crouchSpeed: 11,
  coyote: 0.08, jumpBuffer: 0.1,
};
export type MoveCfg = typeof MOVE;
