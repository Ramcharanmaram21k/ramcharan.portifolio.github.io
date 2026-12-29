import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

// View coordinates are measured in eclipse radii. Project a tilted disk
// through the sky and occult its far half behind the sphere.
const sky = `
varying vec2 v;
uniform vec2 aspect, pointer;
uniform float t, scroll;
float hash(vec2 p){
 vec3 p3=fract(p.xyx*vec3(.1031,.1030,.0973));
 p3+=dot(p3,p3.yzx+33.33);
 return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
 vec2 f=fract(p),i=floor(p); f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float cloud(vec2 p){
 float s=0.,w=.5;
 for(int i=0;i<5;i++){s+=w*noise(p);p=mat2(1.6,-1.3,1.3,1.6)*p+4.7;w*=.51;}
 return s;
}
void main(){
 vec2 p=(v*aspect-pointer*.043)/(1.+scroll*.6);
 float a=.32+.065*pointer.x+scroll*.46+.025*sin(t*.22);
 vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*p;
 float r=length(p), an=atan(p.y,p.x);
 float f=cloud(p*2.7-t*.021);
 float c=.013*f;
 float d=abs(r-1.);
 float rim=clamp(.48+.37*cos(an-1.95)+.2*cos(an*3.+.3)+.4*(f-.4),.04,1.);
 float glow=.41;
 float dust=cloud(p*vec2(6.,4.)+f+t*.036);
 c+=glow*rim*(.24+f*1.9)*exp(-d*2.3)*(.36+dust);
 c+=glow*rim*(.4+1.5*dust)*exp(-d*10.);
 c+=.84*rim*(exp(-d*58.)+exp(-d*220.)*2.);
 float edge=smoothstep(.991,1.,r);
 c=mix(f*.009+glow*.19*rim*pow(min(1.,r),12.),c,edge);
 float tilt=.255+.036*pointer.y+.052*sin(.15*t);
 float bend=.016*sin(q.x*2.1+t*.2);
 vec2 disk=vec2(q.x,(q.y+bend)/tilt);
 float radius=length(disk);
 float phi=atan(disk.y,disk.x);
 float u=radius+.012*noise(disk*5.+t*.1);
 float flow=cloud(vec2(u*24.,sin(phi-t*.09)*2.+t*.12));
 float lines=noise(vec2(radius*205.,cos(phi-t*.18)*5.+t*.11));
 float haze=cloud(vec2(u*5.,sin(phi+t*.09)*2.));
 float band=exp(-abs(u-1.57)*4.8);
 float mask=smoothstep(1.06,1.34,u)*(1.-smoothstep(2.,3.85,u));
 float energy=mask*(.12+pow(flow,2.)*3.+lines*.44)*(.19+1.24*band);
 energy+=mask*(.8*haze*haze+.36*lines)*exp(-abs(u-1.54)*13.);
 energy+=exp(-abs(radius-1.54)*165.)*.9+exp(-abs(radius-1.97)*190.)*.43;
 float visible=max(edge,1.-smoothstep(-.01,.01,q.y));
 // Keep the central type readable across portrait and landscape crops.
 float clear=smoothstep(.32,1.14,abs(p.x));
 visible*=mix(.15,1.,clear);
 visible*=1.-.56*(1.-smoothstep(.25,.68,abs(p.y)))*(1.-smoothstep(1.16,1.52,abs(p.x)));
 c+=visible*(glow*energy+.22*energy*energy*.46);
 c+=glow*.13*exp(-abs(q.y)*2.)*dust;
 c*=1.-.63*smoothstep(.95,2.95,r);
 c*=1.-.68*smoothstep(.68,1.,v.y);
 c+=(hash(gl_FragCoord.xy)-.5)*.044;
 gl_FragColor=vec4(vec3(c),1.);
}`;

export function mount(canvas, paused) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  const world = new T.Scene(),
    camera = new T.PerspectiveCamera(43, 1, 0.1, 100);
  camera.position.z = 6;
  const target = new T.Vector2(),
    pointer = new T.Vector2(),
    aspect = new T.Vector2();
  const uniforms = {
    aspect: { value: aspect },
    pointer: { value: pointer },
    t: { value: 0 },
    scroll: { value: 0 },
  };
  const plane = new T.Mesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader:
        "varying vec2 v; void main(){ v=position.xy; gl_Position=vec4(position.xy,1.,1.); }",
      fragmentShader: sky,
    }),
  );
  plane.renderOrder = -1;
  plane.frustumCulled = false;
  world.add(plane);
  const coords = [];
  for (let i = 0; i < 4800; i++)
    coords.push(
      (Math.random() - 0.5) * 17,
      (Math.random() - 0.5) * 9,
      Math.random() * 6 - 4,
    );
  const dust = new T.BufferGeometry();
  dust.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
  const stars = new T.Points(
    dust,
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms,
      vertexShader: `uniform float t; varying float brightness;
 void main(){vec4 p=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*p;float seed=fract(position.x*547.);
 gl_PointSize=clamp((seed*seed*13.)/(-p.z),1.,4.);
 brightness=(.28+.18*sin(t+position.x*40.))*seed;}`,
      fragmentShader: `varying float brightness;void main(){gl_FragColor=vec4(vec3(1.),brightness*(1.-smoothstep(.17,.5,length(gl_PointCoord-.5))));}`,
    }),
  );
  world.add(stars);
  let frame,
    visible = true,
    last = 0,
    elapsed = 0;
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, 1.5, Math.sqrt(2400000 / (w * h))),
    );
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    aspect.set(w, h).divideScalar(Math.min(h * 0.7, w * 1.06));
    draw();
  }
  function draw() {
    const scroll = paused.current
      ? 0
      : Math.min(1, window.scrollY / canvas.clientHeight);
    uniforms.scroll.value = scroll;
    uniforms.t.value = elapsed;
    pointer.lerp(target, 0.045);
    stars.rotation.z = elapsed * 0.009 + scroll * 0.35;
    stars.position.set(pointer.x * 0.16, pointer.y * 0.13, scroll * 1.45);
    renderer.render(world, camera);
  }
  function loop(now) {
    frame = requestAnimationFrame(loop);
    if (!visible || paused.current || now - last < 1000 / 45) return;
    elapsed += Math.min(0.05, (now - last) * 0.001);
    last = now;
    draw();
  }
  const move = (e) =>
    target.set(
      (e.clientX / innerWidth) * 2 - 1,
      1 - (e.clientY / innerHeight) * 2,
    );
  const observer = new IntersectionObserver(
    ([e]) => (visible = e.isIntersecting),
  );
  observer.observe(canvas);
  window.addEventListener("pointermove", move);
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  loop(0);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    ro.disconnect();
    window.removeEventListener("pointermove", move);
    dispose(world, renderer);
  };
}
function dispose(scene, renderer) {
  scene.traverse((o) => {
    o.geometry?.dispose();
    o.material?.dispose();
  });
  renderer.dispose();
}

// A single reusable studio for the six project models.
export function studio(canvas, paused) {
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(33, 1, 0.1, 50);
  cam.position.z = 8;
  const light = (color, x, y, z, intensity) => {
    const l = new T.DirectionalLight(color, intensity);
    l.position.set(x, y, z);
    scene.add(l);
  };
  light(0xffffff, 4, 6, 3, 3);
  light(0xaaaaaa, -5, 1, 0, 4);
  light(0xffffff, 1, -3, -5, 5);
  scene.add(new T.HemisphereLight(0xffffff, 0x272727, 1.4));
  const ink = new T.MeshStandardMaterial({
    color: 0x474747,
    metalness: 0.48,
    roughness: 0.31,
  });
  const silver = new T.MeshStandardMaterial({
    color: 0x999999,
    metalness: 0.46,
    roughness: 0.27,
  });
  const highlight = new T.MeshStandardMaterial({
    color: 0xeeeeee,
    emissive: 0x777777,
    roughness: 0.23,
  });
  const models = Array.from({ length: 6 }, () => new T.Group());
  scene.add(...models);
  function add(i, geo, mat, x = 0, y = 0, z = 0) {
    const mesh = new T.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    models[i].add(mesh);
    return mesh;
  }
  const plate = new RoundedBoxGeometry(2.35, 0.18, 2.35, 3, 0.07);
  for (let i = -4; i <= 4; i++) {
    add(0, plate, i === 1 ? highlight : ink, 0, i * 0.27).rotation.y = i * 0.11;
    add(4, plate, i === -2 ? highlight : silver, i * 0.115, i * 0.18).rotation.y =
      i * 0.18;
  }
  for (let i = 0; i < 17; i++) {
    const ring = add(
      1,
      new T.TorusGeometry(1.49, 0.056, 12, 96),
      i % 4 ? ink : highlight,
    );
    ring.rotation.y = i * 0.184;
    ring.rotation.x = 0.4 * Math.sin(i * 0.33);
  }
  const sphere = new T.SphereGeometry(0.175, 24, 16);
  const corners = new T.IcosahedronGeometry(1.52, 0);
  add(2, new T.SphereGeometry(0.56, 48, 32), highlight);
  const positions = corners.attributes.position,
    seen = new Set();
  for (let i = 0; i < positions.count; i++) {
    const p = new T.Vector3().fromBufferAttribute(positions, i);
    if (seen.has(p.toArray().join())) continue;
    seen.add(p.toArray().join());
    add(2, sphere, ink, ...p.toArray());
    add(
      2,
      new T.CylinderGeometry(0.022, 0.022, p.length(), 8),
      ink,
      ...p.clone().multiplyScalar(0.5).toArray(),
    ).quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), p.normalize());
  }
  const edges = new T.LineSegments(
    new T.EdgesGeometry(corners),
    new T.LineBasicMaterial({ color: 0x888888 }),
  );
  models[2].add(edges);
  corners.dispose();
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16;
    add(
      3,
      new RoundedBoxGeometry(0.11, 1.15, 0.75, 2, 0.03),
      i < 6 ? highlight : ink,
      Math.sin(a) * 1.21,
      Math.cos(a) * 1.21,
    ).rotation.set(0, 0, -a);
  }
  for (let x = -2; x <= 2; x++)
    for (let z = -2; z <= 2; z++) {
      const h = 1.55 + 0.53 * Math.sin(x + 0.5 * z) + 0.4 * Math.cos(z);
      add(
        5,
        new RoundedBoxGeometry(0.43, h, 0.43, 2, 0.035),
        x === z ? highlight : ink,
        x * 0.5,
        h * 0.5 - 1,
        z * 0.5,
      );
    }
  let active = 0,
    frame,
    t = 0,
    last = 0,
    on = false,
    drag = 0,
    down = false,
    angle = 0;
  function render() {
    const m = models[active];
    m.rotation.set(
      0.48 + 0.18 * Math.sin(t * 0.7),
      t * 0.32 + angle + 0.5,
      -0.21,
    );
    renderer.render(scene, cam);
  }
  function show(n) {
    active = n;
    models.forEach((m, i) => (m.visible = i === n));
    render();
  }
  const ro = new ResizeObserver(() => {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.position.z = 8 / Math.min(1, cam.aspect);
    cam.updateProjectionMatrix();
    render();
  });
  const io = new IntersectionObserver(([e]) => (on = e.isIntersecting));
  ro.observe(canvas);
  io.observe(canvas);
  canvas.onpointerdown = (e) => {
    down = true;
    drag = e.clientX;
    canvas.setPointerCapture(e.pointerId);
  };
  canvas.onlostpointercapture = () => (down = false);
  canvas.onpointermove = (e) => {
    if (down) {
      angle += (e.clientX - drag) * 0.014;
      drag = e.clientX;
      render();
    }
  };
  function loop(now) {
    frame = requestAnimationFrame(loop);
    if (!on || paused.current || down || now - last < 30) return;
    t += Math.min(0.05, (now - last) * 0.001);
    last = now;
    render();
  }
  show(0);
  loop(0);
  return {
    show,
    dispose() {
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(frame);
      dispose(scene, renderer);
    },
  };
}
