// Murth's own particle engine, with forms Murth drew. The light spells the title, then becomes each section's shape.
(() => {
  const title = document.querySelector('h1'), html = document.documentElement
  if (!title || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const canvas = document.createElement('canvas')
  canvas.className = 'light'
  canvas.setAttribute('aria-hidden', 'true')
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' })
  if (!gl) return
  const HDR = !!gl.getExtension('EXT_color_buffer_float')
  const TAU = Math.PI * 2, N = matchMedia('(pointer: coarse)').matches ? 45000 : 90000
  const scenes = [...document.querySelectorAll('main [data-shape]')], orb = !!document.querySelector('.hero [data-shape="orb"]')
  const rnd = a => (Math.random() - .5) * 2 * a

  /* ---------- forms: r is four random numbers, t the time, p the point, c its color ---------- */
  const ORB = `
float w = fract(r.w*1.0), e = fract(w*613.0), e2 = fract(w*3571.0), T = t*0.5; vec3 white = vec3(0.97,1.0,0.99), mint = vec3(0.40,0.95,0.84), blue = vec3(0.20,0.42,1.0), rose = vec3(1.0,0.56,0.42);
float k = floor(w*3.9999), row = floor(r.y*40.0), lane = e < 0.6 ? (row + 0.5)/20.0 - 1.0 : r.y*2.0 - 1.0, x = r.x*2.0 - 1.0;
float ph = k*1.45, roll = sin(2.6*x + T + ph + 1.1*lane) + 0.55*sin(4.3*x - T*1.25 + ph*2.0 - 1.7*lane) + 0.35*sin(3.1*lane + T*0.8 + ph);
float y = (k - 1.5)*0.17 + 0.165*roll*(1.0 - 0.45*x*x), room = 0.86*sqrt(max(0.0, 1.0 - y*y*1.35)), disc = sqrt(1.0 - lane*lane*0.98);
p = vec3(x*disc*room, y, lane*room*0.8);
float crest = smoothstep(0.2, 1.7, roll), facing = 0.5 + 0.5*cos(2.6*x + T + ph + 1.1*lane);
// The storm reaches in from one side, and is calmed again and again
float storm = pow(smoothstep(0.16, -1.02, x + 0.17*sin(T*0.9) + 0.12*sin(2.0*lane + T*1.6 + ph)), 1.4);
vec4 h = fract(sin((row + k*41.0 + 1.0)*vec4(12.9898,78.233,37.719,93.989))*43758.5453)*TAU;
p += storm*vec3(0.24*sin(7.0*x + h.x + T) + 0.14*sin(13.0*x + h.y - T*1.4) - 0.10, 0.36*sin((4.0 + 0.5*h.z)*x + h.w + T*1.1) + 0.18*sin(11.0*x + h.x - T*1.3), 0.40*sin(6.0*x + h.y - T*0.8) + 0.18*sin(10.0*x + h.z + T*1.2));
vec3 stray = ball(fract(r.zy*vec2(1.0,57.3))); p += stray*(0.004 + 0.05*pow(e2, 8.0) + storm*(0.012 + 0.42*pow(e2, 9.0)));
c.rgb = mix(mix(blue, mint, clamp(0.25 + k*0.22 + 0.25*roll, 0.0, 1.0)), k == 0.0 ? rose : white, crest*(k == 0.0 ? 0.9 : 0.55));
c.rgb = mix(c.rgb, mix(vec3(0.45,0.35,1.0), rose, 0.5 + 0.5*sin(h.x)), 0.55*storm);
c.a = (0.06 + 0.32*facing*facing + 0.65*crest)*smoothstep(1.0, 0.55, abs(lane))*(0.55 + 0.45*smoothstep(-0.8, 0.8, lane))*1.7*mix(smoothstep(1.0, 0.7, x), 1.0, storm) + 0.42*storm*(1.0 - 0.7*e2);
p.yz *= rot(0.42); p.xy *= rot(-0.22 + 0.05*sin(t*0.2)); p *= 1.08;`
  const FORMS = {
    jellyfish: { w: 470, h: 760, organic: 0.08, arrive: 0, size: 1, tint: [.006,.012,.04], glsl: `
float ph=t*1.35; float B=pow(0.5+0.5*sin(ph+0.6*sin(ph)),1.6); float R=0.66*(1.0-0.17*B), H=0.46*(1.0+0.22*B); float Y=0.46+0.07*sin(ph-1.3); float k=r.w;
if(k<0.40){ float a=r.x*TAU, v=sqrt(r.y); bool rib=k>=0.25&&k<0.35; bool lip=k>=0.35; if(rib){ a=(floor(r.x*24.0)+0.5)*TAU/24.0+(r.z-0.5)*0.012+0.025*sin(v*9.0+floor(r.x*24.0))*v; } if(lip) v=1.0-r.y*r.y*0.035; float th=v*1.72; float sc=abs(sin(a*12.0)); float rr=R*sin(th)*(1.0-0.09*smoothstep(0.8,1.0,v))*(1.0+0.025*sc*v*v*v); p=vec3(cos(a)*rr, Y+H*cos(th)-0.035*sc*smoothstep(0.85,1.0,v), sin(a)*rr); vec3 n=normalize(vec3(cos(a)*sin(th)/R, cos(th)/H, sin(a)*sin(th)/R)); float f=pow(1.0-abs(n.z),2.0); c.rgb=mix(vec3(0.25,0.55,1.0),vec3(0.75,0.5,1.0),smoothstep(0.5,1.0,v)); c.rgb=mix(c.rgb,vec3(0.8,0.97,1.0),f*0.7); c.a=0.08+0.55*f+0.25*pow(max(0.0,dot(n,normalize(vec3(-0.5,0.7,0.5)))),5.0); if(rib){ c.rgb=mix(c.rgb,vec3(0.75,0.92,1.0),0.6); c.a=(0.18+0.45*v)*(0.6+0.4*f); } if(lip){ c.rgb=mix(vec3(0.6,0.75,1.0),vec3(1.0,0.6,0.85),sc); c.a=0.38+0.25*pow(sc,8.0); } }
else if(k<0.46){ float i=floor(r.x*4.0); float a=i*PI*0.5+0.55; float l=(r.y-0.5)*TAU*0.78; float wob=1.0+0.08*sin(l*9.0+i); float th=0.66-cos(l)*0.27*wob+(r.z-0.5)*0.07; float az=a+sin(l)*0.27*wob/sin(0.66); p=vec3(cos(az)*sin(th)*R*0.78, Y+H*0.78*cos(th), sin(az)*sin(th)*R*0.78); c=vec4(1.0,0.5,0.72,0.38); }
else if(k<0.68){ float i=floor(r.x*4.0), s=r.y; float a=i*PI*0.5+0.3+s*1.8+0.4*sin(t*0.3+i); float e=r.z*2.0-1.0; e=sign(e)*pow(abs(e),0.45); float wd=0.135*pow(1.0-s,0.6)*smoothstep(0.0,0.15,s)+0.008; float sp=0.05+0.23*sin(s*2.2)*(1.0-0.3*B); vec3 m=vec3(cos(a)*sp+0.09*s*sin(s*6.0-ph+i*1.7), Y+H*0.45-s*(1.25+0.14*i), sin(a)*sp+0.09*s*cos(s*5.0-ph+i*2.3)); float tw=a+s*5.0-t*0.4; float fr=sin(s*48.0+e*2.0-t*1.8+i)*0.05*e*e*(1.0-0.5*s); p=m+vec3(cos(tw),0.0,sin(tw))*e*wd+vec3(-sin(tw),0.4,cos(tw))*fr; c.rgb=mix(vec3(1.0,0.72,0.82),vec3(0.68,0.45,1.0),s); c.a=(0.16+0.72*pow(abs(e),4.0))*(1.0-0.55*s); }
else if(k<0.94){ float i=floor(r.x*30.0), h=fract(sin(i*12.9)*437.5), s=r.y; float a=i*TAU/30.0+h*0.15; float Bl=pow(0.5+0.5*sin(ph-s*3.5),1.6); float rr=0.66*(1.0-0.17*Bl)*0.91*(1.0-0.3*sin(s*2.6))+0.12*s*s*(h-0.3); float L=0.9+1.0*h; p=vec3(cos(a)*rr, Y+H*cos(1.72)-s*L, sin(a)*rr); p.x+=s*(0.11*sin(s*8.0*(0.7+h*0.6)-ph+h*20.0)+0.03*sin(s*23.0-t*2.0+i)); p.z+=s*0.11*cos(s*7.0-ph+h*31.0); p.xz+=(r.zz-0.5)*0.006*(1.0-s); c.rgb=mix(vec3(0.7,0.8,1.0),vec3(0.55,0.35,0.95),s); float bead=pow(0.5+0.5*sin(s*70.0-t*2.5+h*40.0),10.0); c.a=(0.32+0.6*bead)*pow(1.0-s,0.65); }
if(k<0.94){ p.xy-=vec2(0.0,0.3); p.xz*=rot(t*0.09); p.yz*=rot(-0.2); p.xy*=rot(0.13*sin(t*0.17)+0.08); p.xy+=vec2(0.07*sin(t*0.21),0.3+0.04*sin(t*0.31)); }
else { float s=fract(r.y-t*0.012*(0.5+r.z)); p=vec3((r.x-0.5)*2.4+0.04*sin(t*0.4+r.z*30.0), s*3.2-1.6, r.z*1.4-0.9); c=vec4(0.5,0.75,1.0,0.3*sin(PI*s)*step(0.6,fract(r.x*91.0))); }` },
    flower: { w: 480, h: 760, organic: 0.15, arrive: 1, size: 1, tint: [.022,.004,.008], glsl: `
float k=r.w, o=u.x; vec3 C=vec3(0.0,0.6,0.0); float ca=cos(0.66), sa=sin(0.66); float sway=0.025*sin(t*0.5);
if(k<0.70){ float N=30.0; float i=floor(r.x*N), f=i/(N-1.0), h=fract(sin(i*78.2)*4375.5); bool edge=k<0.22; float e=r.z*2.0-1.0; float s=sqrt(r.y); if(edge){ if(k<0.17){ s=1.0; } else { e=sign(e); s=r.y; } } float top=1.0-0.2*e*e*e*e-0.05*e*e+0.035*cos(e*5.0+h*6.0)*e*e-0.035*exp(-e*e*40.0); s*=top; float L=mix(0.34,0.82,pow(f,0.8))*(0.94+0.12*h); float a0=mix(0.75,1.55,f); float a1=mix(mix(-0.75,-0.5,f), mix(-0.65,1.35,pow(f,1.6)), o)+(h-0.5)*0.2; float K=a1-a0; if(abs(K)<0.01) K=0.01; float al=a0+K*s; float rr=L*(cos(a0)-cos(al))/K; float y=L*(sin(al)-sin(a0))/K; float curl=smoothstep(0.35,0.9,f)*o*pow(s/top,5.0)*(0.5+0.5*e*e); rr+=0.07*curl; y-=0.11*curl; float hw=mix(2.0,1.02,f)*(0.3+0.7*sin(min(s,0.85)*PI*0.62)); float phi=i*2.39996+e*hw+0.12*o*sin(t*0.13); rr*=1.0+0.08*e+0.025*sin(e*7.0+h*20.0)*s; y+=0.012*sin(e*11.0+i)*s*s; vec3 v=vec3(cos(phi)*rr, y-0.22+0.04*(1.0-f), sin(phi)*rr); float front=v.z*ca+(v.y)*sa; p=vec3(v.x, v.y*ca-v.z*sa, front)+C; vec3 deep=vec3(0.55,0.0,0.09), red=vec3(1.0,0.07,0.2); c.rgb=mix(deep,red,s*s); float lit=clamp(0.62-0.55*v.x+0.4*front,0.2,1.0); c.a=(0.05+0.2*s*s*s)*(0.5+lit); if(edge){ c.rgb=mix(red,vec3(1.0,0.55,0.62),0.35+0.45*lit*f); c.a=(k<0.17?0.3+0.45*lit:0.1+0.15*lit)*smoothstep(0.1,0.5,s); } }
else if(k<0.77){ float s=r.y; vec3 A=C+vec3(0.0,-0.2,-0.14), M=vec3(-0.14,-0.35,0.0), B=vec3(0.06,-1.48,0.0); p=limb(A,M,B,s,r.z*TAU,0.024,0.019); c=vec4(0.3,0.68,0.3,0.25+0.5*max(0.0,cos(r.z*TAU+2.2))); if(fract(r.x*13.0)<0.03){ float j=floor(r.x*9.0); float q=0.15+j*0.09; vec3 b=bez(A,M,B,q); float sd=mod(j,2.0)*2.0-1.0; p=b+vec3(sd*(0.02+0.045*r.y),0.025*r.y*r.y,0.0)+(r.xyz-0.5)*0.01*(1.0-r.y); c.a=0.7; } }
else if(k<0.82){ float i=floor(r.x*5.0); float a=i*TAU/5.0+0.4; float s=r.y, e=r.z*2.0-1.0; float rr=0.04+s*0.5-0.1*s*s; float y=-0.22+0.12*s-0.42*s*s*(1.0-0.3*o); float phi=a+e*0.2*(1.0-s)/(0.25+s); vec3 v=vec3(cos(phi)*rr,y,sin(phi)*rr); p=vec3(v.x,v.y*ca-v.z*sa,v.z*ca+v.y*sa)+C; c=vec4(0.32,0.7,0.3,0.15+0.45*pow(abs(e),4.0)); }
else if(k<0.975){ float j=step(0.5,r.x); float sd=j*2.0-1.0; vec3 A=vec3(-0.035-0.01*j,-0.55+0.34*j,0.0); A.x=mix(-0.05,-0.045,j); vec3 B=A+vec3(sd*0.19,0.08,0.06); float g=fract(r.x*2.0); vec3 E=B+vec3(sd*0.55,0.1-0.06*j,0.08); vec3 M=(B+E)*0.5+vec3(0.0,0.13,0.0); if(g<0.07){ p=limb(A,(A+B)*0.5+vec3(0.0,0.04,0.0),B,r.y,r.z*TAU,0.012,0.008); c=vec4(0.3,0.65,0.3,0.45); } else { float s=r.y, e=r.z*2.0-1.0; int m=0; if(g<0.25){ e=sign(e); } else if(g<0.33){ e=(r.z-0.5)*0.03; m=1; } else if(g<0.55){ float n=(floor(r.z*7.0)+1.0)/9.0; float side=sign(fract(r.z*70.0)-0.5); float q=fract(r.y*17.0); s=n+q*0.17; e=side*q*0.9; m=1; } float W=0.23*pow(sin(PI*pow(clamp(s,0.0,1.0),0.75)),0.9)*(1.0+0.07*fract(s*17.0)); vec3 m0=bez(B,M,E,s); p=m0+vec3(0.0,e*W,abs(e)*W*0.7-0.03*sin(s*9.0)*e); c.rgb=mix(vec3(0.08,0.45,0.25),vec3(0.4,0.85,0.35),r.z); c.a=0.07+0.16*max(0.0,e); if(m==1){ c=vec4(0.55,0.95,0.5,0.35); } else if(abs(e)>0.99){ c=vec4(0.45,0.9,0.45,0.55); } } }
else { float s=fract(r.y+t*0.008); p=vec3((r.x-0.5)*2.2, s*2.8-1.4, r.z-0.7); c=vec4(1.0,0.6,0.55,0.35*sin(PI*s)*step(0.7,fract(r.x*53.0))); }
if(k<0.975){ p.x+=sway*(p.y+1.45)*0.6; }` },
    wave: { w: 493, h: 780, organic: 0.3, arrive: 4, size: 1.1, tint: [.004,.014,.042], glsl: `
float k=r.w; float T=t*0.45; float roll=sin(T), roll2=sin(T-1.1);
if(k<0.66){ float z=r.y*2.0-1.0; float n=noise(vec3(z*2.2,t*0.18,1.0))-0.5; float H=1.0+0.07*roll-0.28*z*z+0.22*n; vec2 tip=vec2(0.55+0.09*roll2+0.1*n, 0.12-0.1*roll2); vec2 P; bool foam=k>=0.44; float s=r.x; float lines=floor(r.z*46.0);
 if(foam){ float g=fract(r.z*7.0); s=1.0+(r.x*r.x)*0.0; s=r.x; }
 if(!foam){ if(k<0.24){ s=fract(r.x+t*0.012); if(s<0.45){ float q=s/0.45; P=bez(vec2(-1.4,-0.5),vec2(-0.7,-0.42),vec2(-0.46,0.14),q); } else if(s<0.73){ float q=(s-0.45)/0.28; P=bez(vec2(-0.46,0.14),vec2(-0.22,0.66),vec2(0.18,0.64),q); } else { float q=(s-0.73)/0.27; P=bez(vec2(0.18,0.64),vec2(0.6,0.6),tip,q); } } else { if(s<0.4){ float q=s/0.4; P=bez(tip,vec2(0.4,0.52),vec2(0.05,0.38),q); } else { float q=fract((s-0.4)/0.6-t*0.02); P=q<0.5?bez(vec2(0.05,0.38),vec2(-0.3,0.1),vec2(0.02,-0.27),q*2.0):bez(vec2(0.02,-0.27),vec2(0.34,-0.62),vec2(1.4,-0.5),q*2.0-1.0); } }
  float depth=fract(r.z*13.7); P.y-=depth*depth*0.09; P.x+=depth*0.02; float stripe=pow(0.5+0.5*sin(z*38.0+P.x*5.0+noise(vec3(P*3.0,z))*5.0),5.0); P.y=P.y>-0.35?-0.35+(P.y+0.35)*H:P.y; float top=smoothstep(-0.2,0.65,P.y); c.rgb=mix(vec3(0.02,0.16,0.42),vec3(0.1,0.7,0.78),top); c.rgb=mix(c.rgb,vec3(0.72,0.92,1.0),stripe*0.7); c.a=(0.07+0.5*stripe+0.12*top)*(1.0-0.5*depth); }
 else { float m=fract(r.z*31.0); if(k<0.54){ s=r.x; P=s<0.5?bez(vec2(-0.46,0.14),vec2(-0.22,0.66),vec2(0.18,0.64),0.3+s*1.4):bez(vec2(0.18,0.64),vec2(0.6,0.6),tip,s*2.0-1.0); float cl=noise(vec3(P*11.0-vec2(t*0.5,0.0),z*6.0)); P+=vec2(0.3,1.0)*(cl-0.4)*0.14*r.z; P.y+=(m-0.5)*0.025; c=vec4(0.86,0.95,1.0,0.12+0.8*smoothstep(0.42,0.75,cl)); }
  else if(k<0.59){ float id=floor(r.x*26.0), q=r.y; z=(id+0.5)/13.0-1.0; float hh=fract(sin(id*91.7)*431.3); vec2 a=bez(vec2(0.18,0.64),vec2(0.6,0.6),tip,0.55+0.45*hh); vec2 b=a+vec2(0.13+0.06*hh,-0.04), e=a+vec2(0.1+0.04*sin(t+id),-0.19-0.08*hh); P=bez(a,b,e,q)+(vec2(r.z,m)-0.5)*0.035*(1.0-q); z+=(r.x*26.0-id-0.5)*0.03; c=vec4(0.85,0.95,1.0,0.6*(1.0-q*0.6)); }
  else { float q=fract(r.x+t*(0.13+0.08*m)); vec2 a=bez(vec2(0.18,0.64),vec2(0.6,0.6),tip,r.z); P=a+vec2((0.1+0.5*m)*q, (0.2+0.3*fract(m*7.0))*q-0.95*q*q)+(vec2(fract(m*17.0),fract(m*23.0))-0.5)*0.08; c=vec4(0.8,0.92,1.0,0.65*(1.0-q)*step(0.3,fract(m*41.0))); }
  P.y=-0.35+(P.y+0.35)*H; }
 P.x+=0.16*z*0.5+0.06*n+0.04*roll2; p=vec3(P.x*1.08-0.04, P.y*1.12-z*0.11, z*0.55); c.a*=(1.0-smoothstep(0.8,1.12,abs(p.x)))*(1.0-0.35*smoothstep(0.6,1.0,abs(z))); }
else if(k<0.90){ float x=r.x*2.3-1.15, d=r.y; float row=floor(d*22.0)/22.0+0.008*r.z; float w=sin(x*5.0-t*0.7+row*23.0)*0.035+sin(x*11.0+t*0.5+row*51.0)*0.014+(noise(vec3(x*4.0-t*0.2,row*30.0,t*0.1))-0.5)*0.08; p=vec3(x, -0.47-row*0.85+w*(0.6+row), row-0.3); float cr=smoothstep(0.01,0.055,w); float moon=exp(-pow((x+0.52+0.04*sin(row*60.0+t))/(0.07+row*0.16),2.0)); c.rgb=mix(vec3(0.04,0.2,0.48),vec3(0.65,0.85,1.0),max(cr*0.7,moon)); c.a=(0.14+0.35*cr+0.6*moon*step(0.0,w+0.01))*(1.0-smoothstep(0.75,1.0,row))*(1.0-smoothstep(0.85,1.15,abs(x))); }
else if(k<0.975){ vec3 m=vec3(-0.52,0.98,-0.3); if(k<0.952){ vec3 d=ball(r.xy); p=m+d*0.17; float cr=noise(d*3.5+4.0); c=vec4(1.0,0.95,0.84,(0.2+0.6*max(0.0,dot(d,normalize(vec3(-0.4,0.4,0.8)))))*(0.45+0.9*smoothstep(0.3,0.65,cr))*0.7); } else { float a=r.x*TAU; p=m+vec3(cos(a),sin(a),0.0)*(0.18+0.3*r.y*r.y); c=vec4(0.55,0.7,1.0,0.13*(1.0-r.y)); } }
else { p=vec3(r.x*2.2-1.1, 0.35+r.y*1.15, -0.8); c=vec4(0.75,0.85,1.0,step(0.85,r.z)*(0.3+0.3*sin(t*1.3+r.z*400.0))); }` },
    universe: { w: 493, h: 800, organic: 0.1, arrive: 2, size: 1.3, tint: [.006,.007,.022], glsl: `
float k=r.w; float spin=t*0.045; vec3 v; float R, th; float K=2.5;
if(k<0.90){ float g1=sqrt(-2.0*log(r.z+0.001))*cos(TAU*fract(r.z*91.7+r.x*7.0));
 if(k<0.45){ R=0.12+1.25*pow(r.x,1.15); float arm=floor(r.y*2.0); float sp=(fract(r.y*2.0)-0.5); float fine=step(0.82,fract(r.x*37.0)); if(fine>0.5) arm+=0.5; sp=sign(sp)*sp*sp*(3.0+fine); float cl=noise(vec3(R*9.0,arm*7.0,sp*5.0)); th=K*log(R)+arm*PI+sp*0.9/(0.6+R)+(cl-0.5)*0.55+spin; float cl2=noise(vec3(cos(th-spin*1.6)*R*14.0,sin(th-spin*1.6)*R*14.0,2.0)); c.rgb=mix(vec3(1.0,0.82,0.65),mix(vec3(0.2,0.45,1.0),vec3(0.65,0.82,1.0),r.z*r.z),smoothstep(0.1,0.45,R)); c.a=(0.12+0.95*smoothstep(0.42,0.75,cl2))*(1.0-smoothstep(0.85,1.37,R))*(1.0-0.5*fine); if(fract(r.z*57.0)<0.004){ c=vec4(0.85,0.92,1.0,1.6); } }
 else if(k<0.50){ float id=floor(r.x*90.0), h=fract(sin(id*12.9)*4375.5), h2=fract(h*71.3); R=0.25+0.85*h; th=K*log(R)+floor(h2*2.0)*PI+(h2-0.5)*0.3+spin; R+=g1*0.014; th+=(r.y-0.5)*0.07/R; c=vec4(1.0,0.35,0.62,0.55*(1.0-smoothstep(0.85,1.2,R))); }
 else if(k<0.60){ R=0.14+0.95*r.x; float arm=floor(r.y*2.0); float cl=noise(vec3(R*13.0,arm*3.0,fract(r.y*2.0)*3.0)); th=K*log(R)+arm*PI-0.48+(cl-0.5)*0.6+(fract(r.y*2.0)-0.5)*0.16+spin; c=vec4(0.55,0.22,0.12,0.22*smoothstep(0.3,0.7,cl)*(1.0-smoothstep(0.7,1.05,R))); }
 else if(k<0.76){ R=-0.34*log(1.0-r.x*0.97); th=r.y*TAU+spin*0.7; float d=abs(sin(th-K*log(R+0.001)-spin+0.48)); float lane=1.0-0.8*(1.0-smoothstep(0.0,0.55,d))*step(0.15,R)*step(0.0,cos(2.0*(th-K*log(R+0.001)-spin+0.48))); c=vec4(mix(vec3(1.0,0.72,0.48),vec3(0.3,0.42,0.85),smoothstep(0.15,0.8,R)),0.2*lane*(1.0-smoothstep(0.9,1.35,R))); }
 else { vec3 d=ball(r.xy); float q=pow(r.z,2.2); R=q*0.34; vec3 b=d*R; v=vec3(b.x,b.y*0.55,b.z); c.rgb=mix(vec3(1.0,0.95,0.82),vec3(1.0,0.55,0.22),smoothstep(0.02,0.22,R)); c.a=0.09+0.22*smoothstep(0.02,0.3,R); }
 if(k<0.76) v=vec3(cos(th)*R, g1*0.018*(1.0+exp(-R*5.0)*3.0), sin(th)*R);
 float inc=1.05; vec3 s=vec3(v.x, v.z*cos(inc)+v.y*sin(inc), v.z*sin(inc)-v.y*cos(inc)); s.xy*=rot(-0.95); p=s*vec3(1.05,1.05,0.7); }
else if(k<0.915){ float a=r.x*TAU, q=r.y*r.y; p=vec3(cos(a),sin(a),0.0)*q*0.42; c=vec4(1.0,0.72,0.42,0.09*(1.0-r.y)); }
else { p=vec3((r.x-0.5)*2.4,(r.y-0.5)*3.4,-0.4-r.z); float h=fract(r.x*173.0); c.rgb=mix(vec3(0.6,0.75,1.0),vec3(1.0,0.85,0.65),step(0.75,fract(r.y*91.0))); c.a=(0.1+0.9*pow(h,12.0))*(0.75+0.25*sin(t*1.5+r.z*300.0))*step(0.5,fract(r.z*37.0)); }` },
    orb: { w: 460, h: 460, organic: 0.35, arrive: 0, size: 0.42, tint: [.012,.02,.024], glsl: `
${ORB}` }
  }
  // Drawings that come with the site fill the width of the page
  for (const s of scenes) { const code = s.querySelector('script[type="x-shader"]'); if (code) FORMS[s.dataset.shape] = { wide: true, organic: .1, arrive: 0, size: 1, tint: [.008, .012, .022], timed: /\bq\./.test(code.textContent), glsl: code.textContent, words: [...code.textContent.matchAll(/^\/\/ text (\S+) (\S+) (\S+) (\S+) (.+)$/gm)].map(m => [...m.slice(1, 5).map(Number), m[5]]), play: s.querySelector('script[type="x-play"]')?.textContent } }
  const KNOWN = [[/murth|orb|globe/i, 'orb'], [/jelly|medusa/i, 'jellyfish'], [/flower|rose|bloom/i, 'flower'], [/wave|\bsea\b|ocean/i, 'wave'], [/universe|galax|space|stars|cosmos|everything/i, 'universe']]
  // A word is a list of points, held in aQ
  // The orb above the title: u holds its radius, its height above the words, and how bright the words are
  const HERO = { organic: 0, arrive: 0, tint: [.012, .02, .024], glsl: `if (r.w < 0.5) { r.w *= 2.0;
${ORB}
p = p*u.y + vec3(0.0, u.z, 0.0); } else { p = q.xyz; c = vec4(uInk, u.w); }` }
  const WORD = { organic: 0, arrive: 0, tint: [.012, .018, .022], glsl: 'p = q.xyz; c = vec4(uInk, 1.0);' }

  /* ---------- shaders ---------- */
  const HEAD = `#version 300 es
precision highp float; precision highp int;
#define PI 3.14159265
#define TAU 6.2831853
`
  const LIB = `
uniform float uT,uAspect,pulse,uMix,uOrganic,uAlpha,uWord; uniform int uArrive; uniform vec2 uRes; uniform vec4 uAt,uP; uniform vec3 uInk; uniform mat3 uM;
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aVel; layout(location=2) in vec4 aQ; layout(location=3) in vec4 aR; layout(location=4) in vec3 aFrom; layout(location=5) in vec3 aTint; layout(location=6) in float aWhen; layout(location=7) in vec2 aSlot; uniform float uGo,uLate; uniform float g[48]; float snap=0.;
// How far this particle is on its way from the last form
float soft(float x){ x=clamp(x,0.,1.); x=1.-pow(1.-x,1.8); return x*x*x*(x*(x*6.-15.)+10.); }
float gone(){ return uGo>=1.?1.:soft((uGo-aWhen*uLate)/(1.-uLate)); }
float h31(vec3 v){ v=fract(v*.1031); v+=dot(v,v.zyx+31.32); return fract((v.x+v.y)*v.z); }
float noise(vec3 v){ vec3 i=floor(v),f=fract(v); f=f*f*(3.-2.*f);
return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
float fbm(vec3 v){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*noise(v); v=v*2.03+7.; a*=.5; } return s/.9375; }
mat2 rot(float a){ float s=sin(a),c=cos(a); return mat2(c,s,-s,c); }
vec3 ball(vec2 r){ float y=1.-2.*r.y,a=r.x*TAU; return vec3(cos(a)*sqrt(max(0.,1.-y*y)),y,sin(a)*sqrt(max(0.,1.-y*y))); }
vec3 hsv(float h,float s,float v){ return v*mix(vec3(1.),clamp(abs(fract(h+vec3(0.,2./3.,1./3.))*6.-3.)-1.,0.,1.),s); }
vec2 bez(vec2 a,vec2 b,vec2 c,float s){ return mix(mix(a,b,s),mix(b,c,s),s); }
float noise(vec2 v){ return noise(vec3(v,0.)); }
vec3 bez(vec3 a,vec3 b,vec3 c,float s){ return mix(mix(a,b,s),mix(b,c,s),s); }
// A point on a curved, tapering, slightly gnarled limb from a to c, bending toward b
vec3 limb(vec3 a,vec3 b,vec3 c,float s,float ang,float ra,float rb){
  vec3 o=bez(a,b,c,s),d=normalize(mix(b-a,c-b,s)+1e-5),x=normalize(cross(d,abs(d.z)<.9?vec3(0.,0.,1.):vec3(1.,0.,0.))),y=cross(d,x);
  return o+(cos(ang)*x+sin(ang)*y)*mix(ra,rb,s)*(.8+.5*noise(o*8.+vec3(cos(ang),sin(ang),s)*1.5)); }
vec3 drift(vec3 v){ return vec3(noise(v),noise(v+31.7),noise(v+67.3))-.5; }
`
  const goal = glsl => `void form(in vec4 r,in vec4 q,in float t,in vec4 u,in float aspect,inout vec3 p,inout vec4 c){
${glsl}
}
void goal(out vec3 p,out vec4 c){
  p=vec3(0.); c=vec4(uInk,1.); form(aR,aQ,uT,uP,uAspect,p,c); if(!(dot(p,p)<1e6)) p=vec3(0.);
  // Everything here is alive: it breathes, a ripple travels through it, and light runs along with it
  if(uWord<.5){ float b=uT*1.05; p*=1.+.02*sin(b+.4*sin(b)); p+=.013*vec3(sin(p.y*3.3-uT*1.3),sin(p.x*2.6+uT*1.05),sin(p.x*3.1-p.y*2.2+uT*.9)); c.a*=1.+.28*sin(p.y*3.6+p.x*1.7-uT*1.7); }
  if(uOrganic>.001){ float o=uOrganic; vec3 fringe=ball(fract(aR.xy*vec2(91.7,57.3)));
    p+=drift(p*1.6+vec3(0.,uT*.13,5.))*.2*o+drift(p*5.5+vec3(uT*.1,0.,3.))*.055*o+fringe*pow(fract(aR.z*133.1),7.)*.16*o;
    c.a*=mix(1.,.45+1.15*noise(p*4.5+9.),min(1.,o*1.6)); }
}
`
  const STEP = `
uniform sampler2D uWas,uNext,uNow; uniform vec3 uWay;
vec3 on(sampler2D s){ int i=int(aSlot.y),j=int(aSlot.x); return mix(texelFetch(s,ivec2(i%384,j),0).xyz,texelFetch(s,ivec2((i+1)%384,j),0).xyz,fract(aSlot.y)); }
uniform float uDt; uniform vec3 uMouse; uniform vec4 uBoom; out vec3 oPos; out vec3 oVel;
vec3 flow(vec3 p){ p*=.006; return vec3(sin(p.y*1.7+uT*.7)+cos(p.z*2.1-uT*.5),sin(p.z*1.9+uT*.6)+cos(p.x*1.6+uT*.4),sin(p.x*2.2-uT*.5)+cos(p.y*1.8+uT*.8)); }
// How a new form arrives: m runs from 1 to 0
vec3 warp(vec3 g,float m,int style){
  float e=m*m*(3.-2.*m),l=length(g);
  if(style==1){ g.xz*=rot(e*(11.-5.*l)); g.xy*=rot(e*e*4.); return g*(1.-.75*sin(m*PI)*e)+vec3(0.,(aR.x-.5)*e*1.6,0.); }
  if(style==2) return mix(g,g*.32/max(dot(g,g),.05),e)*(1.+.3*sin(e*9.+l*6.)*e);
  if(style==3){ vec3 k=floor(g*3.5),h=vec3(h31(k+3.),h31(k+17.),h31(k+41.))-.5; vec3 q=g-(k+.5)/3.5; q.xy*=rot(e*h.x*16.); q.yz*=rot(e*h.y*16.); return (k+.5)/3.5+q*(1.-.4*e)+h*e*3.4; }
  if(style==4){ float d=smoothstep(0.,1.,e*1.7-aR.x*.7); return g+vec3((noise(g*3.+uT)-.5)*1.4*d,-d*(.5+1.3*noise(vec3(g.xz*5.,1.))),(noise(g*3.-uT)-.5)*d); }
  vec3 o=vec3(0.);
  for(int i=1;i<=6;i++){ float k=float(i),w=smoothstep(0.,1.,e*(1.+k*.35)-.1*k); o+=w/k*vec3(sin(k*(g.y*3.1+uT*.9)+k*k),sin(k*(g.z*2.7-uT*.7)+k*2.),sin(k*(g.x*3.3+uT*.8)+k*4.)); }
  return g*(1.-.55*e)+o*.62*e;
}
void main(){
  vec3 g; vec4 c; goal(g,c); if(uMix>.001) g=warp(g,uMix,uArrive);
  vec3 to=uM*(g*vec3(uAt.w,-uAt.w,uAt.w))+uAt.xyz,p=aPos,v=aVel; float k=gone();
  if(k<1.){
    // The thread carries the particle over. What sets it apart from the thread is let go of, and found again
    float far=soft(uGo),mid=sin(3.14159*uGo),tw=uWay.x*mid; vec3 now=on(uNow); tw*=.6+now.y; now.xz*=rot(tw);
    vec2 dir=vec2(cos(uWay.z),sin(uWay.z)); now.xy+=vec2(-dir.y,dir.x)*uWay.y*mid*sin(dot(now.xy,dir)*3.5-uGo*7.);
#define PAGE(v) (uM*((v)*vec3(uAt.w,-uAt.w,uAt.w))+uAt.xyz)
    to=PAGE(now)+(aFrom-PAGE(on(uWas)))*(1.-far)+(to-PAGE(on(uNext)))*far+flow(now*220.+aR.xyz*60.)*sin(k*PI)*(3.+26.*pow(aR.z,6.));
  }
  vec3 d=to-p; float far=length(d),seed=aR.x;
  vec3 f=d*(uGo<1.3?mix(130.,mix(22.+seed*62.,120.+seed*120.,uWord),smoothstep(1.,1.3,uGo)):mix(22.+seed*62.,120.+seed*120.,uWord*(1.-smoothstep(0.,.6,uMix))))+flow(p+seed*60.)*min(far,260.)*17.*(.35+.65*uMix);
  vec2 m=p.xy-uMouse.xy; float r=length(m)+.01,near=exp(-r*r/9000.)*step(abs(p.z),260.);
  f.xy+=m/r*near*min(uMouse.z,2500.)*3.6; f.z+=near*(aR.y-.3)*min(uMouse.z,2500.)*3.;
  if(uBoom.w>0.){ vec3 e=p-vec3(uBoom.xy,0.); float l=length(e)+1.; v+=(e/l+(aR.xyz-vec3(.5,.5,.2))*1.4)*uBoom.w*(.3+aR.y)*smoothstep(uBoom.z,uBoom.z*.3,l); }
  // What a drawing marks with snap follows at once
  snap*=step(1.,uGo); f=mix(f,d*2600.,snap); v=(v+f*uDt)*exp(-uDt*mix(mix(8.5,15.,uWord),90.,snap)); oVel=v; oPos=p+v*uDt;
}`
  const DRAW = `
uniform float uDpr,uGain; out vec4 vCol;
void main(){
  vec3 g; vec4 c; goal(g,c);
  float zz=min(aPos.z,900.),f=1100./(1100.-zz),a=clamp(c.a,0.,4.)*uAlpha*mix(mix(.3,1.12,smoothstep(-uAt.w*.6,uAt.w*.4,aPos.z)),1.,uWord),v=length(aVel);
  vec3 col=mix(clamp(c.rgb,0.,4.),vec3(1.,.85,.65),smoothstep(700.,2400.,v)*.45); a*=1.+smoothstep(200.,1500.,v)*.8;
  vCol=vec4(mix(aTint,col*a,gone())*uGain,1.);
  gl_Position=vec4((uRes*.5+(aPos.xy-uRes*.5)*f)/uRes*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
  gl_PointSize=clamp((1.15+aR.y*.75)*f*uDpr,1.,60.);
}`
  // Where every point of a form lies, and its light
  const TRACE = `
out vec3 oPos; out vec3 oCol;
void main(){ vec3 g; vec4 c; goal(g,c); oPos=uM*(g*vec3(uAt.w,-uAt.w,uAt.w))+uAt.xyz;
  oCol=clamp(c.rgb,0.,4.)*clamp(c.a,0.,4.)*uAlpha*mix(mix(.3,1.12,smoothstep(-uAt.w*.6,uAt.w*.4,oPos.z)),1.,uWord); }`
  const SUM = HEAD + `uniform highp sampler2D uC; out vec4 o;
void main(){ ivec2 at=ivec2(gl_FragCoord.xy); float a=float(at.x)/384.*TAU,z=0.; vec2 p=vec2(0.),s=vec2(cos(a),sin(a)),e=vec2(cos(-48.*a),sin(-48.*a));
for(int k=0;k<97;k++){ vec4 c=texelFetch(uC,ivec2(k,at.y),0); p+=vec2(c.x*e.x-c.y*e.y,c.x*e.y+c.y*e.x); z+=c.z*e.x-c.w*e.y; e=vec2(e.x*s.x-e.y*s.y,e.x*s.y+e.y*s.x); } o=vec4(p,z,1.); }`
  const DOT = HEAD + `in vec4 vCol; out vec4 o; void main(){ o=vec4(vCol.rgb*smoothstep(.55,.15,length(gl_PointCoord-.5)),0.); }`
  const NONE = HEAD + 'out vec4 o; void main(){ o=vec4(0.); }'
  const QUAD = HEAD + `out vec2 uv; void main(){ uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(uv*2.-1.,0.,1.); }`
  const FADE = HEAD + `uniform float uFade; out vec4 o; void main(){ o=vec4(0.,0.,0.,uFade); }`
  const BLUR = HEAD + `in vec2 uv; out vec4 o; uniform sampler2D uTex; uniform vec2 uDir;
void main(){ vec3 c=texture(uTex,uv).rgb*.227; vec2 a=uDir*1.385,b=uDir*3.231;
c+=(texture(uTex,uv+a).rgb+texture(uTex,uv-a).rgb)*.316+(texture(uTex,uv+b).rgb+texture(uTex,uv-b).rgb)*.0703; o=vec4(c,1.); }`
  const FINAL = HEAD + `in vec2 uv; out vec4 o; uniform sampler2D uTex,uNear,uWide; uniform vec3 uTint,uBg; uniform float uPaper;
void main(){ vec2 d=(uv-.5)*.0012; vec3 c=vec3(texture(uTex,uv+d).r,texture(uTex,uv).g,texture(uTex,uv-d).b);
c+=texture(uNear,uv).rgb*.75+texture(uWide,uv).rgb*1.1; c=1.-exp(-c*1.35);
// On paper the light becomes ink
if(uPaper>.5){ float m=max(c.r,max(c.g,c.b)); o=vec4(uBg*exp(-(m*1.35-c)*2.2),1.); return; }
c+=uBg+uTint*(1.35-length(uv-.5)*1.5); c+=(fract(sin(dot(uv,vec2(12.9,78.2)))*43758.5)-.5)/255.; o=vec4(c,1.); }`

  function program(vs, fs, outs) {
    const pr = gl.createProgram(), at = {}
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const sh = gl.createShader(type)
      gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(pr, sh)
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh))
    }
    if (outs) gl.transformFeedbackVaryings(pr, outs, gl.INTERLEAVED_ATTRIBS)
    gl.linkProgram(pr)
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr))
    return { use: () => gl.useProgram(pr), u: n => at[n] ??= gl.getUniformLocation(pr, n) }
  }
  // Each form gets its own programs, made the first time it is needed
  const ready = form => form.step ? form : Object.assign(form, { step: program(HEAD + LIB + goal(form.glsl) + STEP, NONE, ['oPos', 'oVel']), draw: program(HEAD + LIB + goal(form.glsl) + DRAW, DOT), trace: program(HEAD + LIB + goal(form.glsl) + TRACE, NONE, ['oPos', 'oCol']) })

  /* ---------- threads ---------- */
  // A form on its way to the next one is 72 threads, and every thread is a sum of turning circles
  const J = 72, K = 48, WIDE = 2 * K + 1, M = 256, SAMPLES = 384
  const { sin, cos, exp, abs, sqrt, pow, min, max, atan2, hypot, floor, PI } = Math
  const sm = x => { x = min(1, max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10) }, COS = Float32Array.from({ length: M }, (_, i) => cos(TAU * i / M))
  // The threads of the drawings that have them. Each gives the place of thread j at angle a of its loop
  const THREADS = {
    jellyfish(j, a) {
      const s = (1 - cos(a)) / 2, f = j * TAU * 2, inner = floor(j * J) % 3 === 0
      if (s < .42) { const th = s / .42 * 1.72, r = .52 * sin(th); return [r * cos(f), .22 + .5 * cos(th), r * sin(f)] }
      const d = (s - .42) / .58, r = .514 * (1 - .62 * sm(d * (inner ? 3 : 1.1))), long = inner ? .62 : .78 + .22 * sin(j * 91)
      return [r * cos(f + .5 * d) + .07 * d * sin(d * 9 + j * 17), .145 - long * d, r * sin(f + .5 * d) + .07 * d * cos(d * 8 + j * 23)]
    },
    flower(j, a) {
      const i = floor(j * J + .01), s = (1 - cos(a)) / 2, side = i % 2 ? 1 : -1
      if (i >= 68) return [.05 + side * .36 * s, -.42 - (side > 0 ? 0 : .16) + .16 * s + side * .1 * sin(a) * sin(PI * pow(s, .8)), .1 * s]
      if (i >= 62) return [.05 * sin(s * 3) + .014 * cos(i), .1 - s * .92, .014 * sin(i)]
      const n = i / 61, v = sin(a) * (1.25 - .35 * n) * pow(sin(PI * min(1, s * .93 + .035)), .7), g = i * 2.39996 + v, r = (.06 + .42 * pow(n, .8)) * (.35 + .75 * s) * (1 - .1 * v * v)
      return [r * cos(g), .16 + .75 * (.34 - .22 * n + .2 * s * (1 - n * .9) - .1 * n * s * s) + r * sin(g) * .42, r * sin(g) * .9]
    }
  }
  function circles(points) {
    const c = new Float32Array(J * WIDE * 4)
    for (let j = 0; j < J; j++) for (let k = -K; k <= K; k++) {
      let a = 0, b = 0, d = 0, e = 0
      for (let m = 0; m < M; m++) { const w = COS[(k * m % M + M) % M], v = -COS[((k * m - M / 4) % M + M) % M], o = (j * M + m) * 3, x = points[o], y = points[o + 1], z = points[o + 2]; a += x * w - y * v; b += x * v + y * w; d += z * w; e += z * v }
      // A light taper on the smallest circles keeps corners from ringing
      const t = pow(cos(PI / 2 * abs(k) / (K + 1)), .5) / M
      c.set([a * t, b * t, d * t, e * t], (j * WIDE + k + K) * 4)
    }
    return c
  }
  // Threads for a cloud of dots: its own if the drawing has them, else one loop around each of 72 parts
  function threadsOf(name, dots, at) {
    const unit = (i, k) => k === 0 ? (dots[i * 6] - at[0]) / at[3] : k === 1 ? (at[1] - dots[i * 6 + 1]) / at[3] : dots[i * 6 + 2] / at[3]
    const spread = (get, n) => [0, 1, 2].map(k => { let a = 0, b = 0; for (let i = 0; i < n; i++) { const v = get(i, k); a += v; b += v * v } a /= n; return [a, sqrt(max(1e-9, b / n - a * a))] })
    if (THREADS[name]) {
      const pts = new Float32Array(J * M * 3)
      for (let j = 0; j < J; j++) for (let m = 0; m < M; m++) pts.set(THREADS[name](j / (J - 1), TAU * m / M), (j * M + m) * 3)
      const was = spread((i, k) => pts[i * 3 + k], J * M), to = spread((i, k) => unit(i * 9, k), N / 9 | 0)
      for (let i = 0; i < pts.length; i++) pts[i] = (pts[i] - was[i % 3][0]) * to[i % 3][1] / was[i % 3][1] + to[i % 3][0]
      return circles(pts)
    }
    const c = new Float32Array(J * WIDE * 4), n = N / 5 | 0, ids = Uint32Array.from({ length: n }, (_, i) => i * 5)
    const part = (lo, hi, j, count) => {
      if (count > 1) {
        let off = 0, best = -1
        for (const k of [0, 1]) { let l = Infinity, h = -Infinity; for (let i = lo; i < hi; i += 7) { const v = dots[ids[i] * 6 + k]; l = min(l, v); h = max(h, v) } if (h - l > best) { best = h - l; off = k } }
        ids.subarray(lo, hi).sort((a, b) => dots[a * 6 + off] - dots[b * 6 + off])
        const half = count >> 1, mid = lo + (hi - lo) * half / count | 0
        part(lo, mid, j, half); part(mid, hi, j + half, count - half); return
      }
      const cut = spread((i, k) => unit(ids[lo + i], k), hi - lo), [X, Y, Z] = cut.map(v => v[0]); let xy = 0, xz = 0, yz = 0
      for (let i = lo; i < hi; i++) { const x = unit(ids[i], 0) - X, y = unit(ids[i], 1) - Y, z = unit(ids[i], 2) - Z; xy += x * y; xz += x * z; yz += y * z }
      const q = Math.SQRT2, a = cut[0][1], b = xy / (hi - lo) / a, e = sqrt(max(1e-9, cut[1][1] ** 2 - b * b)), d = xz / (hi - lo) / a, f = (yz / (hi - lo) - b * d) / e, o = (j * WIDE + K) * 4
      c.set([X, Y, Z, 0], o); c.set([q * (a + e) / 2, q * b / 2, q * d, -q * f], o + 4); c.set([q * (a - e) / 2, q * b / 2, 0, 0], o - 4)
    }
    part(0, n, 0, J)
    return c
  }
  // The place of every sample of every thread
  function places(c) {
    const out = new Float32Array(J * SAMPLES * 3)
    for (let k = -K; k <= K; k++) for (let i = 0; i < SAMPLES; i++) {
      const w = cos(TAU * k * i / SAMPLES), v = sin(TAU * k * i / SAMPLES)
      for (let j = 0; j < J; j++) { const x = (j * WIDE + k + K) * 4, o = (j * SAMPLES + i) * 3; out[o] += c[x] * w - c[x + 1] * v; out[o + 1] += c[x] * v + c[x + 1] * w; out[o + 2] += c[x + 2] * w - c[x + 3] * v }
    }
    return out
  }
  // The best partner for every thread in the next shape
  function matching(from, to) {
    const L = 10, S = 48, gain = new Float32Array(J * J), how = new Int16Array(J * J)
    for (let j = 0; j < J; j++) {
      for (let i = 0; i < J; i++) {
        let best = -Infinity, pick = 0
        const X = new Float32Array(2 * L + 1), Y = new Float32Array(2 * L + 1), X2 = new Float32Array(2 * L + 1), Y2 = new Float32Array(2 * L + 1)
        for (let k = -L; k <= L; k++) for (const way of [1, -1]) {
          const A = (j * WIDE + k + K) * 4, B = (i * WIDE + way * k + K) * 4, a = from, b = to
          const x = a[A] * b[B] + a[A + 1] * b[B + 1] + .6 * (a[A + 2] * b[B + 2] + a[A + 3] * b[B + 3]), y = a[A + 1] * b[B] - a[A] * b[B + 1] + .6 * (a[A + 3] * b[B + 2] - a[A + 2] * b[B + 3])
          if (way > 0) { X[k + L] = x; Y[k + L] = y } else { X2[k + L] = x; Y2[k + L] = y }
        }
        for (let s = 0; s < S; s++) {
          let u = 0, v = 0
          for (let k = -L; k <= L; k++) { const q = ((k * s) % S + S) % S, w = CS[q], z = SN[q]; u += X[k + L] * w + Y[k + L] * z; v += X2[k + L] * w + Y2[k + L] * z }
          if (u > best) { best = u; pick = s } if (v > best) { best = v; pick = -s - 1 }
        }
        gain[j * J + i] = best; how[j * J + i] = pick
      }
    }
    const mate = assign(gain), c = new Float32Array(to.length)
    for (let j = 0; j < J; j++) {
      const i = mate[j], h = how[j * J + i], way = h < 0 ? -1 : 1, s = h < 0 ? -h - 1 : h
      for (let k = -K; k <= K; k++) {
        const A = (j * WIDE + k + K) * 4, B = (i * WIDE + way * k + K) * 4, w = cos(TAU * k * s / S), z = sin(TAU * k * s / S)
        for (const o of [0, 2]) { const x = to[B + o], y = to[B + o + 1]; c[A + o] = x * w - y * z; c[A + o + 1] = x * z + y * w }
      }
    }
    return c
  }
  const CS = Float32Array.from({ length: 48 }, (_, i) => cos(TAU * i / 48)), SN = Float32Array.from({ length: 48 }, (_, i) => sin(TAU * i / 48))
  // Hungarian method: partners with the largest total likeness
  function assign(gain) {
    const n = J, u = new Float64Array(n + 1), v = new Float64Array(n + 1), p = new Int32Array(n + 1), way = new Int32Array(n + 1), out = new Int32Array(n)
    for (let i = 1; i <= n; i++) {
      p[0] = i; let j0 = 0; const least = new Float64Array(n + 1).fill(Infinity), used = new Uint8Array(n + 1)
      do {
        used[j0] = 1; const i0 = p[j0]; let d = Infinity, j1 = 0
        for (let j = 1; j <= n; j++) if (!used[j]) { const c = -gain[(i0 - 1) * n + j - 1] - u[i0] - v[j]; if (c < least[j]) { least[j] = c; way[j] = j0 } if (least[j] < d) { d = least[j]; j1 = j } }
        for (let j = 0; j <= n; j++) if (used[j]) { u[p[j]] += d; v[j] -= d } else least[j] -= d
        j0 = j1
      } while (p[j0])
      do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1 } while (j0)
    }
    for (let j = 1; j <= n; j++) out[p[j] - 1] = j - 1
    return out
  }
  // How each circle travels: its size glides while it turns the short way round.
  // And a manner of its own for every change: where it begins, how it twists, how it swells
  function journey(A, B) {
    const n = J * WIDE, ma = new Float32Array(n), mb = new Float32Array(n), an = new Float32Array(n), dl = new Float32Array(n), wait = new Float32Array(J), R = Math.random, sign = () => R() < .5 ? -1 : 1
    for (let i = 0; i < n; i++) { const x = i * 4; ma[i] = hypot(A[x], A[x + 1]); mb[i] = hypot(B[x], B[x + 1]); an[i] = atan2(A[x + 1], A[x]); const d = atan2(B[x + 1], B[x]) - an[i]; dl[i] = d - TAU * Math.round(d / TAU) }
    const dir = R() * TAU, radial = R() < .4 ? sign() * 1.5 : 0
    for (let j = 0; j < J; j++) { const o = (j * WIDE + K) * 4, i = j * WIDE + K; wait[j] = cos(dir) * (A[o] + B[o]) + sin(dir) * (A[o + 1] + B[o + 1]) + radial * (ma[i + 1] + ma[i - 1] + mb[i + 1] + mb[i - 1]) }
    const lo = min(...wait), hi = max(...wait); for (let j = 0; j < J; j++) wait[j] = (wait[j] - lo) / (hi - lo || 1)
    return { ma, mb, an, dl, wait, late: .1 + .15 * R(), twist: sign() * (.5 + 1.3 * R()), wave: .05 + .10 * R(), dir: R() * TAU, take: 4 + 1.4 * R() }
  }

  /* ---------- buffers ---------- */
  const buffer = (data, use) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, use); return b }
  const start = new Float32Array(N * 6)
  for (let i = 0; i < N; i++) { const a = Math.random() * TAU, r = orb ? 2.5 * Math.random() : 200 + Math.random() * innerWidth * .7, v = orb ? 0 : 900; start.set([innerWidth / 2 + Math.cos(a) * r, innerHeight * (orb ? .3 : .5) + Math.sin(a) * r, rnd(orb ? 2 : 400), -Math.sin(a) * v, Math.cos(a) * v, 0], i * 6) }
  const spots = new Float32Array(N * 4), bQ = buffer(spots, gl.DYNAMIC_DRAW), dice = new Float32Array(N * 4).map(Math.random), bR = buffer(dice, gl.DYNAMIC_DRAW), left = new Float32Array(N * 6), when = new Float32Array(N), bWhen = buffer(when, gl.DYNAMIC_DRAW), slots = new Float32Array(N * 2).map((_, i) => i % 2 ? Math.random() * SAMPLES : Math.floor(Math.random() * J)), bSlot = buffer(slots, gl.DYNAMIC_DRAW), bLeft = buffer(left, gl.DYNAMIC_DRAW)
  const swap = [0, 1].map(() => {
    const vao = gl.createVertexArray(), buf = buffer(start, gl.DYNAMIC_COPY), tf = gl.createTransformFeedback()
    gl.bindVertexArray(vao)
    const attr = (b, at, n, stride, off) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, n, gl.FLOAT, false, stride, off) }
    attr(buf, 0, 3, 24, 0); attr(buf, 1, 3, 24, 12); attr(bQ, 2, 4, 0, 0); attr(bR, 3, 4, 0, 0); attr(bLeft, 4, 3, 24, 0); attr(bLeft, 5, 3, 24, 12); attr(bWhen, 6, 1, 0, 0); attr(bSlot, 7, 2, 0, 0)
    gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, null)
    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, tf); gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, buf)
    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null); gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null)
    return { vao, tf, buf }
  })
  const blank = gl.createVertexArray(), traced = gl.createTransformFeedback(), bTrace = buffer(left, gl.DYNAMIC_READ)
  gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, traced); gl.bindBuffer(gl.ARRAY_BUFFER, null); gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, bTrace); gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null); gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null)
  const read = (b, out) => { gl.bindBuffer(gl.COPY_READ_BUFFER, b); gl.getBufferSubData(gl.COPY_READ_BUFFER, 0, out); gl.bindBuffer(gl.COPY_READ_BUFFER, null); return out }

  // Pairs each particle with a nearby point of the next form, by halving both clouds the same way again and again
  function pair(from, to) {
    const a = new Uint32Array(N).map((_, i) => i), b = a.slice(), out = new Uint32Array(N)
    const select = (ids, xs, off, lo, hi, mid) => {
      while (hi > lo) {
        const pivot = xs[ids[lo + hi >> 1] * 6 + off]; let i = lo, j = hi
        while (i <= j) { while (xs[ids[i] * 6 + off] < pivot) i++; while (xs[ids[j] * 6 + off] > pivot) j--; if (i <= j) { const t = ids[i]; ids[i++] = ids[j]; ids[j--] = t } }
        if (mid <= j) hi = j; else if (mid >= i) lo = i; else return
      }
    }
    const wide = (ids, xs, off, lo, hi) => { let l = Infinity, h = -Infinity; const by = Math.max(1, hi - lo >> 6); for (let i = lo; i <= hi; i += by) { const v = xs[ids[i] * 6 + off]; if (v < l) l = v; if (v > h) h = v } return h - l }
    const halve = (lo, hi) => {
      if (lo === hi) { out[a[lo]] = b[lo]; return }
      let off = 0, best = -1
      for (let k = 0; k < 3; k++) { const v = (wide(a, from, k, lo, hi) + wide(b, to, k, lo, hi)) * (k === 2 ? .5 : 1); if (v > best) { best = v; off = k } }
      const mid = lo + hi >> 1
      select(a, from, off, lo, hi, mid); select(b, to, off, lo, hi, mid)
      halve(lo, mid); halve(mid + 1, hi)
    }
    halve(0, N - 1)
    return out
  }
  let W, H, dpr = Math.min(2, devicePixelRatio || 1), cur = 0, scene, near, wide
  function surface(w, h) {
    const tex = gl.createTexture(), fb = gl.createFramebuffer()
    w = Math.max(1, w | 0); h = Math.max(1, h | 0)
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, HDR ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, HDR ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null)
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.LINEAR)
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE)
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
    return { tex, fb, w, h, free() { gl.deleteTexture(tex); gl.deleteFramebuffer(fb) } }
  }
  function resize() {
    W = html.clientWidth; H = innerHeight
    for (const s of [scene, ...(near || []), ...(wide || [])]) s?.free()
    canvas.width = W * dpr; canvas.height = H * dpr
    scene = surface(W * dpr, H * dpr)
    near = [0, 1].map(() => surface(W * dpr / 4, H * dpr / 4)); wide = [0, 1].map(() => surface(W * dpr / 16, H * dpr / 16))
  }

  /* ---------- words, drawn once and read back as points ---------- */
  const pen = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  function sample(w, h, paint, unit = 1) {
    pen.canvas.width = w = Math.ceil(w); pen.canvas.height = h = Math.ceil(h)
    pen.textBaseline = 'middle'
    paint()
    const px = pen.getImageData(0, 0, w, h).data, on = []
    for (let i = 0; i < w * h; i++) for (let n = px[i * 4 + 3] >> 6; n > 0; n--) on.push(i)
    if (!on.length) return false
    for (let i = 0; i < N; i++) { const k = on[Math.random() * on.length | 0]; spots.set([(k % w + Math.random() - w / 2) / unit, (h / 2 - (k / w | 0) - Math.random()) / unit, rnd(3) / unit, 0], i * 4) }
    gl.bindBuffer(gl.ARRAY_BUFFER, bQ); gl.bufferSubData(gl.ARRAY_BUFFER, 0, spots); gl.bindBuffer(gl.ARRAY_BUFFER, null)
    WORD.alpha = Math.min(1, on.length / 3 * .85 / N)
    return true
  }
  function spellTitle() {
    const box = title.getBoundingClientRect()
    if (!box.width) return false
    const style = getComputedStyle(title), range = document.createRange(), parts = []
    const walk = document.createTreeWalker(title, NodeFilter.SHOW_TEXT)
    // Whole words, so Arabic letters stay joined
    for (let node; (node = walk.nextNode());) for (const m of node.data.matchAll(/\S+/g)) {
      range.setStart(node, m.index); range.setEnd(node, m.index + m[0].length)
      if (range.getClientRects().length > 1) return false
      const r = range.getBoundingClientRect()
      parts.push([m[0], r.left - box.left, (r.top + r.bottom) / 2 - box.top])
    }
    return sample(box.width, box.height, () => { pen.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`; for (const p of parts) pen.fillText(...p) })
  }
  // A drawing that reads q gets the local time and date
  const span = () => Math.min(W * .94, 1300), minute = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  let shown = ''
  // The places of a text's ink around its middle, in pixels
  function inked(text, font, size) {
    const fine = size < 40 ? 3 : 1, w = (pen.font = font, Math.ceil(pen.measureText(text).width)) + 4, h = Math.ceil(size * 1.5), on = []
    pen.canvas.width = w * fine; pen.canvas.height = h * fine; pen.scale(fine, fine)
    pen.font = font; pen.textAlign = 'center'; pen.textBaseline = 'middle'; pen.fillText(text, w / 2, h / 2)
    const px = pen.getImageData(0, 0, w * fine, h * fine).data
    for (let i = 0; i < w * h * fine * fine; i++) if (px[i * 4 + 3] > 110) on.push((i % (w * fine) + .5) / fine - w / 2, h / 2 - (Math.floor(i / (w * fine)) + .5) / fine)
    return on
  }
  // The words of a drawing, held in q: a place, the height above the middle of the line, and whose word it is
  function tell(name, again) {
    const half = span() / 2, high = H * .3, x0 = W / 2, y0 = H * .38, family = getComputedStyle(title).fontFamily, scene = scenes.find(s => s.dataset.shape === name), all = []
    const say = (id, text, x, y, size, weight = 400) => { const ink = inked(text, `${weight} ${size}px ${family}`, size); if (ink.length) all.push({ id, ink, x, y, share: text.length * size ** 1.3 }) }
    shown = minute()
    if (form.words.length) for (const [id, x, y, size, text] of form.words) say(id, text, x * half, y * high, size * (W > 900 ? 1.3 : 1))
    else {
      const big = Math.min(H * .19, half * .56), top = H * .38 - big * .72
      say(0, shown, 0, top, big, 200)
      say(0, new Date().toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long' }), 0, top - big * .78, Math.max(17, big * .16))
    }
    const lay = (id, el) => { const r = el.getBoundingClientRect(), style = getComputedStyle(el); say(id, el.textContent, (r.left + r.right) / 2 - x0, y0 - (r.top + r.bottom) / 2, parseFloat(style.fontSize)) }
    if (scene?.classList.contains('todo') && !again) {
      scene.querySelectorAll('.note').forEach(el => lay(9, el))
      scene.querySelectorAll('.section-head p').forEach(el => lay(8, el))
      scene.querySelectorAll('[role="checkbox"]').forEach((el, i) => { lay(i + 1, el.querySelector('.title')); const r = el.getBoundingClientRect(); all.push({ id: -i - 1, x: r.left + 12 - x0, y: y0 - (r.top + r.bottom) / 2, share: 420 }) })
    }
    const total = all.reduce((n, a) => n + (a.till = n + a.share) - n, 0)
    for (let i = 0; i < N; i++) {
      if (again && spots[i * 4 + 3] !== 0) continue
      const at = Math.random() * total, one = all.find(a => at < a.till) || all[0]
      if (!one.ink) { spots.set([one.x / half, one.y / half, 11 / half, one.id], i * 4); continue }
      const k = (Math.random() * one.ink.length / 2 | 0) * 2, dy = one.ink[k + 1]
      spots.set([(one.x + one.ink[k]) / half, (one.y + dy) / half, dy / half, one.id], i * 4)
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, bQ); gl.bufferSubData(gl.ARRAY_BUFFER, 0, spots); gl.bindBuffer(gl.ARRAY_BUFFER, null)
  }
  function write(text) {
    const words = text.trim().slice(0, 90).split(/\s+/), family = getComputedStyle(title).fontFamily, w = W * .84, h = H * .46
    // As many lines as let the letters be largest
    let best = { size: 0 }
    pen.font = `300 100px ${family}`
    for (let n = 1; n <= Math.min(5, words.length); n++) {
      const lines = [''], room = pen.measureText(words.join(' ')).width / n
      for (const word of words) { const line = lines.at(-1), next = line ? `${line} ${word}` : word; if (line && lines.length < n && pen.measureText(next).width > room * 1.08) lines.push(word); else lines[lines.length - 1] = next }
      const size = Math.min(190, w / Math.max(...lines.map(l => pen.measureText(l).width)) * 100, h / lines.length / 1.2)
      if (size > best.size) best = { size, lines }
    }
    return sample(w, h, () => { pen.font = `300 ${best.size}px ${family}`; pen.textAlign = 'center'; best.lines.forEach((l, i) => pen.fillText(l, w / 2, h / 2 + (i - (best.lines.length - 1) / 2) * best.size * 1.2)) })
  }

  /* ---------- what it is right now ---------- */
  let turn = 1, current = null, form = WORD, mix = 1, open = 0, asked = '', asking = false, spelled = false, ink = [1, 1, 1], bg = [0, 0, 0], paper = false, tint = [0, 0, 0]
  const rot = [0, 0], want = [0, 0], mouse = { x: -9999, y: -9999, px: -9999, py: -9999, speed: 0, tx: 0, ty: 0 }
  let boom = null, pulse = 0, held = null, dawn = orb && scrollY < innerHeight / 2 ? 0 : 1, born = -99
  let go = 1.3, state = null, press = 0, handX = null
  const ticks = [0, 0, 0, 0], boxes = () => [...scenes.find(s => s.dataset.shape === current)?.querySelectorAll('[role="checkbox"]') || []], listed = () => form.wide && scenes.find(s => s.dataset.shape === current)?.classList.contains('todo')
  // A drawing's own script moves it: each step gets the time passed and the visitor's hand, and returns g
  function play(dt) {
    form.move ??= new Function(form.play)()
    const line = scenes.find(s => s.dataset.shape === current)?.querySelector('.section-head p'), moved = press !== 0 || handX !== null
    state = form.move(dt, { x: handX === null ? 0 : (handX - W / 2) / (form.w / 2), keys: press, moved }, form.h / form.w); handX = null
    if (line) { line.dataset.first ??= line.textContent; const say = form.move.say || line.dataset.first; if (line.textContent !== say) line.textContent = say }
  }
  function trace() {
    const { at, m, glow } = pose()
    common(form.trace, at, m); gl.uniform1f(form.trace.u('uAlpha'), glow)
    gl.bindVertexArray(swap[cur].vao); gl.enable(gl.RASTERIZER_DISCARD); gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, traced)
    gl.beginTransformFeedback(gl.POINTS); gl.drawArrays(gl.POINTS, 0, N); gl.endTransformFeedback()
    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null); gl.disable(gl.RASTERIZER_DISCARD); gl.bindVertexArray(null)
    return read(bTrace, new Float32Array(N * 6))
  }
  const table = (unit, w) => {
    const t = gl.createTexture(), fb = gl.createFramebuffer()
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, J, 0, gl.RGBA, gl.FLOAT, null)
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST)
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0)
    return { t, fb, unit }
  }
  const sums = HDR && table(7, WIDE), was = HDR && table(4, SAMPLES), will = HDR && table(5, SAMPLES), moving = HDR && table(6, SAMPLES), pSum = HDR && program(QUAD, SUM)
  function add(c, into) {
    gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, sums.t); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, WIDE, J, gl.RGBA, gl.FLOAT, c); gl.activeTexture(gl.TEXTURE0)
    pSum.use(); gl.uniform1i(pSum.u('uC'), 7); gl.bindVertexArray(blank); gl.disable(gl.BLEND)
    gl.bindFramebuffer(gl.FRAMEBUFFER, into.fb); gl.viewport(0, 0, SAMPLES, J); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindVertexArray(null)
  }
  // The dots of the last form become the next one: every dot stays on its thread and gets the nearest part to play
  let A = null, B = null, way = null
  const flowing = new Float32Array(J * WIDE * 4), ease = x => sm(1 - pow(1 - min(1, max(0, x)), 1.8))
  function flowInto(old, from, name) {
    const now = read(swap[cur].buf, new Float32Array(N * 6)), next = trace(), to = pose().at
    for (let i = 0; i < N * 6; i += 6) { left[i] = now[i]; left[i + 1] = now[i + 1]; left[i + 2] = now[i + 2]; left[i + 3] = old[i + 3]; left[i + 4] = old[i + 4]; left[i + 5] = old[i + 5] }
    const lay = (c, at) => { const p = places(c), out = new Float32Array(N * 6); for (let i = 0; i < N; i++) { const o = (slots[i * 2] * SAMPLES + floor(slots[i * 2 + 1])) * 3; out[i * 6] = at[0] + p[o] * at[3]; out[i * 6 + 1] = at[1] - p[o + 1] * at[3]; out[i * 6 + 2] = p[o + 2] * at[3] } return out }
    if (!B || go < 1) {
      B = threadsOf(from.name, left, from.at)
      const seat = pair(left, lay(B, from.at)), had = slots.slice()
      for (let i = 0; i < N; i++) { slots[i * 2] = had[seat[i] * 2]; slots[i * 2 + 1] = had[seat[i] * 2 + 1] }
    }
    const scale = from.at[3] / to[3]
    A = B.map(v => v * scale); for (let j = 0; j < J; j++) { const o = (j * WIDE + K) * 4; A[o] += (from.at[0] - to[0]) / to[3]; A[o + 1] -= (from.at[1] - to[1]) / to[3] }
    B = matching(A, threadsOf(name, next, to)); way = journey(A, B)
    const part = pair(lay(B, to), next), r = dice.slice(), q = spots.slice()
    for (let i = 0; i < N; i++) { when[i] = way.wait[slots[i * 2]]; for (let k = 0, j = part[i] * 4; k < 4; k++) { dice[i * 4 + k] = r[j + k]; spots[i * 4 + k] = q[j + k] } }
    for (const [b, data] of [[bR, dice], [bQ, spots], [bLeft, left], [bWhen, when], [bSlot, slots]]) { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data) }
    gl.bindBuffer(gl.ARRAY_BUFFER, null)
    add(A, was); add(B, will)
    go = 0; mix = 0
  }
  // The circles on their way: small ones close first and open last, the large ones carry the form across
  function travel() {
    for (let j = 0; j < J; j++) {
      const h = min(1, max(0, (go - way.wait[j] * way.late) / (1 - way.late))), all = ease(h)
      for (let m = 0; m < WIDE; m++) {
        const i = j * WIDE + m, x = i * 4, f = abs(m - K), g = .1 * min(1, Math.log2(1 + f) / 4.6), out = 1 - ease(h / (1 - g)), inn = ease((h - g) / (1 - g))
        if (f) { const size = way.ma[i] * out + way.mb[i] * inn, turned = way.an[i] + way.dl[i] * all + .06 / (1 + f * .25) * sin(clock * (.55 + .13 * (f % 5)) + f * 1.7 + j * .045); flowing[x] = size * cos(turned); flowing[x + 1] = size * sin(turned) }
        else { flowing[x] = A[x] + (B[x] - A[x]) * all; flowing[x + 1] = A[x + 1] + (B[x + 1] - A[x + 1]) * all }
        flowing[x + 2] = A[x + 2] * out + B[x + 2] * inn; flowing[x + 3] = A[x + 3] * out + B[x + 3] * inn
      }
    }
    add(flowing, moving)
  }
  // How much of a scene's list is ticked off
  const share = s => { const all = s?.querySelectorAll('[role="checkbox"]') || []; return all.length ? [...all].filter(a => a.getAttribute('aria-checked') === 'true').length / all.length : 0 }
  function become(next) {
    if (next === current) return
    const to = next === 'ask' ? FORMS.orb : FORMS[next] || (orb && !next ? HERO : WORD)
    const flows = HDR && current !== null && dawn >= 1 && W, old = flows ? trace() : null, from = { name: current, at: flows && pose().at }
    if (to === WORD || to === HERO) spelled = next ? write(next) : spellTitle()
    try { form = ready(to) } catch (e) { return console.warn(`Murth theme, ${next}:`, e.message) }
    if (form.timed) { form.w = span(); tell(next) }
    if (current !== null) mix = 1
    current = next; open = 0; turn = form.wide ? share(scenes.find(s => s.dataset.shape === next)) : 1; want[0] = want[1] = rot[0] = rot[1] = 0
    if (form.play) play(0)
    if (flows) flowInto(old, from, next); else B = null
    title.classList.toggle('lit', next !== '' || spelled)
    wake()
  }
  function look() {
    let now = null
    for (const s of scenes) { const r = s.getBoundingClientRect(); if (r.top < H / 2 && r.bottom >= H / 2) now = s }
    if (!now && scenes.length && scenes.at(-1).getBoundingClientRect().bottom < H / 2) now = scenes.at(-1)
    scenes.forEach(s => s.classList.toggle('now', s === now))
    const shape = now?.dataset.shape || ''
    asking = shape === 'ask'
    become(shape === 'ask' && asked ? KNOWN.find(([k]) => k.test(asked))?.[1] || asked : shape)
  }

  /* ---------- frame ---------- */
  const pFade = program(QUAD, FADE), pBlur = program(QUAD, BLUR), pFinal = program(QUAD, FINAL)
  function pass(pr, to, texs, more) {
    pr.use()
    gl.bindFramebuffer(gl.FRAMEBUFFER, to?.fb ?? null)
    gl.viewport(0, 0, to?.w ?? canvas.width, to?.h ?? canvas.height)
    texs.forEach(([name, s], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, s.tex); gl.uniform1i(pr.u(name), i) })
    more?.()
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
  const blur = (from, pair) => {
    pass(pBlur, pair[1], [['uTex', from]], () => gl.uniform2f(pBlur.u('uDir'), 1 / pair[0].w, 0))
    pass(pBlur, pair[0], [['uTex', pair[1]]], () => gl.uniform2f(pBlur.u('uDir'), 0, 1 / pair[0].h))
  }
  let last = 0, clock = 0, awake = false, busy = 0, slow = 0, round = [0, 0, 0]
  function common(pr, at, m) {
    pr.use()
    gl.uniform1f(pr.u('uT'), clock); gl.uniform1f(pr.u('uAspect'), form.wide ? form.h / form.w : 1); gl.uniform1f(pr.u('pulse'), pulse); gl.uniform1f(pr.u('uMix'), mix); gl.uniform1i(pr.u('uArrive'), form.arrive); gl.uniform1f(pr.u('uGo'), go); gl.uniform1f(pr.u('uLate'), way?.late || 0)
    gl.uniform1f(pr.u('uOrganic'), form.organic); gl.uniform1f(pr.u('uWord'), form === WORD || form === HERO ? 1 : 0)
    gl.uniform2f(pr.u('uRes'), W, H); gl.uniform4f(pr.u('uAt'), ...at); gl.uniform4f(pr.u('uP'), ...(listed() ? ticks : [open, ...round])); if (state) gl.uniform1fv(pr.u('g'), state); gl.uniform3f(pr.u('uInk'), ...ink); gl.uniformMatrix3fv(pr.u('uM'), false, m)
  }
  // Where the form stands on the page
  function pose() {
    if (form.wide) { form.w = span(); form.h = H * .6; }
    const hero = form === HERO, word = form === WORD || hero, box = title.getBoundingClientRect(), fit = word || form.wide ? 1 : Math.min(W * .96 / form.w, H * .8 / form.h) * form.size * (asking ? .84 : 1)
    const at = word ? (current ? [W / 2, H * (asking ? .38 : .44), 0, 1] : [box.left + box.width / 2, box.top + box.height / 2, 0, 1]) : [W / 2, H * (asking || form.wide ? .38 : .44), 0, form.w * fit / 2]
    const still = word || form.play, a = still ? 0 : rot[0] + mouse.ty, b = still ? 0 : rot[1] + mouse.tx, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b)
    const m = [cb, sa * sb, -ca * sb, 0, ca, sa, sb, -sa * cb, ca * cb]
    const alpha = word ? (current || spelled ? WORD.alpha : 0) : Math.min(1, Math.max(.05, form.w * form.h * fit * fit / N * .11))

    let glow = alpha
    if (hero) {
      const R = Math.min(H * .19, W * .36)
      glow = Math.min(1, R * R * 8 / N * .11 * 1.25)
      round = [R, box.height / 2 + R * 1.08, spelled ? Math.min(4, WORD.alpha * 2 / glow) : 0]
    }
    return { at, m, glow }
  }
  function frame(ms) {
    const raw = (ms - last) / 1000, dt = Math.min(.032, raw)
    // Words lie still, so nothing runs while they do
    awake = form !== WORD || ms - busy < 5000
    if (awake) requestAnimationFrame(frame)
    if (dt <= 0) return
    last = ms; clock += dt
    // With the orb, everything begins in one point
    if (dawn < 1 && (dawn += dt) >= 1) { boom = [W / 2, H * .3, Math.max(W, H) * 2, 7000]; mix = 1; pulse = 1; born = clock }
    slow = raw > .024 && raw < .2 ? slow + 1 : Math.max(0, slow - 1)
    if (slow > 90 && dpr > 1) { dpr = 1; slow = 0; resize() }
    const ease = Math.min(1, dt * 5), seen = mouse.x > -9000, travelled = mouse.px < -9000 || !seen ? 0 : Math.hypot(mouse.x - mouse.px, mouse.y - mouse.py) / dt
    mouse.speed += (travelled - mouse.speed) * .25; mouse.px = mouse.x; mouse.py = mouse.y
    mouse.tx += ((seen ? (mouse.x / W - .5) * .36 : 0) - mouse.tx) * ease; mouse.ty += ((seen ? -(mouse.y / H - .5) * .26 : 0) - mouse.ty) * ease
    mix = Math.max(0, mix - dt / 2.4); pulse *= Math.exp(-dt * 4); open += (turn - open) * Math.min(1, dt * (form.wide ? 1.4 : .5))
    for (const i of [0, 1]) { rot[i] += (want[i] - rot[i]) * ease; if (!held) want[i] *= Math.exp(-dt * .35) }
    tint = tint.map((v, i) => v + (form.tint[i] - v) * ease * .4)

    if (form.timed && !form.words.length && minute() !== shown) tell(current, true)
    if (form.play && go >= 1) play(dt)
    if (listed()) boxes().forEach((el, i) => { ticks[i] += ((el.getAttribute('aria-checked') === 'true') - ticks[i]) * Math.min(1, dt * 2.6) })
    if (go < 1.3) { go = Math.min(1.3, go + dt / way.take); if (go < 1) travel() }
    const { at, m, glow } = pose()
    common(form.step, at, m)
    if (HDR) for (const [n, t] of [['uWas', was], ['uNext', will], ['uNow', moving]]) { gl.activeTexture(gl.TEXTURE0 + t.unit); gl.bindTexture(gl.TEXTURE_2D, t.t); gl.uniform1i(form.step.u(n), t.unit) }
    gl.activeTexture(gl.TEXTURE0); gl.uniform3f(form.step.u('uWay'), way?.twist || 0, way?.wave || 0, way?.dir || 0)
    gl.uniform1f(form.step.u('uDt'), dawn < 1 ? 0 : dt); gl.uniform3f(form.step.u('uMouse'), mouse.x, mouse.y, form.play ? 0 : mouse.speed); gl.uniform4f(form.step.u('uBoom'), ...(boom || [0, 0, 1, 0])); boom = null
    gl.bindVertexArray(swap[cur].vao); gl.enable(gl.RASTERIZER_DISCARD)
    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, swap[1 - cur].tf)
    gl.beginTransformFeedback(gl.POINTS); gl.drawArrays(gl.POINTS, 0, N); gl.endTransformFeedback()
    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null); gl.disable(gl.RASTERIZER_DISCARD)
    cur = 1 - cur

    const fade = 1 - Math.exp(-dt * 20)
    gl.enable(gl.BLEND); gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(blank)
    pass(pFade, scene, [], () => gl.uniform1f(pFade.u('uFade'), fade))
    gl.blendFunc(gl.ONE, gl.ONE)
    common(form.draw, at, m)
    gl.uniform1f(form.draw.u('uAlpha'), glow); gl.uniform1f(form.draw.u('uDpr'), dpr); gl.uniform1f(form.draw.u('uGain'), fade * (dawn < 1 ? dawn ** 3 * .05 : 1 + 5 * Math.exp((born - clock) * 1.5)))
    gl.bindVertexArray(swap[cur].vao); gl.drawArrays(gl.POINTS, 0, N)
    gl.disable(gl.BLEND); gl.bindVertexArray(blank)
    blur(scene, near); blur(near[0], wide)
    pass(pFinal, null, [['uTex', scene], ['uNear', near[0]], ['uWide', wide[0]]], () => { gl.uniform3f(pFinal.u('uTint'), ...tint); gl.uniform3f(pFinal.u('uBg'), ...bg); gl.uniform1f(pFinal.u('uPaper'), paper ? 1 : 0) })
    gl.bindVertexArray(null)
  }
  function wake() { busy = performance.now(); if (!awake && W) { awake = true; last = busy - 16; requestAnimationFrame(frame) } }

  function colors() {
    const dot = document.createElement('canvas').getContext('2d'), style = getComputedStyle(document.body)
    const read = color => { dot.fillStyle = color; dot.fillRect(0, 0, 1, 1); return [...dot.getImageData(0, 0, 1, 1).data].slice(0, 3).map(n => n / 255) }
    ink = read(style.color); bg = read(style.backgroundColor)
    paper = bg[0] + bg[1] + bg[2] > 1.5
    if (paper) ink = [1, 1, 1]
    wake()
  }
  function fit() { resize(); if ((form === WORD || form === HERO) && current !== null) { spelled = current ? write(current) : spellTitle(); title.classList.toggle('lit', !!current || spelled) } else if (form.timed && W) { form.w = span(); tell(current) } wake() }

  /* ---------- a place to ask ---------- */
  for (const s of scenes) if (s.dataset.shape === 'ask') {
    const input = document.createElement('input'), h2 = s.querySelector('h2')
    Object.assign(input, { className: 'ask', autocomplete: 'off', maxLength: 90, enterKeyHint: 'done', placeholder: h2?.textContent || '' })
    input.setAttribute('aria-label', input.placeholder)
    if (h2) h2.replaceWith(input); else s.prepend(input)
    let wait
    input.addEventListener('input', () => { pulse = 1; clearTimeout(wait); wait = setTimeout(() => { asked = input.value.trim(); look() }, 450) })
    input.addEventListener('keydown', e => { if (e.key === 'Enter') input.blur() })
  }

  // In a shaped section, a link to "#" is a switch: it changes the drawing and trades its description for the section's
  for (const s of scenes) {
    const all = [...s.querySelectorAll('a[href="#"]')]
    if (all.length > 1) {
      s.classList.add('todo')
      for (const link of all) {
        link.setAttribute('role', 'checkbox'); link.setAttribute('aria-checked', 'false')
        link.addEventListener('keydown', e => { if (e.key === ' ') { e.preventDefault(); link.click() } })
        link.addEventListener('click', e => {
          e.preventDefault()
          link.setAttribute('aria-checked', link.getAttribute('aria-checked') !== 'true')
          turn = share(s); pulse = 1; s.classList.toggle('finished', turn === 1)
          wake()
        })
      }
      continue
    }
    for (const link of all) {
      const answer = s.querySelector('.section-head p'), other = link.querySelector('.desc'), was = answer?.textContent, name = link.querySelector('.title'), first = name.textContent
      link.setAttribute('role', 'button')
      answer?.setAttribute('aria-live', 'polite')
      link.addEventListener('click', e => {
        e.preventDefault()
        turn = turn ? 0 : 1; pulse = 1
        if (answer && other) answer.textContent = turn ? other.textContent : was
        name.textContent = turn ? '\u21ba' : first
        name.setAttribute('aria-label', turn ? `Undo: ${first}` : first)
        wake()
      })
    }
  }

  /* ---------- touch it ---------- */
  addEventListener('pointermove', e => {
    if (held) { want[1] += (e.clientX - held.x) * .007; if (e.pointerType !== 'touch') want[0] += (e.clientY - held.y) * .007; held = { x: e.clientX, y: e.clientY } }
    mouse.x = handX = e.clientX; mouse.y = e.clientY; wake()
  }, { passive: true })
  addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('a, button, input, p, pre, code, .prose')) return
    held = { x: e.clientX, y: e.clientY }; boom = [e.clientX, e.clientY, 190, 420]; pulse = 1
    if (e.pointerType !== 'touch') e.preventDefault()
    if (document.activeElement?.matches('input')) document.activeElement.blur()
    wake()
  })
  const sides = { ArrowLeft: -1, ArrowRight: 1 }
  addEventListener('keydown', e => { if (form.play && sides[e.key]) { press = sides[e.key]; e.preventDefault() } })
  addEventListener('keyup', e => { if (sides[e.key] === press) press = 0 })
  const free = () => { held = null }
  addEventListener('pointerup', free); addEventListener('pointercancel', free)
  html.addEventListener('pointerleave', () => { free(); mouse.x = mouse.y = mouse.px = mouse.py = -9999 })

  try { document.body.prepend(canvas); colors(); resize(); ready(WORD) } catch (e) { console.warn('Murth theme:', e.message); return canvas.remove() }
  if (scenes.length) html.classList.add('staged')
  if (orb) html.classList.add('with-orb')
  addEventListener('scroll', () => { look(); wake() }, { passive: true })
  addEventListener('resize', () => { fit(); look() })
  new MutationObserver(colors).observe(html, { attributeFilter: ['data-theme'] })
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', colors)
  canvas.addEventListener('webglcontextlost', () => { canvas.remove(); title.classList.remove('lit'); html.classList.remove('staged', 'with-orb') })
  document.fonts.ready.then(() => {
    fit(); look()
    // The next forms are made while the visitor reads the first one
    const soon = [...new Set(scenes.map(s => FORMS[s.dataset.shape === 'ask' ? 'orb' : s.dataset.shape]).filter(Boolean))], idle = window.requestIdleCallback || (f => setTimeout(f, 300))
    const next = () => { const f = soon.shift(); if (f) { ready(f); idle(next) } }
    setTimeout(next, 1800)
  })
})()
