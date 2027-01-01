// Manga: flat colours with dot shading, ink lines found in a hidden picture of normals and depth, and speed lines.
import { THREE } from './kit.js';
const { Color, Vector2, Vector3 } = THREE, still = matchMedia('(prefers-reduced-motion:reduce)').matches;
/* shared by all toon materials: light in view space, size of a dot, torch of the stealth mode */
const all = { L: { value: new Vector3(-0.42, 0.62, 0.66).normalize() }, dotsize: { value: 5 }, night: { value: 0 }, dusk: { value: 0 }, torch: { value: new Vector2(0.5, 0.5) }, res: { value: new Vector2(1, 1) } };
export function toon(kind) {
  return new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...all, c: { value: new Color() }, o: { value: 1 }, glow: { value: kind === 'e' ? 1 : 0 }, metal: { value: kind === 'm' ? 1 : 0 }, shine: { value: 'mpq'.includes(kind) ? 1 : 0 } },
    vertexShader: 'varying vec3 n;varying vec3 v;void main(){vec4 p=vec4(position,1.);vec3 q=normal;\n#ifdef USE_INSTANCING\np=instanceMatrix*p;q=mat3(instanceMatrix)*q;\n#endif\np=modelViewMatrix*p;n=normalMatrix*q;v=-p.xyz;gl_Position=projectionMatrix*p;}',
    fragmentShader: `uniform vec3 c;uniform vec3 L;uniform float o;uniform float glow;uniform float metal;uniform float shine;uniform float dot_;uniform float night;uniform float dusk;uniform vec2 torch;uniform vec2 res;varying vec3 n;varying vec3 v;
    void main(){vec3 N=normalize(n),V=normalize(v);if(dot(N,V)<0.)N=-N;float d=dot(N,L);
      vec3 lit=c,dark=dusk>.5?c*.38:c*vec3(.62,.66,.74);vec3 q=lit;
      vec2 p=mat2(.7071,-.7071,.7071,.7071)*gl_FragCoord.xy/dot_;vec2 f=fract(p)-.5;float want=clamp((.44-d)*1.25,0.,1.),r=length(f);
      float tone=want>.78?1.:smoothstep(.06,-.06,r-sqrt(want)*.62);q=mix(lit,dark,tone*(1.-glow));
      vec3 H=normalize(L+V);float s=dot(N,H),bent=step(2e-4,length(fwidth(N)));if(metal*bent>.5){float b=N.y*.8+N.x*.5;q=mix(q,vec3(1.),step(.30,b)*step(b,.42)*.85*(dusk>.5?.5:1.)+step(.50,b)*step(b,.54)*.85*(dusk>.5?.5:1.));}q=mix(q,vec3(1.),shine*bent*step(.978,s)*(dusk>.5?.55:1.));q=mix(q,mix(c,vec3(1.),.25),glow*step(.55,dot(N,V)));
      if(night>.5){vec2 w=(gl_FragCoord.xy/res-torch)*vec2(res.x/res.y,1.);float lamp=smoothstep(.25,.20,length(w));q=mix(q*mix(.42,1.,glow*.8),q*1.9+.02,lamp);}
      gl_FragColor=vec4(q,o);\n#include <colorspace_fragment>\n}`.replaceAll('dot_', 'dotsize') });
}
/* normals and distance of everything that gets an ink line */
const probe = () => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { wt: { value: 1 } }, vertexShader: 'varying vec3 n;varying vec3 v;void main(){vec4 p=vec4(position,1.);vec3 q=normal;\n#ifdef USE_INSTANCING\np=instanceMatrix*p;q=mat3(instanceMatrix)*q;\n#endif\np=modelViewMatrix*p;n=normalMatrix*q;v=-p.xyz;gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform float wt;varying vec3 n;varying vec3 v;void main(){vec3 N=normalize(n);if(dot(N,v)<0.)N=-N;gl_FragColor=vec4(N*wt,v.z);}' });
/* small things get thinner lines: get() tells the weight, 1 is the full pen */
export const pen = (o, get) => { o.onBeforeRender = (a, b, c, d, m) => { if (m.uniforms?.wt) { m.uniforms.wt.value = get(); m.uniformsNeedUpdate = true; } }; };
const FULL = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,.99999,1.);}';
export class Ink {
  constructor(gl) {
    this.gl = gl; this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }); this.probe = probe(); this.cam = new THREE.Camera(); this.size = new Vector2(); this.keep = new Color();
    this.m = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { t: { value: this.rt.texture }, px: { value: new Vector2() }, ink: { value: new Color() }, w: { value: 1 }, beat: { value: 0 }, away: { value: 9 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `uniform sampler2D t;uniform vec2 px;uniform vec3 ink;uniform float w;uniform float beat;uniform float away;varying vec2 u;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
      void main(){vec2 s=u/px/34.+beat*7.3;vec2 jog=(vec2(noise(s),noise(s+19.7))-.5)*px*1.5*w;float k=w*(.62+.85*noise(u/px/70.+3.1)),e=0.;vec4 c=texture2D(t,u+jog);float own=length(c.xyz);vec2 q=u+jog*(c.a>.01?own:1.);
      for(int i=0;i<4;i++){vec2 d=(i==0?vec2(1,0):i==1?vec2(0,1):i==2?vec2(.7,.7):vec2(.7,-.7))*px*k;float g=c.a>.01?max(own,.4):1.;vec4 a=texture2D(t,q+d*g),b=texture2D(t,q-d*g);if(c.a<.01){float near=max(length(a.xyz),length(b.xyz));if(near>.01&&near<.85){near=max(near,.4);a=texture2D(t,u+d*near);b=texture2D(t,u-d*near);}}/* the line lies on the surface behind, so that thin wires keep their own colour */if(c.a<.01){e=max(e,smoothstep(.12,.75,max(a.a,b.a)/away));continue;}float A=a.a<.01?c.a:a.a,B=b.a<.01?c.a:b.a;e=max(e,smoothstep(.006,.016,(2.*c.a-A-B)/c.a));if(a.a>.01&&b.a>.01){float z=dot(normalize(a.xyz),normalize(b.xyz));e=max(e,smoothstep(.80,.55,z)*(own<.7?.75:1.));}}
      if(e<.01)discard;gl_FragColor=vec4(ink,e);\n#include <colorspace_fragment>\n}` });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.m); quad.frustumCulled = false; this.scene = new THREE.Scene(); this.scene.add(quad);
  }
  /* before the picture: hidden pass; after it: the lines */
  before(scene, eye, time, P) { const { gl, rt, size } = this; gl.getDrawingBufferSize(size); if (rt.width !== size.x || rt.height !== size.y) rt.setSize(size.x, size.y); all.res.value.copy(size); all.dotsize.value = 4.6 * gl.getPixelRatio(); all.night.value = +P.night; all.dusk.value = +P.dark; this.m.uniforms.px.value.set(1 / size.x, 1 / size.y); this.m.uniforms.ink.value.set(P.dark ? '#e6edf3' : '#14151a'); this.m.uniforms.w.value = 1.15 * gl.getPixelRatio(); this.m.uniforms.away.value = eye.position.length(); this.m.uniforms.beat.value = still ? 0 : Math.floor(time * 7) % 64;
    const mask = eye.layers.mask, env = scene.environment; eye.layers.set(0); scene.overrideMaterial = this.probe; gl.getClearColor(this.keep); const a = gl.getClearAlpha(); gl.setClearColor(0, 0); gl.setRenderTarget(rt); gl.clear(); gl.render(scene, eye); gl.setRenderTarget(null); gl.setClearColor(this.keep, a); scene.overrideMaterial = null; scene.environment = env; eye.layers.mask = mask; }
  after() { this.gl.autoClear = false; this.gl.render(this.scene, this.cam); this.gl.autoClear = true; }
  lamp(x, y) { all.torch.value.set((x + 1) / 2, (y + 1) / 2); }
  dispose() { this.rt.dispose(); this.probe.dispose(); this.m.dispose(); this.scene.children[0].geometry.dispose(); }
}
/* speed lines that point at the middle of the action; k: 0 quiet … 1 impact */
export function speed() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ink: { value: new Color() }, k: { value: 0 }, at: { value: new Vector2(0.5, 0.5) }, asp: { value: 1 }, beat: { value: 0 } }, vertexShader: FULL,
    fragmentShader: `uniform vec3 ink;uniform float k;uniform vec2 at;uniform float asp;uniform float beat;varying vec2 u;float h(float x){return fract(sin(x*91.17)*47453.5);}
    void main(){vec2 p=(u-at)*vec2(asp,1.);float r=length(p),a=atan(p.y,p.x)/6.28318+.5,s=0.;for(int i=0;i<2;i++){float n=i==0?96.:61.,q=a*n,c=floor(q),z=h(c+beat*13.+float(i)*57.),start=mix(.5,1.05,z)-.34*k,w=(r-start)*mix(.25,.75,h(c*3.1+beat))*(.55+.6*k);s=max(s,step(.35,h(c*7.7+beat*3.))*smoothstep(w,w-.06,abs(fract(q)-.5)*2.*1.)*step(start,r));}
    gl_FragColor=vec4(ink,s*(.05+.6*k));\n#include <colorspace_fragment>\n}` })); m.frustumCulled = false; m.renderOrder = -10; m.layers.set(1); return m;
}
