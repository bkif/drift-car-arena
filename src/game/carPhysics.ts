export interface CarState {
  x: number;
  z: number;
  vx: number;
  vz: number;
  heading: number;
  score: number;
}

export function stepCarPhysics(
  state: CarState,
  throttle: number,
  steer: number,
  dt: number
): number {
  const fwdX = Math.sin(state.heading);
  const fwdZ = Math.cos(state.heading);
  state.vx += fwdX * throttle * 18 * dt;
  state.vz += fwdZ * throttle * 18 * dt;

  const speed = Math.hypot(state.vx, state.vz);
  if (speed > 0.2) {
    state.heading += steer * 2.4 * dt * Math.min(1, speed / 5);
  }

  state.vx *= 0.96;
  state.vz *= 0.96;
  state.x += state.vx * dt;
  state.z += state.vz * dt;

  const dot = (state.vx * fwdX + state.vz * fwdZ) / Math.max(0.01, speed);
  const slip = Math.acos(Math.max(-1, Math.min(1, dot)));
  if (slip > 0.35 && speed > 3) {
    state.score += Math.round(slip * speed * dt * 10);
  }
  return slip;
}
