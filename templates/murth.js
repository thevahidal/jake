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
  const scenes = [...document.querySelectorAll('[data-shape]')]
  const rnd = a => (Math.random() - .5) * 2 * a

  /* ---------- forms: r is four random numbers, t the time, p the point, c its color ---------- */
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
    ask: { w: 460, h: 460, organic: 0.35, arrive: 0, size: 0.42, tint: [.012,.02,.024], glsl: `
if (r.w < 0.14) { float k = step(0.07, r.w); float a = r.x*TAU + t*(0.5+0.2*k); p = vec3(cos(a), (r.y-0.5)*0.04, sin(a))*(0.86+0.12*k); p.xy *= rot(0.5-1.4*k); c.rgb = mix(vec3(1.0,0.6,0.25), c.rgb, k); } else { vec3 d = ball(r.xy); float n = noise(d*2.4+t*0.35)-0.5 + 0.4*(noise(d*6.0-t*0.6)-0.5); p = d*0.58*(1.0+n*(0.45+pulse*0.9)+pulse*0.1); c.rgb = mix(c.rgb, vec3(1.0,0.5,0.2), smoothstep(0.12,0.4,n)); if (r.w < 0.4) { p *= sqrt(r.z)*0.8; c *= vec4(0.4,0.7,1.0,0.5); } }` }
  }
  const KNOWN = [[/jelly|medusa/i, 'jellyfish'], [/flower|rose|bloom/i, 'flower'], [/wave|\bsea\b|ocean/i, 'wave'], [/universe|galax|space|stars|cosmos|everything/i, 'universe']]
  // A word is a list of points, held in aQ
  const WORD = { organic: 0, arrive: 0, tint: [.012, .018, .022], glsl: 'p = q.xyz; c = vec4(uInk, 1.0);' }

  /* ---------- shaders ---------- */
  const HEAD = `#version 300 es
precision highp float; precision highp int;
#define PI 3.14159265
#define TAU 6.2831853
`
  const LIB = `
uniform float uT,pulse,uMix,uOrganic,uAlpha,uWord; uniform int uArrive; uniform vec2 uRes; uniform vec4 uAt,uP; uniform vec3 uInk; uniform mat3 uM;
layout(location=0) in vec3 aPos; layout(location=1) in vec3 aVel; layout(location=2) in vec4 aQ; layout(location=3) in vec4 aR;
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
  const goal = glsl => `void form(in vec4 r,in vec4 q,in float t,in vec4 u,inout vec3 p,inout vec4 c){
${glsl}
}
void goal(out vec3 p,out vec4 c){
  p=vec3(0.); c=vec4(uInk,1.); form(aR,aQ,uT,uP,p,c); if(!(dot(p,p)<1e6)) p=vec3(0.);
  if(uOrganic>.001){ float o=uOrganic; vec3 fringe=ball(fract(aR.xy*vec2(91.7,57.3)));
    p+=drift(p*1.6+vec3(0.,uT*.13,5.))*.2*o+drift(p*5.5+vec3(uT*.1,0.,3.))*.055*o+fringe*pow(fract(aR.z*133.1),7.)*.16*o;
    c.a*=mix(1.,.45+1.15*noise(p*4.5+9.),min(1.,o*1.6)); }
}
`
  const STEP = `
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
  vec3 to=uM*(g*vec3(uAt.w,-uAt.w,uAt.w))+uAt.xyz,p=aPos,v=aVel,d=to-p; float far=length(d),seed=aR.x;
  vec3 f=d*mix(22.+seed*62.,120.+seed*120.,uWord*(1.-smoothstep(0.,.6,uMix)))+flow(p+seed*60.)*min(far,260.)*17.*(.35+.65*uMix);
  vec2 m=p.xy-uMouse.xy; float r=length(m)+.01,near=exp(-r*r/9000.)*step(abs(p.z),260.);
  f.xy+=m/r*near*min(uMouse.z,2500.)*3.6; f.z+=near*(aR.y-.3)*min(uMouse.z,2500.)*3.;
  if(uBoom.w>0.){ vec3 e=p-vec3(uBoom.xy,0.); float l=length(e)+1.; v+=(e/l+(aR.xyz-vec3(.5,.5,.2))*1.4)*uBoom.w*(.3+aR.y)*smoothstep(uBoom.z,uBoom.z*.3,l); }
  v=(v+f*uDt)*exp(-uDt*mix(8.5,15.,uWord)); oVel=v; oPos=p+v*uDt;
}`
  const DRAW = `
uniform float uDpr,uGain; out vec4 vCol;
void main(){
  vec3 g; vec4 c; goal(g,c);
  float zz=min(aPos.z,900.),f=1100./(1100.-zz),a=clamp(c.a,0.,4.)*uAlpha*mix(mix(.3,1.12,smoothstep(-uAt.w*.6,uAt.w*.4,aPos.z)),1.,uWord),v=length(aVel);
  vec3 col=mix(clamp(c.rgb,0.,4.),vec3(1.,.85,.65),smoothstep(700.,2400.,v)*.45); a*=1.+smoothstep(200.,1500.,v)*.8;
  vCol=vec4(col*a*uGain,1.);
  gl_Position=vec4((uRes*.5+(aPos.xy-uRes*.5)*f)/uRes*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
  gl_PointSize=clamp((1.15+aR.y*.75)*f*uDpr,1.,60.);
}`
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
  const ready = form => form.step ? form : Object.assign(form, { step: program(HEAD + LIB + goal(form.glsl) + STEP, NONE, ['oPos', 'oVel']), draw: program(HEAD + LIB + goal(form.glsl) + DRAW, DOT) })

  /* ---------- buffers ---------- */
  const buffer = (data, use) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, use); return b }
  const start = new Float32Array(N * 6)
  for (let i = 0; i < N; i++) { const a = Math.random() * TAU, r = 200 + Math.random() * innerWidth * .7; start.set([innerWidth / 2 + Math.cos(a) * r, innerHeight / 2 + Math.sin(a) * r, rnd(400), -Math.sin(a) * 900, Math.cos(a) * 900, 0], i * 6) }
  const spots = new Float32Array(N * 4), bQ = buffer(spots, gl.DYNAMIC_DRAW), bR = buffer(new Float32Array(N * 4).map(Math.random), gl.STATIC_DRAW)
  const swap = [0, 1].map(() => {
    const vao = gl.createVertexArray(), buf = buffer(start, gl.DYNAMIC_COPY), tf = gl.createTransformFeedback()
    gl.bindVertexArray(vao)
    const attr = (b, at, n, stride, off) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, n, gl.FLOAT, false, stride, off) }
    attr(buf, 0, 3, 24, 0); attr(buf, 1, 3, 24, 12); attr(bQ, 2, 4, 0, 0); attr(bR, 3, 4, 0, 0)
    gl.bindVertexArray(null); gl.bindBuffer(gl.ARRAY_BUFFER, null)
    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, tf); gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, buf)
    gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null); gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null)
    return { vao, tf, buf }
  })
  const blank = gl.createVertexArray()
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
  function sample(w, h, paint) {
    pen.canvas.width = w = Math.ceil(w); pen.canvas.height = h = Math.ceil(h)
    pen.textBaseline = 'middle'
    paint()
    const px = pen.getImageData(0, 0, w, h).data, on = []
    for (let i = 0; i < w * h; i++) for (let n = px[i * 4 + 3] >> 6; n > 0; n--) on.push(i)
    if (!on.length) return false
    for (let i = 0; i < N; i++) { const k = on[Math.random() * on.length | 0]; spots.set([k % w + Math.random() - w / 2, h / 2 - (k / w | 0) - Math.random(), rnd(3), 0], i * 4) }
    gl.bindBuffer(gl.ARRAY_BUFFER, bQ); gl.bufferSubData(gl.ARRAY_BUFFER, 0, spots); gl.bindBuffer(gl.ARRAY_BUFFER, null)
    WORD.alpha = Math.min(1, on.length / 3 * .85 / N)
    return true
  }
  function spellTitle() {
    const box = title.getBoundingClientRect(), style = getComputedStyle(title), range = document.createRange(), parts = []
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
  let current = null, form = WORD, mix = 1, open = 0, asked = '', asking = false, spelled = false, ink = [1, 1, 1], bg = [0, 0, 0], paper = false, tint = [0, 0, 0]
  const rot = [0, 0], want = [0, 0], mouse = { x: -9999, y: -9999, px: -9999, py: -9999, speed: 0, tx: 0, ty: 0 }
  let boom = null, pulse = 0, held = null
  function become(next) {
    if (next === current) return
    const to = FORMS[next] || WORD
    if (to === WORD) spelled = next ? write(next) : spellTitle()
    form = ready(to)
    if (current !== null) mix = 1
    current = next; open = 0; want[0] = want[1] = 0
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
  let last = 0, clock = 0, awake = false, busy = 0, slow = 0, scroll = scrollY
  function common(pr, at, m) {
    pr.use()
    gl.uniform1f(pr.u('uT'), clock); gl.uniform1f(pr.u('pulse'), pulse); gl.uniform1f(pr.u('uMix'), mix); gl.uniform1i(pr.u('uArrive'), form.arrive)
    gl.uniform1f(pr.u('uOrganic'), form.organic); gl.uniform1f(pr.u('uWord'), form === WORD ? 1 : 0)
    gl.uniform2f(pr.u('uRes'), W, H); gl.uniform4f(pr.u('uAt'), ...at); gl.uniform4f(pr.u('uP'), open, 0, 0, 0); gl.uniform3f(pr.u('uInk'), ...ink); gl.uniformMatrix3fv(pr.u('uM'), false, m)
  }
  function frame(ms) {
    const raw = (ms - last) / 1000, dt = Math.min(.032, raw)
    // Words lie still, so nothing runs while they do
    awake = form !== WORD || ms - busy < 5000
    if (awake) requestAnimationFrame(frame)
    if (dt <= 0) return
    last = ms; clock += dt
    slow = raw > .024 && raw < .2 ? slow + 1 : Math.max(0, slow - 1)
    if (slow > 90 && dpr > 1) { dpr = 1; slow = 0; resize() }
    const ease = Math.min(1, dt * 5), seen = mouse.x > -9000, travelled = mouse.px < -9000 || !seen ? 0 : Math.hypot(mouse.x - mouse.px, mouse.y - mouse.py) / dt
    mouse.speed += (travelled - mouse.speed) * .25; mouse.px = mouse.x; mouse.py = mouse.y
    mouse.tx += ((seen ? (mouse.x / W - .5) * .36 : 0) - mouse.tx) * ease; mouse.ty += ((seen ? -(mouse.y / H - .5) * .26 : 0) - mouse.ty) * ease
    mix = Math.max(0, mix - dt / 2.4); pulse *= Math.exp(-dt * 4); open += (1 - open) * Math.min(1, dt * .5)
    for (const i of [0, 1]) { rot[i] += (want[i] - rot[i]) * ease; if (!held) want[i] *= Math.exp(-dt * .35) }
    tint = tint.map((v, i) => v + (form.tint[i] - v) * ease * .4)

    const word = form === WORD, box = title.getBoundingClientRect(), fit = word ? 1 : Math.min(W * .96 / form.w, H * .8 / form.h) * form.size * (asking ? .84 : 1)
    const at = word ? (current ? [W / 2, H * (asking ? .38 : .44), 0, 1] : [box.left + box.width / 2, box.top + box.height / 2, 0, 1]) : [W / 2, H * (asking ? .38 : .44), 0, form.w * fit / 2]
    const a = word ? 0 : rot[0] + mouse.ty, b = word ? 0 : rot[1] + mouse.tx, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b)
    const m = [cb, sa * sb, -ca * sb, 0, ca, sa, sb, -sa * cb, ca * cb]
    const alpha = word ? (current || spelled ? WORD.alpha : 0) : Math.min(1, Math.max(.05, form.w * form.h * fit * fit / N * .11))

    common(form.step, at, m)
    gl.uniform1f(form.step.u('uDt'), dt); gl.uniform3f(form.step.u('uMouse'), mouse.x, mouse.y, mouse.speed); gl.uniform4f(form.step.u('uBoom'), ...(boom || [0, 0, 1, 0])); boom = null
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
    gl.uniform1f(form.draw.u('uAlpha'), alpha); gl.uniform1f(form.draw.u('uDpr'), dpr); gl.uniform1f(form.draw.u('uGain'), fade)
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
  function fit() { resize(); if (form === WORD && current !== null) { spelled = current ? write(current) : spellTitle(); title.classList.toggle('lit', !!current || spelled) } wake() }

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

  /* ---------- touch it ---------- */
  addEventListener('pointermove', e => {
    if (held) { want[1] += (e.clientX - held.x) * .007; if (e.pointerType !== 'touch') want[0] += (e.clientY - held.y) * .007; held = { x: e.clientX, y: e.clientY } }
    mouse.x = e.clientX; mouse.y = e.clientY; wake()
  }, { passive: true })
  addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('a, button, input, p, pre, code, .prose')) return
    held = { x: e.clientX, y: e.clientY }; boom = [e.clientX, e.clientY, 190, 420]; pulse = 1
    if (e.pointerType !== 'touch') e.preventDefault()
    if (document.activeElement?.matches('input')) document.activeElement.blur()
    wake()
  })
  const free = () => { held = null }
  addEventListener('pointerup', free); addEventListener('pointercancel', free)
  html.addEventListener('pointerleave', () => { free(); mouse.x = mouse.y = mouse.px = mouse.py = -9999 })

  try { document.body.prepend(canvas); colors(); resize(); ready(WORD) } catch (e) { console.warn('Murth theme:', e.message); return canvas.remove() }
  if (scenes.length) html.classList.add('staged')
  addEventListener('scroll', () => { look(); wake() }, { passive: true })
  addEventListener('resize', () => { fit(); look() })
  new MutationObserver(colors).observe(html, { attributeFilter: ['data-theme'] })
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', colors)
  canvas.addEventListener('webglcontextlost', () => { canvas.remove(); title.classList.remove('lit'); html.classList.remove('staged') })
  document.fonts.ready.then(() => {
    fit(); look()
    // The next forms are made while the visitor reads the first one
    const soon = [...new Set(scenes.map(s => FORMS[s.dataset.shape]).filter(Boolean))], idle = window.requestIdleCallback || (f => setTimeout(f, 300))
    const next = () => { const f = soon.shift(); if (f) { ready(f); idle(next) } }
    setTimeout(next, 1800)
  })
})()
