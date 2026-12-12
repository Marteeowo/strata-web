export const vertexShader = /* glsl */ `
  attribute vec3 bary;
  attribute vec2 piece;
  uniform float seconds;
  varying vec3 vBary, vPos, vNormal, vView;
  varying vec2 vPiece;
  void main() {
    vPos=position;
    vBary=bary;
    vPiece=piece;
    float t=seconds*(.055+.06*piece.x)*piece.y;
    mat2 orbit=mat2(cos(t),sin(t),-sin(t),cos(t));
    vec3 n=normal;
    vec3 p=position;
    p.xz=orbit*p.xz;
    n.xz=orbit*n.xz;
    p.y+=.04*piece.y*sin(seconds*.72+piece.x*40.);
    vNormal=normalMatrix*n;
    vView=(modelViewMatrix*vec4(p,1.)).xyz;
    gl_Position=projectionMatrix*vec4(vView,1.);
  }
`

// A stack of broken reflective planes seen along the refracted view ray.
// Work directly in display values to keep the photographic black point fixed.
export const fragmentShader = /* glsl */ `
  uniform float seconds;
  uniform int mode;
  varying vec3 vBary, vPos, vNormal, vView;
  varying vec2 vPiece;
  float hash(vec2 p) {
    vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
    q+=dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float noise(vec2 p){
    vec2 i=floor(p),u=fract(p);
    u=u*u*(3.-2.*u);
    return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),
      mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
  }
  void main(){
    vec3 n=normalize(vNormal);
    vec3 b=vBary/max(fwidth(vBary),vec3(.00001));
    float edge=1.-smoothstep(.0,1.05,min(min(b.x,b.y),b.z));
    float grain=hash(gl_FragCoord.xy)-.5;
    float id=vPiece.x;
    float f=hash(floor(n.xy*350.)+id);
    vec2 uv=vPos.xy+vPos.z*vec2(.6,-.3);
    vec3 ray=refract(vec3(0.,0.,-1.),n,.57);
    vec2 q=uv+.44*ray.xy+id*8.;
    float fissure=0., glint=0., volume=0.;
    for(int i=0;i<6;i++) {
      float j=float(i);
      vec2 u=(q+ray.xy*j*.055)*vec2(4.+j,1.6+j*.4);
      vec2 a=floor(u);
      vec2 cell=fract(u);
      float r=hash(a);
      float d=(cell.x+(r-.5)*1.62*cell.y)-r;
      float m=hash(a+step(0.,d)*31.);
      volume+=pow(m,5.)*(.46-.052*j);
      float crack=exp(-abs(d)*95.);
      glint+=crack*m;
      fissure+=crack*step(.71,r);
      q=mat2(.891,.454,-.454,.891)*q;
    }
    float grit=noise(uv*132.);
    float streak=noise(uv*vec2(410.,12.)+grit*.7);
    float light=dot(n,normalize(vec3(-.78,.6,.35)));
    float sky=reflect(vec3(0.,0.,-1.),n).y+vView.y*.00028;
    float shine=smoothstep(.03,.13,sky)*(.26+.64*smoothstep(.46,1.,sky));
    shine+=.56*exp(-abs(sky+.23)*26.);
    float rim=pow(1.-abs(n.z),3.);
    float a=.048+.76*volume+.13*f+.66*shine+.21*rim;
    a*=.52+.48*smoothstep(-.45,.75,light);
    a+=.058*glint+(.045+.12*volume)*(streak-.5)+.028*grain;
    vec3 col=mix(vec3(.021,.027,.035),vec3(.82,.88,.92),pow(a,1.44));
    col+=.12*max(0.,light)*vec3(.78,.83,.85);
    float core=exp(-abs(vPos.x+.057*sin(vPos.y*7.)+.145*ray.x)*12.)*
      (1.-smoothstep(.22,.88,abs(vPos.y)));
    float seam=smoothstep(.51,.76,noise(uv*vec2(23.,5.)+ray.xy*2.)+.07*grit);
    float heat=core*(.14+seam*1.7+.62*volume+glint)+.34*fissure;
    heat+=step(.92,id)*.5*(volume+seam);
    col+=vec3(1.,.48,.026)*heat+vec3(.45,.52,.15)*pow(heat,3.);
    col=mix(col,vec3(.92,.948,.96),edge*(.13+.39*f+.37*rim));
    if(mode==1){
      float tube=length(vPos.xz);
      float axis=exp(-tube*7.);
      float strata=pow(.5+.5*cos(vPos.y*113.+tube*38.),12.);
      vec3 ink=mix(vec3(.13,.21,.25),vec3(.75,.85,.87),.65*volume+.3*abs(n.y));
      ink=mix(ink,vec3(.08,.14,.18),edge);
      ink=mix(ink,vec3(.96,.54,.01),smoothstep(.22,.43,axis));
      gl_FragColor=vec4(ink,.063+.14*strata+.53*edge+.7*axis+.14*vPiece.y);
      return;
    }
    if(mode==2){
      float radius=length(vPos*vec3(1.,.61,1.));
      float wave=pow(.5+.5*cos(57.*radius-seconds*3.),9.);
      float fire=.06+.38*f+volume*.5+edge*.61+wave*.52+heat*.86+glint*.25;
      col=vec3(1.13,.53,.025)*pow(fire,2.)+vec3(.53,.58,.3)*pow(fire,5.);
    }
    gl_FragColor=vec4(col,1.);
  }
`
