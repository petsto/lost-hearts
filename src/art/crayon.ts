import {
  BackSide, CanvasTexture, Color, type ColorRepresentation, CustomBlending, DataTexture, DoubleSide, FrontSide,
  LinearFilter, LinearMipmapLinearFilter, NoColorSpace, OneFactor, OneMinusSrcAlphaFactor, RepeatWrapping, RGBAFormat,
  ShaderMaterial, SrcAlphaFactor, type Texture, Vector4, ZeroFactor,
} from 'three'
import { makeRng } from '../core/math'

export const PAPER = '#fdf9f0'
export const INK = '#23202a'
export const MAX_REVEALS = 16

/** Tileable wax-crayon texture. R = stroke coverage, G = second stroke set, B = paper tooth. */
function makeStrokeTexture(): Texture {
  const S = 512
  const layer = (seed: number) => {
    const c = document.createElement('canvas')
    c.width = c.height = S
    const g = c.getContext('2d', { willReadFrequently: true })!
    const r = makeRng(seed)
    g.fillStyle = '#000'
    g.fillRect(0, 0, S, S)
    g.lineCap = 'round'
    for (let i = 0; i < 520; i++) {
      const x = r() * S, y = r() * S, len = 120 + r() * 260, slope = (r() - 0.5) * 0.16, bow = (r() - 0.5) * 16
      g.strokeStyle = `rgba(255,255,255,${0.16 + r() * 0.42})`
      g.lineWidth = 2 + r() * 6.5
      for (const ox of [-S, 0]) for (const oy of [-S, 0, S]) {
        g.beginPath()
        g.moveTo(x + ox, y + oy)
        g.quadraticCurveTo(x + ox + len / 2, y + oy + bow + (slope * len) / 2, x + ox + len, y + oy + slope * len)
        g.stroke()
      }
    }
    return g.getImageData(0, 0, S, S).data
  }
  const a = layer(11), b = layer(29), r = makeRng(5)
  const tooth = new Float32Array(S * S)
  for (let i = 0; i < tooth.length; i++) tooth[i] = r()
  const at = (x: number, y: number) => tooth[((y + S) % S) * S + ((x + S) % S)]
  const out = new Uint8Array(S * S * 4)
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x
    const grain = (at(x, y) * 2 + at(x + 1, y) + at(x, y + 1) + at(x - 1, y) + at(x, y - 1)) / 6
    const bite = 0.62 + 0.76 * grain
    out[i * 4] = Math.min(255, a[i * 4] * bite)
    out[i * 4 + 1] = Math.min(255, b[i * 4] * bite)
    out[i * 4 + 2] = grain * 255
    out[i * 4 + 3] = 255
  }
  const tex = new DataTexture(out, S, S, RGBAFormat)
  tex.wrapS = tex.wrapT = RepeatWrapping
  tex.magFilter = LinearFilter
  tex.minFilter = LinearMipmapLinearFilter
  tex.generateMipmaps = true
  tex.anisotropy = 4
  tex.colorSpace = NoColorSpace
  tex.needsUpdate = true
  return tex
}

/** Uniforms shared by every crayon material. */
export const G = {
  tStroke: { value: null as unknown as Texture },
  uTime: { value: 0 },
  uPaper: { value: new Color(PAPER) },
  /** Spheres (xyz, radius) inside which the world is coloured in. Outside is grey pencil. */
  uReveals: { value: Array.from({ length: MAX_REVEALS }, () => new Vector4(0, 0, 0, 0)) },
  uRevealAll: { value: 0 },
  /** Point (xyz) that must stay visible: scenery in front of it gets a hole of radius w. 0 = off. */
  uSee: { value: new Vector4(0, 0, 0, 0) },
}
export function initCrayon() {
  if (!G.tStroke.value) G.tStroke.value = makeStrokeTexture()
}
export function setReveal(i: number, x: number, y: number, z: number, radius: number) {
  G.uReveals.value[i].set(x, y, z, radius)
}
export function clearReveals() {
  G.uReveals.value.forEach((v) => v.set(0, 0, 0, 0))
}

const TRI = /* glsl */ `
  uniform sampler2D tStroke;
  vec2 rot2(vec2 p, float a){ float c=cos(a), s=sin(a); return vec2(c*p.x-s*p.y, s*p.x+c*p.y); }
  vec3 tri(vec3 p, vec3 w, float a){
    return texture2D(tStroke, rot2(p.zy,a)).rgb*w.x + texture2D(tStroke, rot2(p.xz,a)).rgb*w.y + texture2D(tStroke, rot2(p.xy,a)).rgb*w.z;
  }
  // Keeps crayon strokes about the same size on screen at any distance.
  vec3 strokes(vec3 p, vec3 n, float dist, float scale, float a){
    vec3 w = pow(abs(n), vec3(5.)); w /= (w.x+w.y+w.z);
    float l = max(log2(max(dist,.01)/9.), -1.5);
    float f = floor(l), k = l - f;
    float s = scale / exp2(f);
    return mix(tri(p*s, w, a), tri(p*s*.5, w, a), smoothstep(.15,.85,k));
  }`

const VERT = /* glsl */ `
  uniform float uTime, uSway;
  varying vec3 vP, vW, vN, vO;
  varying vec2 vUv2;
  varying float vInst;
  varying vec3 vCol;
  void main(){
    mat4 m = modelMatrix;
    vInst = 0.;
    vCol = vec3(1.);
    #ifdef USE_INSTANCING
      m = modelMatrix * instanceMatrix;
      vInst = fract(float(gl_InstanceID)*.61803);
    #endif
    #ifdef USE_INSTANCING_COLOR
      vCol = instanceColor;
    #endif
    vec3 sc = vec3(length(m[0].xyz), length(m[1].xyz), length(m[2].xyz));
    vec3 p = position;
    if(uSway > 0.){
      float ph = m[3].x*.7 + m[3].z*.9 + m[3].y*.4;
      p.x += sin(uTime*1.7 + ph) * uSway * max(p.y,0.);
      p.z += cos(uTime*1.3 + ph) * uSway * .6 * max(p.y,0.);
    }
    vec4 w = m * vec4(p,1.);
    vO = position;
    vP = position * sc;
    vW = w.xyz;
    vUv2 = uv;
    vN = normalize(mat3(viewMatrix) * mat3(m) * (normal/(sc*sc)));
    gl_Position = projectionMatrix * viewMatrix * w;
  }`

const FRAG = /* glsl */ `
  #define NR ${MAX_REVEALS}
  uniform vec3 uColor, uPaper, uGlow;
  uniform float uId, uTime, uScale, uAngle, uAlways, uPress, uRevealAll, uFlash;
  uniform vec4 uReveals[NR], uSee;
  varying vec3 vP, vW, vN, vO;
  varying vec2 vUv2;
  varying float vInst;
  varying vec3 vCol;
  #ifdef PLANET_MAP
    uniform sampler2D uMap;
  #endif
  ${TRI}
  void main(){
    vec3 col = uColor;
    float id = uId + vInst*.37;
    col *= vCol;
    vec3 n = normalize(vN);
    if(!gl_FrontFacing) n = -n;
    float light = clamp(dot(n, normalize(vec3(-.45,.75,.62)))*.5+.5, 0., 1.);
    vec3 on = normalize(cross(dFdx(vP), dFdy(vP)));
    float dist = length(vW - cameraPosition);
    vec3 st = strokes(vP, on, dist, uScale, uAngle);
    #ifndef PLANET_MAP
      if(uSee.w > 0.){
        vec3 a = vW - cameraPosition, b = uSee.xyz - cameraPosition;
        float far = length(b), t = dot(a, b)/far;
        if(t < far - 1.8 && length(a - b*(t/far)) < (uSee.w + (st.r-.5)*.5)*max(t,0.)/far) discard;
      }
    #endif
    #ifdef PLANET_MAP
      #if PLANET_MAP == 1
        vec3 d = normalize(vO);
        vec2 muv = vec2(atan(d.x, d.z)/6.2831853 + .5, asin(clamp(d.y,-1.,1.))/3.1415927 + .5);
      #else
        vec2 muv = vUv2;
      #endif
      // Crayon never stops exactly on the line.
      muv += (st.rg - .45) * vec2(.0022, .0044);
      vec4 m = texture2D(uMap, muv);
      col = m.rgb;
      id = m.a;
    #endif
    float wax = smoothstep(.10, .66, st.r + uPress + (1.-light)*.24);
    float hatch = smoothstep(.18, .75, st.g) * smoothstep(.62, .18, light);

    float seen = max(uAlways, uRevealAll);
    for(int i=0;i<NR;i++){
      vec4 r = uReveals[i];
      if(r.w > 0.) seen = max(seen, smoothstep(r.w, r.w*.9-.6, distance(vW, r.xyz) + (st.r-.5)*2.4));
    }
    float lum = dot(col, vec3(.3,.58,.12));
    vec3 pencil = mix(vec3(.50,.50,.54), vec3(.93,.92,.90), smoothstep(0.,.95,lum));
    pencil = mix(pencil, col, .2);
    float pwax = wax * .85;
    vec3 c = mix(pencil, col, seen);
    wax = mix(pwax, wax, seen);

    vec3 deep = c * mix(vec3(.74), vec3(.70,.58,.80), .55);
    c = mix(c, deep, hatch*.75);
    c = mix(c, min(c*1.08+.03, vec3(1.)), smoothstep(.75,1.,light));
    c = mix(mix(uPaper, c, .30), c, wax);
    float rim = pow(1.-abs(n.z), 2.);
    c = mix(c, uGlow, rim * step(.001, dot(uGlow,uGlow)) * .85);
    c = mix(c, vec3(1.), uFlash);
    gl_FragColor = vec4(c, .08 + .9*fract(id));
  }`

export interface CrayonOpts {
  /** Share an id between meshes to stop an ink line being drawn where they touch. */
  id?: number
  /** Stays coloured even where the world is still grey (player, collectibles, characters). */
  always?: boolean
  /** Stroke size. Default 0.17; larger number = finer strokes. */
  scale?: number
  /** Direction of the crayon strokes, radians. */
  angle?: number
  /** -0.3 (sketchy, lots of paper) .. 0.4 (pressed hard, solid). */
  press?: number
  /** Wind sway, for grass and flowers. Try 0.05. */
  sway?: number
  /** Rim colour, to make something look magical. */
  glow?: ColorRepresentation
  doubleSide?: boolean
}
let nextId = 1
export const freshId = () => (nextId++ * 0.6180339887) % 1

const raw = (c: ColorRepresentation) => new Color(c)

export type CrayonMaterial = ShaderMaterial & { setColor(c: ColorRepresentation): void }

function build(color: ColorRepresentation, o: CrayonOpts, extra: Record<string, unknown> = {}, defines: Record<string, unknown> = {}) {
  const id = o.id ?? freshId()
  const mat = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    defines,
    side: o.doubleSide ? DoubleSide : FrontSide,
    uniforms: {
      ...G,
      uColor: { value: raw(color) },
      uGlow: { value: o.glow ? raw(o.glow) : new Color(0, 0, 0) },
      uId: { value: id },
      uScale: { value: o.scale ?? 0.17 },
      uAngle: { value: o.angle ?? id * 3.1 - 1.2 },
      uAlways: { value: o.always ? 1 : 0 },
      uPress: { value: o.press ?? 0.04 },
      uSway: { value: o.sway ?? 0 },
      uFlash: { value: 0 },
      ...extra,
    },
  }) as CrayonMaterial
  mat.setColor = (c) => mat.uniforms.uColor.value.set(c)
  return mat
}

/** The one solid material of the game: scribbled wax crayon on paper. */
export const crayon = (color: ColorRepresentation, opts: CrayonOpts = {}) => build(color, opts)

/** Crayon material coloured by a PlanetPainter map. */
export const crayonMap = (map: Texture, useUv: boolean, opts: CrayonOpts = {}) =>
  build('#fff', { press: 0.02, ...opts }, { uMap: { value: map } }, { PLANET_MAP: useUv ? 2 : 1 })

/** Flat see-through sticker: faces, shadows, halos. Never draws an outline around itself. */
export function decal(map: Texture, o: { opacity?: number; doubleSide?: boolean; depthTest?: boolean; color?: ColorRepresentation; greyable?: boolean } = {}) {
  return new ShaderMaterial({
    uniforms: { map: { value: map }, uOpacity: { value: o.opacity ?? 1 }, uTint: { value: raw(o.color ?? '#fff') } },
    vertexShader: /* glsl */ `varying vec2 vUv2; void main(){ vUv2=uv; vec4 p=vec4(position,1.);
      #ifdef USE_INSTANCING
        p = instanceMatrix*p;
      #endif
      gl_Position=projectionMatrix*modelViewMatrix*p; }`,
    fragmentShader: /* glsl */ `uniform sampler2D map; uniform float uOpacity; uniform vec3 uTint; varying vec2 vUv2;
      void main(){ vec4 t=texture2D(map,vUv2); if(t.a*uOpacity<.01) discard; gl_FragColor=vec4(t.rgb*uTint,t.a*uOpacity); }`,
    transparent: true,
    depthWrite: false,
    depthTest: o.depthTest ?? true,
    side: o.doubleSide ? DoubleSide : FrontSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    blending: CustomBlending,
    blendSrc: SrcAlphaFactor,
    blendDst: OneMinusSrcAlphaFactor,
    blendSrcAlpha: ZeroFactor,
    blendDstAlpha: OneFactor,
  })
}

/** Scribbled paper backdrop. */
export function skyMaterial(paper: ColorRepresentation, scribble: ColorRepresentation, amount = 0.4) {
  return new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    depthTest: false,
    uniforms: { ...G, uBg: { value: raw(paper) }, uScribble: { value: raw(scribble) }, uAmount: { value: amount } },
    vertexShader: /* glsl */ `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.); gl_Position=p.xyww; }`,
    fragmentShader: /* glsl */ `uniform vec3 uBg,uScribble; uniform float uAmount; varying vec3 vD; ${TRI}
      void main(){ vec3 d=normalize(vD); vec3 w=pow(abs(d),vec3(5.)); w/=(w.x+w.y+w.z);
        vec3 a=tri(d*1.1,w,.5), b=tri(d*.55+.3,w,-.35);
        float patchy=smoothstep(.25,.75,.5+.25*sin(d.x*4.+d.y*3.)+.25*sin(d.z*5.-d.y*2.+1.));
        float k=smoothstep(.3,.85,mix(a.r,b.g,.5))*mix(.25,1.,patchy);
        gl_FragColor=vec4(mix(uBg,uScribble,k*uAmount),0.); }`,
  })
}

export function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void): CanvasTexture {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d')!)
  const tex = new CanvasTexture(c)
  tex.colorSpace = NoColorSpace
  tex.anisotropy = 4
  return tex
}
