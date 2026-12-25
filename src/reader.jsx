import React,{useEffect} from 'react'
import {createRoot} from 'react-dom/client'
const root=createRoot(document.getElementById('page'))
const dialog=document.querySelector('dialog')
const ch=window.stories
function Reader({mode:n}){
 useEffect(()=>{dialog.scrollTop=0},[n])
 if(n==='chapters')return <><small>Dayliya · Ren’s day</small><h2 id="reader-title">Chapters</h2>{ch.map(([time,title],i)=><a key={time} href={window.chapterLink(i)}><span>{title}</span><small>{time}</small></a>)}</>
 const [time,title,...paragraphs]=ch[n]
 return <><small>0{n+1} / 05 · {time}</small><h2 id="reader-title">{title}</h2>
 {paragraphs.map(p=><p key={p}>{p}</p>)}
 {n===4?<button className="dark" onClick={()=>document.getElementById('diary').click()}>Write in my journal ↗</button>:<a href={window.chapterLink(n+1)}>Next · {ch[n+1][1]} <span>→</span></a>}</>
}
let id=0
window.showReader=mode=>{
 document.getElementById('page').hidden=false
 dialog.setAttribute('aria-labelledby','reader-title')
 root.render(<Reader mode={mode} key={++id}/>)
 if(!dialog.open)dialog.showModal()
}
