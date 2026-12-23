import * as THREE from "three";
import { capMaterial, legendTexture, type Uniforms } from "./sky-material";
import { seatAt, swell, type SeaState } from "./wave";

const MAX_LETTERS = 8;
const TYPED_LINGER_MS = 5000;
const LETTER_SCALE = 3.5;

interface Letter {
  mesh: THREE.Mesh;
  paint: (ch: string) => void;
  own: Uniforms;
  char: string;
  /** 0 is under water, 1 is riding the wave. */
  up: number;
  u: number;
}

/** Big keycaps that surf the face of the breaker and spell what you type. */
export class SurfingLetters {
  readonly group = new THREE.Group();
  private readonly pool: Letter[] = [];
  private typed = "";
  private typedAt = -Infinity;
  private word = "MAWJ";
  private rtl = false;
  private readonly seat = { x: 0, y: 0, z: 0, angle: 0 };

  constructor(geometry: THREE.BufferGeometry, shared: Uniforms, font: string, shadows: boolean) {
    const colours = ["#ffffff", "#f54e00", "#ffffff", "#ffffff"];
    for (let i = 0; i < MAX_LETTERS; i++) {
      const { texture, paint } = legendTexture(font, () => {});
      const own: Uniforms = {
        uLegend: { value: texture },
        uLegendBox: { value: new THREE.Vector4(0, -0.03, 0.74, 0.74) },
        uCap: { value: new THREE.Color(colours[i % 4]) },
        uInk: { value: new THREE.Color(i % 4 === 1 ? "#ffffff" : "#5a0bb5") },
        uLit: { value: 0 },
      };
      const mesh = new THREE.Mesh(geometry, capMaterial(shared, own));
      mesh.castShadow = mesh.receiveShadow = shadows;
      mesh.frustumCulled = false;
      mesh.visible = false;
      this.group.add(mesh);
      this.pool.push({
        mesh,
        own,
        char: "",
        up: 0,
        u: 0,
        paint: (ch) =>
          paint((ctx, s, f) => {
            ctx.font = `700 ${s * 0.66}px ${f}`;
            ctx.textAlign = "center";
            ctx.textBaseline = "alphabetic";
            const m = ctx.measureText(ch);
            const h = m.actualBoundingBoxAscent - m.actualBoundingBoxDescent;
            ctx.fillText(ch, s / 2, s / 2 + h / 2);
          }),
      });
    }
  }

  setLocale(arabic: boolean) {
    this.word = arabic ? "موج" : "MAWJ";
    this.rtl = arabic;
  }

  push(ch: string, now: number) {
    if (now - this.typedAt > TYPED_LINGER_MS || this.typed.length >= MAX_LETTERS) this.typed = "";
    this.typed += ch.toUpperCase();
    this.typedAt = now;
  }

  erase(now: number) {
    this.typed = this.typed.slice(0, -1);
    this.typedAt = this.typed ? now : -Infinity;
  }

  update(profile: Float32Array, sea: SeaState, show: number, now: number, dt: number, portrait: boolean) {
    const fromUser = this.typed && now - this.typedAt < TYPED_LINGER_MS;
    const word = fromUser ? this.typed : this.word;
    const chars = Array.from(word);
    const rtl = fromUser ? /[\u0600-\u06ff]/.test(word) : this.rtl;
    const gap = portrait ? 4.1 : 4.5;
    const centre = (portrait ? 9.6 : 13) * sea.mirror;
    const squeeze = Math.min(1, 5.5 / chars.length);
    const follow = 1 - Math.exp(-dt * 5);

    this.pool.forEach((letter, i) => {
      const ch = chars[i] ?? "";
      if (ch && ch !== letter.char) {
        if (letter.char) letter.up = Math.min(letter.up, 0.35);
        letter.char = ch;
        letter.paint(ch);
      }
      const want = ch ? show : 0;
      letter.up += (want - letter.up) * (1 - Math.exp(-dt * (4.5 - i * 0.25)));
      letter.mesh.visible = letter.up > 0.02;
      if (!letter.mesh.visible) return;

      const slot = (i - (chars.length - 1) / 2) * (rtl ? -1 : 1);
      const target = centre + slot * gap * squeeze;
      letter.u = letter.up < 0.1 ? target : letter.u + (target - letter.u) * follow;
      const t = sea.time;
      const v = 28.2 + Math.sin(t * 0.55 + i * 1.3) * 1.5 + (rtl ? -slot : slot) * 0.35;
      const s = seatAt(profile, letter.u, v, sea, this.seat);
      const { hu, hv } = swell(letter.u, v, t);
      const scale = LETTER_SCALE * squeeze * (0.35 + 0.65 * letter.up);
      const sink = (1 - letter.up) * 4 - 0.35;
      letter.mesh.position.set(s.x, s.y - Math.cos(s.angle) * sink, s.z - Math.sin(s.angle) * sink);
      letter.mesh.scale.setScalar(scale);
      letter.mesh.rotation.set(
        s.angle * 0.92 + hv * 0.5,
        Math.sin(t * 0.7 + i) * 0.1,
        hu * 0.9 + Math.sin(t * 0.9 + i * 2.1) * 0.09,
      );
    });
  }
}

/** The sun, which is also the Enter key, which is also the contact button. */
export class GiantEnter {
  readonly mesh: THREE.Mesh;
  private readonly own: Uniforms;
  private push = 0;
  private speed = 0;
  private pressedUntil = 0;

  constructor(geometry: THREE.BufferGeometry, shared: Uniforms, font: string, shadows: boolean) {
    const { texture } = legendTexture(font, (ctx, s, f) => {
      ctx.lineWidth = s * 0.055;
      ctx.lineCap = ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(s * 0.72, s * 0.2);
      ctx.lineTo(s * 0.72, s * 0.42);
      ctx.lineTo(s * 0.3, s * 0.42);
      ctx.moveTo(s * 0.42, s * 0.3);
      ctx.lineTo(s * 0.3, s * 0.42);
      ctx.lineTo(s * 0.42, s * 0.54);
      ctx.stroke();
      ctx.font = `700 ${s * 0.17}px ${f}`;
      ctx.textAlign = "center";
      ctx.fillText("enter", s * 0.51, s * 0.82);
    });
    this.own = {
      uLegend: { value: texture },
      uLegendBox: { value: new THREE.Vector4(0.12, -0.35, 1.1, 1.1) },
      uCap: { value: new THREE.Color("#f04a00") },
      uInk: { value: new THREE.Color("#fff6ea") },
      uLit: { value: 0.1 },
    };
    this.mesh = new THREE.Mesh(geometry, capMaterial(shared, this.own));
    this.mesh.castShadow = this.mesh.receiveShadow = shadows;
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
  }

  press(now: number) {
    this.pressedUntil = now + 170;
  }

  update(up: number, time: number, now: number, dt: number, pointer: THREE.Vector2) {
    this.mesh.visible = up > 0.01;
    if (!this.mesh.visible) return;
    const target = now < this.pressedUntil ? 1 : 0;
    this.speed += ((target - this.push) * 420 - this.speed * 24) * Math.min(dt, 0.03);
    this.push += this.speed * Math.min(dt, 0.03);
    const rise = up * up * (3 - 2 * up);
    this.mesh.position.set(0, -11 + rise * 17.4 + Math.sin(time * 0.8) * 0.22, -10 - this.push * 2.6);
    this.mesh.scale.setScalar(7.4);
    this.mesh.rotation.set(Math.PI / 2 - 0.06 - pointer.y * 0.1, 0, Math.sin(time * 0.5) * 0.02 - pointer.x * 0.12);
    this.own.uLit.value = 0.1 + this.push * 0.3;
  }
}
