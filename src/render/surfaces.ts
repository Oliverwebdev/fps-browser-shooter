import * as THREE from 'three';
/** Oberflaechen in hoher Aufloesung. Die Grafikkarte rechnet sie beim Start, deshalb kosten sie weder Download noch spuerbare Zeit. */
export interface Surf { map: THREE.Texture; normal: THREE.Texture; orm: THREE.Texture; scale: number; bump: number }
const N = `precision highp float; varying vec2 vUv; uniform float uSize;
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p,float per){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);vec2 q=mod(i,per),r=mod(i+1.,per);return mix(mix(h2(q),h2(vec2(r.x,q.y)),f.x),mix(h2(vec2(q.x,r.y)),h2(r),f.x),f.y);}
float fbm(vec2 u,float c){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*vn(u*c+float(i)*7.31*0.,c);c*=2.;a*=.5;}return s;}
float ridge(vec2 u,float c){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*(1.-abs(vn(u*c,c)*2.-1.));c*=2.;a*=.5;}return s;}
vec2 cell(vec2 u,float c){vec2 p=u*c,i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),q=mod(i+g,c);vec2 o=vec2(h2(q),h2(q+17.3));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return vec2(a,b);}
`;
/** Jede Funktion liefert Hoehe (x), Helligkeit (y), Rauheit (z), Metall (w). */
const KIND: Record<string, string> = {
  concrete: `vec4 surf(vec2 u){ // Sichtbeton: Schalungsbretter mit Holzmaserung, Luftporen, Risse, Wasserlaeufer
    float row=floor(u.y*8.),fy=fract(u.y*8.); float off=h2(vec2(row,3.)); float seam=smoothstep(.0,.035,fy)*smoothstep(1.,.965,fy); float col=fract(u.x*2.+off); float butt=smoothstep(0.,.008,col)*smoothstep(1.,.992,col);
    float grain=fbm(vec2(u.x,u.y*1.)+vec2(0.,h2(vec2(row,9.))),8.)*.35+vn(vec2(u.x*16.,u.y*256.),256.)*.3+vn(vec2(u.x*32.,u.y*512.),512.)*.2; float big=fbm(u,3.),fine=fbm(u,64.);
    vec2 c=cell(u,46.); float pore=(1.-smoothstep(.04,.13,c.x))*step(.86,h2(floor(u*46.))); vec2 c2=cell(u,120.); pore=max(pore,(1.-smoothstep(.05,.15,c2.x))*step(.6,h2(floor(u*120.)))*.45);
    float cr=1.-smoothstep(0.,.012,abs(ridge(u,2.)-.93))*1.; cr*=smoothstep(.5,.62,big);
    vec2 t=fract(u*vec2(2.,2.)+vec2(.25,.31))-.5; float hole=(1.-smoothstep(.028,.034,length(t))); float rim=(1.-smoothstep(.035,.05,length(t)))-hole;
    float h=.6+big*.12+grain*.16+fine*.1+row*0.+h2(vec2(row,1.))*.06; h*=mix(.75,1.,seam*butt); h-=pore*.28+cr*.35+hole*.55-rim*.06;
    float drip=pow(vn(vec2(u.x*22.,u.y*2.),22.),3.)*smoothstep(.2,.9,vn(vec2(u.x*6.,1.5),6.)); float lime=smoothstep(.62,.8,fbm(u+.37,5.));
    float v=.60+(big-.5)*.24+(grain-.4)*.14+(fine-.5)*.16+h2(vec2(row,5.))*.05; v*=mix(.72,1.,seam*butt)*(1.-pore*.45-cr*.55)*(1.-hole*.75); v-=drip*.26; v+=lime*.07;
    return vec4(h,v,.86-drip*.3+pore*.08,0.);}`,
  floor: `vec4 surf(vec2 u){ // Geschliffener Betonboden: Platten, Schleifspuren, Kiesel im Schliff, Pfuetzenraender
    vec2 g=fract(u*2.); float joint=smoothstep(0.,.006,g.x)*smoothstep(1.,.994,g.x)*smoothstep(0.,.006,g.y)*smoothstep(1.,.994,g.y); vec2 id=floor(u*2.); float big=fbm(u,4.),fine=fbm(u,90.); vec2 c=cell(u,70.); float st=(1.-smoothstep(.26,.34,c.x))*step(.45,h2(floor(u*70.)+3.));
    float sc=smoothstep(.8,.95,vn(vec2(u.x*3.+u.y*2.,u.y*3.)*8.,24.)*vn(vec2(u.x*260.,u.y*60.),260.)*1.6)*.4; float cr=(1.-smoothstep(0.,.010,abs(ridge(u+.21,3.)-.92)))*smoothstep(.52,.66,fbm(u+.5,3.)); float wet=smoothstep(.55,.7,fbm(u+.13,3.));
    float h=.6+big*.08+fine*.07-cr*.4+st*.02; h*=mix(.6,1.,joint); float v=.50+(big-.5)*.3+(fine-.5)*.16+st*(h2(floor(u*70.))-.5)*.24+h2(id)*.05-sc*.12; v*=mix(.5,1.,joint)*(1.-cr*.5); v*=mix(1.,.62,wet);
    return vec4(h*mix(1.,.985,wet),v,mix(.74-st*.1,.2,wet)+sc*.1,0.);}`,
  metal: `vec4 surf(vec2 u){ // Lackierter Stahl: Orangenhaut, Kratzer bis aufs Blech, Rost an den Abplatzern
    float big=fbm(u,4.),fine=fbm(u,60.),ch=fbm(u+.3,9.)*.7+fbm(u+.7,40.)*.3; float ch2=fbm(u+.6,22.)*.62+fbm(u+.2,90.)*.38; float gate=smoothstep(.5,.66,fbm(u+.45,4.)); float chip=smoothstep(.705,.72,ch2+gate*.075); float rust=smoothstep(.675,.72,ch2+gate*.075)*(1.-chip*.5); float s1=smoothstep(.93,.985,vn(vec2(u.x*6.+u.y*90.,u.y*7.-u.x*3.)*1.,512.)); float run=pow(vn(vec2(u.x*40.,u.y*2.),40.),4.)*smoothstep(.45,.7,fbm(u+.1,5.));
    float h=.6+vn(u*190.,190.)*.03+big*.05-chip*.12+rust*fine*.12-s1*.05; float v=.66+(big-.5)*.2+(fine-.5)*.08; v=mix(v,.40+fine*.2,rust); v=mix(v,.50,chip*.6); v-=run*.12; v+=s1*.14;
    return vec4(h,v,mix(.46+big*.16,.88,rust)-s1*.1,chip*.75+s1*.4);}`,
  putz: `vec4 surf(vec2 u){ // Kalkputz: Kellenschwuenge, Sandkorn, feine Haarrisse
    float big=fbm(u,3.),mid=fbm(u+.31,14.),g=vn(u*420.,420.),g2=vn(u*230.+3.,230.); float sw=abs(sin((u.x*2.+sin(u.y*6.283*2.)*.12+big*.5)*6.283*3.)); float tro=smoothstep(.86,1.,sw)*smoothstep(.45,.65,mid); float cr=(1.-smoothstep(0.,.006,abs(ridge(u+.17,3.)-.94)))*smoothstep(.55,.66,fbm(u+.7,3.)); float pit=smoothstep(.93,.97,g2)*.5;
    float h=.6+big*.10+mid*.09+g*.055+tro*.05-cr*.22-pit*.10; float v=.88+(big-.5)*.14+(mid-.5)*.10+(g-.5)*.05-cr*.30-pit*.12; return vec4(h,v,.86+(mid-.5)*.08,0.);}`,
  terrazzo: `vec4 surf(vec2 u){ // Terrazzo: grosse und kleine Steinsplitter im geschliffenen Grund, Messingfugen alle 85 cm
    vec2 g=fract(u*4.); float jd=min(min(g.x,1.-g.x),min(g.y,1.-g.y)); float jo=1.-smoothstep(.0045,.0065,jd); vec2 a=cell(u,96.),b=cell(u+.37,210.); float ha=h2(floor(u*96.)+1.),hb=h2(floor(u*210.)+5.); float A=step(.10,a.y-a.x)*step(.34,ha),Bm=step(.12,b.y-b.x)*step(.45,hb)*(1.-A); float big=fbm(u,3.),wear=smoothstep(.45,.7,fbm(u+.6,3.)); float v=.42+(vn(u*300.,300.)-.5)*.05; v=mix(v,.40+ha*.26,A); v=mix(v,.40+hb*.18,Bm); v*=.90+big*.18; v=mix(v,.62,jo); float cr=(1.-smoothstep(0.,.005,abs(ridge(u+.4,2.)-.94)))*smoothstep(.56,.66,big); v*=1.-cr*.6; return vec4(.6+A*.008+Bm*.005-jo*.02-cr*.25,v,.54-wear*.14+A*-.04+(1.-A)*.02+cr*.2,jo*.9);}`,
  glasur: `vec4 surf(vec2 u){ // Glasierte Fliesen 15 x 15 cm im Verband, wellige Glasur, Fugen, wenige Spruenge und Ausbrueche
    vec2 q=u*16.; vec2 id=floor(q),f=fract(q); float h0=h2(id+1.),h1=h2(id+7.); vec2 e=min(f,1.-f); float d=min(e.x,e.y); float jo=1.-smoothstep(.010,.022,d); float ro=smoothstep(.012,.075,d); float big=fbm(u,3.),wv=vn(u*vec2(37.,41.)+h0*0.,41.*1.); float cr=(1.-smoothstep(0.,.010,abs(ridge(u+.23,6.)-.90)))*step(.90,h1)*(1.-jo); float ch=smoothstep(.62,.66,fbm(u+.4,26.)+(1.-ro)*.16)*step(.72,h0)*(1.-jo); float dirt=smoothstep(.45,.75,fbm(u+.6,5.))*(1.-smoothstep(.02,.16,d));
    float h=.6+ro*.05+(wv-.5)*.02-jo*.06-cr*.05-ch*.09+(h0-.5)*.012; float v=.90+(h0-.5)*.10+(big-.5)*.08; v=mix(v,.50+vn(u*300.,300.)*.10,jo); v=mix(v,.62,ch); v*=1.-cr*.5-dirt*.22; return vec4(h,v,mix(mix(.17+(h1-.5)*.06+dirt*.2,.83,jo),.8,ch),0.);}`,
  linol: `vec4 surf(vec2 u){ // Linoleum: marmoriert, geschweisste Bahnen, stumpfe Kratzer, polierte Laufspur
    float w=fbm(u+vec2(fbm(u,4.),fbm(u+.5,4.))*.09,9.),big=fbm(u,3.),g=vn(u*260.,260.); float x=fract(u.x*2.); float se=1.-smoothstep(.0,.004,min(x,1.-x)); float sc=smoothstep(.955,.99,vn(vec2(u.x*7.+u.y*60.,u.y*5.-u.x*4.),512.)); float di=smoothstep(.965,.985,vn(u*40.+9.,40.))*.6; float v=.60+(w-.5)*.42+(g-.5)*.05+sc*.07-di*.18; v=mix(v,.34,se); return vec4(.6+g*.008-se*.03-sc*.012-di*.03,v,.41+(big-.5)*.18+sc*.12,0.);}`,
  lack: `vec4 surf(vec2 u){ // Einbrennlack: ruhige Flaeche mit feiner Orangenhaut, wenige echte Schadstellen
    float big=fbm(u,3.),pe=vn(u*150.,150.)*.6+vn(u*75.,75.)*.4,c2=fbm(u+.6,26.)*.6+fbm(u+.2,80.)*.4,ga=smoothstep(.60,.74,fbm(u+.45,4.)); float chip=smoothstep(.665,.68,c2+ga*.07),rim=smoothstep(.64,.665,c2+ga*.07)*(1.-chip); float s1=smoothstep(.965,.99,vn(vec2(u.x*5.+u.y*70.,u.y*6.-u.x*3.),512.)); float v=.86+(big-.5)*.10-chip*.42+s1*.10-rim*.12; return vec4(.6+pe*.022-chip*.10+rim*.02-s1*.03,v,mix(.36+(big-.5)*.10,.80,chip)-s1*.06,s1*.3);}`,
  blank: `vec4 surf(vec2 u){ // Blankes, benutztes Metall: gerichtete Buerstung, Flecken, matte Fingerfelder
    float b=vn(vec2(u.x*14.,u.y*500.),500.),big=fbm(u,4.),sp=fbm(u+.2,30.); float ox=smoothstep(.58,.76,sp)*.38; float v=.80+(b-.5)*.10-ox*.34+(big-.5)*.14; return vec4(.6+b*.02-ox*.015,v,.27+ox*.42+big*.10,1.-ox*.45);}`,
  wolle: `vec4 surf(vec2 u){ // Tuch: Koeper mit Flusen und Gebrauchsglanz
    float tw=sin((u.x+u.y)*6.28318*110.)*.5+.5,th=vn(u*vec2(220.,60.),220.),big=fbm(u,4.),fl=smoothstep(.8,.95,vn(u*120.+7.,120.)); float v=.80+(tw-.5)*.10+(th-.5)*.14+(big-.5)*.30+fl*.12; return vec4(.6+tw*.05+th*.05+fl*.03,v,.92-(big-.5)*.12,0.);}`,
  leder: `vec4 surf(vec2 u){ vec2 c=cell(u,70.); float cr=smoothstep(.02,.16,c.y-c.x),big=fbm(u,5.); float wr=smoothstep(.72,.9,ridge(u*vec2(1.,1.)+.3,5.)); float v=.74+(big-.5)*.4+wr*.22; return vec4(.6+cr*.05-wr*.06,v*(.8+cr*.2),.46+wr*.2+(1.-cr)*.15,0.);}`,
  wood: `vec4 surf(vec2 u){ float row=floor(u.x*6.),f=fract(u.x*6.); float seam=smoothstep(0.,.03,f)*smoothstep(1.,.97,f); vec2 q=vec2(u.x,u.y+h2(vec2(row,2.))); float w=fbm(vec2(q.x*1.,q.y*.25)+vec2(0.),6.); float ring=fract((q.x*10.+w*3.2+h2(vec2(row,7.))*4.)); float gr=vn(vec2(q.x*256.,q.y*12.),256.); float h=.6+gr*.14+ring*.05; h*=mix(.55,1.,seam); float v=.5+(gr-.5)*.26+(ring-.5)*.2+h2(vec2(row,4.))*.16+(fbm(u,20.)-.5)*.14; return vec4(h,v*mix(.35,1.,seam),.72+gr*.12,0.);}`,
};
const VS = 'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function gpuSurfaces(R: THREE.WebGLRenderer, size: number): Record<string, Surf> {
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), sc = new THREE.Scene(), cam = new THREE.Camera(); sc.add(quad); const out: Record<string, Surf> = {}, an = Math.min(16, R.capabilities.getMaxAnisotropy()), tm = R.toneMapping; R.toneMapping = THREE.NoToneMapping;
  /* Teurer Teil einmal je Stoff, dann drei billige gemeinsame Ableitungen. Windows uebersetzt lange Shader sehr langsam. */
  const mk = (fs: string) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: { uSize: { value: size }, t: { value: null } }, depthTest: false }), D = 'precision highp float; varying vec2 vUv; uniform sampler2D t; uniform float uSize; void main(){', mMap = mk(D + 'gl_FragColor=vec4(vec3(clamp(texture2D(t,vUv).y,0.,1.)),1.);}'), mOrm = mk(D + 'vec4 s=texture2D(t,vUv);gl_FragColor=vec4(1.,clamp(s.z,.05,1.),clamp(s.w,0.,1.),1.);}'), mNor = mk(D + 'float e=1./uSize;float a=texture2D(t,vUv-vec2(e,0.)).x-texture2D(t,vUv+vec2(e,0.)).x,b=texture2D(t,vUv-vec2(0.,e)).x-texture2D(t,vUv+vec2(0.,e)).x;vec3 n=normalize(vec3(a*7.,b*7.,1.));gl_FragColor=vec4(n*.5+.5,1.);}');
  const raw = new THREE.WebGLRenderTarget(size, size, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });
  const go = (m: THREE.ShaderMaterial) => { const t = new THREE.WebGLRenderTarget(size, size, { type: THREE.UnsignedByteType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, depthBuffer: false, anisotropy: an }); m.uniforms.t!.value = raw.texture; quad.material = m; R.setRenderTarget(t); R.render(sc, cam); return t.texture; };
  const set: Record<string, [number, number]> = { concrete: [3.2, 1], floor: [3.4, 0.7], metal: [1.6, 0.8], wood: [1.5, 1], putz: [2.6, 0.75], terrazzo: [3.4, 0.45], lack: [1.3, 0.7], glasur: [2.4, 0.8], linol: [3.0, 0.4], blank: [0.5, 0.6], wolle: [0.55, 1], leder: [0.4, 1] };
  for (const k of Object.keys(KIND)) { const m = mk(N + KIND[k]! + 'void main(){gl_FragColor=surf(vUv);}'); quad.material = m; R.setRenderTarget(raw); R.render(sc, cam); m.dispose(); out[k] = { map: go(mMap), orm: go(mOrm), normal: go(mNor), scale: set[k]![0], bump: set[k]![1] }; }
  raw.dispose(); for (const m of [mMap, mOrm, mNor]) m.dispose();
  R.setRenderTarget(null); R.toneMapping = tm; return out;
}
/** Blutspritzer: vier Formen in einem Bild. */
export function bloodAtlas(): THREE.Texture {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d')!; let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let q = 0; q < 4; q++) { const ox = (q % 2) * 512 + 256, oy = (q >> 1) * 512 + 256; g.save(); g.beginPath(); g.rect(ox - 254, oy - 254, 508, 508); g.clip(); g.translate(ox, oy);
    const blob = (x: number, y: number, R: number, a: number) => { g.fillStyle = `rgba(${70 + r() * 34},${4 + r() * 6},${4 + r() * 5},${a})`; g.beginPath(); for (let i = 0; i <= 22; i++) { const t = (i / 22) * 6.283, k = R * (0.78 + 0.34 * Math.sin(t * 3 + R) * r() + r() * 0.2); g.lineTo(x + Math.cos(t) * k, y + Math.sin(t) * k); } g.fill(); };
    if (q < 3) { blob(0, 0, 62 - q * 12, 0.94); for (let i = 0; i < 16; i++) { const a = r() * 6.283, d = 20 + r() * 60; blob(Math.cos(a) * d, Math.sin(a) * d, 12 + r() * 26, 0.9); } for (let i = 0; i < 130; i++) { const a = q === 1 ? (r() - 0.5) * 1.5 + 1.57 : r() * 6.283, d = 50 + r() * r() * 190, z = (1.5 + r() * 9) * (1 - d / 330), sx = 1 + r() * 2.6; g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(a); g.scale(sx, 1); blob(0, 0, z, 0.88); g.restore(); } if (q !== 0) for (let i = 0; i < 7; i++) { const x = (r() - 0.5) * 120, l = 60 + r() * 150; const gr = g.createLinearGradient(0, 0, 0, l); gr.addColorStop(0, 'rgba(84,7,7,.92)'); gr.addColorStop(1, 'rgba(60,4,4,.55)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - 4, 0); g.quadraticCurveTo(x - 2, l * 0.7, x - 3.4, l); g.arc(x, l, 3.8, 3.14, 0, true); g.quadraticCurveTo(x + 2, l * 0.7, x + 4, 0); g.fill(); } }
    else { for (let i = 0; i < 26; i++) { const a = r() * 6.283, d = r() * 95; blob(Math.cos(a) * d, Math.sin(a) * d * 0.92, 60 + r() * 50, 0.8); } const gr = g.createRadialGradient(0, 0, 20, 0, 0, 190); gr.addColorStop(0, 'rgba(30,1,1,.7)'); gr.addColorStop(1, 'rgba(60,4,4,0)'); g.fillStyle = gr; g.globalCompositeOperation = 'source-atop'; g.fillRect(-250, -250, 500, 500); }
    g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
