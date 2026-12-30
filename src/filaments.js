import * as T from "three";

// Each particle keeps its strand, position and seeds across all five forms.
// Morph only the adjacent pair, preserving coherence on direction changes.
const vertexShader = `
uniform float progress, time, dpr, intro, focus;
uniform vec2 cursor;
varying float light;
const float tau=6.2831853;
mat2 spin(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 shape(float id,float u,float v,float seed){
  float a=u*tau, b=v*tau, t=time*.28;
  if(id<.5){
    // Four families of intersecting geodesics resolve from loose particles.
    float group=floor(v*4.);
    float lat=(fract(v*4.)-.5)*2.6;
    vec3 p=1.31*vec3(cos(a)*cos(lat),sin(lat),sin(a)*cos(lat));
    p.xy=spin(group*.7854)*p.xy;
    p.yz=spin(.52*group+.14*sin(t))*p.yz;
    float unfold=smoothstep(.55,1.,seed)*(.5+.5*sin(t*2.+b));
    return p*(1.+.23*unfold)+.09*unfold*vec3(cos(a*32.),sin(a*32.),sin(b*20.));
  }
  if(id<1.5){
    // Nested counter-rotating toothed races with radial bearings.
    float layer=floor(v*5.), f=fract(v*5.);
    float radius=.47+.215*layer;
    float angle=a+mix(-1.,1.,mod(layer,2.))*t*.68;
    float tooth=smoothstep(-.25,.25,cos(a*(16.+4.*layer)));
    float r=radius+.085*tooth;
    float z=(layer-2.)*(.16+.055*sin(2.*t));
    if(f<.52){z+=(f-.26)*.6;}
    else {r-=.14*(f-.52)/.48;z+=.16;}
    vec3 p=vec3(r*cos(angle),r*sin(angle),z);
    p.yz=spin(-.61)*p.yz;
    return p;
  }
  if(id<2.5){
    // Two crossing sheets carry travelling pulses.
    vec2 grid=vec2(u,fract(2.*v))*2.-1.;
    if(v>.5)grid=grid.yx;
    float h=.41*sin(3.5*grid.x+2.8*grid.y+t*2.)+.19*cos(5.*grid.y-t*3.);
    vec3 p=vec3(1.27*grid.x,.64*grid.y+h,.82*grid.y-h*.44);
    p.xy=spin(.24)*p.xy;
    return p;
  }
  if(id<3.5){
    // Interface planes separate and recombine, with a grid and data trace.
    float panel=floor(v*4.), f=fract(v*4.);
    float x=2.*u-1., y=2.*f-1.;
    if(f<.16){
      vec2 edge=vec2(cos(a),sin(a));
      vec2 box=edge/max(abs(edge.x),abs(edge.y));
      x=box.x; y=box.y;
    }else if(panel<.5){
      if(f<.58)x=floor(12.*x)/12.;
      else y=floor(10.*y)/10.;
    }else if(panel<1.5){
      y=-.68+f*(.77+.31*sin(floor(12.*u)*.8+t)+.19*cos(19.*u));
      x=floor(24.*u)/12.-.96+.044*seed;
    }else if(panel<2.5){
      y=.25*sin(4.*x+t)+.14*cos(8.*x-t)+.65*(f-.5);
    }else{
      x=1.04*x-.02;
      y=f<.4?.75+.025*seed:-.68+.02*sin(a*4.);
      if(u>.76 && f<.4) x=.56;
    }
    vec3 p=vec3(x*1.02,y*.72,(panel-1.5)*(.5+.17*sin(t*2.)));
    p.xz=spin(.63)*p.xz;
    p.yz=spin(-.52)*p.yz;
    return p;
  }
  // A continuous braid whose three lobes breathe out of phase.
  float twist=b+3.*a+t;
  float r=1.+.36*cos(twist)+.14*cos(3.*a-t);
  return vec3(r*cos(a),r*sin(a),.44*sin(twist)+.51*sin(a*3.-t));
}
void main(){
  float u=position.x,v=position.y,s=position.z;
  float i=min(3.,floor(progress)),m=smoothstep(.0,1.,progress-i);
  float burst=4.*m*(1.-m);
  vec3 p=mix(shape(i,u,v,s),shape(i+1.,u,v,s),m);
  vec3 scatter=vec3(sin(s*81.),cos(53.*s),sin(33.*s));
  p+=scatter*(burst*.61+intro*1.8);
  p.xy=spin(burst*(s-.5)*1.3)*p.xy;
  vec4 mv=modelViewMatrix*vec4(p,1.);
  vec4 clip=projectionMatrix*mv;
  vec2 diff=clip.xy/clip.w-cursor;
  float nearMouse=focus*exp(-8.*dot(diff,diff));
  mv.xy+=diff*nearMouse*1.5;
  mv.z+=nearMouse*.35;
  gl_Position=projectionMatrix*mv;
  float depth=smoothstep(-1.55,1.55,mv.z+5.35);
  float pulse=pow(.5+.5*cos(tau*(u*2.-v)-time*1.8),24.);
  float star=step(.988,s);
  light=(.12+.54*depth*depth+.46*pulse+.65*nearMouse+.65*star)*(.46+.54*s);
  gl_PointSize=dpr*(1.05+depth*.85+pulse*.45+star*1.8+nearMouse*1.2);
}`;

export function filaments(canvas, still) {
  const renderer = new T.WebGLRenderer({ canvas, alpha: true });
  const camera = new T.PerspectiveCamera(40, 1, 0.1, 20);
  camera.position.z = 5.35;
  const scene = new T.Scene();
  const cursor = new T.Vector2(),
    target = new T.Vector2();
  const uniforms = {
    cursor: { value: cursor },
    progress: { value: 0 },
    time: { value: 0 },
    intro: { value: still ? 0 : 1 },
    focus: { value: 0 },
    dpr: { value: 1 },
  };
  const geometry = new T.BufferGeometry();
  const strands = 160,
    steps = canvas.clientWidth < 500 ? 192 : 336;
  const seeds = new Float32Array(strands * steps * 3);
  for (let k = 0; k < strands * steps; k++) {
    seeds[3 * k] = (k % steps) / steps;
    seeds[3 * k + 1] = Math.floor(k / steps) / strands;
    seeds[3 * k + 2] = (k * 0.618033989) % 1;
  }
  geometry.setAttribute("position", new T.BufferAttribute(seeds, 3));
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader: `varying float light;
    void main(){
      float falloff=1.-smoothstep(.12,.5,length(gl_PointCoord-.5));
      gl_FragColor=vec4(vec3(light),falloff);
    }`,
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  });
  const points = new T.Points(geometry, material);
  points.frustumCulled = false;
  scene.add(points);
  let x = -0.12,
    y = 0,
    last = 0,
    drag = null,
    hover = 0,
    goal = 0;
  function render() {
    renderer.render(scene, camera);
  }
  const observer = new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const ratio = Math.min(devicePixelRatio, 2);
    uniforms.dpr.value =
      ratio * Math.min(1.25, Math.max(0.66, Math.min(w, h) / 510));
    camera.aspect = w / h;
    camera.zoom = Math.min(camera.aspect, 1);
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    render();
  });
  observer.observe(canvas);
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    drag = [e.clientX, e.clientY, x, y];
  };
  canvas.onlostpointercapture = () => {
    drag = null;
    hover = 0;
  };
  canvas.onpointerleave = () => {
    hover = 0;
  };
  canvas.onpointermove = (e) => {
    const box = canvas.getBoundingClientRect();
    target.set(
      (2 * (e.clientX - box.left)) / box.width - 1,
      1 - (2 * (e.clientY - box.top)) / box.height,
    );
    hover = 1;
    if (!drag) return;
    x = drag[2] + (e.clientY - drag[1]) * 0.008;
    y = drag[3] + (e.clientX - drag[0]) * 0.01;
    if (still) {
      points.rotation.set(x, y, -0.23);
      render();
    }
  };
  if (!still)
    renderer.setAnimationLoop((now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      uniforms.time.value += dt;
      uniforms.intro.value = Math.max(0, 1 - uniforms.time.value / 1.55) ** 3;
      uniforms.progress.value = T.MathUtils.damp(
        uniforms.progress.value,
        goal,
        6,
        dt,
      );
      uniforms.focus.value = T.MathUtils.damp(
        uniforms.focus.value,
        hover,
        8,
        dt,
      );
      cursor.lerp(target, 1 - Math.exp(-12 * dt));
      const phase = uniforms.time.value * 0.42;
      points.rotation.x = T.MathUtils.damp(
        points.rotation.x,
        x + 0.14 * Math.sin(phase),
        9,
        dt,
      );
      points.rotation.y = T.MathUtils.damp(
        points.rotation.y,
        y + 0.32 * Math.sin(phase * 0.83),
        9,
        dt,
      );
      points.rotation.z =
        -0.23 +
        0.1 * Math.sin(phase) +
        0.36 * Math.sin(Math.PI * uniforms.progress.value);
      render();
    });
  return {
    seek(value) {
      goal = value;
      if (still) {
        uniforms.progress.value = Math.round(value);
        render();
      }
    },
    dispose() {
      observer.disconnect();
      canvas.onpointerdown =
        canvas.onpointermove =
        canvas.onlostpointercapture =
        canvas.onpointerleave =
          null;
      renderer.setAnimationLoop(null);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
