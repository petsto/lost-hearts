import {
  Color, type ColorRepresentation, DepthTexture, HalfFloatType, Mesh, NearestFilter, LinearFilter, OrthographicCamera, type PerspectiveCamera, PlaneGeometry,
  Scene, ShaderMaterial, UnsignedIntType, Vector2, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget,
} from 'three'
import { G } from './crayon'

/** What the eye should rest on: two balls in the world that stay sharp. Everything outside them goes softly out of focus. */
export interface Focus {
  /** 0 = everything sharp, 1 = full softness. */
  blur: number
  a: Vector3
  ra: number
  b: Vector3
  rb: number
  /** How far outside the balls the full softness is reached. */
  fall: number
}

const VERT = 'varying vec2 vUv2; void main(){ vUv2=uv; gl_Position=vec4(position.xy,0.,1.); }'
const quadMaterial = (uniforms: ShaderMaterial['uniforms'], fragmentShader: string) => new ShaderMaterial({ depthTest: false, depthWrite: false, uniforms, vertexShader: VERT, fragmentShader })
/** Pixels between blur samples at full softness, on a 900 pixel high picture. */
const BLUR = 1.5
const at = new Vector3()
const layer = () => new WebGLRenderTarget(4, 4, { minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false })

/** Draws the scene, then inks wobbly pen lines wherever object ids or depth change. */
export class InkPass {
  private target: WebGLRenderTarget
  private quad: Mesh<PlaneGeometry, ShaderMaterial>
  private scene = new Scene()
  /** The inked picture (alpha = how blurred each spot should be), and two half-size copies for the blur. */
  private inked = layer()
  private soft = [layer(), layer()]
  private inkMat: ShaderMaterial
  private blurMat: ShaderMaterial
  private endMat: ShaderMaterial
  private cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1)

  constructor(private renderer: WebGLRenderer) {
    this.target = new WebGLRenderTarget(4, 4, { samples: 4, type: HalfFloatType, minFilter: LinearFilter, magFilter: LinearFilter })
    this.target.depthTexture = new DepthTexture(4, 4, UnsignedIntType)
    this.target.depthTexture.minFilter = this.target.depthTexture.magFilter = NearestFilter
    const uRes = { value: new Vector2(4, 4) }
    this.inkMat = quadMaterial(
      {
        tColor: { value: this.target.texture }, tDepth: { value: this.target.depthTexture }, tStroke: G.tStroke,
        uRes, uBoil: { value: 0 }, uNear: { value: 0.1 }, uFar: { value: 1000 },
        uInk: { value: 1 }, uBlur: { value: 0 }, uFall: { value: 60 }, uTan: { value: new Vector2(1, 1) }, uA: { value: new Vector4() }, uB: { value: new Vector4() },
      },
      /* glsl */ `
        uniform sampler2D tColor, tDepth, tStroke; uniform vec2 uRes, uTan; uniform vec4 uA, uB;
        uniform float uBoil, uNear, uFar, uInk, uBlur, uFall; varying vec2 vUv2;
        float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
        float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
          return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
        vec2 wob(vec2 px, float s, float f){ return vec2(vn(px*f+s), vn(px*f+s+37.2))-.5; }
        float dep(vec2 uv){ return uNear*uFar/(uFar - texture2D(tDepth,uv).x*(uFar-uNear)); }
        vec2 edge(vec2 uv, float px){
          vec2 o=px/uRes;
          vec2 a=uv+o, b=uv-o, c=uv+vec2(o.x,-o.y), d=uv+vec2(-o.x,o.y);
          float ia=texture2D(tColor,a).a, ib=texture2D(tColor,b).a, ic=texture2D(tColor,c).a, id=texture2D(tColor,d).a;
          float ide=max(abs(ia-ib),abs(ic-id));
          float d0=dep(uv), da=dep(a), db=dep(b), dc=dep(c), dd=dep(d);
          float mn=min(d0,min(min(da,db),min(dc,dd)));
          float de=max(abs(da+db-2.*d0),abs(dc+dd-2.*d0))/mn;
          return vec2(max(smoothstep(.018,.05,ide), smoothstep(.05,.13,de)), mn);
        }
        float soft(vec2 uv){
          float z=dep(uv); vec3 p=vec3((uv*2.-1.)*uTan*z, -z);
          return smoothstep(0., uFall, min(distance(p,uA.xyz)-uA.w, distance(p,uB.xyz)-uB.w));
        }
        void main(){
          float u=uRes.y/900.;
          vec2 px=gl_FragCoord.xy/u;
          // colour slips slightly out of the lines, like the real drawing
          vec2 cuv=vUv2 + wob(px, 5.+uBoil*.5, .02)*5.*u/uRes;
          vec4 c=texture2D(tColor,cuv);
          vec3 col=c.rgb;
          vec2 w1=wob(px, uBoil*7.3, .035)*3.2*u/uRes, w2=wob(px, 91.+uBoil*5.1, .022)*6.5*u/uRes;
          vec2 e1=edge(vUv2+w1, (.75+.55*vn(px*.02+uBoil))*u);
          vec2 e2=edge(vUv2+w2, .55*u);
          float grain=texture2D(tStroke, px/256.).b;
          float fade=mix(1.,.45,smoothstep(50.,240.,e1.y));
          float ink=max(e1.x*(.80+.2*step(.3,grain)), e2.x*.30)*fade*uInk;
          col=mix(col, vec3(.13,.115,.16), ink);
          float blur=0.;
          if(uBlur>0.){
            // the pen line around a sharp thing stays sharp too
            vec2 o=4.*u/uRes;
            blur=min(soft(vUv2), min(min(soft(vUv2+vec2(o.x,0.)),soft(vUv2-vec2(o.x,0.))), min(soft(vUv2+vec2(0.,o.y)),soft(vUv2-vec2(0.,o.y)))))*uBlur;
          }
          gl_FragColor=vec4(col, blur);
        }`,
    )
    // One direction of a soft blur. Sharp things never smear into the background.
    this.blurMat = quadMaterial(
      { tMap: { value: null }, uDir: { value: new Vector2() }, uRes },
      /* glsl */ `
        uniform sampler2D tMap; uniform vec2 uDir, uRes; varying vec2 vUv2;
        void main(){
          vec4 c=texture2D(tMap,vUv2); vec2 s=uDir*c.a*uRes.y/900./uRes;
          vec3 sum=c.rgb*.02; float w=.02;
          for(int i=-6;i<=6;i++){
            float f=float(i); vec4 t=texture2D(tMap,vUv2+s*f);
            float k=exp(-f*f/14.)*t.a; sum+=t.rgb*k; w+=k;
          }
          gl_FragColor=vec4(sum/w,c.a);
        }`,
    )
    this.endMat = quadMaterial(
      { tInk: { value: this.inked.texture }, tSoft: { value: this.soft[1].texture }, tStroke: G.tStroke, uRes, uWipe: { value: 0 }, uWipeColor: { value: new Color('#e94fb0') } },
      /* glsl */ `
        uniform sampler2D tInk, tSoft, tStroke; uniform vec2 uRes; uniform vec3 uWipeColor; uniform float uWipe; varying vec2 vUv2;
        void main(){
          vec2 px=gl_FragCoord.xy/(uRes.y/900.);
          vec4 c=texture2D(tInk,vUv2);
          vec3 col=mix(c.rgb, texture2D(tSoft,vUv2).rgb, smoothstep(.04,.3,c.a));
          col*=.965+.07*texture2D(tStroke, px/256.).b;
          vec2 q=vUv2-.5; col*=1.-dot(q,q)*.13;
          if(uWipe>0.){
            vec2 sp=mat2(.906,-.423,.423,.906)*(px/900.);
            float s=texture2D(tStroke, sp*vec2(.5,1.1)).r;
            float line=sp.x*.7+.25*sin(sp.y*9.)+s*.22;
            float k=smoothstep(0.,.06, uWipe*2.6-.45-line);
            float cov=k*smoothstep(.02,.22,s+uWipe*uWipe*.5);
            col=mix(col, mix(uWipeColor, uWipeColor*.86, texture2D(tStroke, sp.yx*.9).g), max(cov, smoothstep(.93,1.,uWipe)));
          }
          gl_FragColor=vec4(col,1.);
        }`,
    )
    this.quad = new Mesh(new PlaneGeometry(2, 2), this.inkMat)
    this.quad.frustumCulled = false
    this.scene.add(this.quad)
  }

  set wipe(v: number) {
    this.endMat.uniforms.uWipe.value = v
  }
  get wipe() {
    return this.endMat.uniforms.uWipe.value
  }
  setWipeColor(c: ColorRepresentation) {
    this.endMat.uniforms.uWipeColor.value.set(c)
  }

  resize(w: number, h: number, ratio: number) {
    const x = Math.floor(w * ratio), y = Math.floor(h * ratio)
    this.target.setSize(x, y)
    this.inked.setSize(x, y)
    for (const s of this.soft) s.setSize(Math.ceil(x / 2), Math.ceil(y / 2))
    this.inkMat.uniforms.uRes.value.set(x, y)
  }

  private pass(mat: ShaderMaterial, to: WebGLRenderTarget | null) {
    this.quad.material = mat
    this.renderer.setRenderTarget(to)
    this.renderer.render(this.scene, this.cam)
  }

  render(scene: Scene, camera: PerspectiveCamera, time: number, focus?: Focus) {
    const u = this.inkMat.uniforms
    u.uBoil.value = Math.floor(time * 5) % 24
    u.uNear.value = camera.near
    u.uFar.value = camera.far
    u.uBlur.value = focus && focus.blur > 0.02 ? focus.blur : 0
    this.renderer.setRenderTarget(this.target)
    this.renderer.setClearColor(0xfdf9f0, 0)
    this.renderer.clear()
    this.renderer.render(scene, camera)
    if (focus && u.uBlur.value) {
      const tan = Math.tan((camera.fov * Math.PI) / 360)
      u.uTan.value.set(tan * camera.aspect, tan)
      u.uFall.value = focus.fall
      for (const [q, p, r] of [[u.uA, focus.a, focus.ra], [u.uB, focus.b, focus.rb]] as const) {
        at.copy(p).applyMatrix4(camera.matrixWorldInverse)
        q.value.set(at.x, at.y, at.z, r)
      }
    }
    this.pass(this.inkMat, this.inked)
    if (u.uBlur.value) {
      const b = this.blurMat.uniforms
      b.tMap.value = this.inked.texture
      b.uDir.value.set(BLUR, 0)
      this.pass(this.blurMat, this.soft[0])
      b.tMap.value = this.soft[0].texture
      b.uDir.value.set(0, BLUR)
      this.pass(this.blurMat, this.soft[1])
    }
    this.pass(this.endMat, null)
  }
}
