// Post-traitement : grain, vignettage, distorsion liée à la peur, fondu au noir
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const FearShader = {
  uniforms: {
    tDiffuse: { value: null }, time: { value: 0 }, fear: { value: 0 }, cold: { value: 0 },
    black: { value: 0 }, flash: { value: 0 }, reduce: { value: 0 }, bright: { value: 1 }, hidden: { value: 0 },
  },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float time, fear, cold, black, flash, reduce, bright, hidden;
    varying vec2 vUv;
    float rnd(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){
      vec2 uv = vUv;
      float f = fear * (1.0 - reduce * 0.7);
      // ondulation de l'image quand la Veilleuse est proche
      uv.x += sin(uv.y * 24.0 + time * 3.0) * 0.0035 * f * f;
      uv.y += cos(uv.x * 19.0 + time * 2.3) * 0.0025 * f * f;
      vec2 c = uv - 0.5;
      float ca = 0.0025 + 0.009 * f;
      vec3 col;
      col.r = texture2D(tDiffuse, uv + c * ca).r;
      col.g = texture2D(tDiffuse, uv).g;
      col.b = texture2D(tDiffuse, uv - c * ca).b;
      col *= bright;
      // froid : désaturation bleutée
      float l = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(col, vec3(l * 0.85, l * 0.95, l * 1.15), clamp(cold, 0.0, 1.0) * 0.6);
      // vignettage
      float v = smoothstep(0.85, 0.25 - f * 0.12 - hidden * 0.1, length(c * vec2(1.0, 1.15)));
      col *= mix(0.25, 1.0, v);
      // pulsation rouge sombre au bord quand la peur est forte
      col.r += (1.0 - v) * f * 0.06 * (0.5 + 0.5 * sin(time * 7.0));
      // grain de film
      float g = rnd(uv * vec2(1920.0, 1080.0) + fract(time * 13.0)) - 0.5;
      col += g * (0.06 + f * 0.05);
      col = mix(col, vec3(1.0), flash * (1.0 - reduce * 0.85));
      col *= 1.0 - black;
      gl_FragColor = vec4(col, 1.0);
    }`,
};

export class Post {
  constructor(renderer, scene, camera) {
    this.composer = new EffectComposer(renderer);
    this.composer.addPass(new RenderPass(scene, camera));
    this.composer.addPass(new OutputPass());
    this.fx = new ShaderPass(FearShader);
    this.composer.addPass(this.fx);
    this.u = this.fx.uniforms;
  }
  setSize(w, h) { this.composer.setSize(w, h); }
  render(dt) { this.u.time.value += dt; this.composer.render(dt); }
}
