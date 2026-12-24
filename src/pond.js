// All geometry here is generated in the browser. Vertical view at z=0 is two world units.
import * as T from 'three'
const {sin,cos,PI,pow,abs}=Math,TAU=2*PI
function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
const rand=random(46217)
function texture(size,paint){
 const c=document.createElement('canvas');c.width=c.height=size
 const g=c.getContext('2d');g.scale(size/512,size/512);paint(g)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 return map
}
function autumn(variant){
 return texture(variant===0?1024:256,g=>{
   const body=new Path2D()
   body.moveTo(256,451)
   for(const sign of [-1,1]){
    for(let i=0;i<=84;i++){
     const u=sign<0?i/84:1-i/84
     const r=pow(Math.max(0,sin(PI*u)),.77)*(192-38*u)*(i%2?.955:1)
     body.lineTo(256+sign*r+sin(u*TAU)*10,450-u*444)
    }
   }
   body.closePath()
   g.strokeStyle='#8c3613';g.lineWidth=5;g.beginPath();g.moveTo(243,512);g.quadraticCurveTo(259,494,256,440);g.stroke()
   g.clip(body)
   const color=g.createLinearGradient(107,455,364,24)
   const stops=[['#ffbf27','#fb5511','#b10b09','#ff3d08'],['#ff6b09','#e93408','#8c0714','#ed2406'],['#f7da4c','#ff9c0a','#ed4f08','#ff9b1a']][variant]
   stops.forEach((v,i)=>color.addColorStop(i/3,v));g.fillStyle=color;g.fillRect(0,0,512,512)
   for(let i=0;i<9000;i++){
     const x=rand()*512,y=rand()*512
     g.fillStyle=rand()>.5?'#78081911':'#ffed6a16';g.fillRect(x,y,rand()*7,rand()*7)
   }
   g.fillStyle='#70061830';g.fillRect(256,0,256,512)
   for(let k=0;k<15;k++){
     const y=436-k*26
     for(const s of [-1,1]){
       g.strokeStyle='#92220480';g.lineWidth=2.8-.11*k
       g.beginPath();g.moveTo(256,y);g.quadraticCurveTo(256+s*116,y-32,256+s*189,y-158);g.stroke()
       for(let j=1;j<=7;j++){
         const u=j/8,x=256+s*(232*u-43*u*u),v=y-64*u-94*u*u
         g.lineWidth=.8;g.strokeStyle='#ffdc713d';g.beginPath();g.moveTo(x,v);g.lineTo(x+15*s,v-34);g.stroke()
       }
     }
   }
   g.fillStyle='#842008';g.beginPath();g.moveTo(252,452);g.lineTo(256,9);g.lineTo(261,452);g.fill()
 })
}
function leafMesh(map){
 const geo=new T.PlaneGeometry(.88,1.38,18,28),v=geo.attributes.position
 for(let i=0;i<v.count;i++){
   const x=v.getX(i),y=v.getY(i)
   v.setZ(i,.23*abs(x)-.23*y*y+.036*sin(17*y)*x+.028*sin(7*x+6*y))
 }
 geo.computeVertexNormals()
 return new T.Mesh(geo,new T.MeshStandardMaterial({map,side:T.DoubleSide,alphaTest:.38,roughness:.76}))
}
// Koi, goldfish, golden tench, blue orfe, calico fantail and striped perch.
// Size, body depth, fin proportions and colour vary independently of the path.
const varieties=[
 [1,1,1,1,0xfff2cd], [1.02,1,1,1,0xffefce], [.91,1.08,1.1,1.13,0xffb34d],
 [1.04,.64,.9,1.18,0x97ccef], [.72,1.47,1.58,2.05,0xffc593],
 [.88,1.11,.89,1.4,0xff9147], [.64,.78,1.2,1.3,0xfee6c5]
]
const species=[0,1,2,3,4,5,6,0,3,4,2]
function fishSkin(kind){
 return texture(512,g=>{
   g.fillStyle=['#fff3d5','#fff3d5','#faba3a','#7bbcdc','#ffe6ac','#b6bd66','#f69a48'][kind];g.fillRect(0,0,512,512)
   if(kind<=2||kind===4){
   for(let i=0;i<7;i++){
     const x=i===0?68:103+rand()*370,y=195+rand()*115
     g.fillStyle=(i===4&&kind===1||i%2===0&&kind===4)?'#242828':kind===2?'#ff8117':'#fb3910'
     for(let j=0;j<10;j++){g.beginPath();g.ellipse(x+rand()*47-23,y+rand()*129-60,19+rand()*19,26+rand()*26,.6,0,TAU);g.fill()}
   }
   }else{
     const tint=g.createLinearGradient(0,110,0,403)
     const colors={3:['#d7fffa','#5eabcc','#2c506d'],5:['#f1da74','#b2b970','#6a7050'],6:['#ffc046','#fa5712','#c23514']}[kind]
     for(let i=0;i<=4;i++)tint.addColorStop(i/4,colors[2-Math.abs(2-i)])
     g.fillStyle=tint;g.fillRect(0,0,512,512)
     if(kind===5){
       g.fillStyle='#243634ce'
       for(let i=0;i<6;i++){
         const x=115+i*59
         g.beginPath();g.moveTo(x-21,256);g.lineTo(x+19,107);g.lineTo(x+13,255);g.lineTo(x+25,404);g.fill()
       }
     }else{
       g.fillStyle=kind===3?'#dafbffba':'#ffdd87bb'
       g.fillRect(96,230,385,10);g.fillRect(96,272,385,10)
     }
   }
   g.strokeStyle='#8c573734';g.lineWidth=1.45
   for(let x=120;x<480;x+=15)for(let j=0;j<23;j++){
     g.beginPath();g.arc(x+7*(j%2),j*24,15,-1,1);g.stroke()
   }
   for(const y of [161,351]){
     g.fillStyle='#453521';g.beginPath();g.ellipse(57,y,10,15,0,0,TAU);g.fill()
     g.fillStyle='#fff';g.beginPath();g.arc(54,y-4,3,0,TAU);g.fill()
   }
 })
}
function buildKoi(map,id){
 const [,width,tail,spread,color]=varieties[species[id]]
 const group=new T.Group(),geo=new T.PlaneGeometry(1,1,38,20)
 const body=new T.Mesh(geo,new T.MeshStandardMaterial({map,roughness:.34,side:T.DoubleSide}))
 group.add(body)
 const fins=[],mat=new T.MeshStandardMaterial({color,transparent:true,opacity:.71,side:T.DoubleSide})
 for(const sign of [-1,1])for(const rear of [true,false]){
   const s=new T.Shape()
   s.moveTo(0,0);s.bezierCurveTo(-.1,.08,-.24,.18,-.34,.18);s.quadraticCurveTo(-.24,.045,-.21,0);s.lineTo(0,0)
   const fin=new T.Mesh(new T.ShapeGeometry(s),mat);fin.scale.set(rear?tail:.68,sign*(rear?.7*spread:width),1);group.add(fin)
   fins.push({fin,sign,rear})
 }
 // Flex a tapered tube about its spine, with a delayed tail stroke.
 function flex(a){
   const v=geo.attributes.position
   for(let j=0;j<=38;j++){
     const u=j/38,r=width*.155*pow(Math.max(0,sin(PI*u)),.48)*(1.27-u)+.024*u
     const wave=sin(a-u*4.4)*u*u*.15
     for(let k=0;k<=20;k++){
       const th=TAU*(k/20-.5)
       v.setXYZ(k*39+j,.42-u,wave+sin(th)*r,cos(th)*r*.88)
     }
   }
   v.needsUpdate=true;geo.computeVertexNormals()
   for(const {fin,sign,rear} of fins){
     fin.position.set(rear?-.54:.14,rear?.15*sin(a-4.4):sign*.104*width,-.012)
     fin.rotation.z=rear?-.67*sin(a-4.95):sign*.2*cos(a)
     fin.rotation.x=sign*(rear?.12:.37*sin(a))
   }
 }
 return {group,flex}
}
const vertexShader='varying vec2 coord; void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}'
const fragmentShader=`
varying vec2 coord;
uniform sampler2D fish;
uniform float tm,ratio,alpha;
uniform vec3 waves[5];
void main(){
 vec2 p=coord*vec2(ratio,1.);
 float t=tm*.48;
 vec2 drift=vec2(sin(p.x*21.+p.y*9.+t),cos(p.y*19.-p.x*14.-t));
 float pulse=0.;
 for(int i=0;i<5;i++){
   float age=waves[i].z;
   vec2 d=p-waves[i].xy;
   float l=length(d);
   float ring=sin(l*135.-age*22.)*exp(-24.*abs(l-.19*age)-1.1*age);
   pulse+=ring;
   drift+=d/(l+.001)*ring*4.;
 }
 vec2 uv=coord+drift*.0019;
 vec2 q=p*12.+drift*.15;
 q+=.52*vec2(sin(q.y*1.52+t)+cos(q.x*1.14-t),cos(q.x*1.27+t)+sin(q.y-t));
 float a=sin(q.x*2.1+t)+cos(q.y*2.3-t)+sin((q.x+q.y)*1.8+t);
 float b=sin(q.x*1.75-t)+cos(q.y*2.2+t)+sin((q.x-q.y)*1.45-t);
 float sun=smoothstep(.15,1.45,coord.x*.87+coord.y*.54+.13*sin(p.y*7.+t));
 float net=pow(1.-min(abs(a)*.63,1.),6.)+.52*pow(1.-min(abs(b)*.75,1.),6.);
 float shadow=texture2D(fish,uv+vec2(.012,.028)).a;
 vec4 koi=texture2D(fish,uv);
 vec3 jade=mix(vec3(.01,.13,.15),vec3(.025,.45,.36),sun);
 jade+=vec3(.03,.078,.056)*(.36+.24*a+.16*b);
 jade*=1.-shadow*.39;
 vec3 color=mix(jade,pow(max(koi.rgb,vec3(0.)),vec3(.4545)),koi.a*.87);
 color+=vec3(.86,.96,.62)*net*(.05+sun*sun*.48)+.16*pulse;
 gl_FragColor=vec4(color,alpha);
}`
export function start(canvas){
 const context=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!context)return null
 const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true})
 renderer.setClearColor(0,0)
 const sky=new T.Scene(),under=new T.Scene(),surface=new T.Scene()
 const camera=new T.PerspectiveCamera(53.13,1,.05,24)
 const waterCamera=new T.PerspectiveCamera(53.13,1,.05,12)
 waterCamera.position.z=2
 for(const scene of [sky,under]){
   const sun=new T.DirectionalLight(0xffefd8,2.05);sun.position.set(-2,3,5)
   scene.add(new T.HemisphereLight(0xfff8ec,0xffb89a,1.9),sun)
 }
 const target=new T.WebGLRenderTarget(2,2,{depthBuffer:true})
 const uniforms={tm:{value:0},ratio:{value:1},alpha:{value:1},fish:{value:target.texture},waves:{value:Array.from({length:5},()=>new T.Vector3(0,0,100))}}
 const water=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false}))
 water.frustumCulled=false;surface.add(water)
 const templates=[0,1,2].map(n=>leafMesh(autumn(n)))
 const big=templates[0];sky.add(big)
 const leaves=Array.from({length:135},(_,i)=>{
   const m=templates[1+i%2].clone()
   sky.add(m)
   return {m,u:rand(),v:rand(),phase:TAU*rand(),z:rand(),speed:.55+rand()*.6}
 })
 const skins=varieties.map((_,i)=>fishSkin(i))
 const school=Array.from({length:11},(_,i)=>{
   const f=buildKoi(skins[species[i]],i);under.add(f.group)
   return {...f,depth:rand()*.19,speed:(.127+rand()*.115)*(i%2?1:-1),angle:i*2.4,r:.47+.46*rand()}
 })
 let width,height
 return function frame({W,H,t,p,px,py,drop,arrive,rings,move,wet}){
   const aspect=W/H
   if(width!==W||height!==H){
     width=W;height=H
     const res=Math.min(devicePixelRatio,1.65,1950/W,1550/H)
     renderer.setSize(Math.round(W*res),Math.round(H*res),false)
     target.setSize(Math.round(W*res),Math.round(H*res))
     for(const c of [camera,waterCamera]){c.aspect=aspect;c.updateProjectionMatrix()}
     uniforms.ratio.value=aspect
   }
   renderer.autoClear=false;renderer.clear()
   if(wet>0){
     school.forEach(({group,flex,depth,speed,angle,r},i)=>{
       const a=angle+t*speed+p*.4
       const x=aspect*r*cos(a),y=(.51+.37*depth*5)*sin(1.5*a+angle)
       const dx=-aspect*r*sin(a)*speed,dy=1.5*(.51+depth*1.85)*cos(1.5*a+angle)*speed
       group.position.set(x,y,-depth);group.rotation.z=Math.atan2(dy,dx)
       group.rotation.x=.15*sin(t*2+i)
       group.scale.setScalar(varieties[species[i]][0]*(.236+depth*.57)*Math.min(1,aspect*.91+.22))
       flex(t*(4.6+abs(speed)*4)+angle)
     })
     renderer.setRenderTarget(target);renderer.clear();renderer.render(under,waterCamera);renderer.setRenderTarget(null)
     uniforms.tm.value=t;uniforms.alpha.value=wet
     uniforms.waves.value.forEach((v,i)=>{const r=rings.at(-i-1);if(r)v.set(r.x/H,1-r.y/H,t-r.start);else v.z=100})
     renderer.render(surface,waterCamera)
   }
   if(p<3.86){
     camera.position.set(px*.12,py*-.12,2-move*.78+drop*.42)
     const zCam=camera.position.z
     leaves.forEach(({m,u,v,phase,z,speed},i)=>{
       const d=(z*4.1+zCam-1.38+4.6)%4.6+.27
       const f=(v+t*.049*speed+p*.14)%1
       const a=(u+t*.032*speed+.047*sin(f*TAU+phase)-move*.27+.5)%1
       const near=Math.min(1,d*1.7)
       const x=(a-.5)*1.33*aspect*d
       const y=(.5-f)*1.36*d+.036*sin(t+phase)
       m.position.set(x,y,zCam-d)
       m.rotation.set(phase+t*1.21,t*1.52+phase+sin(t*speed),phase+t*.67+p)
       const center=abs(x/d/aspect)<.23&&abs(y/d)<.27
       const size=(.025+.036*speed)*(.58+.42*move)*near*Math.min(1,(1-drop)*2)
       m.scale.setScalar(size*(i>39?move:1)*(center&&d<1.25?.29:1))
       m.visible=m.scale.x>.001
     })
     const size=(.12+arrive*.94-drop*.94)*Math.min(1,aspect*1.2)
     big.visible=arrive>0
     big.scale.setScalar(size*zCam*.57)
     big.position.set(((1-arrive)*.68+drop*.22)*aspect*zCam+sin(t*.74)*.045,((1-arrive)*.3-drop*.25)*zCam-cos(t*1.14)*.035,0)
     big.rotation.set(.18*cos(t)+py*.4,(1-arrive)*-3.3+drop*4.6+.22*sin(t*.76)+px*.4,.61+sin(t*.9)*.11+drop*2)
     renderer.render(sky,camera)
   }
   renderer.autoClear=true
 }
}
