export const vertexShader = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;

/**
 * Paper, a stream of light running down the page, the panels as sheets of frosted glass floating over it, and the
 * logo as three pieces of clear glass. All of them bend the stream.
 * Positions are page pixels, y down, so everything stays attached to the page while it scrolls.
 */
export const fragmentShader = `#version 300 es
precision highp float;
uniform vec2 size;       // canvas, CSS pixels
uniform float scale;     // device pixels per CSS pixel
uniform float top;       // page y of the canvas top
uniform float time;
uniform float dark;      // 0 light theme, 1 dark
uniform float grow;      // 0..1 while the lines run in on load
uniform vec3 path[65];   // stream centre x, half width, strength, sampled down the canvas
uniform vec3 mark;       // logo centre x, y, half width
uniform vec3 shift[3];   // where each of its pieces has drifted to
uniform mat3 turn;
uniform sampler2D shape; // distance to each logo piece
uniform vec4 panes[12];  // centre and half size of each panel near the screen
uniform float lift[12];  // 0..1, how much each one reacts to the cursor
uniform int count;
uniform int clear;         // which panel is clear instead of frosted, if any
uniform float corner;
uniform vec2 hand;       // cursor
out vec4 color;

float hash(float n){return fract(sin(n*127.1)*43758.5453);}

vec3 stream(float y){
  float i=clamp((y-top)/size.y,0.,1.)*64.;
  int k=int(min(i,63.));
  return mix(path[k],path[k+1],i-float(k));
}

// soft: how many pixels frosted glass blurs the lines by.
vec3 backdrop(vec2 p,float soft){
  vec3 s=stream(p.y),n=stream(p.y+8.);
  float u=(p.x-s.x+sin(p.y*.005+time*.22)*7.)/s.y;
  float lean=inversesqrt(1.+pow((n.x-s.x+u*(n.y-s.y))/8.,2.));

  vec3 c=mix(vec3(.945,.957,.980),vec3(.020,.027,.047),dark);
  float swing=.5+.5*sin(p.y*.0017+u*.9+.7);
  vec3 cloud=mix(mix(vec3(.640,.735,.990),vec3(.600,.890,.885),swing),mix(vec3(.040,.095,.330),vec3(.010,.170,.180),swing),dark);
  c=mix(c,cloud,exp(-u*u*1.35)*mix(.92,.72,dark)*mix(.55,1.,s.z));

  float lanes=17.,gap=s.y/lanes,lane=floor(u*lanes);
  float off=abs(fract(u*lanes)-.5)*gap*lean;
  float edge=smoothstep(1.55,.75,abs(u))*s.z;
  if(grow<1.)edge*=smoothstep(0.,260.,grow*(size.y+260.)-(p.y-top));
  float line=smoothstep(1.35+soft,.35,off)*edge/(1.+soft*.2);
  c=mix(c,vec3(.42,.48,.97),line*.34*(1.-dark));
  c+=vec3(.36,.46,1.)*line*.15*dark;

  float r=hash(lane+3.),period=mix(900.,1700.,hash(lane+41.));
  if(r>.38){
    float behind=fract((time*mix(70.,190.,hash(lane+17.))-p.y)/period+r)*period;
    float tail=exp(-behind/70.)*smoothstep(0.,5.+soft*7.,behind);
    float kind=hash(lane+29.);
    vec3 hue=kind<.5?vec3(.16,.30,1.):kind<.75?vec3(.05,.62,1.):vec3(0.,.76,.64);
    float glow=(smoothstep(1.9+soft*1.4,.5,off)/(1.+soft*.2)+exp(-off*.32)*.3)*tail*edge;
    c=mix(c,hue,min(glow,1.)*.92*(1.-dark));
    c+=mix(hue,vec3(.75,.85,1.),.42)*glow*.85*dark;
  }
  return c;
}

// Distance to the outline of each piece, seen from the front.
vec3 outline(vec2 p){
  vec2 c=clamp(p,-1.2,1.2);
  return textureLod(shape,vec2(c.x,-c.y)/2.5+.5,0.).xyz+distance(p,c);
}
// That outline pushed out into a slab with fully rounded edges.
float slab(float front,float z){
  vec2 d=vec2(front+.120,abs(z)-.018);
  return length(max(d,0.))+min(max(d.x,d.y),0.)-.120;
}
vec3 pieces(vec3 p){
  vec3 a=p-shift[0],b=p-shift[1],c=p-shift[2];
  return vec3(slab(outline(a.xy).x,a.z),slab(outline(b.xy).y,b.z),slab(outline(c.xy).z,c.z));
}

vec3 glass(vec2 at,vec3 q,vec3 rd,float unit){
  vec3 d=pieces(q);
  vec3 pick=d.y<min(d.x,d.z)?vec3(0.,1.,0.):d.z<d.x?vec3(0.,0.,1.):vec3(1.,0.,0.);
  bool ribbon=pick.y>.5;
  vec3 p=q-shift[0]*pick.x-shift[1]*pick.y-shift[2]*pick.z;
  vec2 e=vec2(.016,0.);
  vec2 slope=vec2(dot(outline(p.xy+e.xy)-outline(p.xy-e.xy),pick),dot(outline(p.xy+e.yx)-outline(p.xy-e.yx),pick));
  vec3 n=turn*normalize(vec3(slope/max(length(slope),1e-4)*max(dot(outline(p.xy),pick)+.120,0.),sign(p.z)*max(abs(p.z)-.018,1e-3)));
  vec3 v=turn*rd;
  float face=clamp(dot(n,-v),0.,1.);

  // Refraction, a little different per colour, which is where the rainbow edges come from.
  vec3 back;
  for(int k=0;k<3;k++){
    vec3 r=refract(v,n,1./(1.30+float(k)*.05));
    vec2 bend=r.xy/max(-r.z,.25)*.62*unit;
    back[k]=backdrop(at+vec2(bend.x,-bend.y),0.)[k];
  }

  vec3 lightTint=ribbon?vec3(.36,.60,1.):vec3(.77,.81,1.);
  vec3 darkTint=ribbon?vec3(.03,.22,.86):vec3(.17,.22,.56);
  vec3 c=mix(mix(back,lightTint,ribbon?.52:.50),back*1.15+darkTint*(.30+.55*face),dark);

  float rim=1.-face;
  c*=1.-smoothstep(.35,.8,rim)*(1.-smoothstep(.8,1.,rim))*mix(.13,.30,dark);
  c+=(.5+.5*cos(6.283*(rim*1.3+vec3(0.,.33,.67)))-.5)*rim*rim*.22;
  c=mix(c,mix(vec3(1.),vec3(.50,.70,1.),dark),pow(rim,3.2)*mix(.85,.80,dark));

  vec3 r=reflect(v,n);
  c+=smoothstep(.945,.992,dot(r,normalize(vec3(-.42,.74,.60))))*mix(.95,.75,dark);
  c+=pow(max(dot(r,normalize(vec3(-.30,.80,.55))),0.),9.)*mix(.30,.12,dark);
  c+=pow(max(dot(r,normalize(vec3(.62,-.42,.62))),0.),22.)*vec3(.55,.95,1.)*mix(.35,.28,dark);
  return c;
}

float panel(vec2 p,vec4 box){
  vec2 d=abs(p-box.xy)-box.zw+corner;
  return length(max(d,0.))+min(max(d.x,d.y),0.)-corner;
}

void main(){
  vec2 at=vec2(gl_FragCoord.x/scale,top+size.y-gl_FragCoord.y/scale);

  // The panel here, if any, and the shadows the others drop. An edge swells towards the cursor.
  vec2 away=at-hand;
  float reach=dot(away,away),edge=1e4,shade=0.,up=0.;
  vec4 box=vec4(0.);
  int which=-1;
  for(int i=0;i<12;i++){
    if(i>=count)break;
    float d=panel(at,panes[i])-lift[i]*(1.5+8.*exp(-reach/14000.));
    if(d<edge){edge=d;box=panes[i];up=lift[i];which=i;}
    shade=max(shade,1.-smoothstep(-30.,34.+14.*lift[i],panel(at-vec2(0.,20.+10.*lift[i]),panes[i])+6.));
  }
  float inside=smoothstep(.6,-.6,edge);

  // The rim is rounded, so it bends what lies behind it, each colour by a different amount.
  float rim=inside*clamp(1.+edge/20.,0.,1.),frost=which==clear?.12:1.;
  vec2 e=vec2(1.,0.),out_=vec2(0.);
  if(rim>0.)out_=normalize(vec2(panel(at+e.xy,box)-panel(at-e.xy,box),panel(at+e.yx,box)-panel(at-e.yx,box))+1e-5);
  vec3 c=vec3(0.);
  int samples=rim>0.?3:1;
  for(int k=0;k<samples;k++){
    vec3 b=backdrop(at-out_*rim*rim*(26.+float(k)*7.),7.*(inside-rim*.75)*frost);
    if(samples==1)c=b;else c[k]=b[k];
  }
  c=mix(c,c*mix(vec3(.68,.76,.94),vec3(.30),dark),shade*(1.-inside)*mix(.70,.75,dark));

  if(inside>0.){
    c=mix(c,mix(vec3(.976,.984,.998),vec3(.043,.057,.098),dark),mix(.74,.76,dark)*(1.-.3*rim)*inside*frost);
    // Light falls from the upper left and slides along the rim as the panel moves up the screen.
    float turned=.95+(box.y-top-size.y*.5)/size.y*1.2;
    float side=-dot(out_,vec2(cos(turned),sin(turned)));
    c*=1.-mix(vec3(.24,.18,.07),vec3(.30,.28,.22),dark)*rim*rim*(1.-.5*max(side,0.));
    float close=up*exp(-reach/52000.);
    float band=exp(-pow((edge+8.5)/3.4,2.));
    c=mix(c,mix(vec3(1.),vec3(.62,.72,1.),dark),band*min(smoothstep(.05,1.,side)+close,1.)*mix(.95,.30,dark));
    c=mix(c,mix(vec3(1.),vec3(.66,.74,.96),dark),exp(-pow((edge+.9)/1.05,2.))*min(.45+.4*abs(side)+close*.6,1.)*mix(.92,.62,dark));
  }
  float unit=mark.z;
  vec2 uv=(at-mark.xy)/unit;
  uv.y=-uv.y;
  if(unit>0.&&max(abs(uv.x),abs(uv.y))<1.75){
    // The shadow narrows as the logo turns.
    vec2 squeeze=vec2(turn[0][0],turn[1][1]);
    squeeze=mix(vec2(-1.),vec2(1.),step(0.,squeeze))*max(abs(squeeze),.3);
    vec2 s=(uv+vec2(.05,.17))/squeeze;
    float d=min(outline(s-shift[0].xy).x,min(outline(s-shift[1].xy).y,outline(s-shift[2].xy).z));
    c=mix(c,c*mix(vec3(.60,.68,.93),vec3(.25),dark),(1.-smoothstep(-.16,.30,d))*mix(.42,.60,dark)*(1.-inside));

    vec3 ro=vec3(0.,0.,4.6)*turn,rd=normalize(vec3(uv,-4.6))*turn;
    float t=3.6,near=9.,nearAt=t,pixel=1.2/(unit*scale);
    for(int i=0;i<44;i++){
      vec3 all=pieces(ro+rd*t);
      float h=min(all.x,min(all.y,all.z));
      if(h<near){near=h;nearAt=t;}
      if(h<.0012||t>5.8)break;
      t+=h*.92;
    }
    float cover=(1.-smoothstep(.0012,.0012+pixel*1.6,near))*(1.-inside);
    if(cover>0.)c=mix(c,glass(at,ro+rd*nearAt,rd,unit),cover);
  }
  color=vec4(c+(hash(dot(gl_FragCoord.xy,vec2(.0671,.5837)))-.5)/255.,1.);
}`;
