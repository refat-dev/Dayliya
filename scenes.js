// Scene-local coordinates follow the artwork at 1100 units wide. The three
// canvases travel with the camera, keeping all contact points on the ground.
const {sin,cos,PI,abs,max,min}=Math, tau=PI*2
const sat=x=>max(0,min(1,x)), ease=x=>(x=sat(x),x*x*(3-2*x))
let seed=8184
const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
const wave=(x,y,t)=>sin(t*2.14-x*.018+y*.01)+.42*sin(t*3.7-x*.032-y*.023)+.3*cos(t*1.04+y*.006)
const cloud=Array.from({length:450},()=>[random(),random(),random(),random(),random()])
function ellipse(c,x,y,w,h,color,a=0){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fill()
}
function stroke(c,color,w,...pts){
 c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(pts[0],pts[1])
 if(pts.length===6)c.quadraticCurveTo(...pts.slice(2))
 else if(pts.length===8)c.bezierCurveTo(...pts.slice(2))
 else c.lineTo(pts[2],pts[3])
 c.stroke()
}
function path(c,color,d){c.fillStyle=color;c.fill(new Path2D(d))}
function gradient(c,x,y,w,h,...colors){
 const g=c.createLinearGradient(x,y,w,h)
 colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g
}
function sheet(w,h,scale=1.6){
 const canvas=document.createElement('canvas')
 canvas.width=Math.ceil(w*scale);canvas.height=Math.ceil(h*scale)
 const c=canvas.getContext('2d',{willReadFrequently:true})
 c.scale(scale,scale);c.lineJoin=c.lineCap='round'
 return c
}
function region(img,x,y,w,h){
 const scale=img.width/1100
 const c=sheet(w,h,scale)
 c.drawImage(img,-x,-y,1100,img.height/scale)
 return c
}
// Separate individual clusters and anchor them to the branch or stem below.
function sprig(img,[x,y,rx,ry,arm,amplitude],foliage=false){
 const w=rx*2,h=ry*2,c=region(img,x-rx,y-ry,w,h)
 if(foliage){
   const pixels=c.getImageData(0,0,c.canvas.width,c.canvas.height),d=pixels.data
   for(let i=0;i<d.length;i+=4)d[i+3]*=sat((d[i]-d[i+2]-6)/41)
   c.putImageData(pixels,0,0)
 }
 c.globalCompositeOperation='destination-in';c.scale(rx,ry)
 const mask=c.createRadialGradient(1,1,.56,1,1,1)
 mask.addColorStop(0,'#000');mask.addColorStop(1,'#0000');c.fillStyle=mask;c.fillRect(0,0,2,2)
 return (out,t)=>{
   const gust=wave(x,y,t)
   out.save();out.translate(x,y+arm);out.rotate(amplitude*gust/arm)
   out.drawImage(c.canvas,-rx,-ry-arm+sin(t*2.43+x)*amplitude*.24,w,h)
   out.restore()
 }
}
const blade=new Path2D('M0 8L-6 11L-5 7L-15 4L-12 2L-16 -4L-8 -2L-10 -11L-4 -8L0 -19L4 -8L10 -11L8 -2L16 -4L12 2L15 4L5 7L6 11Z')
const leafArt=['#ffad10','#d62908','#961713','#fa4510','#ffcb31','#a5290e'].map((color,i)=>{
 const c=sheet(44,44,2);c.translate(22,22)
 c.fillStyle=gradient(c,-13,-14,7,12,i%2?'#ff6812':'#ffdf54',color,i%2?'#932016':'#cb380b')
 c.fill(blade);stroke(c,'#862113a0',.85,1,18,0,6,0,-17)
 for(const s of [-1,1]){stroke(c,'#8c220c99',.6,0,6,s*14,-3);stroke(c,'#fff19680',.8,0,4,s*8,-9)}
 return c.canvas
})
function leaf(c,x,y,size,rotation,flip,color){
 c.save();c.translate(x,y);c.rotate(rotation);c.scale(size/16,size*flip/16)
 c.drawImage(leafArt[color],-22,-22,44,44);c.restore()
}
// Grass bends progressively from its roots. Seed heads follow the tip tangent.
function reeds(c,t,x,y,width,height,count,fluffy=false){
 for(let i=0;i<count;i++){
   const [a,b,d,e,f]=cloud[i],root=x+(a-.5)*width*(fluffy ? .85 : height>88 ? .46 : 1),h=height*(.48+b*.56)
   const baseY=y-(f-.45)*height*.2
   const lean=(d-.45)*h*1.25+(fluffy?h*.34:0)
   const sway=h*(wave(root,y,t)*.125+.039*cos(t*4+f*21))
   const tx=root+lean+sway,ty=baseY-h+abs(lean+sway)*.23+f*6
   const mid=root+lean*.28+sway*.12
   c.beginPath();c.moveTo(root,baseY);c.quadraticCurveTo(mid-1.8,baseY-h*.74,tx,ty)
   c.quadraticCurveTo(mid+2.1,baseY-h*.64,root,baseY)
   c.fillStyle=['#ffec9aac','#b44a0ab0','#ffc24ec9','#ff9d1fbb'][i%4];c.fill()
   if(fluffy&&i%4===0){
     c.save();c.translate(tx,ty);c.rotate(.58+e*.44+sway/h)
     stroke(c,'#ffebac',.9,0,1,0,-9,5,-22)
     for(let j=0;j<12;j++){
       const k=j/12
       stroke(c,j%2?'#ffe8b2bf':'#fffadfc9',1.25,4*k*k,-k*19,(j%2?6:-4)+k*3,-k*19-5,5*k,-k*19-9)
     }
     c.restore()
   }
 }
}
function birds(c,t){
 for(let i=0;i<7;i++){
   const [a,b,d]=cloud[i],u=((t+3.8)%17)/13
   const x=272+u*965-i*23,y=310-u*254-35*sin(u*4)+b*39-i*3
   if(x<389||x>1110)continue
   const flap=sin(t*(5.6+a*1.8)+i*2.1),s=.36+.36*d
   c.save();c.translate(x,y);c.scale(s,s);c.rotate(-.18+.1*sin(t+i))
   c.globalAlpha=ease((x-389)/34)
   path(c,'#25364a','M-12 1L-6 -1Q1 -4 5 -1L11 0Q6 3 -5 2L-13 4L-9 1Z')
   for(const side of [-1,1]){
     const tip=16*flap+side*3
     path(c,side===1?'#1b2a40':'#475265',`M3 0 Q2 ${tip*.8-5} ${side*8-3} ${tip*.8-4} L${side*13-7} ${tip-1} Q-6 ${tip*.45} -5 1Z`)
   }
   c.restore()
 }
}
// A planted foot moves back relative to the hip while the other swings up.
// Solve the knee from the ankle and hip rather than sliding a rigid silhouette.
function walker(c,t,near){
 const run=near?120:190,duration=run/34,u=sat(t/duration)
 const distance=run*(u<.9?u:.9+.1*(1-(1-(u-.9)*10)**2))
 const walk=1-ease((u-.88)/.12),phase=distance/31*tau
 const x=427+run-distance,y=363+(x-427)*.192
 const breeze=wave(x,y,t),rise=1.4*abs(cos(phase))*walk+sin(t*2.3)*.38
 c.save();c.translate(x,y);c.scale(.91,.91)
 ellipse(c,8,1,20,2,'#61321388',.18)
 c.translate(0,-rise)
 const step=sin(phase)*walk+.16*(1-walk)
 const hello=ease((u-.87)*8)*(.6+.4*cos((t-duration)*3))*max(0,1-(t-duration)*.35)
 stroke(c,'#ab4d25',5,-3,-45,-6+step*4,-34,-7+step*9,-25-hello*17)
 for(const side of [-1,1]){
   const s=side*step,ankle=s*9+side*2,ay=-4-5*max(0,side*cos(phase))*walk+rise+ankle*.18
   const length=Math.hypot(ankle,ay+33)
   const bend=Math.sqrt(max(0,16.6**2-length**2*.25))
   const knee=ankle/2-bend*(ay+33)/length,ky=(ay-33)/2+bend*ankle/length
   const ink=side<0?'#362233':'#573333'
   stroke(c,ink,4.5,0,-33,knee,ky);stroke(c,ink,3.8,knee,ky,ankle,ay)
   stroke(c,'#29202a',4,ankle,ay-1,ankle,ay+1,ankle-5,ay+1)
   stroke(c,'#e9a553',.85,ankle-6,ay+2,ankle+1,ay+3)
 }
 const flutter=sin(t*3)*1.6+breeze*1.4
 path(c,gradient(c,-10,-45,15,-22,'#fff4a3','#ed902c','#a33c18'),`M-5 -52 Q-12 -43 -7 -35 L-12 -17 Q0 -12 ${17+flutter} -16 Q9 -30 7 -43 L4 -51Z`)
 for(let j=0;j<3;j++)stroke(c,'#ffe5a36c',1,-6+j*5,-34,-7+j*6,-24,-10+j*8+flutter,-17)
 stroke(c,'#5e2a20',1.6,-7,-36,8,-37)
 stroke(c,'#56261b',1.5,-4,-49,9,-32)
 ellipse(c,9,-32,5.8,5,'#722923');ellipse(c,9,-34,5.7,2.8,'#c65925')
 const hand=-2-step*10-hello*16,hy=-26-hello*18
 stroke(c,'#df9674',3.1,hand,hy,hand-1,hy+3)
 stroke(c,'#f8aa36',5.7,2,-47,4-step*5,-36,hand,hy)
 stroke(c,'#ffe98a',1.1,0,-47,1-step*6,-36,hand-2,hy)
 c.save();c.translate(-1,-55);c.rotate(.05*sin(t*1.7)+.16*(1-walk))
 ellipse(c,-1,-1,6.1,7.5,'#ffc499')
 path(c,'#372332',`M-8 -3 Q-7 -11 0 -10 Q8 -10 8 -2 Q9 8 ${17+flutter} 12 Q5 16 1 10 L-2 1 L-3 -5Z`)
 stroke(c,'#8c4228',1,-5,-8,5,-11,5,5,13+flutter,11)
 ellipse(c,-5,-1,.65,.8,'#52282a')
 path(c,'#bb261b',`M-5 5 Q3 9 9 4 Q10 7 7 9 Q1 12 -5 8Z M6 6 Q12 4 20 ${6+flutter} T29 ${5+flutter} L26 ${9+flutter} Q15 ${6+flutter} 6 9Z`)
 stroke(c,'#ff9244',1,-5,6,0,9,8,6)
 c.restore();c.restore()
}
// The original figure is separated at the neck and hip. Preserve the trousers,
// feet and their contact shadow, and animate a greeting when Hana gets close.
function seated(img,base){
 const torso=region(img,351,314,41,30),head=region(img,360,299,20,19)
 for(const c of [torso,head]){
   const a=c.getImageData(0,0,c.canvas.width,c.canvas.height)
   for(let i=0;i<a.data.length;i+=4)a.data[i+3]*=sat((a.data[i]-a.data[i+2]+82)/62)
   c.putImageData(a,0,0)
 }
 torso.globalCompositeOperation='destination-in'
 path(torso,'#000','M0 26L5 5L16 1L23 1L40 8L40 18L26 16L20 25L4 30Z')
 // Interpolate only the sky between the two sides of Ren. This keeps the
 // atmospheric gradient continuous and the contour clear of nearby leaves.
 const k=img.width/1100,x0=Math.round(349*k),y0=Math.round(298*k)
 const sky=base.getImageData(x0,y0,Math.ceil(47*k),Math.ceil(44*k))
 for(let y=0;y<sky.height;y++){
   const row=y*sky.width*4,v=y/k
   const start=Math.round((v<18?10:v<28?6:5)*k)
   const end=Math.round((v<18?32:v<32?42:25)*k)
   for(let x=start;x<end;x++){
     const f=(x-start)/(end-start)
     for(let channel=0;channel<3;channel++){
       const left=sky.data[row+(start-2)*4+channel],right=sky.data[row+(sky.width-2)*4+channel]
       sky.data[row+x*4+channel]=Math.round(left*(1-f)+right*f)
     }
   }
 }
 base.putImageData(sky,x0,y0)
 return (c,t,arrived)=>{
   const breath=sin(t*2.37),look=sin(t*.96)*.055+.16*ease(arrived+.5)
   c.save();c.translate(361,341);c.rotate(.025*breath-.053*ease(arrived+.4));c.scale(1,1+.025*breath)
   c.drawImage(torso.canvas,-10,-27,41,30)
   c.translate(9,-25);c.rotate(look);c.drawImage(head.canvas,-10,-17,20,19)
   for(let i=0;i<6;i++)stroke(c,'#34202a',.84,-3+i,-10,i-2,-15+cos(i),i+.85+sin(4*t+i),-12+sin(i))
   c.restore()
   const a=ease((arrived+.62)*2)*(1-ease((arrived-1.1)*1.8))
   if(a>0){
     const x=386+a*(6+sin(t*10)*2),y=328-a*21
     stroke(c,'#f0af7e',3,386,328,x,y)
     stroke(c,'#ac8171',4.3,386,328,x-(x-386)*.25,y+4*a)
     stroke(c,'#ffe2b2',1.3,385,328,x-2,y+4*a)
     ellipse(c,x,y,1.9,2.9,'#f0b189',.32*sin(t*10))
   }
 }
}
function meadow(img){
 const base=region(img,0,0,1100,500)
 const ren=seated(img,base)
 // Lift the isolated painted leaves out of the sky so none remain frozen.
 const loose=[[20,262,7],[110,282,8],[145,294,4],[456,311,8],[478,339,4],[598,334,7],[634,265,6],[571,307,3],[527,50,7],[171,29,6],[567,367,4],[475,362,5]]
 const scale=img.width/1100
 for(const [x,y,r] of loose){
   const dir=x===20?1:-1
   base.save();base.beginPath();base.arc(x,y,r+1,0,tau);base.clip()
   base.drawImage(img,(x-r-1+dir*(r*2+4))*scale,(y-r-1)*scale,(r*2+2)*scale,(r*2+2)*scale,x-r-1,y-r-1,r*2+2,r*2+2)
   base.restore()
 }
 const crown=[[79,102,60,45],[101,190,97,63],[68,235,65,29],[147,83,74,41],[227,84,60,52],[322,56,72,48],[393,69,79,55],[495,136,108,60],[547,175,73,52],[592,193,66,41],[515,253,100,38],[424,239,62,45],[364,253,54,38],[202,257,60,38],[376,136,66,51],[214,123,80,45]]
 const clusters=crown.map(([x,y,w,h])=>sprig(img,[x,y,w,h,64,5],true))
 const fans=[]
 for(const [x,y,w,h] of crown)for(let j=0;j<19;j++){
   const a=random()*tau,r=Math.sqrt(random())*.88
   const fx=x+w*r*cos(a),fy=y+h*r*sin(a)
   const pixel=base.getImageData(fx*scale,fy*scale,1,1).data
   if(pixel[0]<pixel[2]+60)continue
   fans.push([fx,fy,random()*tau,2+random()*4,pixel[1]>125?0:pixel[0]<158?2:1])
 }
 const flowers=[[26,395,31,22,77,6],[81,351,36,26,111,8],[115,422,79,59,90,7],[215,486,68,40,66,6],[262,430,31,26,60,6],[321,449,32,25,54,5],[377,444,39,28,60,5],[436,429,24,16,60,5],[586,477,35,27,48,5],[711,451,40,29,62,5],[769,458,25,23,49,5],[805,464,27,22,51,5],[997,469,40,30,51,5]].map(a=>sprig(img,a))
 return (c,t,portrait)=>{
   c.drawImage(base.canvas,0,0,1100,500)
   clusters.forEach(draw=>draw(c,t))
   for(const [x,y,a,r,k] of fans){
     const gust=wave(x,y,t)
     for(let j=0;j<4;j++)leaf(c,x+gust*5+cos(a+j)*7,y+2*sin(a+t*2)+sin(a+j)*6,r,a+j+gust*.42,.76+.2*sin(t*3+j+a),j===0?3:k)
   }
   for(const [x,y,r] of loose){
     const u=(t*.115+x*.007)%1
     c.globalAlpha=1-ease((u-.8)*5)
     leaf(c,x+u*140+10*sin(5*u+y),y+u*58+7*cos(t*1.4+x),r*.87,t*2+x,cos(t*2.7+y),1)
   }
   c.globalAlpha=1;birds(c,t)
   ren(c,t,t-(portrait?120:190)/34)
   walker(c,t,portrait)
   for(let i=0;i<10;i++){
     const x=56+110*i
     reeds(c,t+i*.04,x,500,119,74-3*i,27)
     reeds(c,t,x,315+.206*x,115,16,19)
   }
   for(const [x,y,h] of [[104,414,50],[211,458,73],[474,515,89],[540,521,97],[867,514,66],[1053,524,92]])reeds(c,t,x,y,67,h,32,true)
   flowers.forEach(draw=>draw(c,t))
 }
}
// Sideways gait with alternating tripods and independently scanning eye stalks.
function crab(c,u,t,size){
 const scuttle=ease((u-.09)/.21),dive=ease((u-.60)/.34),turn=sin(u*19)
 const appear=ease(u/.13),sink=ease((u-.82)/.16),stride=sin((scuttle+dive)*tau*5)
 if(u<=0||u>=1)return
 ellipse(c,105,1,22*size*appear*(1-scuttle*.65)*(1-dive),7*size,'#4e1e0c96')
 const x=105-scuttle*42-dive*102,y=sin(scuttle*3)*7+sin(dive*5)*6
 if(u>.8){
   const f=(u-.8)*5
   c.beginPath();c.ellipse(-17,0,47*size*f,26*size*f,0,0,tau)
   c.strokeStyle='rgba(252,248,195,'+(1-f)+')';c.lineWidth=1.4;c.stroke()
 }
 c.save();c.translate(x,y+stride*1.1);c.scale(size,size);c.rotate(.16*turn)
 c.globalAlpha=appear*(1-sink)
 ellipse(c,2,5,24,12,'#20111670')
 if(appear<1){c.beginPath();c.rect(-42,-42,84,18+appear*50);c.clip();c.translate(0,20*(1-appear))}
 for(const s of [-1,1]){
   c.save();c.scale(s,1)
   for(let j=0;j<4;j++){
     const b=stride*(j%2?1:-1)*s
     const ax=22-j*.9+b*3,ay=-6+6*j
     stroke(c,'#76250f',3.2,9,j*2-4,ax,ay)
     stroke(c,'#f28934',1.9,10,j*2-5,ax,ay-1)
     stroke(c,'#9f3916',2.4,ax,ay,ax+5+b*2,ay+3+j*2)
     stroke(c,'#571810',1,ax+5+b*2,ay+3+j*2,ax+6+b,ay+6+j*2)
   }
   c.save();c.translate(10,-6);c.rotate(sin(t*4+s)*.26)
   stroke(c,'#9c3517',5,0,0,9,-8)
   path(c,gradient(c,3,-19,14,-7,'#ffe384','#e64d13','#891916'),'M12 -5 Q4 -3 3 -12 L4 -19 L8 -12 L12 -20 Q19 -10 12 -5')
   c.restore();c.restore()
 }
 ellipse(c,0,0,16,12,gradient(c,-5,-12,4,12,'#ffb243','#d74912','#782015'))
 ellipse(c,-3,-3,10,6,'#ff8b242e');stroke(c,'#ffd98e',1,-12,-4,-7,-10,5,-9)
 for(const s of [-1,1]){
   const ex=s*6+turn*3
   stroke(c,'#b53d18',3,s*6,-7,ex,-13)
   ellipse(c,ex,-13,3.5,3.7,'#ffe490');ellipse(c,ex+turn*1.35,-13,2.4,2.9,'#271723')
   ellipse(c,ex+turn*1.35-1,-14,.8,.8,'white')
 }
 c.restore()
}
function shoreline(img){
 const bank=region(img,0,0,1100,550)
 // Let the live pond continue right up to the irregular waterline.
 const mask=bank.getImageData(0,0,bank.canvas.width,bank.canvas.height)
 for(let y=0;y<mask.height;y++){
   for(let x=0;x<mask.width*.6;x++){
     const i=(y*mask.width+x)*4
     const red=mask.data[i],green=mask.data[i+1],blue=mask.data[i+2]
     const depth=sat((green-red-8)/39)*sat((blue-red+4)/28)
     mask.data[i+3]=255*(1-depth)
   }
 }
 bank.putImageData(mask,0,0)
 const patches=[[647,116],[609,196],[661,172],[717,230],[728,268],[796,222],[757,322],[865,134],[914,253],[1012,76],[671,431],[800,393],[799,481],[613,97],[578,35],[883,46],[721,44],[971,31],[986,228],[1045,331],[678,380],[718,452],[1047,502]]
 const leaves=patches.map(([x,y])=>sprig(img,[x,y,55,45,28,4.5],true))
 const tufts=[[742,49],[1023,130],[905,298],[1050,341],[947,380],[917,515]].map(([x,y])=>sprig(img,[x,y,82,75,56,7]))
 let start=null,phase=0,atLake=false
 return (c,t,w,h,p,still)=>{
   const scale=max(w/1100,h/550),left=(w-scale*1100)/2-min(55*scale,max(0,178*scale-w*.43)),top=(h-scale*550)/2
   c.save();c.translate(left,top);c.scale(scale,scale);c.clearRect(0,0,1100,550);c.drawImage(bank.canvas,0,0,1100,550)
   leaves.forEach(draw=>draw(c,t));tufts.forEach(draw=>draw(c,t))
   for(const [x,y] of [[740,88],[1084,180],[963,372],[926,548]])reeds(c,t,x,y,95,94,53)
   for(let j=0;j<21;j++){
     const [x,y]=patches[j],gust=wave(x,y,t)
     leaf(c,x+gust*6,y+3*sin(t+x),10+8*cloud[j][2],j+gust*.3,.8+.17*sin(y+t*2),j%6)
   }
   // Trigger at either entrance. Scroll can advance the performance, but
   // pausing on the chapter still lets the animal finish and swim away.
   if(p<6.42||p>8.94){start=null;phase=0;atLake=false}
   if(p>=6.76&&p<=8.57&&start===null){start=t}
   if(start!==null){
     if(p>6.89&&p<7.45)atLake=true
     phase=max(phase,(t-start)/6.7,atLake?ease((p-7.45)/1.1):0,atLake?ease((6.89-p)/.47):0)
     const y=(h*(w<h ? .765 : .69)-top)/scale
     const x=536+(y-300)*.31+8*sin((y-335)*.032)
     c.translate(x,y)
     const reach=sat(((w-left)/scale-x-25)/105)
     c.scale(reach,1)
     crab(c,still ? .48 : phase,t,min(1.42,max(.69,90/scale/57),w/scale/260))
   }
   c.restore()
 }
}
// Wisps of warm vapour rise from the tea, widen, cool and disperse.
function steam(c,t){
 for(let i=0;i<5;i++){
   c.beginPath()
   for(let j=0;j<=47;j++){
     const v=j/47,age=t*1.4-6*v
     const x=888+4*(i-2)+v*(13*sin(age+i*.83)+5*cos(age*1.84)+13*sin(.47*t))
     const y=408-92*v
     if(j){
       c.lineWidth=(2+v*13)*(.9+.22*sin(t*3+i))
       c.strokeStyle='rgba(255,239,218,'+(.085*(1-v)*(.82+.32*sin(age*2+i)))+')'
       c.lineTo(x,y);c.stroke();c.beginPath()
     }
     c.moveTo(x,y)
   }
 }
 for(let i=0;i<36;i++){
   const [a,b,d]=cloud[i],v=(a+t*(.31+.12*b))%1,r=4+13*v
   const x=888+(b-.5)*24+v*15*sin(8*v-t*2+4*d),y=408-82*v
   const g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,'rgba(255,238,220,'+.11*(1-v)+')');g.addColorStop(1,'#ffeedd00')
   ellipse(c,x,y,r,r,g)
 }
}
function evening(img){
 const base=region(img,0,0,1100,619),r=img.width/1100
 // Reuse the neighbouring wood grain immediately behind the rising steam.
 for(let j=0;j<56;j++){
   base.globalAlpha=min(1,j/6,(56-j)/5)
   base.drawImage(img,(933+j%35)*r,358*r,1.2*r,44*r,867+j,355+j*.052,1.17,47)
 }
 base.globalAlpha=1
 const plant=[[119,230,54,45],[191,201,74,39],[138,265,47,31],[351,87,62,38],[298,43,70,51],[1032,46,52,54],[1067,98,59,40],[911,23,55,49],[900,312,55,20],[1050,313,50,22]]
 const twigs=plant.map(([x,y,w,h])=>sprig(img,[x,y,w,h,y<130?-52:83,x>830?4.4:2.8],x>830||y>140))
 return (c,t)=>{
   c.drawImage(base.canvas,0,0,1100,619)
   twigs.forEach(draw=>draw(c,t))
   for(let i=0;i<40;i++){
     const [a,b,d]=cloud[i],x=871+a*229,y=10+b*134
     c.globalAlpha=(.52+.47*sin(t*(1+d)+i*8))*.84
     ellipse(c,x,y,.45+d*.85,.45+d*.85,'#fff6d1')
   }
   c.globalAlpha=1
   for(let j=0;j<56;j++){
     const dx=1.9*sin(j*.7+t*3)+1.6*cos(j*.25-t*2)
     c.drawImage(img,(873+dx)*r,(242+j)*r,224*r,r,873,242+j,224,1.1)
   }
   for(let i=0;i<96;i++){
     const [a,b,d]=cloud[i],x=[894,939,985,1040,1058,1081][i%6]+a*12-6+3*sin(t*2+i),y=244+46*b
     c.globalAlpha=(.28+.26*sin(t*3+i))*(1-b)
     stroke(c,'#ffcb78',.5+d,x,y,x+2+6*d,y)
   }
   c.globalAlpha=1
   for(let i=0;i<5;i++){
     const u=(t*.088+i*.19)%1
     leaf(c,913+180*cloud[i][0]-u*41+17*sin(u*10+i),u*321-16,5+cloud[i][2]*5,t*1.31+i,cos(t*1.54+i),i%2?1:5)
   }
   for(const [x,y,rad] of [[193,122,160],[430,46,59],[1040,229,18]]){
     const g=c.createRadialGradient(x,y,0,x,y,rad)
     g.addColorStop(0,'rgba(255,190,71,'+(.185+.057*sin(t*2+x)+.035*cos(t*4))+')')
     g.addColorStop(1,'#f8630000');ellipse(c,x,y,rad,rad,g)
   }
   steam(c,t)
 }
}
function mount(id,file,prepare){
 const c=document.getElementById(id).getContext('2d')
 const img=new Image()
 let paint,last=-Infinity
 img.onload=()=>{paint=prepare(img);window.dispatchEvent(new Event("scene-ready"))}
 img.src=file+'.webp'
 return (t,w,h,...args)=>{
   if(!paint)return
   const pixelRatio=min(id==="shore"?devicePixelRatio||1:1.6,1800/w,1450/h)
   const cw=Math.round(w*pixelRatio),ch=Math.round(h*pixelRatio)
   if(c.canvas.width!==cw||c.canvas.height!==ch){
     c.canvas.width=cw;c.canvas.height=ch;last=-Infinity
     c.setTransform(cw/w,0,0,ch/h,0,0);c.lineCap=c.lineJoin='round'
   }
   if(t!==last&&(t<last||t-last>1/35)){
     paint(c,t,...args);last=t
   }
 }
}
export function scenery(){
 const morning=mount('canopy','morning',meadow),shore=mount('shore','bank',shoreline),night=mount('lamplight','room',evening)
 let dawn=0,wasHome=true
 return (t,p,w,h,still)=>{
   if(p<1.46){
     if(!wasHome)dawn=t
     morning(still?7:t-dawn,1100,500,w/h<.8)
   }
   wasHome=p<1.46
   if(p>5.5)shore(t,w,h,w,h,p,still)
   if(p>7.8)night(t,1100,619)
 }
}
