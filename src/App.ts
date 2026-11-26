import * as THREE from "three";
import { stepCarPhysics, type CarState } from "./game/carPhysics";

export function mountApp(root: HTMLElement): void {
  root.innerHTML = `
    <div style="position:relative;width:100vw;height:100vh;">
      <canvas id="drift-canvas" style="display:block;width:100%;height:100%;"></canvas>
      <div style="position:absolute;top:16px;left:16px;background:rgba(2,6,23,0.8);padding:12px 16px;border-radius:10px;font-size:12px;">
        <div style="font-weight:700;color:#f59e0b;">Drift Car Arena</div>
        <div id="hud" style="margin-top:4px;">Score: 0 | Use WASD / Arrows</div>
      </div>
    </div>
  `;

  const canvas = root.querySelector<HTMLCanvasElement>("#drift-canvas")!;
  const hud = root.querySelector<HTMLElement>("#hud")!;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x09090b);
  scene.add(new THREE.GridHelper(120, 40, 0x334155, 0x1e293b));
  scene.add(new THREE.AmbientLight(0xffffff, 0.9));

  const car = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.6, 2.6),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b })
  );
  car.position.y = 0.3;
  scene.add(car);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);

  const keys = new Set<string>();
  window.addEventListener("keydown", (e) => keys.add(e.key.toLowerCase()));
  window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));

  const state: CarState = { x: 0, z: 0, vx: 0, vz: 0, heading: 0, score: 0 };
  let last = performance.now();

  const loop = (now: number) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const throttle = (keys.has("w") || keys.has("arrowup") ? 1 : 0) - (keys.has("s") || keys.has("arrowdown") ? 1 : 0);
    const steer = (keys.has("a") || keys.has("arrowleft") ? 1 : 0) - (keys.has("d") || keys.has("arrowright") ? 1 : 0);
    stepCarPhysics(state, throttle, steer, dt);

    car.position.set(state.x, 0.3, state.z);
    car.rotation.y = state.heading;
    camera.position.set(state.x - Math.sin(state.heading) * 7, 4, state.z - Math.cos(state.heading) * 7);
    camera.lookAt(car.position);
    hud.textContent = `Score: ${state.score} | Use WASD / Arrows`;
    renderer.render(scene, camera);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
