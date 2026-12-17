import * as T from "./y2k-three/three.module.min.js";
const pi = Math.PI,
  tau = pi * 2,
  V = (...a) => new T.Vector3(...a),
  sin = Math.sin,
  cos = Math.cos;
const ease = (t) => {
  t = Math.min(1, Math.max(0, t));
  return t * t * (3 - 2 * t);
};
const chromeVertex = `
 varying vec3 p,n;varying vec2 vUv;
 void main(){p=(modelMatrix*vec4(position,1.)).xyz;n=normalize(mat3(modelMatrix)*normal);vUv=uv;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
export function studio(w, h, pt, poster, logo) {
  const renderer = new T.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  renderer.setSize(w, h);
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(30, w / h, 0.05, 400),
    clock = { value: 0 };
  const texture = (img) => {
    let tex = new T.Texture(img);
    tex.needsUpdate = true;
    tex.anisotropy = 4;
    return tex;
  };
  const art = texture(poster);
  function mat(c, level = 1, type = 0) {
    return new T.ShaderMaterial({
      uniforms: {
        clock,
        tint: { value: new T.Vector3(...c) },
        level: { value: level },
        mode: { value: type },
        art: { value: art },
      },
      vertexShader: chromeVertex,
      fragmentShader: `
varying vec3 p,n;varying vec2 vUv;uniform float level,mode,clock;uniform vec3 tint;uniform sampler2D art;
float band(float x,float w,float b){return 1.-smoothstep(w,w+b,abs(x));}
void main(){
vec3 N=normalize(n),V=normalize(cameraPosition-p),R=reflect(-V,N);float fres=pow(1.-abs(dot(N,V)),2.7);
float a=R.y+.27*R.x+.10*sin(R.x*7.+clock*1.8)+.06*cos(clock*1.9);
vec3 blush=vec3(1.,.76,.90),ice=vec3(.65,.84,1.);
vec3 steel=mix(vec3(.085,.073,.155),vec3(.88,.93,1.),smoothstep(-.42,.55,a));
steel=mix(steel,ice,.23*band(a+.33,.11,.12));
steel+=blush*(.68*band(a+.57,.071,.08)+.55*band(a-.09,.024,.06));
steel*=1.-.86*band(a-.32,.031,.05);
steel+=.8*band(a-.445,.014,.025)+.73*band(a+.14,.026,.01)+.98*band(R.x+.25*R.y-.49,.024,.06)+.48*fres;
float d=dot(N,normalize(vec3(-.55,.8,1.)));
vec3 c=tint*mix(vec3(.78+.26*d+.035*sin(p.x*4.+clock)+.078*sin(p.x*1.7+p.y*.6)),steel,level);
if(mode==1.){
 c+=vec3(.32,.42,.55)*fres+vec3(.24,.25,.28)*band(a-.3,.024,.13)+vec3(.16,.19,.25)*band(R.x-.33,.02,.16);
 c+=.025*(fract(sin(dot(floor(p.xy*95.),vec2(8.2,9.82)))*493.23)-.5);
}
if(mode==2.){
 vec2 uv=(vUv-.5)*2.;float r=length(uv);
 vec3 pic=texture2D(art,vec2(.5)+uv*vec2(.47)*(1.-.15*r*r)+R.xy*.04).rgb;
 c=vec3(.02,.013,.059)+mix(pic*vec3(.52,.36,.81),pic,smoothstep(2.4,3.9,clock))*(1.-smoothstep(.58,1.,r));
 c+=vec3(.27,.64,1.)*.48*band(r-.91,.008,.026)+vec3(.89,.21,.84)*.31*band(r-.78,.004,.023);
 c+=vec3(.36,.64,1.)*.34*band(uv.x+uv.y*.42+.48-.29*sin(clock*2.),.014,.19);
 c+=blush*.56*band(length(uv-vec2(-.33,.48))-.15,.028,.037);
}
gl_FragColor=vec4(c,1.);}`,
    });
  }
  function group(p, x = 0, y = 0, z = 0) {
    let g = new T.Group();
    p.add(g);
    g.position.set(x, y, z);
    return g;
  }
  function mesh(p, geo, m, x, y, z, l = 0) {
    const o = new T.Mesh(geo, m);
    p.add(o);
    o.position.set(x, y, z);
    o.layers.set(l);
    return o;
  }
  function plane(p, x, y, z, w, h, m, l = 0) {
    return mesh(p, new T.PlaneGeometry(w, h), m, x, y, z, l);
  }
  const geometries = new Map();
  // Rounded injection-moulded profiles, with a separate bevel around the rim.
  function box(p, x, y, z, w, h, d, r, m, b = 0.012, l = 0) {
    b = Math.min(b, d * 0.499, r * 0.85);
    r = Math.min(r, w * 0.499, h * 0.499);
    const key = [w, h, d, r, b].join("_");
    if (!geometries.has(key)) {
      const W = w / 2 - b,
        H = h / 2 - b,
        R = Math.max(0.0001, r - b),
        s = new T.Shape();
      s.moveTo(-W + R, -H);
      s.lineTo(W - R, -H);
      s.absarc(W - R, -H + R, R, -pi / 2, 0);
      s.lineTo(W, H - R);
      s.absarc(W - R, H - R, R, 0, pi / 2);
      s.lineTo(-W + R, H);
      s.absarc(-W + R, H - R, R, pi / 2, pi);
      s.lineTo(-W, -H + R);
      s.absarc(-W + R, -H + R, R, pi, 1.5 * pi);
      const geo = new T.ExtrudeGeometry(s, {
        depth: d - 2 * b,
        bevelEnabled: true,
        bevelSize: b,
        bevelThickness: b,
        bevelSegments: b > 0.022 ? 5 : 2,
        curveSegments: r > 0.16 ? 12 : 3,
      });
      geo.translate(0, 0, -d / 2 + b);
      geometries.set(key, geo);
    }
    return mesh(p, geometries.get(key), m, x, y, z, l);
  }
  function cyl(p, x, y, z, r, d, m, l = 0) {
    const g = new T.CylinderGeometry(r, r, d, r > 0.6 ? 144 : r > 0.1 ? 64 : 20);
    g.rotateX(pi / 2);
    return mesh(p, g, m, x, y, z, l);
  }
  function ring(p, x, y, z, r, th, m, l = 0) {
    return mesh(p, new T.TorusGeometry(r, th, 8, r > 0.5 ? 160 : r > 0.15 ? 64 : 26), m, x, y, z, l);
  }
  function tube(p, points, r, m, steps = 56) {
    return mesh(
      p,
      new T.TubeGeometry(new T.CatmullRomCurve3(points.map((a) => V(...a))), steps, r, 10, false),
      m,
      0,
      0,
      0,
    );
  }
  const silver = mat([1, 0.99, 1]),
    steel = mat([0.58, 0.63, 0.73]),
    night = mat([0.061, 0.048, 0.1], 0.34),
    inky = mat([0.08, 0.09, 0.17], 0.17),
    rose = mat([1, 0.28, 0.57], 0.31, 1),
    blush = mat([1, 0.68, 0.81], 0.18, 1),
    pink = mat([1, 0.43, 0.72], 0.95),
    violet = mat([0.52, 0.32, 0.84], 0.87),
    pearl = mat([0.96, 0.95, 1], 0.21, 1);
  function decal(p, x, y, z, width, height, draw) {
    const cv = document.createElement("canvas");
    cv.width = 1024;
    cv.height = Math.round((1024 * height) / width);
    let c = cv.getContext("2d");
    c.scale(1024 / width, 1024 / width);
    draw(c, width, height);
    let t = texture(cv);
    t.colorSpace = T.SRGBColorSpace;
    return plane(
      p,
      x,
      y,
      z,
      width,
      height,
      new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }),
    );
  }
  let root = group(scene),
    body = group(root),
    lens = group(body, 0.94, -0.13, 0.53);
  box(body, 0, 0, 0, 6.18, 3.8, 1.02, 0.62, silver, 0.17);
  box(body, 0, 0, -0.05, 6.21, 3.82, 0.11, 0.63, night, 0.025);
  box(body, 0, 0, 0.04, 6.24, 3.84, 0.14, 0.63, pink, 0.047);
  box(body, 0, 0, 0.36, 6.13, 3.75, 0.46, 0.61, blush, 0.16);
  box(body, 0, 0, 0.53, 5.97, 3.59, 0.165, 0.55, blush, 0.075);
  box(body, -2.66, -0.075, 0.623, 0.32, 2.64, 0.18, 0.16, silver, 0.079);
  box(body, -2.65, -0.075, 0.694, 0.22, 2.43, 0.068, 0.106, rose, 0.023);
  for (let i = -6; i <= 6; i++) box(body, -2.65, i * 0.132 - 0.07, 0.729, 0.176, 0.023, 0.024, 0.01, pink);
  for (let k = 0; k < 3; k++)
    for (let j = 0; j < 5; j++) cyl(body, -2.08 + j * 0.086, 1.32 - k * 0.088, 0.625, 0.022, 0.018, inky);
  box(body, -0.43, 1.42, 0.635, 1.5, 0.47, 0.087, 0.13, steel, 0.04);
  box(body, -0.43, 1.42, 0.687, 1.36, 0.349, 0.04, 0.082, pearl, 0.018);
  for (let j = 0; j < 23; j++) box(body, -1.047 + j * 0.056, 1.42, 0.714, 0.017, 0.26, 0.018, 0.008, silver);
  ring(body, 0.68, 1.45, 0.643, 0.117, 0.028, silver);
  cyl(body, 0.68, 1.45, 0.647, 0.104, 0.047, night);
  cyl(body, 0.68, 1.45, 0.678, 0.056, 0.02, rose);
  box(body, 1.95, 1.395, 0.621, 0.851, 0.47, 0.11, 0.109, silver, 0.048);
  box(body, 1.95, 1.395, 0.687, 0.67, 0.321, 0.054, 0.073, night, 0.018);
  box(body, 2, 1.4, 0.719, 0.355, 0.238, 0.021, 0.05, violet);
  let shutter = group(body, -1.89, 1.87, 0);
  for (let [r, y, m] of [
    [0.421, 0, night],
    [0.39, 0.06, silver],
    [0.344, 0.143, pink],
    [0.29, 0.176, pearl],
  ])
    cyl(shutter, 0, y, 0, r, 0.083, m).rotation.x = pi / 2;
  for (let i = 0; i < 2; i++) {
    let x = -0.81 + i * 0.427;
    cyl(body, x, 1.917, 0, 0.156, 0.084, silver).rotation.x = pi / 2;
  }
  decal(body, -1.58, 0.55, 0.623, 1.46, 0.46, (c, W, H) => c.drawImage(logo, 0, 0.016, W, 0.4));
  decal(body, -1.56, -1.26, 0.623, 1.56, 0.55, (c, W, H) => {
    c.fillStyle = "#482746";
    c.font = "italic 900 .35px Arial";
    c.fillText("CCD", 0.06, 0.32);
    c.font = "bold .129px Menlo";
    c.fillText("D I G I T A L", 0.08, 0.54);
  });
  for (let x of [-2.42, 2.42])
    for (let y of [-1.5, 1.5]) {
      cyl(body, x, y, 0.63, 0.059, 0.019, steel);
      box(body, x, y, 0.643, 0.09, 0.014, 0.012, 0.006, night).rotation.z = 0.5;
    }
  for (let [r, z, d, m] of [
    [1.57, 0.1, 0.094, rose],
    [1.52, 0.174, 0.135, silver],
    [1.446, 0.25, 0.11, inky],
    [1.39, 0.332, 0.183, pink],
    [1.354, 0.416, 0.074, silver],
    [1.285, 0.43, 0.086, night],
  ])
    cyl(lens, 0, 0, z, r, d, m);
  let barrel = group(lens);
  for (let [r, z, d, m] of [
    [1.23, 0.5, 0.23, silver],
    [1.2, 0.657, 0.119, steel],
    [1.17, 0.717, 0.15, silver],
    [1.09, 0.795, 0.08, night],
    [0.865, 0.84, 0.048, steel],
    [0.81, 0.862, 0.03, night],
    [0.746, 0.875, 0.04, violet],
    [0.72, 0.9, 0.03, night],
  ])
    cyl(barrel, 0, 0, z, r, d, m);
  for (let [r, z, a, m] of [
    [1.5, 0.246, 0.024, pearl],
    [1.407, 0.32, 0.018, rose],
    [1.343, 0.441, 0.012, pearl],
    [1.188, 0.71, 0.014, steel],
    [1.151, 0.79, 0.026, silver],
    [1.09, 0.836, 0.01, pearl],
    [0.8, 0.885, 0.014, pink],
    [0.679, 0.926, 0.019, steel],
  ])
    ring(barrel, 0, 0, z, r, a, m);
  for (let i = 0; i < 100; i++) {
    const a = (tau * i) / 100;
    box(barrel, cos(a) * 1.211, sin(a) * 1.211, 0.617, 0.031, 0.024, 0.082, 0.009, steel).rotation.z = a;
  }
  decal(barrel, 0, 0, 0.847, 2.15, 2.15, (c, W, H) => {
    c.translate(W / 2, H / 2);
    c.fillStyle = "#f0dcea";
    c.font = "bold .097px Menlo";
    c.textAlign = "center";
    for (let [str, r] of [
      ["C C D   •   O P T I C A L", 0],
      ["Z O O M   •   2 . 8   /   3 5", pi],
    ]) {
      [...str].forEach((ch, i) => {
        c.save();
        c.rotate(r + (i - (str.length - 1) * 0.5) * 0.081);
        c.fillText(ch, 0, -0.927);
        c.restore();
      });
    }
  });
  mesh(barrel, new T.CircleGeometry(0.665, 128), mat([1, 1, 1], 0, 2), 0, 0, 0.932);
  const strap = group(body, -3.03, 0.75, 0);
  ring(strap, 0, 0, 0, 0.194, 0.058, silver);
  tube(
    strap,
    [
      [0.03, 0.02, 0.01],
      [-0.56, 0.14, -0.04],
      [-0.9, -0.81, 0.15],
      [-0.8, -1.4, 0.08],
      [-0.46, -0.41, -0.07],
      [0, 0.05, 0.03],
    ],
    0.038,
    rose,
  );
  for (let j = 0; j < 8; j++) {
    mesh(
      strap,
      new T.SphereGeometry(0.118, 24, 18),
      [pink, pearl, silver, violet][j % 4],
      -0.85 - 0.11 * sin(j * 0.77),
      -1.4 - 0.208 * j,
      0.08,
    );
  }
  const heart = new T.Shape();
  heart.moveTo(0, -0.53);
  heart.bezierCurveTo(-1, 0.15, -0.44, 0.72, 0, 0.3);
  heart.bezierCurveTo(0.44, 0.72, 1, 0.15, 0, -0.53);
  let charm = mesh(
    strap,
    new T.ExtrudeGeometry(heart, {
      depth: 0.02,
      bevelSegments: 10,
      bevelSize: 0.109,
      bevelThickness: 0.17,
      curveSegments: 26,
    }),
    pink,
    -0.77,
    -3.4,
    0.07,
  );
  const orbit = group(scene);
  let gems = [];
  for (let i = 0; i < 3; i++) {
    let r = mesh(
      orbit,
      new T.TorusGeometry(5.71 + i * 0.38, i === 0 ? 0.042 : 0.017, 10, 220),
      i == 0 ? silver : pink,
      0,
      0,
      0,
    );
    r.rotation.x = 1.16 + i * 0.081;
    r.rotation.y = i * 0.078;
  }
  for (let i = 0; i < 21; i++) {
    let g = mesh(
      orbit,
      new T.SphereGeometry(0.054 + 0.133 * (0.5 + 0.5 * sin(48 * i)) ** 3, 28, 20),
      [silver, pink, pearl, violet][i % 4],
      0,
      0,
      0,
    );
    gems.push(g);
  }
  return (t, end = false) => {
    clock.value = t;
    const lift = ease((t - 0.05) / 1.55),
      push = ease((t - 2.42) / 1.57),
      q = pt ? 1.34 : 1.04;
    cam.position.set(0, 0, (13.02 + 1.79 * lift) * q);
    if (pt) cam.position.z *= 1.57;
    if (w === h) cam.position.z *= 1.34;
    const exit = ease((t - 3.36) / 0.64);
    let roll = 0.126 + 0.056 * sin(t * 2.2);
    body.rotation.set(
      0.16 - 0.22 * sin(t * 1.55),
      -0.65 + 0.77 * lift + 0.18 * sin(t * 1.61),
      roll * (1 - push),
      "ZYX",
    );
    body.position.set(0, 0.13 * sin(t * 2.5), 0);
    root.position.set(
      (pt ? 0.33 : w === h ? 0.31 : 2.34) * (1 - push) - 0.94 * push,
      (pt ? -1.35 : w === h ? -0.92 : 0.15) * (1 - push) + 0.13 * push,
      0,
    );
    body.rotation.y *= 1 - push;
    body.rotation.x *= 1 - push;
    barrel.position.z = 0.085 + 0.218 * ease((t - 0.49) / 0.49) + 0.12 * ease((t - 2.02) / 0.32);
    shutter.position.y = 1.87 - 0.11 * (ease((t - 2.34) / 0.16) - ease((t - 2.55) / 0.16));
    strap.rotation.z = -0.02 + 0.17 * sin(3.1 * t);
    charm.rotation.y = 0.52 * sin(3 * t);
    charm.rotation.z = 0.33 * cos(3 * t);
    cam.position.z = cam.position.z * (1 - push) + 3.3 * push + (0.25 - exit * 0.25) * push;
    orbit.position.copy(root.position);
    orbit.position.z = -7.61;
    orbit.rotation.z = 0.28 + 0.087 * sin(t * 1.2);
    if (end) {
      root.visible = false;
      cam.position.z = pt ? 21 : 15;
      orbit.position.set(0, 0.11, -2);
      orbit.rotation.x = -0.48;
      orbit.rotation.z = 0.12 + 0.055 * sin(t * 2);
      orbit.scale.setScalar((pt ? 1.55 : 1.32) * (1.135 - 0.135 * ease((t - 15.5) / 0.84)));
    } else {
      root.visible = true;
      orbit.rotation.x = 0;
      orbit.scale.setScalar(1);
    }
    gems.forEach((g, i) => {
      let a = i * 2.39 + t * 0.52,
        r = 5.71 + (i % 3) * 0.38,
        b = 1.16 + (i % 3) * 0.081;
      g.position.set(r * cos(a), r * sin(a) * cos(b), r * sin(a) * sin(b));
    });
    cam.lookAt(0, 0, 0);
    renderer.render(scene, cam);
    return renderer.domElement;
  };
}
