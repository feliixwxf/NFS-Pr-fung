import { MathUtils, Vector3 } from "three";
import type { MapPoint } from "./manv-map-data";

export const ease = (value: number) => MathUtils.smoothstep(value, 0, 1);
export const response = (rate: number, seconds: number) => 1 - Math.exp(-rate * seconds);
export function turn(from: number, to: number, weight: number) {
  const delta = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + delta * weight;
}

// Round corners inside the waypoint corridor, without spline overshoot across a gate or lane.
export function smoothRoute(points: MapPoint[], radius = 3) {
  const waypoints = points.map(([x, z]) => new Vector3(x, 0, z));
  const samples = [waypoints[0]];
  for (let i = 1; i < waypoints.length - 1; i++) {
    const a = waypoints[i - 1], b = waypoints[i], c = waypoints[i + 1];
    const inLength = a.distanceTo(b), outLength = c.distanceTo(b);
    if (!inLength || !outLength) continue;
    const trim = Math.min(radius, inLength * .26, outLength * .26);
    const start = b.clone().lerp(a, trim / inLength), end = b.clone().lerp(c, trim / outLength);
    for (let j = 0; j <= 10; j++) {
      const t = j / 10;
      samples.push(start.clone().multiplyScalar((1 - t) ** 2).addScaledVector(b, 2 * t * (1 - t)).addScaledVector(end, t ** 2));
    }
  }
  samples.push(waypoints[waypoints.length - 1]);
  const distances = [0];
  for (let i = 1; i < samples.length; i++) distances.push(distances[i - 1] + samples[i - 1].distanceTo(samples[i]));
  const length = distances[distances.length - 1];
  function pointAt(progress: number) {
    const distance = MathUtils.clamp(progress, 0, 1) * length;
    let lo = 1, hi = distances.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (distances[mid] < distance) lo = mid + 1; else hi = mid;
    }
    return samples[lo - 1].clone().lerp(samples[lo], (distance - distances[lo - 1]) / (distances[lo] - distances[lo - 1] || 1));
  }
  return (progress: number) => ({
    point: pointAt(progress),
    direction: pointAt(progress + .0025).sub(pointAt(progress - .0025)).normalize(),
  });
}
