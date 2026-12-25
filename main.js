const chapters=[
['06:10 AM','First light','The kettle clicks before my alarm. I set it the night before, a little favour from the person who stayed up too late. I pour tea into the blue cup and take it up the hill.','From under the maple I can count seven roofs. Mum used to point to the smallest and tell me how she carried my cot up those steps. I live there again now. My drawing table fits exactly where the cot was.'],
['08:05 AM','The long way home','I run down to the bakery and walk back with a warm loaf tucked into my jacket. There’s a shortcut behind the school, but the long way takes me past the boatyard.','The man who paints the boats has been mixing the same green for thirty years. Today he lets me dip a corner of my shopping list in the tin. I carry it home by the dry end.'],
['11:30 AM','Beneath the surface','I bring my sketchbook to the pond. A red fish swims through the reflection of my hand. Every time I look down at the page, the fish has changed direction.','After eleven stiff little drawings, I put the pencil down and follow her with my eyes. Her nose starts the turn. Her tail takes its time. I draw one long curve and close the book.'],
['04:20 PM','Dear Hana,','I took your old camera out today. The strap still smells faintly of oranges. I tried to photograph the fish for you, but all I caught was my own face looking down.','Will you come for supper on Sunday? I found Dad’s soup recipe inside the piano bench. He wrote “enough ginger” in three different places. Bring the big pot, and we’ll work out how much he meant.','Your brother, Ren'],
['09:45 PM','One last light','I rinse the brushes while the rice cooks. Hana calls to say she’s coming on Saturday instead. She wants to teach me how to use the camera before we lose the afternoon light.','In bed I write down three things to buy. Ginger. Film. A second blue cup. Across the water, someone switches off a lamp. I reach over and do the same.']
]
const $=s=>document.querySelector(s), sections=[...document.querySelectorAll('section')],nav=$('nav'),next=$('#next'),modal=$('dialog'),page=$('#page')
const link=n=>'#'+sections[n].id
nav.innerHTML=chapters.map(([time,title],i)=>'<a href="'+link(i)+'" aria-label="'+title+'"></a>').join('')
function activate(n){
 Array.from(nav.children).forEach((a,i)=>a.setAttribute('aria-current',i===n))
 $('header').classList.toggle('scrolled',n!==0)
 next.href=link((n+1)%5)
 next.classList.toggle('up',n===4)
 next.firstChild.textContent=n===4?'Back to dawn':n?'Next chapter':'Scroll to explore'

}
activate(0)
window.stories=chapters;window.chapterLink=link
function show(html){
 page.hidden=false
 page.innerHTML=html
 page.querySelector("h2").id="reader-title"
 modal.setAttribute("aria-labelledby","reader-title")
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function read(n){
 if(window.showReader)return window.showReader(n)
 const [time,title,...paras]=chapters[n]
 show('<small>'+time+' · REN’S DAY</small><h2>'+title+'</h2>'+paras.map(p=>'<p>'+p+'</p>').join('')+(n===4?'<button class="dark" id="write">Write in my journal ↗</button>':'<a href="'+link(n+1)+'">Next · '+chapters[n+1][1]+' <span>→</span></a>'))
 if(n===4)$('#write').onclick=journal
}
document.querySelectorAll('[data-read]').forEach(btn=>btn.onclick=()=>read(+btn.dataset.read))
$('#menu').onclick=()=>window.showReader?window.showReader('chapters'):show('<small>DAYLIYA · REN’S DAY</small><h2>Chapters</h2>'+chapters.map(([time,title],i)=>'<a href="'+link(i)+'">'+title+'<small>'+time+'</small></a>').join(''))
$('.close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target.closest("a")||e.target===modal)modal.close()}
function journal() {
  if (window.showJournal) return window.showJournal()
  show('<h2>My journal</h2><p>The journal could not load. Please refresh the page to try again.</p>')
}
for (const button of document.querySelectorAll('#diary, #pen, #lastNote')) button.onclick = journal
let ctx,timer
const sound=$('#sound')
sound.onclick=async()=>{
 if(sound.disabled)return
 sound.disabled=true
 try {
 ctx??=new AudioContext()
 const on=sound.getAttribute('aria-pressed')==='false'
 if(on){
 await ctx.resume()
 let step=0
 function bell(){
 const osc=ctx.createOscillator(),gain=ctx.createGain(),t=ctx.currentTime
 osc.frequency.value=[293.66,440,554.37,659.25,440,369.99,220,329.63,440,493.88,369.99,329.63][step++%12]
 gain.gain.setValueAtTime(0,t)
 gain.gain.linearRampToValueAtTime(.04,t+.3)
 gain.gain.exponentialRampToValueAtTime(.0001,t+5)
 osc.connect(gain).connect(ctx.destination)
 osc.start();osc.stop(t+5)
 }
 bell();timer=setInterval(bell,1450)
 }else{clearInterval(timer);await ctx.suspend()}
 sound.setAttribute('aria-pressed',on)
 sound.setAttribute('aria-label',on?'Mute sound':'Play ambient sound')
 } catch {
   clearInterval(timer)
   sound.setAttribute('aria-pressed','false')
   sound.setAttribute('aria-label','Sound unavailable')
   sound.title='Sound unavailable'
 } finally {
   sound.disabled=false
 }
}
