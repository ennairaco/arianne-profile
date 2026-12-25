(()=>{
const $=s=>document.querySelector(s),B=document.body,calm=matchMedia('(prefers-reduced-motion: reduce)').matches,q=new URLSearchParams(location.search);
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
// role tabs
const tabs=[...document.querySelectorAll('[role=tab]')],pick=i=>tabs.forEach((t,k)=>{t.setAttribute('aria-selected',k===i);t.tabIndex=k===i?0:-1;$('#p'+k).hidden=k!==i});
tabs.forEach((t,i)=>{t.onclick=()=>pick(i);t.onkeydown=e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){const n=(i+d+tabs.length)%tabs.length;pick(n);tabs[n].focus()}}});

const cv=$('#gl'),load=$('#load'),nav=$('nav'),stops=[...document.querySelectorAll('.stop')],links=[...document.querySelectorAll('nav a[href^="#"]:not(.me)')];
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');io.unobserve(e.target)}}),{rootMargin:'0px 0px -9% 0px'});document.querySelectorAll('.rv').forEach(e=>io.observe(e));
$('.menu').onclick=e=>{if(e.target.closest('a'))e.currentTarget.open=false};
$('#copy').onclick=async e=>{const b=e.currentTarget,a='arianne.gabrielle.co@student.ateneo.edu';try{await navigator.clipboard.writeText(a);b.textContent='Copied'}catch(_){b.textContent=a}setTimeout(()=>b.textContent='Copy my email',2600)};
const plain=e=>{e&&console.error(e);B.classList.add('nogl');B.classList.remove('intro');load.remove();addEventListener('scroll',bar,{passive:true})};
let at='';const bar=()=>{const y=scrollY,h=innerHeight;B.classList.toggle('away',y>h*.25);let id='',past=false;for(const e of stops){const t=e.getBoundingClientRect().top;if(t<h*.45)id=e.id;if(t<h*.3)past=true}
 B.classList.toggle('past',past);if(id!==at){at=id;links.forEach(a=>a.hash==='#'+id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}};
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'});if(!gl)return plain();
const HEAD=`#version 300 es
precision highp float;
uniform vec2 R;uniform float T,W,rev;uniform vec2 C,M;uniform vec4 pulse;uniform sampler2D noi,trail,aur,plate,plateL,cab,cabL,peak,peakL,win,winL;uniform float hi;
float n(vec2 p){return texture(noi,p/64.).r;}
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
`;
/* Pass 1: the lights, drawn small because they are soft. Each pixel looks up through
   thin layers of sky and adds the curtains it crosses. */
const AUR=HEAD+`out vec4 o;
void main(){
 vec2 s=(gl_FragCoord.xy-.5*R)/R.x;vec2 uv=gl_FragCoord.xy/R;
 vec2 P=C+s*W;float k=pow(1.25/(W*R.y/R.x),.62);
 vec2 Pa=vec2(P.x-C.x*.55,P.y+.05)*k;
 float el=max(Pa.y,0.)*.92+.17;vec3 c=vec3(0);
 vec4 tr=texture(trail,uv);vec2 e=vec2(1./48.,1./27.);
 vec2 gr=vec2(texture(trail,uv+vec2(e.x,0)).r-texture(trail,uv-vec2(e.x,0)).r,texture(trail,uv+vec2(0,e.y)).r-texture(trail,uv-vec2(0,e.y)).r);
 float dt=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
 float pu=0.;if(pulse.w>0.){vec2 d=(uv-pulse.xy)*vec2(R.x/R.y,1.);pu=exp(-pow((length(d)-pulse.z*.75)/.09,2.))*exp(-pulse.z*1.5);}
 const int N=44;
 for(int i=0;i<N;i++){float t=(float(i)+dt)/float(N);float hh=.62+t*.85;
  vec2 p=vec2(Pa.x*1.15,1.)*hh/el*1.18;p.x+=M.x*.12;p-=gr*1.6*vec2(1.,1.);
  vec2 w=p*.33;float a1=n(w*1.1+vec2(T*.030,0.))-.5,a2=n(w*2.3+vec2(-T*.045,9.))-.5;
  float v=p.y*1.0+a1*3.4+a2*1.1+sin(p.x*.62+T*.06)*.75+p.x*.22-T*.018;
  float al=p.x+a1*2.6;
  float d1=abs(mod(v,1.9)-.95);float th=.055+.13*n(w*1.6+20.);
  float den=exp(-pow(d1/th,2.))+.16*exp(-pow(d1/(th*4.),2.));
  float ray=.38+.75*pow(n(vec2(al*4.6+a2*3.,T*.22)),1.5)+.45*pow(n(vec2(al*13.,T*.5+4.)),2.);
  float patchy=.22+.95*smoothstep(.22,.66,n(vec2(al*.42-T*.03,floor(v/1.9)*3.7+T*.02)));
  float vert=exp(-t*3.1)*smoothstep(0.,.05,t);
  vec3 col=mix(vec3(.10,1.,.42),vec3(.05,.78,.72),smoothstep(.12,.5,t));col=mix(col,vec3(.55,.24,.95),smoothstep(.40,.95,t));col=mix(vec3(.62,1.,.36),col,smoothstep(0.,.10,t));
  float amp=ray*vert*(patchy+tr.r*.75+pu*1.5);
  c+=col*den*amp*(1.+tr.r*.25);}
 c*=17./float(N);
 float rays=.5+.9*n(vec2(Pa.x*26./(.5+el),T*.5));c+=mix(vec3(.12,.95,.42),vec3(.72,.26,.95),smoothstep(.30,.85,uv.y))*tr.r*rays*.42;
 float open=smoothstep(0.,.5,rev*1.5-abs(uv.x-.5)*1.1);c*=open*mix(3.,1.,smoothstep(.3,1.,rev));
 c*=smoothstep(-.03,.10,Pa.y);
 float mxc=max(c.r,max(c.g,c.b));o=vec4(c*(1.-exp(-mxc*1.1))/max(mxc,.001)*.94,1);
}`;
const FIN=HEAD+`out vec4 o;
const vec4 PR=vec4(-1.1,-.2,2.2,.56),CB=vec4(.08,-.17,.60,.23),PK=vec4(-.30,-.06,.80,.32),WN=vec4(.375,-.098,.13,.0751);
float ins(vec2 p,vec4 r,out vec2 k){k=(p-r.xy)/r.zw;vec2 q=abs(k-.5);return smoothstep(.5,.45,max(q.x,q.y));}
vec4 land(vec2 p,out vec3 L,float b){vec2 u=(p-PR.xy)/PR.zw;vec2 e=step(0.,u)*step(u,vec2(1));vec4 c=texture(plate,u,b);c.a*=e.x*e.y;L=texture(plateL,u,b).rgb;
 vec2 k;float mk=ins(p,PK,k)*hi*smoothstep(1.3,.8,W);if(mk>0.){c=mix(c,texture(peak,k,b),mk);L=mix(L,texture(peakL,k,b).rgb,mk);}
 k=(p-CB.xy)/CB.zw;vec2 q=abs(k-.5);float m=smoothstep(.5,.46,max(q.x,q.y));if(m>0.){c=mix(c,texture(cab,k,b),m);L=mix(L,texture(cabL,k,b).rgb,m);}
 mk=ins(p,WN,k)*hi*smoothstep(.40,.24,W);if(mk>0.){c=mix(c,texture(win,k,b),mk);L=mix(L,texture(winL,k,b).rgb,mk);}return c;}
vec3 sky(vec2 P,vec2 s){
 float k=pow(1.25/(W*R.y/R.x),.62);float y=(P.y+.05)*k;
 vec3 c=mix(vec3(.030,.120,.175),vec3(.008,.026,.062),smoothstep(0.,.95,y));
 vec2 sp=vec2(P.x-C.x*.55,P.y)*k;
 for(int i=0;i<3;i++){float f=float(i);vec2 g=sp*(46.+f*38.)+f*17.;vec2 id=floor(g);float r=h(id);vec2 off=vec2(h(id+3.),h(id+7.))*.7+.15;float d=length(fract(g)-off);
  float px=W/R.x*k*(46.+f*38.);float sz=max(.035,px*.75);float b=smoothstep(.80,1.,r);c+=vec3(.82,.92,1.)*b*b*smoothstep(sz*1.5,0.,d)*(.65+.35*sin(T*(1.+r*3.)+r*60.))*(1.25-f*.25)*smoothstep(-.02,.3,y)*min(1.,.07/sz);}
 return c;}
void main(){
 vec2 s=(gl_FragCoord.xy-.5*R)/R.x,uv=gl_FragCoord.xy/R;
 vec2 P=C+s*W;vec2 Pl=P+M*vec2(.012,.004)*min(1.,W/.6);
 vec3 a=texture(aur,uv).rgb;
 vec3 c=sky(P,s);c=c*(1.-.45*max(a.r,max(a.g,a.b)))+a;
 vec3 L;vec4 g=land(Pl,L,0.);
 vec3 amb=textureLod(aur,vec2(uv.x,.72),4.2).rgb*.65+textureLod(aur,vec2(.5,.7),6.).rgb*.6;
 // open water
 float hy=-.062;
 if(Pl.y<0.&&g.a<.99){
  float dp=clamp((hy-Pl.y)/.3,0.,1.);float f=1./(dp+.03);
  vec2 r=vec2(n(vec2(Pl.x*22.,Pl.y*150.+T*.7))-.5,n(vec2(Pl.x*34.+7.,Pl.y*210.-T*.9))-.5)*(.004+.045*dp);
  float my=2.*hy-Pl.y;vec2 Pr=vec2(Pl.x+r.x*.6,max(my+r.y,hy+.002));
  vec2 ur=vec2(uv.x+r.x/W,uv.y+(Pr.y-Pl.y)*R.x/(W*R.y));
  vec3 sk=vec3(0);for(int i=0;i<4;i++)sk+=textureLod(aur,ur+vec2(0,float(i)*.035*(1.+dp*2.)),1.5+dp*2.).rgb*.25;
  vec3 w=vec3(.008,.036,.062)+sk*(.62-.34*dp);vec3 l2;vec4 m=land(Pr,l2,2.);w=mix(w,m.rgb*m.rgb*vec3(.34,.42,.50)+amb*l2.b*.16,m.a*.75*smoothstep(.30,.1,my));
  // cabin light on the water
  {vec3 l3;vec3 wm=vec3(0);for(int i=0;i<5;i++){vec4 z=land(vec2(Pl.x+r.x*1.2,-.095+float(i)*.012+r.y*.2),l3,3.);wm+=max(z.r-z.b-.10,0.)*z.a*smoothstep(.06,.12,Pl.x)*smoothstep(.72,.6,Pl.x);}w+=wm*vec3(1.15,.55,.18)*exp(-max(-.15-Pl.y,0.)*11.);}
  w+=vec3(.5,.8,.8)*.05*smoothstep(.72,.9,n(vec2(Pl.x*40.,Pl.y*260.+T)))*(1.-dp);
  c=mix(w,c,0.);}
 // snow takes the colour of the sky above it
 vec3 nn=vec3(L.r*2.-1.,L.g,0.);float up=.30+.70*clamp(nn.y,0.,1.);
 vec3 dir=textureLod(aur,clamp(vec2(uv.x+nn.x*.25,.68),0.,1.),4.).rgb;
 vec3 lnd=g.rgb*g.rgb*.86+(amb*.34+dir*.34)*vec3(1.,.95,.85)*L.b*up*(.35+g.g*.75);
 c=mix(c,lnd,g.a);
 float mist=smoothstep(.055,0.,abs(P.y+.048))*n(vec2(P.x*4.+T*.05,P.y*20.));c+=(vec3(.10,.16,.20)+amb*.22)*mist*.55*(1.-smoothstep(.9,.4,W));
 // snowfall in three depths
 for(int i=0;i<4;i++){float f=float(i),sc=mix(30.,8.,f/3.);vec2 p=s*sc;p.x+=T*(.10+.05*f)+sin(T*.4+f*2.+p.y*.5)*.25-M.x*(.15+.2*f);p.y+=T*(.42+.16*f);vec2 id=floor(p);float r=h(id+f*31.);
  if(r>.72){vec2 o2=vec2(h(id+1.3),h(id+5.1))*.6+.2;float rad=mix(.05,.10,h(id+9.));float d=length(fract(p)-o2);c+=(vec3(.75,.85,.92)+a*.4)*smoothstep(rad,rad*.2,d)*mix(.55,.28,f/3.)*rev;}}
 c*=1.-.25*smoothstep(.4,1.,length((uv-.5)*vec2(1.1,1.)));
 c=mix(c*.9,c,rev);c+=(h(gl_FragCoord.xy+fract(T))-.5)*.012;
 o=vec4(pow(max(c,0.),vec3(.86)),1);
}`;
const VS=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const prog=f=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,VS],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));const c={};return{p,u:k=>c[k]??=gl.getUniformLocation(p,k)}};
let A,F;try{A=prog(AUR);F=prog(FIN)}catch(e){return plain(e)}
gl.bindVertexArray(gl.createVertexArray());
const names=['noi','trail','aur','plate','plateL','cab','cabL','peak','peakL','win','winL'];const tex=names.map((_,i)=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);const w=i?gl.CLAMP_TO_EDGE:gl.REPEAT;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,w);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,i>1?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);return t});
for(const p of[A,F]){gl.useProgram(p.p);names.forEach((n,i)=>gl.uniform1i(p.u(n),i))}
const put=(i,s)=>{gl.activeTexture(gl.TEXTURE0+i);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s);if(i>1)gl.generateMipmap(gl.TEXTURE_2D)};
{const N=64,d=new ImageData(N,N);let x=11;for(let i=0;i<N*N;i++){x=(x*16807)%2147483647;d.data[i*4]=x%256;d.data[i*4+3]=255}put(0,d)}
// where the visitor has painted
const TW=48,TH=27,tr=new Float32Array(TW*TH),tb=new Uint8Array(TW*TH*4);
const fbo=gl.createFramebuffer();let aw,ah,vw,vh,asp,mob,scale=Math.min(devicePixelRatio||1,1.5);
function size(){vw=cv.clientWidth;vh=cv.clientHeight;asp=vw/vh;mob=asp<.9;cv.width=Math.round(vw*scale);cv.height=Math.round(vh*scale);
 const f=Math.sqrt(150000/(vw*vh));aw=Math.round(vw*f);ah=Math.round(vh*f);gl.activeTexture(gl.TEXTURE2);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,aw,ah,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex[2],0)}
let px=null,py=0,painted=0,mx=0,my=0,gx=0,gy=0,pl=[0,0,0,0],now=30,p=0,rev=1,ready=false,raf=0,prev=0;
function dab(x,y,a){const X=x/vw*TW,Y=(1-y/vh)*TH,r=3.1;for(let j=Math.max(0,Y-7|0);j<Math.min(TH,Y+8);j++)for(let i=Math.max(0,X-7|0);i<Math.min(TW,X+8);i++){const d=((i+.5-X)**2+((j+.5-Y)*.75)**2)/(r*r);tr[j*TW+i]=Math.min(1,tr[j*TW+i]+a*Math.exp(-d))}}
const over=e=>!e.target.closest?.('.card,nav');
addEventListener('pointermove',e=>{if(!vw)return;gx=e.clientX/vw*2-1;gy=e.clientY/vh*2-1;if(!over(e)){px=null;return}
 if(px!==null){const d=Math.hypot(e.clientX-px,e.clientY-py),n=Math.ceil(d/24);for(let i=1;i<=n;i++)dab(px+(e.clientX-px)*i/n,py+(e.clientY-py)*i/n,Math.min(.16,d*.006));painted+=d;}
 px=e.clientX;py=e.clientY},{passive:true});
addEventListener('pointerdown',e=>{if(!vw||!over(e)||e.target.closest('a,button'))return;px=e.clientX;py=e.clientY;pl=[px/vw,1-py/vh,0,1];dab(px,py,.7)},{passive:true});
addEventListener('pointerup',e=>{if(e.pointerType==='touch')px=null});document.addEventListener('pointerleave',()=>px=null);

const veil=$('#veil'),top_=$('#top'),home=$('#home'),lead=$('.lead'),hint=$('#hint'),proof=[...document.querySelectorAll('.proof li')],cat=$('#cat'),mew=$('#mew'),pup=$('#pup');let mt,mn=0;
cat.onclick=()=>{const w=['mew','prrr','the snowman is my boss','mrrp'];mew.textContent=w[mn++%4];const r=cat.getBoundingClientRect();mew.style.left=cl(r.left+r.width*.6,10,vw-170)+'px';mew.style.top=r.top-36+'px';mew.style.opacity=1;clearTimeout(mt);mt=setTimeout(()=>mew.style.opacity=0,1500)};
/* The camera route. Each section holds a view while its card is read; the open space before
   the next section is where the camera travels. x,y = what to look at, w = how wide the view is,
   end = where it has drifted to by the end of the section, hump = how far it pulls back on the way. */
const VIEW={summary:{at:[.372,-.066],w:[.40,.27],end:[.345,-.066]},projects:{at:[.443,-.062],w:[.125,.10],end:[.470,-.064]},experience:{at:[.155,.165],w:[.56,.40],end:[.115,.02],hump:.9},awards:{at:[-.05,.50],w:[1.30,.62],end:[.12,.62],hump:.1},education:{at:[.243,-.090],w:[.30,.21],end:[.262,-.088],hump:.15}};
let keys=[],lay='';
function route(max,W0,W1,x0,y0,ye){const k=[[max,.33,ye,W1,0]],H=innerHeight,off=(v,w,right)=>mob?[v[0],v[1]-.17*w/asp]:[v[0]+(right?.29:-.29)*w,v[1]];
 for(const e of stops){const r=e.getBoundingClientRect(),t=r.top+scrollY,v=VIEW[e.id];if(!v){k.push([Math.max(t,k[k.length-1][0]+1),x0,y0,W0,.05]);continue}
  const w=v.w[mob?1:0],R=e.classList.contains('right');k.push([t-H*.06,...off(v.at,w,R),w,v.hump||0],[t+r.height-H*.9,...off(v.end,w,R),w,0])}return k}
function along(y){let i=0;while(i<keys.length-2&&y>keys[i+1][0])i++;const a=keys[i],b=keys[i+1],l=cl((y-a[0])/(b[0]-a[0])),t=i%2?l:ss(0,1,l),hold=i%2;
 let W=Math.exp(Math.log(a[3])*(1-t)+Math.log(b[3])*t);const k=!hold&&!b[4]&&Math.abs(Math.log(a[3]/b[3]))>.2?(a[3]-W)/(a[3]-b[3]):t;W*=1+b[4]*4*t*(1-t);return[a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k,W]}
let sy=scrollY;const kick=()=>{if(!raf&&ready)raf=requestAnimationFrame(draw)};let slow=0,fr=0,bow=0,hi=0,hiOk=0;
function draw(ms){raf=0;const gap=ms-prev,dt=Math.min(.05,gap/1000||.016);prev=ms;if(!calm)now+=dt;
 if(gap<250&&rev>=1){slow+=gap;if(++fr===50){if(slow/50>26&&scale>.75){scale*=.8;size()}slow=fr=0}}
 bar();const max=home.offsetHeight-innerHeight,goal=calm||max<9?0:cl(scrollY/max);p+=(goal-p)*(1-Math.exp(-dt*9));if(Math.abs(p-goal)<1e-4)p=goal;sy+=(scrollY-sy)*(1-Math.exp(-dt*7));if(Math.abs(sy-scrollY)<.2)sy=scrollY;
 hi=Math.min(1,hi+hiOk*dt*2);const e=1-Math.exp(-dt*3.5);mx+=(gx-mx)*e;my+=(gy-my)*e;const dk=Math.exp(-dt*.62);for(let i=0;i<tr.length;i++){tr[i]*=dk;tb[i*4]=tr[i]*255}
 if(pl[3]){pl[2]+=dt;if(pl[2]>3.5)pl[3]=0}
 const z=ss(.06,1,p),H0=mob?1.36:1.16,W0=Math.min(2.12,H0*asp),W1=mob?.34:.60;let W=W0*Math.pow(Math.min(1,W1/W0),z);
 const y0=(mob?-.655:-.245)+W0/asp/2,x0=mob?.33:Math.max(-.10,W0/2-1.08),y1=(mob?-.02:-.02),k=W0>W1?(W0-W)/(W0-W1):z,ye=y1+(mob?0:.02);let C=[x0+(.33-x0)*k,y0+(ye-y0)*k];
 const tag=[vw,vh,document.documentElement.scrollHeight].join();if(tag!==lay){lay=tag;keys=route(max,W0,W1,x0,y0,ye)}
 if(!calm&&sy>max){const c=along(sy);C=[c[0],c[1]];W=c[2];const end=keys[keys.length-1][0];if(sy>end-60&&!bow){bow=1;pl=[.62,.72,0,1]}else if(sy<end-900)bow=0}
 gl.activeTexture(gl.TEXTURE1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,TW,TH,0,gl.RGBA,gl.UNSIGNED_BYTE,tb);
 for(const[P,w,h,t]of[[A,aw,ah,fbo],[F,cv.width,cv.height,null]]){gl.bindFramebuffer(gl.FRAMEBUFFER,t);gl.viewport(0,0,w,h);gl.useProgram(P.p);
  gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,t?null:tex[2]);if(!t)gl.generateMipmap(gl.TEXTURE_2D);
  gl.uniform2f(P.u('R'),w,h);gl.uniform1f(P.u('T'),now);gl.uniform1f(P.u('W'),W);gl.uniform1f(P.u('rev'),rev);gl.uniform1f(P.u('hi'),hi);gl.uniform2f(P.u('C'),...C);gl.uniform2f(P.u('M'),mx,-my);gl.uniform4f(P.u('pulse'),...pl);gl.drawArrays(gl.TRIANGLES,0,3)}
 const u=vw/W,cs=.021,pm=Math.min(1,W/.6),cx=(.437-C[0]-mx*.012*pm)*u+vw/2,cy=vh/2-(-.128-C[1]+my*.004*pm)*u;cat.style.visibility=cx>-90&&cx<vw+90&&cy>0&&cy<vh+200&&W<1.9&&W>.15?'visible':'hidden';cat.style.transform=`translate(${cx-cs*u/2}px,${cy-cs*u}px) scale(${cs*u/100})`;
 if(px!==null)pup.setAttribute('transform',`translate(${cl((px-cx)/200,-1,1)*1.7} ${cl((py-cy)/200,-1,1)})`);
 const o=1-ss(.05,.24,p);veil.style.opacity=o;top_.style.opacity=ss(.26,.5,p);{lead.style.opacity=o;lead.style.visibility=o<.02?'hidden':'visible';lead.style.transform=`translateY(${(o-1)*50}px)`;if(p>.05)hint.style.opacity=0}
 proof.forEach((l,i)=>{const a=ss(.30+i*.07,.42+i*.07,p);l.style.opacity=a;l.style.transform=`translateY(${(1-a)*36}px)`});
 if(!document.hidden&&(!calm||hi<hiOk))kick()}
addEventListener('scroll',()=>{bar();kick()},{passive:true});document.addEventListener('visibilitychange',kick);
addEventListener('resize',()=>{if(ready&&(cv.clientWidth!==vw||cv.clientHeight!==vh)){size();kick()}});

// sharper close-ups for the zooms, fetched after the first view is up
const more=()=>Promise.all(['peak','peak-light','win','win-light'].map((n,i)=>new Promise((ok,no)=>{const m=new Image;m.onload=()=>m.decode().then(()=>{gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);put(7+i,m);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);ok()},no);m.onerror=no;m.src=`img/${n}.webp`}))).then(()=>{hiOk=1;kick()},()=>{});
let seen;try{seen=sessionStorage.getItem('ac-sky')}catch(e){}
const full=(q.has('intro')||!seen)&&!calm&&scrollY<50;B.classList.toggle('intro',full);let got=0;
gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
Promise.all(['plate','plate-light','cabin','cabin-light'].map((n,i)=>new Promise((ok,no)=>{const m=new Image;m.onload=()=>{put(3+i,m);$('#lp').textContent=++got*15+'%';ok()};m.onerror=()=>no(Error('image '+n));m.src=`img/${n}.webp`}))).then(()=>{
 gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);size();ready=true;more();try{sessionStorage.setItem('ac-sky',1)}catch(e){}
 if(!full){load.remove();return kick()}
 rev=0;const t0=performance.now(),st=()=>{const t=(performance.now()-t0)/1000;rev=ss(.1,1.9,t);$('#lp').textContent=Math.round(60+40*cl(t/1.2))+'%';if(t>.5)$('#ls').textContent='There they are';kick();if(t>.9)load.style.opacity=0;if(t>1.2)B.classList.remove('intro');if(t<2)return setTimeout(st,16);rev=1;load.remove()};st()}).catch(plain);
window.__s={set p(v){p=v},snap(){sy=scrollY},get scale(){return scale}};
})();
