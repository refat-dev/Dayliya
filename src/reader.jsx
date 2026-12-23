import React,{useState,useEffect} from 'react'
import {createRoot} from 'react-dom/client'
const root=createRoot(document.getElementById('page'))
const dialog=document.querySelector('dialog')
const format=d=>new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'long',year:'numeric'}).format(d)
const ch=window.stories
function Journal(){
 const [notes,setNotes]=useState(()=>{
  try{return JSON.parse(localStorage.getItem('daylume:notes'))||[{id:1,time:Date.now(),text:localStorage.getItem('daylume-note')||''}]}catch{return [{id:1,time:Date.now(),text:''}]}
 })
 const [key,setKey]=useState(notes[0].id)
 const [status,change]=useState('Saved only in this browser.')
 const active=notes.find(n=>n.id===key)
 function save(next){
   setNotes(next)
   try{localStorage.setItem('daylume:notes',JSON.stringify(next));change('Saved in this browser.')}
   catch{change('Storage unavailable. Copy your writing before closing.')}
 }
 function fresh(){
   const id=Date.now()
   save([{id,time:id,text:''},...notes.filter(n=>n.text.trim())]);setKey(id)
 }
 return <><small>Daylume · Private notes</small><h2>My journal</h2>
 <div className="tools"><select aria-label="Journal entries" value={key} onChange={e=>setKey(Number(e.target.value))}>
 {notes.map(n=><option key={n.id} value={n.id}>{format(n.time)} {n.id===key?'':'· '+n.text.slice(0,16)}</option>)}</select>
 <button onClick={fresh} disabled={!active.text.trim()}>＋ New note</button></div>
 <label htmlFor="note">What would you like to remember about today?</label>
 <textarea id="note" value={active.text} placeholder="Today I noticed…" onChange={e=>save(notes.map(n=>n.id===key?{...n,text:e.target.value}:n))}/>
 <div className="tools"><span role="status">{status}</span><button className="dark" onClick={()=>dialog.close()}>Done</button></div></>
}
function Reader({mode}){
 const [n,set]=useState(mode)
 useEffect(()=>{dialog.scrollTop=0;dialog.querySelector('h2')?.setAttribute('id','reader-title')},[n])
 if(n==='journal')return <Journal/>
 if(n==='chapters')return <><small>Daylume · Ren’s day</small><h2>Chapters</h2>{ch.map(([time,title],i)=><a key={time} href={window.chapterLink(i)}><span>{title}</span><small>{time}</small></a>)}</>
 const [time,title,...paragraphs]=ch[n]
 return <><small>0{n+1} / 05 · {time}</small><h2>{title}</h2>
 {paragraphs.map(p=><p key={p}>{p}</p>)}
 {n===4?<button className="dark" onClick={()=>set('journal')}>Write in my journal ↗</button>:<a href={window.chapterLink(n+1)}>Next · {ch[n+1][1]} <span>→</span></a>}</>
}
let id=0
window.showReader=mode=>{
 dialog.setAttribute('aria-labelledby','reader-title')
 root.render(<Reader mode={mode} key={++id}/>)
 if(!dialog.open)dialog.showModal()
}
