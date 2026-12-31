'use strict';
// 실사풍 화면(WebGL2)과 땅 파기. WebGL2 가 없으면 도트 화면으로 그린다.
const cut = new Uint8Array(N), crack = new Uint8Array(N); // 갓 파낸 면, 돌에 간 금
const slabs = [], puffs = [], wounds = new Map();
let shade = null;
const isReal = () => !!shade;

// ---------- 땅 파기 ----------
// 셰이더의 돌 조각 나누기와 같은 식이라 금이 간 모양 그대로 떨어져 나온다
const SLAB = 8;
function hash2(x, y, s) { let h = (Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1442695041)) >>> 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
function slabAt(x, y) {
  const a = Math.floor(x / SLAB), b = Math.floor(y / SLAB); let best = 1e9, id = 0;
  for (let j = b - 1; j <= b + 1; j++) for (let i = a - 1; i <= a + 1; i++) {
    const dx = (i + .15 + hash2(i, j, 1) * .7) * SLAB - x - .5, dy = ((j + .15 + hash2(i, j, 2) * .7) * SLAB - y - .5) * 1.3, d = dx * dx + dy * dy;
    if (d < best) { best = d; id = (j + 4) * 256 + i + 4; }
  }
  return id;
}
function slabCells(id) {
  const a = (id & 255) - 4, b = (id >> 8) - 4, o = [];
  for (let y = Math.max(4, (b - 1) * SLAB); y < Math.min(H - 4, (b + 2) * SLAB); y++) for (let x = Math.max(4, (a - 1) * SLAB); x < Math.min(W - 4, (a + 2) * SLAB); x++) if (m[y * W + x] === STONE && slabAt(x, y) === id) o.push(y * W + x);
  return o;
}
function wound(i, vx, vy) {
  const id = slabAt(i % W, i / W | 0); let q = wounds.get(id);
  if (!q) wounds.set(id, q = { hit: 0, need: Math.max(3, slabCells(id).length * .85) });
  q.hit++; const cells = slabCells(id), k = Math.min(255, q.hit / q.need * 255) | 0;
  if (q.hit < q.need) { for (const j of cells) crack[j] = k; tell('crack', id, k); return; }
  wounds.delete(id); if (!cells.length) return;
  let cx = 0, cy = 0; for (const j of cells) { cx += j % W; cy += j / W | 0; } cx /= cells.length; cy /= cells.length;
  const s = { x: cx, y: cy, vx: vx * .5 + (R() - .5) * .8, vy: vy * .3 - .5, a: 0, va: (R() - .5) * .16, t: 0, cells: cells.map(j => [j % W - cx, (j / W | 0) - cy, sh[j]]) }; slabs.push(s); tell('slab', id, s.vx, s.vy, s.va);
  for (const j of cells) { put(j, EMPTY); crack[j] = 0; bruise(j, 2, 255); if (R() < .12) toss(j % W, j / W | 0, (R() - .5) * 2, -R() * 1.5, STONE, true); }
  puff(cx, cy, 9, .5); sfx.block(); P.shake = Math.max(P.shake, 2.4);
}
function bruise(i, r, v) { const X = i % W, Y = i / W | 0; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 1 && X + x > 0 && X + x < W && Y + y > 0 && Y + y < H) { const j = i + y * W + x; if (cut[j] < v) cut[j] = v; } }
function puff(x, y, r, a) { tell('puff', x | 0, y | 0, r | 0, a); if (puffs.length < 60) puffs.push({ x, y, r, a, vx: (R() - .5) * .3, vy: -.08 - R() * .12, t: 0 }); }
// 랜스 끝의 둥근 모양대로 바깥 면부터 깎는다. 흙은 부스러지고 돌은 금이 간 뒤 덩어리로 빠진다
function bore(gx, gy, ax, ay, left) {
  let got = 0, hard = 0; const face = [], x0 = Math.max(4, gx - 24 | 0), x1 = Math.min(W - 5, gx + 24 | 0), y0 = Math.max(4, gy - 24 | 0), y1 = Math.min(H - 5, gy + 24 | 0);
  for (let Y = y0; Y <= y1; Y++) for (let X = x0; X <= x1; X++) {
    const c = m[Y * W + X]; if (c === EMPTY || c === BEDROCK || isGas(c) || isLiquid(c)) continue;
    const dx = X - gx, dy = Y - gy, al = dx * ax + dy * ay; if (al < 1) continue;
    const u = clamp(al, 0, 7.5), wide = 8.2 + Math.sin(X * .43 + Y * .19) * .7 + Math.sin(Y * .57 - X * .23) * .7; if (Math.hypot(dx - ax * u, dy - ay * u) > wide) continue;
    const i = Y * W + X, bare = !SOLID[m[i - 1]] || !SOLID[m[i + 1]] || !SOLID[m[i - W]] || !SOLID[m[i + W]];
    if (c === STONE || c === BRICK || c === ICE) { if (al < 15) hard += .35; } if (bare || !SOLID[c]) face.push(i);
  }
  for (let k = face.length - 1; k > 0; k--) { const j = rnd(k + 1), t = face[k]; face[k] = face[j]; face[j] = t; }
  let grind = 0;
  for (const i of face) {
    if (left <= 0) break; const c = m[i], X = i % W, Y = i / W | 0; if (c === EMPTY || R() > HARD(c) * (c === STONE ? 2.3 : 1.35)) continue;
    if (c === STONE) { if (grind++ < 9) { wound(i, -ax, -ay); got++; left--; if (R() < .16) toss(X, Y, -ax * 2 + (R() - .5) * 3, -ay * 2 + (R() - .5) * 3, FIRE, true); if (R() < .3) toss(X, Y, -ax + (R() - .5) * 2, -ay + (R() - .5) * 2 - .5, STONE, true); } continue; }
    const ore = c === GEM || c === GOLD, soil = c === DIRT && R() < .1;
    if (ore || soil || R() < .4) toss(X, Y, -ax * (.6 + R() * 2) + (R() - .5) * 2, -ay * (.6 + R() * 2) + (R() - .5) * 2 - .5, soil ? SAND : c, !ore && !soil);
    if (c === POWDER && R() < .02) booms.push(i); put(i, EMPTY); bruise(i, 2, 255); got++; left--;
  }
  if (got && tick % 5 === 0) puff(gx + ax * 12, gy + ay * 12, 7, .34);
  if (hard > 6 && !got) { for (let k = 0; k < 3; k++) toss(gx + ax * 13, gy + ay * 13, -ax * 3 + (R() - .5) * 4, -ay * 3 + (R() - .5) * 4, FIRE, true); if (tick % 12 === 0) { P.vx -= ax * .6; P.vy -= ay * .5; } }
  return [got, Math.round(hard)];
}
function stepReal() {
  for (let k = slabs.length - 1; k >= 0; k--) {
    const s = slabs[k]; s.vy = Math.min(4, s.vy + .14); s.a += s.va; const nx = s.x + s.vx, ny = s.y + s.vy; s.t++;
    if (nx < 5 || nx > W - 5 || ny > H - 5 || SOLID[m[(ny + 2 | 0) * W + (nx | 0)]] && s.t > 3) {
      for (const [x, y] of s.cells) if (R() < .5) toss(s.x + x * .7, s.y + y * .7 - 1, (R() - .5) * 2.4, -R() * 1.8, STONE, R() > .08); puff(s.x, s.y, 8, .4); sfx.bite(); slabs[k] = slabs[slabs.length - 1]; slabs.pop();
    } else { s.x = nx; s.y = ny; }
  }
  for (let k = puffs.length - 1; k >= 0; k--) { const p = puffs[k]; p.x += p.vx; p.y += p.vy; p.r += .12; if (++p.t > 70) { puffs[k] = puffs[puffs.length - 1]; puffs.pop(); } }
}
function clearReal() { cut.fill(0); crack.fill(0); slabs.length = puffs.length = 0; wounds.clear(); }

// ---------- 셰이더 ----------
const VS = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0,1);}`;
const HEAD = `#version 300 es
precision highp float;precision highp int;precision highp sampler2DArray;
float h2(ivec2 p,int s){uint h=uint(p.x)*374761393u^uint(p.y)*668265263u^uint(s)*1442695041u;h=(h^h>>13)*1274126177u;return float(h^h>>16)/4294967296.;}
float vn(vec2 p,int per,int s){vec2 f=fract(p);ivec2 i=ivec2(floor(p));f=f*f*(3.-2.*f);ivec2 a=((i%per)+per)%per,b=(a+1)%per;return mix(mix(h2(a,s),h2(ivec2(b.x,a.y),s),f.x),mix(h2(ivec2(a.x,b.y),s),h2(b,s),f.x),f.y);}
`;
// 재질 네 장: 흙, 돌, 벽돌, 나무 (rgb 색, a 높이)
const BAKE = HEAD + `uniform int uKind;uniform vec3 uTint;out vec4 o;
float fbm(vec2 p,int s){return vn(p/32.,8,s)*.4+vn(p/16.,16,s+1)*.27+vn(p/8.,32,s+2)*.17+vn(p/4.,64,s+3)*.1+vn(p/2.,128,s+4)*.06;}
vec4 peb(vec2 p,float z,int per,float keep,int s){vec2 q=p/z;ivec2 b=ivec2(floor(q));vec4 r=vec4(0);for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){ivec2 c=b+ivec2(i,j),w=((c%per)+per)%per;if(h2(w,s)>keep)continue;vec2 d=q-vec2(c)-.25-.5*vec2(h2(w,s+1),h2(w,s+2));float a=h2(w,s+3)*3.;d=mat2(cos(a),-sin(a),sin(a),cos(a))*d;d.y*=1.5;float R=.2+.24*h2(w,s+4),k=1.-dot(d,d)/(R*R)-(vn(p*1.5,384,s+6)-.5)*.35;if(k>r.x)r=vec4(k,h2(w,s+5),0,1);}return r;}
void main(){vec2 p=gl_FragCoord.xy/3.;float f=fbm(p,10),g=vn(p*1.5,384,30),g2=vn(p*3.,768,31);vec3 c;float h;
if(uKind==10){float s=vn(vec2(p.x/64.,p.y/8.+vn(p/16.,16,40)*1.5),32,41);c=mix(vec3(.15,.12,.095),vec3(.37,.295,.215),clamp(f*1.5-.25,0.,1.));c=mix(c,vec3(.30,.27,.22),smoothstep(.55,.8,s)*.5);c*=.72+.56*g2*.6+.3*g;h=f*.5+g*.16+g2*.1;
vec4 a=peb(p,8.,32,.34,50),b=peb(p,4.,64,.4,60);if(b.x>0.){c=mix(vec3(.30,.26,.22),vec3(.46,.42,.36),b.y)*(.8+.3*g);h=max(h,.35+.3*sqrt(b.x));}else c*=1.-.0;if(a.x>0.){c=mix(vec3(.27,.28,.29),vec3(.52,.47,.40),a.y)*(.75+.35*g+.15*g2);h=.4+.55*sqrt(a.x);}else if(a.x>-.35&&a.w>0.)c*=.6;}
else if(uKind==11){float r=1.-abs(vn(p/16.,16,70)*2.-1.),r2=1.-abs(vn(p/8.,32,71)*2.-1.);c=mix(vec3(.21,.235,.25),vec3(.44,.46,.45),f*1.2-.1);c*=.8+.3*g+.16*g2;c=mix(c,vec3(.33,.37,.27),smoothstep(.55,.75,vn(p/16.+3.,16,73))*.5);h=f*.8+g*.12;float k=smoothstep(.93,1.,r)+smoothstep(.95,1.,r2)*.6;c*=1.-.16*min(k,1.);h-=.1*k;}
else if(uKind%10==2){float row=floor(p.y/8.),x=p.x+mod(row,2.)*8.,bx=floor(x/16.);vec2 q=vec2(mod(x,16.),mod(p.y,8.));float e=min(min(q.x,16.-q.x),min(q.y,8.-q.y))+(vn(p/2.,128,80)-.5)*1.1,v=h2(ivec2(int(mod(bx,16.)),int(row)),81);c=mix(vec3(.34,.30,.26),vec3(.52,.44,.35),v)*(.72+.4*f+.24*g);h=.55+.25*f+.1*g;if(e<.9){c=vec3(.16,.15,.14)*(.7+.6*g);h=.15;}else h+=.15*smoothstep(.9,2.,e);c*=uTint;}
else if(uKind%10==4){vec2 q=p/16.;ivec2 b=ivec2(floor(q));float a=1e9,e=1e9,id=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){ivec2 c0=b+ivec2(i,j),w=((c0%16)+16)%16;vec2 d=vec2(c0)+.2+.6*vec2(h2(w,95),h2(w,96))-q;float r=dot(d,d);if(r<a){e=a;a=r;id=h2(w,97);}else if(r<e)e=r;}float k=sqrt(e)-sqrt(a);c=mix(vec3(.16,.30,.52),vec3(.44,.68,.86),id*.7+f*.4)*(.75+.35*g);c+=vec3(.25,.32,.36)*(1.-smoothstep(.0,.06,k));h=.35+id*.4;if(id>.82)c=mix(c,vec3(.62,.38,.62),.55);}
else if(uKind==21){float row=floor(p.y/16.),x=p.x+mod(row,2.)*16.;vec2 q=vec2(mod(x,32.),mod(p.y,16.));float e=min(min(q.x,32.-q.x),min(q.y,16.-q.y)),v=h2(ivec2(int(mod(floor(x/32.),8.)),int(row)),82),r=1.-abs(vn(p/16.+vn(p/8.,32,83),16,84)*2.-1.),r2=1.-abs(vn(p/8.+3.,32,85)*2.-1.);c=mix(vec3(.40,.42,.56),vec3(.60,.61,.72),v*.6+f*.5);c=mix(c,vec3(.25,.28,.44),smoothstep(.86,1.,r)*.7+smoothstep(.93,1.,r2)*.4);c*=.9+.14*g2;h=.6+.05*g;if(e<.7){c*=.38;h=.3;}else if(e<1.7)c*=1.+.16*(q.y<4.?1.:-1.);if(v>.86&&abs(length(q-vec2(16,8))-4.6)<.5){c=vec3(.74,.55,.24);h=.7;}}
else if(uKind==20)c=vec3(.4,.42,.55)*(.7+.5*f),h=f;
else if(uKind==30){vec2 b=floor(p/32.),q=mod(p,32.);float v=h2(ivec2(b),86),l=vn(vec2(p.x*1.5,p.y/16.),384,87);c=mix(vec3(.30,.20,.17),vec3(.42,.29,.22),f)*(.8+.3*l);float pl=mod(p.x,5.3333);c*=pl<.45?.5:1.;h=.45+.12*l;bool beam=q.x<3.4||q.y<3.4||(q.y>15.&&q.y<17.4);if(beam){float gr=q.x<3.4?vn(vec2(p.x*2.,p.y/8.),512,88):vn(vec2(p.x/8.,p.y*2.),512,88);c=mix(vec3(.17,.09,.08),vec3(.32,.18,.13),gr);h=.7+.15*gr;}vec2 w=q-vec2(17.7,10.);if(v>.42&&abs(w.x)<6.6&&abs(w.y)<4.6){bool fr=abs(w.x)>5.6||abs(w.y)>3.6||abs(w.x)<.4||abs(w.y)<.35;c=fr?vec3(.14,.07,.07):v>.72?mix(vec3(1.,.62,.26),vec3(1.,.80,.46),1.-abs(w.y)/4.):vec3(.10,.10,.20);h=fr?.8:.25;}}
else if(uKind==31){float row=floor(p.y/8.),x=p.x+mod(row,2.)*4.;vec2 q=vec2(mod(x,8.)-4.,mod(p.y,8.));float v=h2(ivec2(int(mod(floor(x/8.),32.)),int(row)),89),a=1.-abs(q.x)/4.,e=q.y-8.+(1.-a*a)*2.4;c=mix(vec3(.14,.17,.36),vec3(.26,.31,.54),v)*(.62+.55*a)*(.8+.3*g);h=.3+.5*sqrt(a)*(.4+.6*q.y/8.);if(e>-.8)c*=.4,h=.1;else if(e>-2.)c*=1.35;}
else if(uKind==41){float row=floor(p.y/16.),x=p.x+mod(row,2.)*16.;vec2 q=vec2(mod(x,32.),mod(p.y,16.));float e=min(min(q.x,32.-q.x),min(q.y,16.-q.y)),v=h2(ivec2(int(mod(floor(x/32.),8.)),int(row)),98),br=vn(vec2(p.x/8.,p.y*2.),512,99);c=mix(vec3(.24,.25,.30),vec3(.40,.40,.45),v*.6+br*.4);c=mix(c,vec3(.42,.21,.11),smoothstep(.5,.75,vn(p/16.+7.,16,100)*.7+vn(p/4.,64,101)*.4)*.75);h=.5+.08*br;if(e<.6){c*=.3;h=.2;}vec2 rv=vec2(min(q.x,32.-q.x),min(q.y,16.-q.y))-2.6;float rr=length(rv);if(rr<1.15){c=vec3(.52,.48,.48);h=.55+.4*sqrt(1.-rr/1.15);}else if(rr<1.7)c*=.6;}
else if(uKind==40){float r=1.-abs(vn(p/16.,16,102)*2.-1.),r2=1.-abs(vn(p/8.+5.,32,103)*2.-1.);c=mix(vec3(.10,.085,.10),vec3(.25,.21,.22),f*1.2)*(.75+.4*g);float k=smoothstep(.945,.995,r)+smoothstep(.965,.997,r2)*.6;h=f*.8+.1*g-.3*min(k,1.);c=mix(c,mix(vec3(.95,.28,.05),vec3(1.,.66,.20),k*.6),clamp(k,0.,1.));}
else if(uKind==51){vec2 q=mod(p,32.);ivec2 id=ivec2(mod(floor(p/32.),8.));float v=h2(id,104),e=min(min(q.x,32.-q.x),min(q.y,32.-q.y)),br=vn(vec2(p.x*2.,p.y/8.),512,99);c=mix(vec3(.25,.22,.33),vec3(.40,.36,.48),v*.6+br*.4);c=mix(c,vec3(.30,.20,.16),smoothstep(.55,.8,vn(p/16.+7.,16,100)*.7+vn(p/4.,64,101)*.4)*.6);h=.45+.08*br;if(e<.7){c*=.3;h=.15;}else if(e<1.6)c*=1.25;vec2 rv=vec2(min(q.x,32.-q.x),min(q.y,32.-q.y))-3.2;float rr=length(rv);if(rr<1.1){c=vec3(.56,.50,.56);h=.55+.4*sqrt(1.-rr/1.1);}else if(rr<1.7)c*=.6;if(v>.5){float X=abs(mod(q.x-6.,7.)-3.5),t=X/2.7;if(q.x>6.&&q.x<27.&&t<1.){float ro=sqrt(1.-t*t);c=mix(vec3(.24,.20,.26),vec3(.62,.46,.34),ro)*(.8+.25*g);h=.4+.55*ro;float y=abs(q.y-16.);if(abs(y-9.)<1.1){c=vec3(.62,.44,.20)*(.5+.7*ro);h=.95;}}}else if(v<.2){vec2 w=q-16.;float d=length(w);if(d<8.){float a=abs(sin(atan(w.y,w.x)*2.5+d*.12));c=d>6.8?vec3(.58,.42,.22):mix(vec3(.05,.04,.07),vec3(.30,.27,.36),smoothstep(.45,.6,a));h=d>6.8?.9:.15+.4*a;if(d<1.6){c=vec3(.62,.46,.24);h=.9;}}}}
else if(uKind==50){vec2 q=vec2(mod(p.x,16.)-8.,mod(p.y,32.));ivec2 id=ivec2(int(mod(floor(p.x/16.),16.)),int(mod(floor(p.y/32.),8.)));float v=h2(id,104),X=abs(q.x)/5.2,Y=abs(q.y-16.);c=vec3(.15,.13,.20)*(.75+.5*f+.2*g2);h=.2;if(abs(q.x)>7.4){c*=.5;h=.05;}if(X<1.&&Y<14.6){float ro=sqrt(1.-X*X);if(Y>11.){c=mix(vec3(.20,.12,.07),vec3(.66,.47,.22),ro)*(.8+.25*g);if(abs(Y-11.6)<.4)c*=.55;h=.45+.5*ro;}else{c=v>.72?mix(vec3(.62,.26,.10),vec3(1.,.74,.34),ro*(.7+.3*f)):mix(vec3(.10,.09,.16),vec3(.24,.24,.36),ro)*(.8+.4*f);if(q.x<-2.4&&q.x>-3.3)c+=vec3(.20,.19,.20);h=.35+.5*ro;}}}
else if(uKind==60){float row=floor(p.y/16.),y=mod(p.y,16.),x=0.,w=0.,k=0.,s0=0.;for(int i=0;i<16;i++){w=2.6+3.2*h2(ivec2(i,int(row)),105);if(s0+w>mod(p.x,64.)||i==15)break;s0+=w;k+=1.;}x=mod(p.x,64.)-s0;if(s0+w>63.)w=64.-s0;ivec2 id=ivec2(int(k)+int(mod(floor(p.x/64.),4.))*20,int(row));float v=h2(id,106),top=1.8+3.4*h2(id,107),u=x/w;if(y<top){c=vec3(.05,.035,.035);h=0.;}else if(y>14.6){c=mix(vec3(.24,.14,.08),vec3(.40,.25,.14),vn(vec2(p.x/8.,p.y*2.),512,108));h=.8;}else{c=v<.2?vec3(.42,.17,.15):v<.4?vec3(.50,.36,.17):v<.6?vec3(.16,.33,.29):v<.75?vec3(.24,.19,.38):v<.9?vec3(.46,.39,.26):vec3(.16,.25,.38);float ro=1.-pow(abs(u*2.-1.),2.5);c*=(.45+.65*ro)*(.75+.3*g2+.15*g);h=.25+.55*ro;float yy=y-top;if((yy>1.6&&yy<2.3)||(y>12.4&&y<13.))c=mix(c,vec3(.82,.64,.30),.75);if(x<.3||w-x<.3)c*=.4;}}
else if(uKind==61){float row=floor(p.y/8.),x=p.x+mod(row,2.)*8.;vec2 q=vec2(mod(x,16.)-8.,mod(p.y,8.));float d=length(q-vec2(0,-1.)),v=h2(ivec2(int(mod(floor(x/16.),16.)),int(row)),109);bool lo=d>8.6;c=mix(vec3(.13,.24,.23),vec3(.24,.39,.35),v*.6+f*.5)*(.7+.35*g);h=lo?.25:.45+.35*d/8.6;if(abs(d-8.3)<.55)c*=1.5;else if(lo)c*=.55;c=mix(c,vec3(.12,.20,.10),smoothstep(.55,.8,vn(p/8.+9.,32,110))*.7);}
else if(uKind==71){float row=floor(p.y/32.),x=p.x+mod(row,2.)*32.;vec2 q=vec2(mod(x,64.),mod(p.y,32.));float e=min(min(q.x,64.-q.x),min(q.y,32.-q.y)),v=h2(ivec2(int(mod(floor(x/64.),4.)),int(row)),111),r=1.-abs(vn(p/32.+vn(p/16.,16,112)*1.4,8,113)*2.-1.),r2=1.-abs(vn(p/16.+vn(p/8.,32,114),16,115)*2.-1.);c=mix(vec3(.50,.47,.45),vec3(.68,.64,.58),v*.5+f*.6);c=mix(c,vec3(.34,.31,.34),smoothstep(.84,1.,r)*.6);c=mix(c,vec3(.74,.55,.27),smoothstep(.965,.995,r2)*.8);c*=.9+.12*g2;h=.6+.04*g;if(e<.8){c*=.34;h=.22;}else if(e<2.)c*=1.+.14*(q.y<6.?1.:-1.);else if(e>5.&&e<5.8){c=vec3(.62,.46,.24);h=.5;}}
else if(uKind==70){float row=floor(p.y/8.),x=p.x+mod(row,2.)*8.;vec2 q=vec2(mod(x,16.)-8.,mod(p.y,8.));float X=abs(q.x)/8.,v=h2(ivec2(int(mod(floor(x/16.),16.)),int(row)),116),tip=8.-X*X*7.,ed=q.y-tip;float sh=ed<0.?1.:.0;c=mix(vec3(.26,.23,.24),vec3(.44,.39,.36),v*.5+f*.6)*(.72+.34*q.y/8.);c*=.88+.2*sin(q.y*3.1+X*4.)*.5;h=.35+.35*q.y/8.;if(abs(ed)<.5){c=vec3(.60,.46,.26);h=.8;}else if(sh<.5){c*=.5;h=.2;}if(X<.05)c*=1.35;}
else{float row=floor(p.y/6.4),l=vn(vec2(p.x/16.,p.y*2.),512,90),y=mod(p.y,6.4);c=mix(vec3(.24,.155,.09),vec3(.45,.30,.175),l*.8+.2*h2(ivec2(int(row),7),91));c*=.8+.3*g;h=l*.5+.3;if(y<.6){c*=.35;h=0.;}}
o=vec4(c,clamp(h,0.,1.));}`;
const BLUR = HEAD + `uniform sampler2D uT;uniform ivec2 uD;uniform bool uFirst;out vec4 o;
void main(){ivec2 p=ivec2(gl_FragCoord.xy),s=textureSize(uT,0)-1;vec2 a=vec2(0),w=vec2(0);for(int k=-8;k<9;k++){vec4 t=texelFetch(uT,clamp(p+uD*k,ivec2(0),s),0);float x=float(k*k);vec2 g=vec2(exp(-x/3.),exp(-x/30.));a+=g*(uFirst?vec2(t.a):t.rg);w+=g;}o=vec4(a/w,0,1);}`;
// 등불마다 그림자를 드리운다. 칸마다 빛의 세기와 방향을 남긴다
const LIGHT = HEAD + `uniform sampler2D uH;uniform vec2 uOrg;uniform int uN;uniform vec4 uL[24];uniform vec3 uC[24];uniform vec4 uHead;uniform vec4 uHeadC;uniform float uT;uniform int uSN;uniform vec4 uS[6];uniform vec4 uSC[6];layout(location=0)out vec4 o;layout(location=1)out vec4 dirO;
float see(vec2 a,vec2 b,float j){vec2 sz=vec2(textureSize(uH,0));float d=distance(a,b),n=clamp(d/3.,4.,22.),s=0.;for(float k=0.;k<n;k++){vec2 q=mix(a,b,(k+j)/n);s+=smoothstep(.35,.75,texture(uH,q/sz).r);}return exp(-s*d/n*.2);}
void main(){vec2 p=gl_FragCoord.xy,sum=vec2(0);vec3 c=vec3(0);float tot=1e-4,j=.5+.4*(h2(ivec2(p),int(uT)%8)-.5);
for(int i=0;i<uN;i++){vec2 d=uL[i].xy-uOrg-p;float r=length(d),R=uL[i].z;if(r>R)continue;float a=1.-r/R;a*=a/(1.+r*r/900.);vec3 v=uC[i]*a*see(p,uL[i].xy-uOrg,j);float l=v.r+v.g+v.b;c+=v;sum+=d/(r+6.)*l;tot+=l;}
if(uHeadC.w>0.){vec2 d=p-uHead.xy+uOrg;float r=length(d),k=dot(d/max(r,.01),uHead.zw),a=mix(smoothstep(.80,.985,k),1.,smoothstep(16.,3.,r)*.25);float R=uHeadC.w;if(r<R&&a>0.){a*=pow(1.-r/R,1.3);vec3 v=uHeadC.rgb*a*see(p,uHead.xy-uOrg,j);float l=v.r+v.g+v.b;c+=v;sum-=d/(r+6.)*l;tot+=l;}}
float sb=0.;for(int i=0;i<uSN;i++){vec2 q=p+uOrg;float y=q.y,X=uS[i].x+(y-uS[i].y)*.16,a=smoothstep(uS[i].w,uS[i].w*.72,abs(q.x-X))*smoothstep(uS[i].y-4.,uS[i].y+3.,y)*smoothstep(uS[i].z+9.,uS[i].z+1.,y)*uSC[i].w;if(a<=0.)continue;vec3 v=uSC[i].rgb*a*1.25;float l=v.r+v.g+v.b;c+=v;sum+=vec2(-.16,-1.)*l;tot+=l;sb+=a;}
o=vec4(sqrt(c/4.),min(sb,1.));dirO=vec4(sum/tot*.5+.5,0,1);}`;
const FINAL = HEAD + `uniform sampler2D uData,uH,uLit,uDir,uBase,uBack,uSpr,uHaze;uniform sampler2DArray uMat;uniform vec2 uRes,uCam,uView,uOrg,uOx,uLO,uLS,uSize;uniform float uT,uQ,uFS,uDay,uBackK,uTopK,uEm,uSeam,uRough;uniform vec3 uTopA,uTopB,uBlA,uBlB,uSand,uSunC;out vec4 o;
vec4 dat(ivec2 c){return texelFetch(uData,clamp(c-ivec2(uOrg),ivec2(0),textureSize(uData,0)-1),0);}
int kind(vec4 d){return int(d.r*255.+.5)/8;}
bool rock(int k){return k==1||k==2||k==3||k==8||k==11||k==12||k==6||k==10||k==7;}
bool hardK(int k){return k==9||k==4||k==5;}
float tex(vec2 p,int l){return texture(uMat,vec3(p/256.,l)).a;}
vec3 slab(vec2 p){vec2 q=floor(p/8.);float a=1e9,b=1e9;float id=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){ivec2 c=ivec2(q)+ivec2(i,j);vec2 d=(vec2(c)+.15+.7*vec2(h2(c,1),h2(c,2)))*8.-p;d.y*=1.3;float r=dot(d,d);if(r<a){b=a;a=r;id=h2(c,3);}else if(r<b)b=r;}return vec3(sqrt(b)-sqrt(a),id,0);}
void main(){vec2 uv=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uRes,w=uCam+uv*uView,s=(floor(w*uQ)+.5)/uQ;ivec2 ci=ivec2(floor(s));vec2 ds=vec2(textureSize(uH,0)),hu=(s-uOrg)/ds;
vec4 d=dat(ci);int k=kind(d);float n=vn(s*.9,1024,5)-.5+(vn(s*2.2,2048,6)-.5)*.6;
// 흙과 돌은 칸 경계를 부드럽게 잇고, 벽돌과 나무는 반듯하게 둔다
bool solid=hardK(k);if(!solid){vec2 f=s-.5;ivec2 b=ivec2(floor(f));f=fract(f);float cov=0.,best=0.;for(int j=0;j<2;j++)for(int i=0;i<2;i++){vec4 e=dat(b+ivec2(i,j));int q=kind(e);float g=(i==0?1.-f.x:f.x)*(j==0?1.-f.y:f.y);if(rock(q)||hardK(q)){cov+=g;if(g>best&&rock(q)){best=g;d=e;}}}solid=cov+n*uRough>.5&&best>0.;if(solid)k=kind(d);else{d=dat(ci);k=kind(d);if(rock(k))k=0;}}
vec4 lt=texture(uLit,hu);vec3 lit=lt.rgb;float sun=lt.a;lit=lit*lit*4.;lit/=1.+dot(lit,vec3(.3))*.62;vec2 dir=texture(uDir,hu).rg*2.-1.;vec3 base=texture(uBase,(w-uLO)/uLS).rgb*(1.+uDay*vec3(.42,.34,.30));float lum=dot(lit,vec3(.33));
vec2 H=texture(uH,hu).rg;vec3 col;float spec=0.;
if(solid){float e=1.5;vec2 gr=vec2(texture(uH,hu+vec2(e,0)/ds).g-texture(uH,hu-vec2(e,0)/ds).g,texture(uH,hu+vec2(0,e)/ds).g-texture(uH,hu-vec2(0,e)/ds).g);
int l=k==3||k==1?1:k==8?4:k==9?2:k==4?3:0;vec4 t=texture(uMat,vec3(s/256.,l));float a=1./uQ;vec2 bump=vec2(tex(s+vec2(a,0),l)-tex(s-vec2(a,0),l),tex(s+vec2(0,a),l)-tex(s-vec2(0,a),l));vec3 al=t.rgb;float wet=.12,fresh=d.g;
if(k==3){vec3 q=slab(s);float cr=d.b,wd=.35+cr*1.5;al*=.82+.36*q.y;float line=1.-smoothstep(wd*.4,wd,q.x+n*.5);al*=1.-line*(uSeam*.28+.68*cr);bump*=1.2;bump+=gr*line;al+=cr*.05;}
if(k==1)al*=.5;if(k==8)wet=.9;
if(k==11){al=uSand*(.6+.8*h2(ivec2(floor(s*uQ)),9));wet=.05;}if(k==12)al=vec3(.12,.11,.13)*(.6+.9*h2(ivec2(floor(s*uQ)),9));
if(k==5)al=vec3(.4,.55,.55),wet=1.;
bool ore=k==6||k==10;if(ore){vec2 q=s/2.6,fq=fract(q)-.5;ivec2 iq=ivec2(floor(q));float r=h2(iq,20);vec3 m=k==10?vec3(1.,.70,.22):vec3(.36,.95,.82);float fac=fract(r*7.+dot(fq,vec2(1.,.6)));al=m*(.45+.75*fac);bump=fq*(r*2.-.6);wet=1.;}
if(k==7)al=mix(vec3(.10,.22,.09),vec3(.30,.48,.16),t.a);
vec2 out2=-gr;float edge=1.-smoothstep(.62,1.,H.g),up=smoothstep(-.02,.09,gr.y);
if(!ore&&k!=5&&k!=4&&k!=8&&k!=11&&k!=12){float ms=up*smoothstep(.98,.62,H.g+n*.35+(vn(s/7.,64,7)-.5)*.35)*(1.-smoothstep(.02,.2,fresh));vec3 mo=mix(uTopA,uTopB,clamp(vn(s*1.6,1024,8)*.9+n*.3,0.,1.));ms*=uTopK;al=mix(al,mo,ms);bump=mix(bump,vec2(n,vn(s*1.7,1024,12)-.5)*.7,ms*.8);}
if(fresh>.05&&k!=9){al*=mix(1.,.66,fresh);al*=mix(vec3(1),vec3(1.08,.96,.86),fresh);wet=max(wet,fresh*.6);}
vec3 N=normalize(vec3(out2*5.-bump*2.6,.8)),L=normalize(vec3(dir,.55));float df=max(dot(N,L),0.);spec=pow(max(dot(N,normalize(L+vec3(0,0,1))),0.),22.)*wet;
float sky=.55+.45*dot(N,normalize(vec3(0,-.8,.6)));float deep=smoothstep(1.,.55,H.g);
float em=uEm*smoothstep(.40,.62,t.r-t.b)*(l==0?1.:0.);col=al*(base*mix(.42,.95,deep)*sky*1.5+lit*df*1.55)+lit*spec*.9;col+=t.rgb*em*(.24+.06*sin(uT*1.7+s.x*.05));if(ore)col+=al*.28+lit*pow(max(dot(N,L),0.),8.)*al;}
else{vec2 b=(w-uOx)/uSize,px=1./uSize;vec2 rf=vec2(0);if(k==13)rf=vec2(sin(s.y*.7+uT*2.)+sin(s.y*.31-uT*1.3),cos(s.x*.5+uT*1.7))*px*.9;b+=rf;vec3 bk=texture(uBack,b).rgb;float gx=dot(texture(uBack,b+vec2(px.x,0)).rgb-texture(uBack,b-vec2(px.x,0)).rgb,vec3(.6)),gy=dot(texture(uBack,b+vec2(0,px.y)).rgb-texture(uBack,b-vec2(0,px.y)).rgb,vec3(.6));
float g=.86+.28*vn(s*.5,512,14)*(.6+.8*vn(s*1.5,1024,15));float bm=1.+clamp(dot(vec2(gx,gy),dir)*2.2,-.5,.8);float ao=1.-.55*smoothstep(.05,.55,H.g);bk=mix(bk,vec3(dot(bk,vec3(.3,.59,.11))),uDay*.3);col=bk*uBackK*g*ao*(base*.84+lit*.44*bm);
if(k>=30){float t=d.b;float sway=sin(uT*1.4+s.x*.21)*.5*t;float bx=(s.x+(k==30?sway:sway*.6))*2.;int id=int(floor(bx));float r=h2(ivec2(id,k),16);if(r>t*(k==30?.9:.75)){vec3 gc=mix(uBlA,uBlB,t*.7+r*.3);float sh=.7+.5*fract(bx);col=gc*sh*(base*1.15+lit*.95);}}
else if(k==13||k==15||k==14||k==16){int upk=kind(dat(ci-ivec2(0,1)));bool surf=upk==0||upk>=30;float wv=sin(s.x*.45+uT*2.2)+sin(s.x*.21-uT*1.5);vec3 tint=k==13?vec3(.13,.40,.56):k==15?vec3(.4,.8,.1):k==14?vec3(.12,.07,.12):vec3(1.,.4,.08);col=mix(col*vec3(.55,.95,1.05),tint*(base*.75+lit*.55),k==13?.64:.85);float ca=pow(1.-abs(sin(s.x*.33+wv*.6)*cos(s.y*.41-uT*.8)),7.);col+=ca*lit*.18+ca*base*.04;if(surf){float fy=fract(s.y);col+=(smoothstep(.75,.15,fy+wv*.1)*.55)*(lit*.9+base*vec3(.5,.75,.8));}}
else if(k==17||k==18||k==19){vec3 c=k==17?mix(vec3(1.,.35,.05),vec3(1.,.9,.45),d.b):vec3(.5)*(base+lit);col=mix(col,c,k==17?.95:.35);}}
// 그림 층
vec2 su=(w-uOx)/uSize;ivec2 sp=ivec2(floor((w-uOx)*uFS));vec4 S=texelFetch(uSpr,clamp(sp,ivec2(0),textureSize(uSpr,0)-1),0);
if(S.a>.01){vec2 px=.55/uSize;float ax=texture(uSpr,su+vec2(1.6*px.x,0)).a-texture(uSpr,su-vec2(1.6*px.x,0)).a,ay=texture(uSpr,su+vec2(0,1.6*px.y)).a-texture(uSpr,su-vec2(0,1.6*px.y)).a;vec3 N=normalize(vec3(-vec2(ax,ay)*1.3,.7));float df=max(dot(N,normalize(vec3(dir,.6))),0.);col=mix(col*(1.-S.a),vec3(0),0.)+S.rgb*min(base*.95+lit*(.10+.42*df),vec3(1.22));}
// 공기: 빛줄기 속 먼지, 안개, 흙먼지
float fog=.055+.10*vn(w*.045+vec2(uT*.12,-uT*.05),64,21)*vn(w*.11-vec2(uT*.2,0),128,22);float air=1.-smoothstep(.45,.9,H.r);col+=uSunC*(sun+.8*smoothstep(.02,.2,sun)*(1.-smoothstep(.2,.55,sun)))*air*(.24+.2*vn(vec2((w.x-w.y*.16)*.35,w.y*.02+uT*.08),64,27));col+=lit*fog*(.35+.65*air)+mix(vec3(.016,.036,.040),vec3(.10,.075,.05),uDay)*air*vn(w*.03+uT*.06,64,23);
float hz=texture(uHaze,su).a;col=mix(col,vec3(.46,.37,.28)*(base*.8+lit*.8),hz*.7*(1.-.8*S.a));
vec2 mq=w*.16+vec2(uT*.10,-uT*.16);ivec2 mi=ivec2(floor(mq));vec2 mf=fract(mq)-.2-.6*vec2(h2(mi,24),h2(mi,25));if(h2(mi,26)>.62)col+=lit*smoothstep(.10,.02,length(mf))*.75*air;
col=col*(1.+.18*col)/(1.+.32*col*col);col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,1.08);col+=(h2(ivec2(gl_FragCoord.xy),int(uT*20.)%97)-.5)*.012;o=vec4(col,1);}`;

// ---------- 화면 만들기 ----------
const PAD = 20;
function makeShade() {
  const c = document.createElement('canvas'), q = c.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' }); if (!q) return null;
  const prog = fs => {
    const p = q.createProgram(); for (const [t, s] of [[q.VERTEX_SHADER, VS], [q.FRAGMENT_SHADER, fs]]) { const o = q.createShader(t); q.shaderSource(o, s); q.compileShader(o); if (!q.getShaderParameter(o, q.COMPILE_STATUS)) throw Error(q.getShaderInfoLog(o)); q.attachShader(p, o); }
    q.linkProgram(p); if (!q.getProgramParameter(p, q.LINK_STATUS)) throw Error(q.getProgramInfoLog(p));
    const u = {}; for (let i = 0; i < q.getProgramParameter(p, q.ACTIVE_UNIFORMS); i++) { const n = q.getActiveUniform(p, i).name; u[n.replace('[0]', '')] = q.getUniformLocation(p, n); } return { p, u };
  };
  const tex = (w, h, linear) => { const t = q.createTexture(); q.bindTexture(q.TEXTURE_2D, t); q.texImage2D(q.TEXTURE_2D, 0, q.RGBA8, w, h, 0, q.RGBA, q.UNSIGNED_BYTE, null); const f = linear ? q.LINEAR : q.NEAREST; q.texParameteri(q.TEXTURE_2D, q.TEXTURE_MIN_FILTER, f); q.texParameteri(q.TEXTURE_2D, q.TEXTURE_MAG_FILTER, f); q.texParameteri(q.TEXTURE_2D, q.TEXTURE_WRAP_S, q.CLAMP_TO_EDGE); q.texParameteri(q.TEXTURE_2D, q.TEXTURE_WRAP_T, q.CLAMP_TO_EDGE); return t; };
  const into = (...ts) => { const f = q.createFramebuffer(); q.bindFramebuffer(q.FRAMEBUFFER, f); ts.forEach((t, i) => q.framebufferTexture2D(q.FRAMEBUFFER, q.COLOR_ATTACHMENT0 + i, q.TEXTURE_2D, t, 0)); q.drawBuffers(ts.map((_, i) => q.COLOR_ATTACHMENT0 + i)); return f; };
  const blur = prog(BLUR), lamp = prog(LIGHT), last = prog(FINAL), bake = prog(BAKE); q.bindVertexArray(q.createVertexArray());
  const mat = q.createTexture(), BS = 768; q.activeTexture(q.TEXTURE8); q.bindTexture(q.TEXTURE_2D_ARRAY, mat); q.texStorage3D(q.TEXTURE_2D_ARRAY, 1, q.RGBA8, BS, BS, 5); q.texParameteri(q.TEXTURE_2D_ARRAY, q.TEXTURE_MIN_FILTER, q.LINEAR); q.texParameteri(q.TEXTURE_2D_ARRAY, q.TEXTURE_MAG_FILTER, q.LINEAR);
  const bf = q.createFramebuffer();
  q.activeTexture(q.TEXTURE0); const me = { c, q, blur, lamp, last, tex, into, bake, bf, mat, BS, at: 0, w: 0, h: 0, scale: 1, sum: 0, count: 0, before: 0, fixed: false, was: 0 };
  c.addEventListener('webglcontextlost', () => { shade = null; }); return me;
}
function fit(S, RW, RH) {
  if (S.w === RW && S.h === RH && S.sw === view.width) return; const { q, tex, into } = S; Object.assign(S, { w: RW, h: RH, sw: view.width, dw: RW + PAD * 2, dh: RH + PAD * 2 }); for (const t of S.all || []) q.deleteTexture(t);
  S.data = tex(S.dw, S.dh); S.h1 = tex(S.dw, S.dh); S.h2 = tex(S.dw, S.dh, true); S.lit = tex(S.dw, S.dh, true); S.dir = tex(S.dw, S.dh, true); S.base = tex(LW, LH, true); S.back = tex(RW, RH, true); S.spr = tex(view.width, view.height, true); S.haze = tex(LW, LH, true); S.all = [S.data, S.h1, S.h2, S.lit, S.dir, S.base, S.back, S.spr, S.haze];
  S.f1 = into(S.h1); S.f2 = into(S.h2); S.fl = into(S.lit, S.dir); S.cells = new Uint8Array(S.dw * S.dh * 4); S.cells4 = new Uint32Array(S.cells.buffer); S.bpx = new Uint32Array(RW * RH); [S.hc, S.hg] = layer(LW, LH);
}
// 구역마다 재질 다섯 장을 새로 굽는다
function clothe(S) {
  if (S.at === stage) return; S.at = stage; const { q, bake: b, BS } = S, c = theme.c[1], l = (c[0] + c[1] + c[2]) / 3; q.useProgram(b.p); q.bindFramebuffer(q.FRAMEBUFFER, S.bf); q.viewport(0, 0, BS, BS); q.uniform3f(b.u.uTint, c[0] / l, c[1] / l, c[2] / l);
  for (let k = 0; k < 5; k++) { q.framebufferTextureLayer(q.FRAMEBUFFER, q.COLOR_ATTACHMENT0, S.mat, 0, k); q.uniform1i(b.u.uKind, stage * 10 + k); q.drawArrays(q.TRIANGLES, 0, 3); }
}
// 구역의 살결. top: 윗면을 덮는 것, blade: 풀이나 고드름, chip: 부스러기(rock 두 가지), rough: 가장자리의 거친 정도
const SKIN = [
  { top: [[.07, .135, .065], [.31, .47, .22]], topK: 1, blade: [[.07, .14, .07], [.36, .54, .26]], grow: 1, rough: .34, seam: 1, em: 0, sand: [.36, .25, .165], chip: { 2: [[70, 54, 40], [96, 74, 54], [122, 98, 72], [52, 40, 31]], 3: [[58, 64, 70], [84, 90, 94], [112, 116, 116], [70, 76, 80]] } },
  { top: [[.44, .50, .64], [.80, .86, .96]], topK: .75, blade: [[.30, .42, .62], [.74, .88, 1]], grow: 0, rough: .07, seam: .5, em: 0, sand: [.52, .52, .62], chip: { 3: [[112, 114, 146], [150, 152, 180], [182, 184, 206], [96, 100, 134]], 8: [[90, 140, 190], [140, 190, 225], [190, 225, 245], [70, 110, 165]] } },
  { top: [[.10, .07, .14], [.34, .22, .36]], topK: .35, blade: [[.2, .1, .15], [.5, .3, .3]], grow: 0, rough: .05, seam: 0, em: 1, sand: [.36, .23, .17], chip: { 2: [[78, 50, 40], [106, 70, 52], [134, 92, 66], [56, 34, 30]], 3: [[44, 52, 96], [60, 72, 122], [82, 94, 148], [34, 40, 78]] } },
  { top: [[.15, .13, .14], [.36, .33, .33]], topK: .75, blade: [[.2, .1, .1], [.5, .3, .2]], grow: 0, rough: .09, seam: 0, em: 1, sand: [.23, .18, .18], chip: { 2: [[48, 40, 44], [66, 54, 58], [255, 120, 40], [36, 30, 34]], 3: [[76, 78, 90], [102, 102, 114], [130, 128, 136], [112, 64, 42]] } },
  { top: [[.24, .21, .28], [.50, .45, .54]], topK: .6, blade: [[.26, .20, .30], [.62, .50, .60]], grow: 0, rough: .06, seam: 0, em: 1, sand: [.36, .30, .36], chip: { 2: [[44, 38, 58], [74, 66, 92], [168, 120, 56], [32, 28, 44]], 3: [[72, 64, 92], [100, 90, 120], [150, 116, 86], [54, 48, 70]] } },
  { top: [[.05, .13, .11], [.20, .42, .33]], topK: .85, blade: [[.04, .13, .10], [.24, .50, .38]], grow: 1, rough: .08, seam: .3, em: 0, sand: [.44, .36, .24], chip: { 2: [[106, 46, 40], [128, 94, 46], [42, 84, 74], [210, 192, 150]], 3: [[36, 62, 60], [54, 88, 82], [74, 112, 102], [28, 48, 48]] } },
  { top: [[.30, .27, .25], [.74, .68, .58]], topK: .6, blade: [[.4, .34, .26], [.9, .8, .6]], grow: 0, rough: .05, seam: 0, em: 0, sand: [.54, .48, .40], chip: { 2: [[86, 74, 66], [122, 106, 88], [196, 156, 92], [62, 52, 50]], 3: [[128, 120, 114], [160, 150, 138], [192, 182, 164], [100, 92, 92]] } }
];
// 층이 깊을수록 도시가 깨어난다: 3층까지는 밤, 4층은 새벽, 5층부터는 아침
const dayOf = () => mode === 'title' ? 0 : [0, 0, 0, 0, .5, .8, 1][depth];
const roof = new Int16Array(W), blades = new Uint8Array(W);
// 먼 풍경과 칸 정보를 모은다
function gather(S, ox, oy, RW, RH) {
  const T = theme, fx = ox * .22 | 0, fy = oy * .24 | 0, nx = ox * .5 | 0, ny = oy * .5 | 0, mx = (RW * .62 - ox * .06 + 22 | 0) - 50, my = (RH * .44 - oy * .03 | 0) - 50, haze = rgb(mix(T.sky[1], T.moon, .14)), B = S.bpx;
  paintMoon();
  const nearA = near, farA = far, moonA = moonPx, tuftA = tuft, hangA = hang;
  const mod = (v, n) => (v % n + n) % n, spark = mod(7919, 1301);
  if (!ARENA.covers(oy)) for (let y = 0, o = 0; y < RH; y++) {
    const SK = sky[clamp((y + fy * .5) * 256 / (RH + 110) | 0, 0, 255)], fr = ((y + fy) % FH) * FW, nr = ((y + ny) % MH) * MW, My = y - my, lit = My >= 0 && My < 100, moon = My * 100 - mx; let f = fx % FW, n = nx % MW, z = mod(ox * 7919 + (y + oy) * 104729, 1301);
    for (let x = 0; x < RW; x++, o++) {
      B[o] = nearA[nr + n] || farA[fr + f] || lit && x >= mx && x < mx + 100 && moonA[moon + x] || (z ? SK : haze);
      if (++f === FW) f = 0; if (++n === MW) n = 0; if ((z += spark) >= 1301) z -= 1301;
    }
  }
  if (!ARENA.covers(oy)) wake2(B, ox, oy, RW, RH); ARENA.fill(B, ox, oy, RW, RH);
  const tall = depth && SKIN[stage - 1].grow, wide = S.dw, D4 = S.cells4, x0 = ox - PAD, y0 = oy - PAD, none = (255 << 24 | 8) >>> 0;
  // 칸마다 바로 위에서 만난 재료의 줄을 기억해 두고 늘어진 풀의 길이를 잰다
  for (let x = 0; x < wide; x++) { const X = x + x0; if (X < 0 || X >= W) continue; let Y = Math.min(H, y0) - 1; for (let q = 0; q < 24 && Y >= 0 && !m[Y * W + X]; q++) Y--; roof[x] = Math.max(Y, -1); blades[x] = tall ? (stage === 1 ? 1 + tuftA[X] : 0) + (X * 13 + (X >> 2) * 7) % 3 : 0; }
  for (let y = 0, o = 0; y < S.dh; y++) {
    const Y = y + y0; if (Y < 0 || Y >= H) { D4.fill(none, o, o += wide); continue; } const airy = Y > 14 && Y < H - 5;
    for (let x = 0; x < wide; x++, o++) {
      const X = x + x0; if (X < 0 || X >= W) { D4[o] = none; continue; }
      const i = Y * W + X, c = m[i]; let k = c, t = crack[i];
      if (c === EMPTY) {
        if (airy) {
          for (let q = 1, u = blades[x]; q <= u; q++) { const j = i + W * q, b = m[j]; if (b) { if ((b === DIRT || b === STONE) && cut[j] < 40) { k = 30; t = q / (u + 1) * 255; } break; } }
          const h = hangA[X], q = Y - roof[x]; if (h && k === EMPTY && q <= h + 1 && roof[x] >= 0) { const j = i - W * q, b = m[j]; if ((b === DIRT || b === STONE) && cut[j] < 40) { k = 31; t = q / (h + 2) * 255; } }
        }
      } else { roof[x] = Y; if (c === FIRE) t = sh[i] * 16; }
      D4[o] = (k * 8 | cut[i] << 8 | (t & 255) << 16 | (SOLID[c] ? 255 : 0) << 24) >>> 0;
    }
  }
  if (tick % 6 === 0) for (let Y = Math.max(0, oy); Y < Math.min(H, oy + RH); Y++) for (let i = Y * W + Math.max(0, ox), e = i + Math.min(RW, W - ox); i < e; i++) if (cut[i] > 80) cut[i]--;
}
const grains = new Map();
function grain(c, n) {
  const id = stage * 1000 + c * 16 + n; let v = grains.get(id); if (v) return v; const C = SKIN[stage - 1].chip, r = C[c] || (c === SAND || c === DIRT) && (C[2] || C[3]) || (c === STONE || c === BEDROCK || c === ICE) && (C[3] || C[2]); if (r) v = css(r[n & 3]); else { const q = MASS[c] ? rgb(tones[c].ramp[n & 3]) : lutH[c * 16 + n]; v = css([q & 255, q >> 8 & 255, q >> 16 & 255]); } grains.set(id, v); return v;
}
function drawParts(ox, oy) { for (const p of parts) { const x = p.x - ox, y = p.y - oy; if (x < -2 || y < -2 || x > VW + 2 || y > VH + 2) continue; const z = p.c === FIRE ? .9 : p.dust ? .55 + (p.s & 3) * .16 : 1; vg.fillStyle = grain(p.c, p.s); vg.fillRect(x - z * .5 + .5, y - z * .5 + .5, z, z); } }
function drawSlabs(ox, oy) {
  for (const s of slabs) { vg.save(); vg.translate(s.x - ox, s.y - oy); vg.rotate(s.a); vg.fillStyle = INK; for (const [x, y] of s.cells) vg.fillRect(x - .4, y - .4, 1.8, 1.8); for (const [x, y, v] of s.cells) { vg.fillStyle = grain(STONE, y < -2 ? 2 : v & 1); vg.fillRect(x, y, 1.05, 1.05); } vg.restore(); }
}
// 90 프레임마다 재서 느리면 화면 해상도를 한 단계 낮춘다. 낮춰도 빨라지지 않으면 원인이 다른 데 있으므로 되돌리고 그만둔다
function pace(S, dt) {
  if (S.fixed) return; S.sum += dt; if (++S.count < 90) return; const mean = S.sum / S.count; S.sum = S.count = 0;
  if (S.before && mean > S.before * .93) { S.scale = Math.min(1, S.scale + .125); S.fixed = true; return; } S.before = 0; if (mean > 24 && S.scale > .5) { S.before = mean; S.scale -= .125; }
}
function compose(ox, oy, RW, RH) {
  const S = shade, { q, blur, lamp, last } = S; fit(S, RW, RH); clothe(S); gather(S, ox, oy, RW, RH);
  const now = performance.now(), dt = now - S.was; S.was = now; if (!document.hidden && dt > 4 && dt < 90) pace(S, dt);
  const cap = Math.min(1, (touch.on ? 1280 : 1600) / cv.width) * S.scale, cw = Math.round(cv.width * cap), ch = Math.round(cv.height * cap); if (S.c.width !== cw || S.c.height !== ch) { S.c.width = cw; S.c.height = ch; }
  const L = [], C = [], cx = cam.x + VW / 2, cy = cam.y + VH / 2, spots = [];
  glowSpots((x, y, r, G, b) => { const R = 34 + 62 * Math.sqrt(Math.max(r, G, b)), d = Math.max(Math.abs(x - cx) - VW / 2, Math.abs(y - cy) - VH / 2, 0); if (d < R) spots.push([Math.hypot(x - cx, y - cy) - Math.max(r, G, b) * 70, x, y, R, r, G, b]); }, ox, oy);
  spots.sort((a, b) => a[0] - b[0]); const f = 1 + Math.sin(tick * .09) * .03 + Math.sin(tick * .23) * .02; for (const s of spots) { if (L.length >= 96) break; L.push(s[1], s[2], s[3], 0); C.push(s[4] * f * .85, s[5] * f * .85, s[6] * f * .92); }
  const pass = (p, fb, w, h, ts) => { q.useProgram(p.p); q.bindFramebuffer(q.FRAMEBUFFER, fb); q.viewport(0, 0, w, h); ts.forEach(([n, t], i) => { q.activeTexture(q.TEXTURE0 + i); q.bindTexture(q.TEXTURE_2D, t); q.uniform1i(p.u[n], i); }); };
  const load = (t, w, h, px) => { q.activeTexture(q.TEXTURE0); q.bindTexture(q.TEXTURE_2D, t); q.texSubImage2D(q.TEXTURE_2D, 0, 0, 0, w, h, q.RGBA, q.UNSIGNED_BYTE, px); }, shot = (t, c) => { q.activeTexture(q.TEXTURE0); q.bindTexture(q.TEXTURE_2D, t); q.texSubImage2D(q.TEXTURE_2D, 0, 0, 0, q.RGBA, q.UNSIGNED_BYTE, c); };
  S.hg.clearRect(0, 0, LW, LH); for (const p of puffs) { const x = (p.x - ox) / RW * LW, y = (p.y - oy) / RH * LH, r = p.r / 4, a = p.a * (1 - p.t / 70), h = S.hg.createRadialGradient(x, y, 0, x, y, r); h.addColorStop(0, `rgba(255,255,255,${a})`); h.addColorStop(1, 'rgba(255,255,255,0)'); S.hg.fillStyle = h; S.hg.fillRect(x - r, y - r, r * 2, r * 2); }
  q.pixelStorei(q.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); load(S.data, S.dw, S.dh, S.cells); load(S.back, RW, RH, new Uint8Array(S.bpx.buffer)); q.pixelStorei(q.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); shot(S.spr, view); shot(S.haze, S.hc); shot(S.base, lc);
  const tri = () => q.drawArrays(q.TRIANGLES, 0, 3);
  pass(blur, S.f1, S.dw, S.dh, [['uT', S.data]]); q.uniform2i(blur.u.uD, 1, 0); q.uniform1i(blur.u.uFirst, 1); tri();
  pass(blur, S.f2, S.dw, S.dh, [['uT', S.h1]]); q.uniform2i(blur.u.uD, 0, 1); q.uniform1i(blur.u.uFirst, 0); tri();
  pass(lamp, S.fl, S.dw, S.dh, [['uH', S.h2]]); q.uniform2f(lamp.u.uOrg, ox - PAD, oy - PAD); q.uniform1i(lamp.u.uN, L.length / 4); if (L.length) { q.uniform4fv(lamp.u.uL, L); q.uniform3fv(lamp.u.uC, C); } q.uniform1f(lamp.u.uT, 0);
  const day = dayOf(), near6 = suns.filter(s => s.k > 0 && Math.abs(s.x - cx) < VW * .7 && s.top < cy + VH * .6 && s.low > cy - VH * .6).slice(0, 6), dawn = mix([255, 176, 120], [255, 226, 160], day * 2 - 1).map(v => v / 255); q.uniform1i(lamp.u.uSN, near6.length); if (near6.length) { q.uniform4fv(lamp.u.uS, near6.flatMap(s => [s.x + (s.top - s.y) * SLANT, s.top, s.low, s.w])); q.uniform4fv(lamp.u.uSC, near6.flatMap(s => [dawn[0], dawn[1] * (1 - s.see * .55), dawn[2] * (1 - s.see * .7), s.k])); }
  const a = aim(), hd = !P.dead && mode !== 'title'; q.uniform4f(lamp.u.uHead, a.gx + a.ax * 3, a.gy - 2, a.ax, a.ay); q.uniform4f(lamp.u.uHeadC, 1.7, 1.55, 1.3, hd ? 170 + lv.lamp * 40 : 0); tri();
  pass(last, null, cw, ch, [['uData', S.data], ['uH', S.h2], ['uLit', S.lit], ['uDir', S.dir], ['uBase', S.base], ['uBack', S.back], ['uSpr', S.spr], ['uHaze', S.haze]]);
  const u = last.u; q.uniform1i(u.uMat, 8); q.uniform2f(u.uRes, cw, ch); q.uniform2f(u.uCam, cam.x, cam.y); q.uniform2f(u.uView, VW, VH); q.uniform2f(u.uOrg, ox - PAD, oy - PAD); q.uniform2f(u.uOx, ox, oy); q.uniform2f(u.uSize, RW, RH); q.uniform2f(u.uLO, ox & ~3, oy & ~3); q.uniform2f(u.uLS, LW * 4, LH * 4); q.uniform1f(u.uT, tick / 60 % 3600); q.uniform1f(u.uQ, 3); q.uniform1f(u.uFS, FS);
  const K = SKIN[stage - 1], T = theme, sk = mix(T.sky[0], T.sky[1], .5), lum = (sk[0] * .3 + sk[1] * .59 + sk[2] * .11) / 255; q.uniform1f(u.uDay, day); q.uniform1f(u.uBackK, clamp((.29 + day * .1) / lum, .4, 1.5)); q.uniform1f(u.uTopK, depth ? K.topK : 0); q.uniform1f(u.uEm, K.em); q.uniform1f(u.uSeam, K.seam); q.uniform1f(u.uRough, K.rough);
  q.uniform3fv(u.uTopA, K.top[0]); q.uniform3fv(u.uTopB, K.top[1]); q.uniform3fv(u.uBlA, K.blade[0]); q.uniform3fv(u.uBlB, K.blade[1]); q.uniform3fv(u.uSand, K.sand); const seen = near6.reduce((v, s) => Math.max(v, s.see), 0); q.uniform3fv(u.uSunC, [dawn[0], dawn[1] * (1 - seen * .55), dawn[2] * (1 - seen * .7)]); tri();
  return S.c;
}
try { shade = makeShade(); } catch (e) { console.warn('real view off:', e.message); shade = null; }
