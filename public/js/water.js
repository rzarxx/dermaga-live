/* Shader pemandangan: langit berawan yang disinari matahari, pegunungan berlapis, dan air dengan pantulan */
(function () {
  const DS = window.DS;
  const vert = `in vec2 aPosition; in vec2 aUV; out vec2 vUV;
  uniform mat3 uProjectionMatrix; uniform mat3 uWorldTransformMatrix; uniform mat3 uTransformMatrix;
  void main(){ mat3 m = uProjectionMatrix*uWorldTransformMatrix*uTransformMatrix; gl_Position=vec4((m*vec3(aPosition,1.0)).xy,0.0,1.0); vUV=aUV; }`;
  const noise = `
  float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
  float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*f*(f*(f*6.0-15.0)+10.0); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  const mat2 R=mat2(0.8,0.6,-0.6,0.8);
  float fbm(vec2 p){ float a=0.5,s=0.0; for(int i=0;i<5;i++){ s+=a*n(p); p=R*p*2.03+7.1; a*=0.5; } return s; }
  float fbm3(vec2 p){ float a=0.55,s=0.0; for(int i=0;i<3;i++){ s+=a*n(p); p=R*p*2.1+3.7; a*=0.48; } return s; }`;
  const quad = (w, h) => new PIXI.MeshGeometry({ positions: new Float32Array([0, 0, w, 0, w, h, 0, h]), uvs: new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), indices: new Uint32Array([0, 1, 2, 0, 2, 3]) });
  const f = v => ({ value: v, type: 'f32' });
  function mesh(w, h, frag, uni, tex = {}) { const u = {}; for (const k in uni) u[k] = f(uni[k]); const shader = PIXI.Shader.from({ gl: { vertex: vert, fragment: frag }, resources: Object.assign({ alam: u }, tex) }); const m = new PIXI.Mesh({ geometry: quad(w, h), shader }); m.u = shader.resources.alam.uniforms; return m; }

  /* ---- langit ---- */
  const sky = `precision highp float; in vec2 vUV; out vec4 finalColor;
  uniform float uTime; uniform float uStorm; uniform float uDusk; uniform float uSunX; uniform float uSunY; uniform float uFlash;` + noise + `
  vec3 ramp(float y,vec3 a,vec3 b,vec3 c,vec3 d){ return y<0.45?mix(a,b,y/0.45):y<0.78?mix(b,c,(y-0.45)/0.33):mix(c,d,(y-0.78)/0.22); }
  void main(){
    float y=vUV.y; vec2 p=vec2(vUV.x*1.8,y); vec2 s=vec2(uSunX*1.8,uSunY);
    vec3 gold=ramp(y,vec3(0.20,0.13,0.40),vec3(0.62,0.27,0.46),vec3(0.97,0.50,0.30),vec3(1.0,0.78,0.44));
    vec3 dusk=ramp(y,vec3(0.055,0.055,0.18),vec3(0.18,0.12,0.36),vec3(0.52,0.25,0.44),vec3(0.95,0.52,0.38));
    vec3 col=mix(gold,dusk,uDusk);
    float ds=distance(p,s); float sunK=(1.0-uStorm*0.95)*(1.0-uDusk*0.45);
    col+=vec3(1.0,0.55,0.22)*exp(-ds*2.6)*0.55*sunK; col+=vec3(1.0,0.8,0.45)*exp(-ds*9.0)*0.55*sunK;
    // bintang
    vec2 sg=floor(vUV*vec2(150.0,90.0)); float st=step(0.9925,h(sg)); vec2 sf=fract(vUV*vec2(150.0,90.0))-0.5; col+=vec3(0.95,0.93,1.0)*st*smoothstep(0.32,0.0,length(sf))*(0.55+0.45*sin(uTime*2.0+h(sg+3.0)*40.0))*smoothstep(0.35,0.95,uDusk)*smoothstep(0.62,0.1,y);
    // awan: lapisan datar yang menjauh ke cakrawala
    vec3 lit=mix(vec3(1.0,0.72,0.46),vec3(0.92,0.46,0.47),uDusk), shd=mix(vec3(0.42,0.22,0.44),vec3(0.13,0.10,0.28),uDusk);
    lit=mix(lit,vec3(0.36,0.42,0.55),uStorm); shd=mix(shd,vec3(0.055,0.075,0.15),uStorm);
    col=mix(col,ramp(y,vec3(0.05,0.07,0.15),vec3(0.10,0.14,0.25),vec3(0.21,0.27,0.39),vec3(0.42,0.49,0.58)),uStorm*0.96);
    for(int i=0;i<2;i++){
      float fi=float(i), hh=1.12-y+fi*0.05; vec2 q=vec2((vUV.x-0.5)/hh*(1.25+fi*0.5)+fi*9.0,1.0/hh*(1.55+fi*0.5));
      q.x+=uTime*(0.010+0.006*fi)*(1.0+uStorm*5.0); q.y+=uTime*0.003;
      vec2 warp=vec2(fbm3(q*1.1),fbm3(q*1.1+5.2)); float d=fbm(q*vec2(1.0,1.5)+warp*0.55);
      float cov=mix(0.475+0.03*fi,0.33,uStorm); float a=smoothstep(cov,cov+0.15,d);
      vec2 dir=normalize(vec2(uSunX-vUV.x,(uSunY-y)*0.7)+1e-4); float d2=fbm(q*vec2(1.0,1.5)+warp*0.55+dir*0.16);
      float li=clamp((d-d2)*5.0+0.44,0.0,1.0); li=mix(li,1.0,smoothstep(0.9,0.0,a)*0.55); float near=exp(-ds*1.5);
      vec3 cc=mix(shd,lit,li*(0.55+0.6*near)); cc+=vec3(1.0,0.62,0.28)*pow(li,3.0)*near*0.75*sunK; cc=mix(cc,col,smoothstep(0.72,1.0,y)*0.65);
      col=mix(col,cc,a*(0.94-0.28*fi)*smoothstep(1.02,0.86,y));
    }
    // piringan matahari
    float disc=smoothstep(0.112,0.106,ds); col=mix(col,mix(vec3(1.0,0.95,0.74),vec3(1.0,0.66,0.36),uDusk),disc*(1.0-uStorm)*0.96);
    col+=vec3(0.55,0.62,0.85)*uFlash*(0.25+0.5*fbm3(p*3.0)); finalColor=vec4(col,1.0);
  }`;
  DS.makeSky = (w, h) => mesh(w, h, sky, { uTime: 0, uStorm: 0, uDusk: 0, uSunX: .52, uSunY: .8, uFlash: 0 });

  /* ---- pegunungan: dilukis sekali per lapis, lalu diwarnai cuaca ---- */
  const mount = `precision highp float; in vec2 vUV; out vec4 finalColor; uniform float uL;` + noise + `
  float ridge(vec2 p){ float a=0.5,s=0.0; for(int i=0;i<5;i++){ s+=a*(1.0-abs(n(p)*2.0-1.0)); p=R*p*2.05+4.0; a*=0.5; } return s; }
  float cone(float x,float c,float top,float w){ float d=abs(x-c); float k=top*exp(-d/w*1.75)*(1.0+0.35*exp(-d*d/(w*w*0.5))); return k; }
  float H(float x){ float X=x*1.8;
    if(uL<0.5) return 0.21+0.17*n(vec2(X*2.3,3.0))+0.10*(ridge(vec2(X*3.0,1.0))-0.5);
    if(uL<1.5){ float k=0.60*exp(-pow(abs(X-1.25)/0.25,0.92)*1.05); k=min(k,0.515+0.010*sin(X*120.0)); float b=0.86*exp(-pow(abs(X-0.42)/0.29,0.90)*1.1); b=min(b,0.75+0.012*sin(X*90.0)); return max(k,b)+0.055*ridge(vec2(X*4.0,8.0))-0.02; }
    if(uL<2.5) return 0.06+0.13*ridge(vec2(X*1.7,21.0))+0.10*n(vec2(X*4.0,2.0));
    return 0.025+0.085*n(vec2(X*1.9,33.0))+0.03*n(vec2(X*16.0,4.0))+0.022*n(vec2(X*48.0,9.0))+0.05*smoothstep(0.42,0.0,x)+0.06*smoothstep(0.8,1.0,x); }
  void main(){ float x=vUV.x,y=1.0-vUV.y; float hh=H(x), a=smoothstep(0.0,0.0045,hh-y); if(a<=0.0){ finalColor=vec4(0.0); return; }
    float dep=hh-y; vec2 p=vec2(x*1.8,y);
    // lereng: gerigi yang mengalir turun
    float e=0.012; float g1=ridge(vec2(p.x*9.0+p.y*1.4,p.y*4.0+uL*7.0)), g2=ridge(vec2((p.x+e)*9.0+p.y*1.4,p.y*4.0+uL*7.0)); float sl=clamp((g1-g2)*5.0,-1.0,1.0);
    float side=(H(x-0.012)-H(x+0.012))*22.0; float lig=clamp(0.42+sl*0.55+clamp(side,-1.0,1.0)*(uL<1.5?0.42:0.12)*sign(1.0),0.0,1.0);
    vec3 dk,lt,hz; if(uL<0.5){dk=vec3(0.72,0.40,0.47);lt=vec3(0.95,0.60,0.48);hz=vec3(1.0,0.74,0.52);} else if(uL<1.5){dk=vec3(0.36,0.20,0.40);lt=vec3(0.88,0.46,0.42);hz=vec3(0.97,0.62,0.48);} else if(uL<2.5){dk=vec3(0.23,0.13,0.32);lt=vec3(0.55,0.27,0.38);hz=vec3(0.80,0.45,0.45);} else {dk=vec3(0.10,0.07,0.17);lt=vec3(0.28,0.15,0.24);hz=vec3(0.46,0.25,0.33);}
    vec3 c=mix(dk,lt,lig); if(uL>2.5){ float t=fbm(p*vec2(70.0,60.0)); c=mix(c*0.75,c*1.25,t); }
    c=mix(c,hz,smoothstep(0.42,0.0,y)*(uL<2.5?0.85:0.35)); c+=vec3(1.0,0.62,0.32)*smoothstep(0.016,0.0,dep)*(uL<2.5?0.38:0.24);
    finalColor=vec4(c*a,a); }`;
  DS.makeMount = (w, h, l) => mesh(w, h, mount, { uL: l });

  /* ---- air ---- */
  const water = `precision highp float; in vec2 vUV; out vec4 finalColor;
  uniform sampler2D uRefl; uniform sampler2D uDock; uniform float uTime; uniform float uStorm; uniform float uDusk; uniform float uSunX; uniform float uFlash; uniform float uSun; uniform float uDockY; uniform float uDockH; uniform float uDockOn; uniform float uFine;` + noise + `
  float wave(vec2 p,float t){ float s=n(p*vec2(0.55,1.0)+vec2(t*0.30,-t*0.42))*0.50; s+=n(R*p*vec2(1.25,1.9)+vec2(-t*0.42,-t*0.55))*0.27; s+=n(p*vec2(2.9,4.1)+vec2(t*0.62,-t*0.80))*0.15; if(uFine>0.5) s+=n(R*p*vec2(6.1,8.2)+vec2(-t*0.9,-t*1.1))*0.08; return s; }
  void main(){
    float d=vUV.y,x=vUV.x,t=uTime*(1.0+uStorm*0.9); float z=1.0/(d*0.80+0.055);
    vec2 p=vec2((x-0.5)*z*4.4+30.0,-log(d+0.05)*9.0-d*13.0); float amp=(1.0+uStorm*1.5); float far=smoothstep(0.0,0.16,d);
    float e=0.055; float w0=wave(p,t),wx=wave(p+vec2(e,0.0),t),wy=wave(p+vec2(0.0,e),t); vec2 g=vec2(w0-wx,w0-wy)/e*amp; g*=mix(0.30,0.85,far);
    // pantulan langit: memanjang ke bawah seperti air sungguhan
    float ry=1.0-d*1.55+g.y*(0.03+0.11*d); float rx=x+g.x*(0.012+0.035*d);
    vec3 refl=texture(uRefl,vec2(clamp(rx,0.003,0.997),clamp(ry,0.02,0.985))).rgb;
    float fres=clamp(0.30+0.66*pow(1.0-d,2.6)+g.y*0.34,0.05,0.97);
    vec3 shallow=mix(vec3(0.10,0.29,0.36),vec3(0.07,0.13,0.29),uDusk),deep=mix(vec3(0.035,0.10,0.20),vec3(0.020,0.035,0.12),uDusk); shallow=mix(shallow,vec3(0.09,0.17,0.23),uStorm);deep=mix(deep,vec3(0.02,0.04,0.09),uStorm);
    vec3 body=mix(shallow,deep,smoothstep(0.0,0.85,d)); body+=shallow*clamp(g.y*0.9+0.1,0.0,1.0)*0.55;
    vec3 c=mix(body,refl*vec3(0.94,0.90,0.96),fres);
    // jalur matahari: pecahan cahaya di puncak riak
    float pw=0.030+0.17*d; float path=exp(-pow((x+g.x*0.05-uSunX)/pw,2.0)); float sp=smoothstep(0.30,0.95,g.y*0.85+w0*0.62+path*0.34); c+=vec3(1.0,0.72,0.36)*path*sp*uSun*(1.35-0.95*d); c+=vec3(0.42,0.18,0.06)*path*uSun*(1.0-d)*0.5;
    // kilau halus
    float sk=smoothstep(0.80,1.12,g.y*0.9+n(p*vec2(5.0,8.0)+t)*0.62); c+=mix(vec3(1.0,0.70,0.52),vec3(0.6,0.62,0.95),uDusk)*sk*0.20*(1.0-uStorm*0.5)*far;
    // jaring cahaya di air dangkal bagian bawah
    float ca=pow(1.0-abs(n(p*1.7+vec2(t*0.2,t*0.13))-n(p*1.7+vec2(-t*0.17,t*0.21)+4.0)),14.0); c+=shallow*ca*smoothstep(0.45,1.0,d)*0.42*(1.0-uStorm);
    // pantulan dermaga terdepan
    if(uDockOn>0.5){ float py=d*1320.0+600.0; float my=(uDockY-(py-uDockY)*0.92+g.y*13.0-(uDockY-uDockH))/uDockH; float mx=x+g.x*0.016; if(py>uDockY-6.0&&my>0.0&&my<1.0){ vec4 k=texture(uDock,vec2(clamp(mx,0.0,1.0),my)); float fd=smoothstep(0.0,0.55,my); c=mix(c,k.rgb*vec3(0.72,0.70,0.86)+c*(1.0-k.a)*0.0,k.a*0.50*fd*smoothstep(-6.0,10.0,py-uDockY)); } }
    // buih badai
    float fo=smoothstep(0.62,0.80,w0+g.y*0.10)*smoothstep(0.45,0.75,n(p*vec2(4.0,7.0)-t)); c=mix(c,vec3(0.80,0.87,0.93),fo*uStorm*0.72*far);
    c+=vec3(0.45,0.52,0.68)*uFlash*(0.28+0.5*clamp(g.y,0.0,1.0));
    float hz=smoothstep(0.030,0.0,d); c=mix(c,mix(mix(vec3(1.0,0.76,0.50),vec3(0.86,0.50,0.46),uDusk),vec3(0.46,0.53,0.62),uStorm),hz*0.62);
    c*=1.0-0.30*smoothstep(0.55,1.0,d); finalColor=vec4(c,1.0);
  }`;
  DS.makeWater = function (refl, dock, yDock, hDock) { const m = mesh(DS.W, DS.H - DS.HZ + DS.CAM, water.replace('1320.0+600.0', (DS.H - DS.HZ + DS.CAM).toFixed(1) + '+' + DS.HZ.toFixed(1)), { uTime: 0, uStorm: 0, uDusk: 0, uSunX: .52, uFlash: 0, uSun: 1, uDockY: yDock, uDockH: hDock, uDockOn: 1, uFine: 1 }, { uRefl: refl.source, uDock: dock.source }); m.y = DS.HZ; return m; };
})();
