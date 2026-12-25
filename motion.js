import {scenery} from './scenes.js?v=6'
const landscape=scenery()
// Units of travel are viewport heights. The world stays mounted as the lens moves.
const sin=Math.sin,cos=Math.cos,pi=Math.PI,rand=Math.random,clamp=x=>Math.min(1,Math.max(0,x))
const smooth=x=>(x=clamp(x),x*x*(3-2*x))
const stops=[0,2,4.85,7.25,10.4],reduced=matchMedia('(prefers-reduced-motion:reduce)')
const grove=$('#grove'),pool=$('#pool'),stage=$('#stage'),room=$('#atelier'),paper=$('article'),hero=$('.intro'),leaf=$('.leaf'),end=$('.end')
const ctx2=id=>$(id).getContext('2d'),air=ctx2('#breeze'),life=ctx2('#life')
let render3D=null,refresh=true
const sceneCanvas=$('#world'),surfaceLayer=$('#surface')
function fallback(){
 render3D=null
 sceneCanvas.hidden=true
 document.body.classList.remove('three')
 refresh=true
}
sceneCanvas.addEventListener('webglcontextlost',fallback)
import('./assets/pond.js?v=5').then(({start})=>{
 render3D=start(sceneCanvas)
 if(render3D){document.body.classList.add('three');refresh=true}
}).catch(fallback)
const shader=$('#water'),gl=shader.getContext('webgl',{antialias:false,alpha:false})
let W,H,unit,gw,gh,gx,gy,t=0,progress=0,active=-1,px=0,py=0,mx=0,my=0,screenW,screenH
let rings=[],lastDrop=0
const glCode=`precision highp float;
uniform vec2 resolution;
uniform float time;
uniform vec3 cursor;
void main(){
 vec2 st=gl_FragCoord.xy/resolution;
 vec2 p=gl_FragCoord.xy/resolution.y;
 vec2 d=p-cursor.xy;
 float l=length(d);
 float pulse=sin(85.*l-12.*cursor.z)*exp(-7.*abs(l-.22*cursor.z)-1.4*cursor.z);
 p+=.036*pulse*d/(.001+l);
 float t=time*.44;
 vec2 q=p*10.;
 q+=.64*vec2(sin(q.y*1.3+t)+cos(q.x*1.1-t),cos(q.x*.9+t)+sin(q.y-t));
 float a=sin(q.x*2.1+t)+cos(q.y*2.3-t)+sin((q.x+q.y)*1.8+t);
 float b=sin(q.x*1.75-t)+cos(q.y*2.2+t)+sin((q.x-q.y)*1.45-t);
 float light=smoothstep(.1,1.35,st.x*.86+st.y*.44+.1*sin(p.y*8.+t));
 float cell=pow(1.-min(abs(a)*.59,1.),5.)+.55*pow(1.-min(abs(b)*.6,1.),6.);
 vec3 color=mix(vec3(.008,.145,.185),vec3(.013,.42,.345),light);
 color+=vec3(.79,.89,.54)*cell*(.075+light*light*.63);
 color+=vec3(.03,.09,.065)*(.47+.25*a+.2*b)+.09*pulse;
 gl_FragColor=vec4(color,1.);
}`
let program
if(gl){
 program=gl.createProgram()
 for(const [kind,src] of [[gl.VERTEX_SHADER,'attribute vec2 point; void main(){gl_Position=vec4(point,0.,1.);}'],[gl.FRAGMENT_SHADER,glCode]]){
 const sh=gl.createShader(kind);gl.shaderSource(sh,src);gl.compileShader(sh);gl.attachShader(program,sh)
 }
 gl.linkProgram(program);gl.useProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))shader.hidden=true
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 const v=gl.getAttribLocation(program,'point')
 gl.enableVertexAttribArray(v);gl.vertexAttribPointer(v,2,gl.FLOAT,false,0,0)
}
// Keep the last stable position in scene units. On rotation the browser can
// clamp scrollY before resize fires, so reading it in resize loses the chapter.
let position = 0
const track = $('#track')
const unitHeight = () => track.offsetHeight / 12.3
addEventListener('scroll', () => {
  if (unit === unitHeight()) position = scrollY / unit
}, {passive:true})
function resize(){
 const previous = unit
 W=stage.offsetWidth;H=stage.offsetHeight;unit=unitHeight()
 if(previous && previous !== unit){
   window.scrollTo({top:position*unit,behavior:'instant'})
   progress=position
 }
 const portrait=W/H<.8
 gh=portrait?H*.59:Math.max(H*1.025,W/2.14)
 gw=gh*900/409;gx=portrait?W*.49-gw*.3:Math.max((W-gw)*.56,W*.23-gw*.335);gy=portrait?H-gh:(H-gh)*.69
 Object.assign(grove.style,{left:gx+'px',top:gy+'px',width:gw+'px',height:gh+'px',maskImage:portrait?'linear-gradient(transparent,black 13%)':'linear-gradient(90deg,black 91%,transparent)'})
 screenW=Math.max(W,H*1.777);screenH=screenW/1.777
 Object.assign(room.style,{width:screenW+"px",height:screenH+"px",left:(W-screenW)/2+"px",top:(H-screenH)/2+"px"})
 for(const c of [air,life]){
 const ratio=Math.min(1.55,devicePixelRatio,2100/W)
 c.canvas.width=W*ratio;c.canvas.height=H*ratio
 c.setTransform(ratio,0,0,ratio,0,0)
 }
 const res=Math.min(1,1350/W)
 shader.width=W*res;shader.height=H*res;refresh=true
 if(gl)gl.viewport(0,0,shader.width,shader.height)
}
addEventListener("scene-ready",()=>{refresh=true})
document.documentElement.classList.remove('still')
resize()
addEventListener('resize',resize)
reduced.addEventListener?.('change',()=>{ refresh=true })
const chapterIndex = hash => sections.findIndex(section => '#' + section.id === hash)
function go(n, instant=false){
 if(n<0)return
 position=stops[n]
 window.scrollTo({top:position*unit,behavior:instant||reduced.matches?'instant':'smooth'})
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]')
 if(!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey)return
 const n=chapterIndex(a.hash)
 if(n<0)return
 e.preventDefault()
 if(location.hash!==a.hash){
   history.replaceState({scene:scrollY/unit},'',location.href)
   history.pushState({scene:stops[n]},'',a.hash)
 }
 go(n)
})
if('scrollRestoration' in history)history.scrollRestoration='manual'
addEventListener('popstate',e=>{
 if(modal.open)modal.close()
 if(Number.isFinite(e.state?.scene)){
   position=e.state.scene
   window.scrollTo({top:position*unit,behavior:'instant'})
 }else go(Math.max(0,chapterIndex(location.hash)),true)
})
addEventListener('hashchange',()=>{if(history.state?.scene==null)go(chapterIndex(location.hash),true)})
const initial=chapterIndex(location.hash)
if(initial>=0)go(initial,true)
function ripple(e){
 mx=e.clientX/W-.5;my=e.clientY/H-.5
 if(progress>3&&progress<8.5&&t-lastDrop>.11){
 rings.push({x:e.clientX,y:e.clientY,start:t});lastDrop=t
 }
}
addEventListener('pointermove',ripple);addEventListener('pointerdown',ripple)
addEventListener('touchmove',e=>ripple(e.touches[0]),{passive:true})
// Each spray has its own pivot and local wind phase.
const maple=new Path2D('M0 8L-6 11L-5 7L-15 4L-12 2L-16 -4L-8 -2L-10 -11L-4 -8L0 -19L4 -8L10 -11L8 -2L16 -4L12 2L15 4L5 7L6 11Z')
function drawLeaf(c,x,y,r,a,flip,hue){
 c.save();c.translate(x,y);c.rotate(a);c.scale(r/16,r*flip/16)
 const g=c.createLinearGradient(-8,-10,7,9);g.addColorStop(0,hue?'#ffb813':'#fa5811');g.addColorStop(1,hue?'#e53b0a':'#a40f0d')
 c.fillStyle=g;c.fill(maple);c.lineWidth=.7;c.strokeStyle='#9d270d'
 c.beginPath();c.moveTo(0,16);c.lineTo(0,-16);c.moveTo(-11,-3);c.lineTo(0,6);c.lineTo(12,-3);c.stroke();c.restore()
}
const flock=Array.from({length:110},()=>[rand(),rand(),rand()**2,rand()*6,rand()>.6])
const wrap=x=>x-Math.floor(x)
function wind(p){
 air.clearRect(0,0,W,H)
 for(let i=0;i<flock.length;i++){
 const [u,v,z,a,hue]=flock[i]
 const depth=wrap(z+p*.18),speed=.4+depth
 const f=wrap(v+t*.056*speed+p*.16)
 let x=wrap(u+t*.039*speed+.09*sin(f*6+a)-p*.22*depth)*1.25-.125
 let y=f*1.24-.12+.045*cos(t*1.9+a)
 if(i<20&&p<1){
 x=(gx+gw*(.22+u*.27))/W+f*.68-p*.59;y=(gy+gh*(.13+v*.32))/H+f*.54
 }
 air.globalAlpha=(i<28?1:smooth((p-.17)*2))*(.5+.5*depth)*(1-smooth((p-2.65)*1.4))
 if(air.globalAlpha<.01)continue
 drawLeaf(air,x*W+px*depth*46,y*H+py*depth*36,(3+depth**4*(p<.3?21:54))*Math.min(1,W/730+.25),a+t*speed+p*2,cos(t*2+a+p*4),hue)
 }
}
// The tail follows a travelling wave along each fish's spine.
const fish=Array.from({length:11},(_,i)=>({a:i*2.4,r:.2+rand()*.29,b:.16+rand()*.29,speed:(.14+rand()*.14)*(i%2?1:-1),size:.6+rand()*.68}))
function koi(f,i,p){
 const a=f.a+t*f.speed+p*.3,x=W*(.5+f.r*cos(a)),y=H*(.49+f.b*sin(a*1.5+f.a))
 const angle=Math.atan2(H*f.b*1.5*cos(a*1.5+f.a)*f.speed,-W*f.r*sin(a)*f.speed)
 const phase=t*(4.2+Math.abs(f.speed)*8)+f.a
 const kind=[0,1,2,3,4,5,6,0,3,4,2][i]
 const c=life,scale=[1,1,.91,1.04,.72,.88,.64][kind]*f.size*Math.min(W*.0014,H*.00168,1.25)
 const bend=u=>sin(phase-u*4)*u*u*15
 const body=new Path2D()
 for(let side of [1,-1])for(let j=0;j<=24;j++){
 const u=side>0?j/24:1-j/24,w=(Math.sin(pi*u)**.55)*(16-13*u)+u*2
 body.lineTo(32-78*u,bend(u)+side*w)
 }
 body.closePath()
 c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale*[1,1,1.08,.64,1.47,1.11,.78][kind])
 c.save();c.translate(-4,11);c.fillStyle='#00262966';c.fill(body);c.restore()
 const white=kind!==2,orange=kind===2?'#ffb138':'#ff4e18'
 c.fillStyle=kind===3?'#bbe6ff98':kind===5?'#ff8243b0':white?'#f9f0d0b0':'#ffb55ca8'
 for(const s of [-1,1]){
 c.save();c.translate(8,s*7);c.scale(1,s);c.rotate(.24*sin(phase))
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-4,17,-19,17,-17,12);c.lineTo(-10,0);c.fill();c.restore()
 }
 c.save();c.translate(-45,bend(1));if(kind===4)c.scale(1.58,1.5);c.rotate(-.56*sin(phase-4.8))
 c.beginPath();c.moveTo(2,-2);c.quadraticCurveTo(-8,-11,-23,-12);c.lineTo(-15,0);c.lineTo(-23,12);c.quadraticCurveTo(-8,11,2,2);c.fill();c.restore()
 const g=c.createLinearGradient(0,-11,0,11)
 g.addColorStop(0,white?'#b6c5ad':'#9e3512');g.addColorStop(.42,white?'#fff9dd':'#ffb439');g.addColorStop(1,white?'#cbd5bf':'#c73108')
 const bodyColors={3:['#274768','#c7f6fb'],5:['#50634d','#e7d87d'],6:['#d8390c','#ffbc52']}[kind]
 if(bodyColors){g.addColorStop(.02,bodyColors[0]);g.addColorStop(.4,bodyColors[1]);g.addColorStop(.45,bodyColors[1]);g.addColorStop(.98,bodyColors[0])}
 c.fillStyle=g;c.fill(body)
 c.save();c.clip(body)
 if(kind===5){
   c.fillStyle='#263b39ca'
   for(let j=0;j<6;j++){const x=14-j*9;c.beginPath();c.moveTo(x-4,-11);c.lineTo(x+4,0);c.lineTo(x-4,11);c.fill()}
 }else if(kind<3||kind===4)for(let k=0;k<4;k++){
 const u=.13+k*.205
 c.fillStyle=(kind===1&&k===2||kind===4&&k%2===0)?'#322e26':orange
 c.beginPath();c.ellipse(32-u*78,bend(u)+5*sin(i+k*4),7+2*sin(i+k),9,k,0,pi*2);c.fill()
 }
 c.fillStyle='#fffad475';c.beginPath();c.ellipse(1,0,16,1.8,0,0,2*pi);c.fill();c.restore()
 for(const s of [-1,1]){c.fillStyle='#141a1a';c.beginPath();c.arc(23,s*7,1.65,0,pi*2);c.fill()}
 c.restore()
}
// A low-resolution light field for browsers without hardware WebGL.
const soft=document.createElement('canvas'),softCtx=soft.getContext('2d')
let field,lastWater=-1
function softWater(c){
 if(t-lastWater>.048||!field){
 lastWater=t
 const w=236,h=Math.min(320,Math.round(236*H/W))
 if(soft.width!==w||soft.height!==h||!field){
 soft.width=w;soft.height=h;field=softCtx.createImageData(w,h)
 }
 const data=field.data,phase=t*.5
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
 const x=i*15/w,y=j*15/w,idx=4*(j*w+i)
 const a=x+.48*sin(y*1.9+phase)+.33*cos(x*1.7-phase)
 const b=y+.52*cos(x*1.73+phase)+.29*sin(y*1.54-phase)
 const k=sin(a*2.81+phase)+cos(b*2.38-phase)+sin((a+b)*2.13+phase)
 const bright=1/(1+34*k*k)*(.15+.77*(i/w)**2)+.045*(k+2)
 data[idx]=22+176*bright;data[idx+1]=94+155*bright;data[idx+2]=85+88*bright;data[idx+3]=210
 }
 softCtx.putImageData(field,0,0)
 }
 c.drawImage(soft,0,0,W,H)
}
function pond(p){
 rings=rings.filter(r=>t-r.start<2.4)
 if(!render3D&&gl&&!shader.hidden){
 const r=rings.at(-1)
 gl.uniform2f(gl.getUniformLocation(program,'resolution'),shader.width,shader.height)
 gl.uniform1f(gl.getUniformLocation(program,'time'),t)
 gl.uniform3f(gl.getUniformLocation(program,'cursor'),r?r.x/H:0,r?1-r.y/H:0,r?t-r.start:20)
 gl.drawArrays(gl.TRIANGLES,0,3)
 }
 const c=life;c.clearRect(0,0,W,H)
 if(!render3D&&(!gl||shader.hidden))softWater(c)
 if(!render3D)for(let i=0;i<fish.length;i++){c.globalAlpha=.52+i*.04;koi(fish[i],i,p)}
 c.globalAlpha=1
 for(let i=0;i<38;i++){
 const [u,v,z,a,hue]=flock[i]
 let x=W*wrap(u+t*.007+.04*sin(t*.31+a)-.12*p),y=H*wrap(v+.06*cos(t*.27+a)-p*.28)
 for(const r of rings){
 const dx=x-r.x,dy=y-r.y,d=Math.hypot(dx,dy)||1
 const force=13*Math.exp(-d/80-(t-r.start)*2)
 x+=dx*force/d;y+=dy*force/d
 }
 if(i%4){
 drawLeaf(c,x,y,7+z*16,a+sin(t*.5+i)*.35,.82,hue)
 }else{
 c.save();c.translate(x,y);c.rotate(t*.18+i);c.fillStyle='#fffae8'
 for(let k=0;k<5;k++){c.rotate(pi*.4);c.beginPath();c.ellipse(0,5,3.5,6,0,0,pi*2);c.fill()}
 c.fillStyle='#fcb128';c.beginPath();c.arc(0,0,3,0,pi*2);c.fill();c.restore()
 }
 }
 for(const r of rings)for(let j=0;j<3;j++){
 const age=t-r.start-j*.14;if(age<0)continue
 c.strokeStyle='rgba(214,255,239,'+.48*Math.exp(-age*2)+')';c.lineWidth=2-age*.7
 c.beginPath();c.arc(r.x,r.y,age*85,0,pi*2);c.stroke()
 }
}
const fade=(el,opacity,interactive=false)=>{
 el.style.opacity=opacity
 el.style.visibility=opacity>.001?'visible':'hidden'
 const disabled = !interactive || opacity < .45
 if(el.inert !== disabled)el.inert=disabled
}
let last=0
function render(now){
 requestAnimationFrame(render)
 const dt=Math.min(.12,(now-last)/1000);if(dt<.013)return
 last=now
 const still=reduced.matches
 if(!still&&!modal.open)t+=dt
 const target=scrollY/unit
 if(unit===unitHeight())position=target
 if(!refresh&&progress===target&&(still||modal.open))return
 refresh=false
 progress+=(target-progress)*(still?1:1-Math.exp(-dt*13))
 if(Math.abs(progress-target)<.001)progress=target
 let p=progress
 landscape(t,p,W,H,still)
 const ease=(a,b)=>smooth((p-a)/(b-a))
 px+=(mx-px)*.055;py+=(my-py)*.055
 if(still)px=py=0
 const n=p<.97?0:p<3.1?1:p<6?2:p<9?3:4
 if(n!==active){activate(n);active=n}
 const move=ease(.1,1.49),drop=ease(2.52,3.73),shore=ease(5.6,7.15),zoom=ease(7.9,10.25),out=ease(10.47,11.28)
 const nextVisible = (1-ease(.18,.7)+ease(1.42,1.8))*(1-ease(7.97,8.4))
 fade(next,(1-out)*(nextVisible+ease(9.77,10.23)),true)
 fade(sections[0],1-ease(.06,.7),true)
 hero.style.transform='translate(-50%,-50%) translate('+(-p*W*.28+px*16)+'px,'+(move*H*.23+py*14)+'px)'
 fade(grove,1-ease(.82,1.45))
 if(p<1.46){
 grove.style.maskImage= W/H<.8?"linear-gradient(transparent,black 13%)":"linear-gradient(transparent,black "+(move*20)+"%),linear-gradient(90deg,black 82%,transparent)";grove.style.maskComposite="intersect";grove.style.transform='translate('+(-move*W*.89+px*13)+'px,'+(move*H*.44+py*9)+'px) scale('+(1+move*.56)+')'
 
 }
 $('#clouds').style.transform='scale(1.14) translate('+(-4*move+px*2)+'%,'+(-drop*15+py*2)+'%)'
 fade(sections[1],ease(.95,1.5)*(1-ease(3.28,3.85)),true)
 const arrive=ease(.9,1.85)
 leaf.style.transform='perspective(940px) translate3d('+((1-arrive)*W*.58+drop*.2*W+sin(t*.74)*W*.025)+'px,'+((1-arrive)*-.36*H+sin(t*1.14)*H*.038+drop*H*.23)+'px,0) rotateY('+((1-arrive)*-138+drop*230+sin(t*.76)*14+px*19)+'deg) rotateX('+(cos(t)*11+py*25)+'deg) rotate('+((1-arrive)*80+sin(t*.9)*7+drop*128)+'deg) scale('+(.28+arrive*.72-drop*.91)+')'
 fade($('.read'),arrive*(1-ease(2.52,2.9)),true)
 if(!render3D&&p<3.85)wind(p);else if(!air.canvas.hidden)air.clearRect(0,0,W,H)
 air.canvas.hidden=!!render3D
 shader.style.display=render3D?'none':''
 fade(pool,ease(2.65,3.47))
 pool.style.transform='perspective(1000px) translateY('+((1-drop)*73)+'%) rotateX('+((1-drop)*55)+'deg) scale('+(1.45-.45*drop)+')'
 surfaceLayer.style.transform=pool.style.transform
 surfaceLayer.style.opacity=ease(2.65,3.47)
 if(p>2.65)pond(p)
 if(render3D){
  try{
    render3D({W,H,t,p,px,py,drop,arrive,rings,move,wet:ease(2.65,3.47)})
  }catch(err){console.warn("Switching to canvas",err);fallback()}
 }
 const times=[370,485,690,980,1305]
 let idx=0
 while(idx+1<stops.length && stops[idx+1]<=p)idx++
 const minute=idx===4?1305:Math.round(times[idx]+(times[idx+1]-times[idx])*clamp((p-stops[idx])/(stops[idx+1]-stops[idx])))
 const clock=$('#clock time'),readout=String(Math.floor(minute/60)%12||12).padStart(2,'0')+':'+String(minute%60).padStart(2,'0')+(minute<720?' AM':' PM')
 if(clock.textContent!==readout)clock.textContent=readout
 $('#clock').style.opacity=1-out
 $('#clock span').style.transform='rotate('+(minute*.25)+'deg)'
 $('#glow').style.opacity=ease(8.8,10.05)*(1-out)

 $('#bank').style.transform='translateX('+(100*(1-shore))+'%)'
 fade(sections[2],ease(3.46,4.25)*(1-ease(5.48,6.24)),true)
 $('.desk').style.transform='translate('+(-ease(5.4,6.2)*W*.45+px*10)+'px,'+(sin(t*1.23)*6+py*12)+'px)'
 fade(sections[3],ease(5.88,6.63),p<8.35)
 paper.style.transform='translate('+(W*(.47*(1-shore)-(W/H>1.23 ? .185 : 0)*shore)+sin(t*.65)*4)+'px,'+(H*(.47*(1-shore)-(W/H<=1.23 ? .115 : 0)*shore)+cos(t)*5)+'px) rotate('+(-41+shore*36+sin(t)*2)+'deg) scale('+(.65+.35*shore-.12*zoom)+')'
 const sx=screenW*.339/W,sy=screenH*.436/H
 const adjust=Math.min(1,W/(screenW*.78),H/(screenH*.91))
 const factor=(1-zoom)*Math.max(1/sx,1/sy,1)+zoom*adjust
 room.style.backgroundSize=screenW+'px '+screenH+'px';const roomShift=-Math.max(0,screenW*adjust-W)*.17*zoom
 room.style.transform='translate('+roomShift+'px,'+(-out*H*.41)+'px) scale('+factor+')'
 paper.style.transform+=' scaleX('+(1+zoom*(Math.min(1,sy/sx)-1))+')'
 const x=roomShift-screenW*.032*factor,y=-screenH*.024*factor-out*H*.41
 const k=ease(7.9,8.5)
 $('#shade').style.opacity=k
 stage.style.transform='translate('+x*k+'px,'+y*k+'px) scale('+(1-k+k*sx*factor)+','+(1-k+k*sy*factor)+')'
 stage.style.borderRadius=(k*12)+'% / '+(k*17)+'%'
 $('#scan').style.opacity=k*.94
 fade(end,ease(9.77,10.23)*(1-out),true)
 $('footer').style.transform='translateY('+(101*(1-out))+'%)'
 $('footer').inert=out<.5
 
}
requestAnimationFrame(render)
