/* Sombreadores GLSL (WebGL1) del motor. uGfs mapea la celda fina al bloque GFS de 27 km. */
export const VS_CIELO = `attribute vec2 aP; varying vec2 vU; void main(){ vU = aP*0.5+0.5; gl_Position = vec4(aP,0.999,1.0); }`;

export const FS_CIELO = `precision highp float; varying vec2 vU;
uniform vec3 uTop, uMid, uHor; uniform float uEst, uT, uAsp; uniform vec2 uLuna; uniform float uLunaA; uniform vec3 uSolC; uniform vec2 uSol; uniform float uSolA;
float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
void main(){
  float y = vU.y;
  vec3 c = mix(uHor, uMid, smoothstep(0.0,0.45,y)); c = mix(c, uTop, smoothstep(0.35,1.0,y));
  vec2 q = vec2(vU.x*uAsp, vU.y);
  vec2 g = floor(q*190.0); float r = h21(g); vec2 o = fract(q*190.0)-0.5 - (vec2(h21(g+3.1),h21(g+7.7))-0.5)*0.6;
  float s = smoothstep(0.08,0.0,length(o)) * step(0.965,r) * (0.55+0.45*sin(uT*2.0+r*90.0));
  c += vec3(0.85,0.9,1.0) * s * uEst * smoothstep(0.25,0.6,y);
  vec2 lq = vec2((vU.x-uLuna.x)*uAsp, vU.y-uLuna.y); float dl = length(lq);
  c += vec3(0.80,0.86,1.0) * (smoothstep(0.016,0.012,dl)*0.8 + 0.12*exp(-dl*14.0)) * uLunaA;
  vec2 sq = vec2((vU.x-uSol.x)*uAsp, vU.y-uSol.y); float ds = length(sq);
  c += uSolC * (0.55*exp(-ds*5.0) + 0.25*exp(-ds*1.6)) * uSolA;
  gl_FragColor = vec4(c,1.0);
}`;

export const VS_REL = `attribute vec2 aXZ; attribute float aH, aHg;
uniform mat4 uMVP; uniform float uRes; uniform vec2 uHua; uniform float uFr; uniform vec2 uCen; uniform float uT;
varying vec3 vP; varying float vG; varying float vHm;
void main(){
  float d = length(aXZ-uHua);
  float g = smoothstep(uRes-1.2, uRes, d);
  float y = mix(aH, aHg, g);
  float b = (uRes > 0.0 && uRes < 40.0) ? exp(-pow((d-uRes+0.6)/0.55,2.0))*0.10 : 0.0;
  float dc = length(aXZ-uCen); float b2 = uFr > 0.0 ? exp(-pow((dc-uFr)/0.5,2.0))*0.16 : 0.0;
  y += b + b2;
  vP = vec3(aXZ.x, y, aXZ.y); vG = g; vHm = mix(aH, aHg, g);
  gl_Position = uMVP * vec4(vP,1.0);
}`;

export const FS_REL = `#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform sampler2D uSat, uNor, uDat, uDatG, uNoc;
uniform vec2 uXM; uniform vec4 uMap; uniform vec2 uTex; uniform vec4 uGfs;
uniform vec3 uLuzD, uLuz, uAmb, uNiebla, uOjo; uniform float uDia, uDens;
uniform float uModoA, uModoB, uFr, uOp, uIso, uYm, uCurvas, uMalla27, uRev, uT, uMarco, uAgri, uHover;
uniform float uVer; // vista del mapa: 0 satelital, 1 mixta, 2 datos (se interpola entre modos)
uniform vec2 uCen, uHua, uCur;
varying vec3 vP; varying float vG; varying float vHm;
float h21(vec2 p){ p = fract(p*vec2(123.34,456.21)); p += dot(p,p+45.32); return fract(p.x*p.y); }
vec3 rampaT(float t){
  vec3 a = vec3(0.24,0.10,0.48), b = vec3(0.16,0.42,0.86), c = vec3(0.55,0.86,0.96), d = vec3(0.98,0.93,0.62), e = vec3(0.98,0.55,0.22), f = vec3(0.82,0.16,0.20);
  float x = clamp((t+14.0)/36.0,0.0,1.0)*5.0;
  if (x<1.0) return mix(a,b,x); if (x<2.0) return mix(b,c,x-1.0); if (x<3.0) return mix(c,d,x-2.0); if (x<4.0) return mix(d,e,x-3.0); return mix(e,f,x-4.0);
}
vec4 capa(float m, vec4 D, vec4 N, float hm){
  float T = D.r*50.0-20.0;
  if (m < 0.5) return vec4(0.0);
  if (m < 1.5) return vec4(rampaT(T), 1.0);
  if (m < 2.5) { vec3 c = mix(vec3(0.95,0.80,0.52), vec3(0.10,0.42,0.80), smoothstep(0.2,0.98,D.g)); return vec4(c, 0.95); }
  if (m < 3.5) { float k = clamp(D.b,0.0,1.0); return vec4(mix(vec3(0.30,0.85,0.75), vec3(0.98,0.38,0.62), k), 0.25+0.75*smoothstep(0.08,0.7,k)); }
  if (m < 4.5) {
    float tm = N.r*50.0-20.0; float a = smoothstep(1.5,-0.5,tm) * N.b;
    vec3 bl = mix(vec3(0.38,0.66,0.98), vec3(0.62,0.86,1.0), smoothstep(0.0,-3.0,tm));
    vec3 ng = mix(vec3(0.42,0.20,0.62), vec3(0.24,0.07,0.38), smoothstep(-1.0,-4.0,tm));
    vec3 c = N.g > 0.75 ? ng : bl; if (tm > 0.0) c = vec3(0.45,0.62,0.85);
    return vec4(c, a*(tm>0.0?0.22:0.85));
  }
  if (m < 5.5) {
    float s = D.a; vec3 c = s < 0.25 ? vec3(0.20,0.75,0.42) : (s < 0.75 ? vec3(0.98,0.70,0.15) : vec3(0.92,0.22,0.22));
    return vec4(c, smoothstep(uIso-60.0, uIso+60.0, hm));
  }
  if (m < 6.5) {
    // altura del terreno (m): valle verde, ladera amarilla, puna ocre, roca marrón, nevado violeta
    vec3 a = vec3(0.12,0.42,0.23), b = vec3(0.56,0.75,0.29), c = vec3(0.88,0.72,0.35), d = vec3(0.66,0.39,0.23), e = vec3(0.48,0.25,0.63);
    float x = hm;
    vec3 k = x < 2800.0 ? mix(a, b, clamp((x-2000.0)/800.0,0.0,1.0)) : x < 3800.0 ? mix(b, c, (x-2800.0)/1000.0) : x < 4500.0 ? mix(c, d, (x-3800.0)/700.0) : mix(d, e, clamp((x-4500.0)/700.0,0.0,1.0));
    return vec4(k, 0.95);
  }
  return vec4(0.0);
}
void main(){
  vec2 uv = vec2((vP.x+uXM.x)/(2.0*uXM.x), (vP.z+uXM.y)/(2.0*uXM.y));
  float hm = vHm/uYm;
  float dh = length(vP.xz-uHua);
  if (uRev < 60.0) { float n = h21(floor(vP.xz*9.0)); if (dh > uRev + n*0.9) discard; }
  vec4 nt = texture2D(uNor, uv); vec3 nf = normalize(nt.xyz*2.0-1.0);
  vec3 nd = normalize(cross(dFdx(vP), dFdy(vP)));
  vec3 n = normalize(mix(nf, nd, vG*0.85));
  vec3 sat = texture2D(uSat, uv).rgb; sat = pow(sat, vec3(1.08));
  vec3 pmed = vec3(0.0);
  float lum = dot(sat, vec3(0.3,0.59,0.11));
  float ndl = max(dot(n, uLuzD), 0.0);
  vec3 dia = sat * (uAmb*1.6 + uLuz*(0.35+0.75*ndl));
  float nieve = smoothstep(0.55,0.8,lum) * smoothstep(4300.0,5000.0,hm);
  vec3 noc = vec3(lum)*vec3(0.55,0.68,1.0) * (0.10 + 0.55*ndl) * uLuz*1.4 + vec3(0.55,0.68,0.95)*nieve*0.30*(0.4+ndl);
  vec3 col = mix(noc, dia, uDia);
  vec2 cf = vec2(vP.x*uMap.x+uMap.y, vP.z*uMap.z+uMap.w);
  float dentro = step(-0.5,cf.x)*step(cf.x,uTex.x-0.5)*step(-0.5,cf.y)*step(cf.y,uTex.y-0.5);
  vec2 du = vec2((cf.x+0.5)/uTex.x, (cf.y+0.5)/uTex.y);
  vec4 D = mix(texture2D(uDat,du), texture2D(uDatG,du), vG); vec4 N = texture2D(uNoc,du);
  float dc = length(vP.xz-uCen);
  float m = (uFr > 0.0 && dc > uFr) ? uModoA : uModoB;
  vec4 L = capa(m, D, N, hm) * dentro;
  // vista del mapa: kCap apaga la capa (satelital), kDat cambia la imagen por relieve gris (datos)
  float kCap = clamp(uVer, 0.0, 1.0), kDat = clamp(uVer-1.0, 0.0, 1.0);
  float op = uOp * L.a * kCap;
  vec3 sobre = mix(L.rgb*(0.30+0.7*(0.35+0.65*ndl)), L.rgb*(0.55+0.45*ndl)*vec3(1.0), uDia);
  // donde la imagen es muy clara (nieve), se oscurece la base bajo la capa y la capa pesa más,
  // para que los colores de los datos no se pierdan en el blanco (no cambia la vista satelital: op = 0)
  float claro = smoothstep(0.45, 0.85, dot(col, vec3(0.3,0.59,0.11)));
  vec3 base = col * mix(1.0, 0.4, claro * min(op*1.6, 1.0));
  float opM = clamp(op * (1.0 + 0.7*claro), 0.0, 1.0);
  vec3 tinte = mix(base*0.45 + sobre*0.7, base*(0.30+L.rgb*0.9) + sobre*0.32, 0.5);
  vec3 mixta = mix(col, mix(base*0.35 + L.rgb*0.9, tinte, uDia), opM);
  if (kDat > 0.0) {
    // relieve neutro con sombreado por la normal (de día cálido claro, de noche gris azulado de luna)
    float hs = 0.18 + 0.80*ndl;
    vec3 grisD = vec3(0.70,0.69,0.66) * (uAmb + uLuz*hs);
    vec3 grisN = vec3(0.50,0.56,0.68) * (0.12 + 0.60*ndl) * uLuz*1.4;
    vec3 gris = mix(grisN, grisD, uDia);
    // capa con color pleno, sombreada lo justo para que se lea la forma del cerro
    vec3 pleno = L.rgb * mix(0.45+0.65*ndl, 0.40+0.72*ndl, uDia);
    vec3 datos = mix(gris, pleno, clamp(L.a*0.95, 0.0, 1.0));
    col = mix(mixta, datos, kDat);
  } else col = mixta;
  if (uFr > 0.0) { float e = exp(-pow((dc-uFr)/0.12,2.0)); col += mix(vec3(0.35,0.95,1.0), vec3(0.15,0.45,0.9), uDia) * e * 0.9 * kCap; }
  float wi = max(fwidth(hm)*1.2, 8.0); float iso = (1.0 - smoothstep(0.0, wi, abs(hm-uIso))) * dentro * uCurvas * kCap;
  vec3 isoC = mix(mix(vec3(0.55,0.97,1.0), vec3(0.98,0.98,1.0), uDia), vec3(0.08,0.30,0.62), kDat*uDia);
  col = mix(col, isoC, iso * step(4.5, max(uModoB, 0.0)) * step(uModoB, 5.5) * mix(0.9, 0.75, uDia));
  float cl = abs(fract(hm/250.0 + 0.5) - 0.5) * 250.0; float w = fwidth(hm)*1.1;
  float curva = 1.0 - smoothstep(0.0, w+1.0, cl);
  col = mix(col, mix(col+vec3(0.10,0.22,0.30), col*0.82, uDia), curva * 0.30 * uCurvas * (1.0-vG));
  vec2 gb = vec2(cf.x*uGfs.x + uGfs.y, cf.y*uGfs.z + uGfs.w); vec2 gg = abs(fract(gb)-0.5); float wb = fwidth(gb.x)*1.4;
  float lin = 1.0 - smoothstep(0.5-wb*1.5, 0.5, max(gg.x, gg.y));
  col = mix(col, mix(vec3(1.0,0.66,0.22), vec3(0.95,0.45,0.10), uDia), lin * uMalla27 * dentro * 0.85);
  float bx = min(min(cf.x+0.5, uTex.x-0.5-cf.x), min(cf.y+0.5, uTex.y-0.5-cf.y));
  float marco = exp(-pow(bx/0.18,2.0)) * uMarco * 0.6;
  col = mix(col*mix(0.40,0.62,uDia), col, max(dentro, 0.0));
  col += mix(vec3(0.25,0.75,0.95)*0.55, vec3(0.20,0.25,0.30)*-0.25, uDia) * marco;
  float dcur = length(vP.xz-uCur); col += vec3(0.4,0.95,1.0) * exp(-pow((dcur-0.32)/0.025,2.0)) * uHover * 0.9;
  if (uRev < 60.0) { float eg = exp(-pow((dh-uRev)/0.25,2.0)); col += vec3(0.4,0.9,1.0)*eg*1.2; }
  float dist = length(vP-uOjo); float fo = 1.0 - exp(-dist*uDens);
  col = mix(col, uNiebla, clamp(fo,0.0,1.0));
  gl_FragColor = vec4(col,1.0);
}`;

export const VS_LIN = `attribute vec3 aP; attribute vec4 aC; uniform mat4 uMVP; varying vec4 vC; void main(){ vC = aC; gl_Position = uMVP*vec4(aP,1.0); }`;

export const FS_LIN = `precision mediump float; varying vec4 vC; void main(){ gl_FragColor = vC; }`;

export const VS_PUN = `attribute vec3 aP; attribute vec4 aC; attribute float aS; uniform mat4 uMVP; uniform float uPx; varying vec4 vC; void main(){ vC = aC; gl_Position = uMVP*vec4(aP,1.0); gl_PointSize = aS*uPx/max(gl_Position.w,0.3); }`;

export const FS_PUN = `precision mediump float; varying vec4 vC; void main(){ vec2 d = gl_PointCoord-0.5; float r = length(d); float a = exp(-r*r*18.0) + 0.6*exp(-r*r*120.0); gl_FragColor = vec4(vC.rgb, vC.a*a); }`;

export const VS_SOL = `attribute vec3 aP; attribute vec3 aN; attribute vec4 aC; uniform mat4 uMVP; varying vec3 vN; varying vec4 vC; void main(){ vN = aN; vC = aC; gl_Position = uMVP*vec4(aP,1.0); }`;

export const FS_SOL = `precision mediump float; uniform vec3 uLuzD, uLuz, uAmb; varying vec3 vN; varying vec4 vC; void main(){ float d = max(dot(normalize(vN), uLuzD),0.0); gl_FragColor = vec4(vC.rgb*(uAmb*1.8+uLuz*(0.35+0.7*d)), vC.a); }`;

