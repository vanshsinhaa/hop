import { referencePattern } from './book.js'
import { icon } from './icons.js'

const esc = s=> String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const ext=(url,label)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)} ${icon('external')}</a>`
const names = {person:'Person',place:'Place',topic:'Topic'}
export const keyHTML=`<div class="entry-key" aria-label="What the underlined links mean"><small>Underlined words lead to</small><span class="ink-person">a person</span><span class="ink-place">a place</span><span class="ink-topic">a work or topic</span></div>`
export function clockText(ms){
 const sec=Math.max(0,Math.floor(ms/1000))
 return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0')
}
const groupName={film:'Film credits',cricket:'Cricket squads',basketball:'Basketball teams',football:'Football squads',music:'Recordings',family:'Family',other:'Television'}
const join=items=>items.length<3?items.join(' and '):items.slice(0,-1).join(', ')+', and '+items.at(-1)
const attribution=doc=>doc?`<p class="entry-byline">Selected passages adapted from ${ext(doc[1],doc[0])} by Wikipedia contributors, under ${ext('https://creativecommons.org/licenses/by-sa/4.0/','CC BY-SA 4.0')}. Shortened and relinked for Hop. Additional connections come from the sources below.</p>`:''
export function targetInfo(person,doc,avatar){
 const intro=doc?.[3]?.[0]?.[1]?.replace(referencePattern,'$2')||person.bio[0].text
 return `<div class="reader-target">${avatar(person.id)}<strong>${esc(person.name)}</strong><p>${esc(intro)}</p></div>${attribution(doc)}<button class="primary" data-action="close">Back to reading</button>`
}
export function entryHome({round,today,state,avatar,name}){
 const station=(id,role)=>`<figure class="face"><span class="face-pic">${avatar(id)}</span><figcaption><small>${role}</small><strong>${esc(name(id))}</strong></figcaption></figure>`
 return `<section class="reading-home">
 <p class="cover-kicker">Daily no.&thinsp;${today.number} · Article trail</p>
 <h2>Follow the links.</h2>
 <p class="standfirst">Start on one article and reach the other in eight hops or fewer. There are no buttons to pick from — the only way across is the writing itself.</p>
 <div class="read-pair">${station(round.start,'From')}<span class="pair-arrow" aria-hidden="true">${icon('route')}</span>${station(round.target,'To')}</div>
 <div class="read-instructions"><p><b>Every underlined word is a link to another article.</b> Read for a familiar name, a place or a shared credit, then tap it to travel there. Each article you open costs one hop.</p>${keyHTML}</div>
 <div class="cover-go"><button class="primary" data-action="begin">${state.finished?'View result':state.actions.length?'Resume reading':'Start reading'}</button>
 <span class="cover-meta">Par ${round.par} · one hint allowed</span></div>
 <div class="read-help"><button data-action="help">${icon('help')} How to play</button>${state.finished?'<span>Next article trail in <b id="next"></b></span>':''}</div>
 </section>`
}

// Render text and validated local IDs only. Wikipedia HTML never enters the DOM.
export function entryHTML({g,articles,state,round,today,avatar,credit,time}){
 const id=state.current,p=g.person(id),doc=articles[id]
 const connections=round.choices(state.pos)
 const choices=new Map(connections.map(e=>[e.to,e]))
 const used=new Set()
 const title=x=>esc(g.person(x).name)
 const link=(to,label)=>{
  if(!choices.has(to))return esc(label??g.person(to)?.name??'')
  used.add(to)
  const person=g.person(to)
  return `<button class="wiki-link ink-${person.kind}${state.highlight===to?' highlight':''}" data-person="${to}" title="${names[person.kind]} · ${esc(person.name)}"><span class="sr">${names[person.kind]} · </span>${label===undefined?title(to):esc(label)}</button>`
 }
 const sections=new Map()
 function add(heading,paragraph){
   if(!sections.has(heading))sections.set(heading,[])
   sections.get(heading).push('<p>'+paragraph+'</p>')
 }
 function prose(text){
   let at=0,out=''
   for(const m of text.matchAll(referencePattern)){
     out+=esc(text.slice(at,m.index))+link(m[1],m[2])
     at=m.index+m[0].length
   }
   return out+esc(text.slice(at))
 }
 const sources=new Map()
 function cite(url,label){
  if(!sources.has(url))sources.set(url,label)
 }
 const byCredit=new Map()
 for(const e of connections){
  if(e.via==='article'||e.via==='credit')continue
  const k=e.via||e.reason
  if(!byCredit.has(k))byCredit.set(k,[])
  byCredit.get(k).push(e)
 }
 const isWork=id.startsWith('work-')
 const people=connections.filter(e=>e.via==='credit')
 const subject=title(id)
 if(!doc&&!isWork){
  const blurb=p.bio[0]
  let line=esc(blurb.text)
  const bioLinks=connections.filter(e=>line.includes(title(e.to))).sort((a,b)=>title(b.to).length-title(a.to).length)
  if(bioLinks.length){
    const item=bioLinks[0]
    line=line.replace(title(item.to),()=>link(item.to))
  }
  add('Introduction',`<b>${subject}</b> · ${esc(p.role)}. ${line}`)
  cite(blurb.source,'Profile')
 }
 if(doc)for(const [head,text] of doc[3])add(head,prose(text))
 if(isWork){
  const label={Film:'film credits',Recording:'recording credits',Television:'television appearances'}[p.role]||'team roster'
  add('Introduction',`The ${label} for <b>${subject}</b> include ${join(people.slice(0,4).map(e=>link(e.to)))}.`)
  if(people.length>4)add('Other names',join(people.slice(4).map(e=>link(e.to)))+' also appear in the same source.')
  for(const e of people)cite(e.source,p.role)
 }
 const groups=new Map()
 for(const group of byCredit.values()){
   const e=group[0]
   const titleText=e.via?link(e.via):''
   const others=join(group.map(e=>link(e.to)))
   let line
   if(e.type==='family')line=e.reason==='Married'?`${subject} and ${others} are connected by marriage.`:`${subject} and ${others} are listed as ${esc(e.reason.toLowerCase())}.`
   else if(e.type==='film')line=`The credits for <i>${titleText}</i> also include ${others}.`
   else if(e.type==='other')line=`${subject} and ${others} are listed in the records for ${titleText}.`
   else if(e.type==='music')line=`${subject} shares a credit on “${titleText}” with ${others}.`
   else line=`The ${titleText} squad also included ${others}.`
   if(!groups.has(e.type))groups.set(e.type,[])
   groups.get(e.type).push(line)
   for(const entry of group)cite(entry.source,entry.reason)
 }
 for(const [type,lines]of groups){
   for(let i=0;i<lines.length;i+=3)add(groupName[type],lines.slice(i,i+3).join(' '))
 }
 // Backlinks are references, not claims that people met or worked together.
 const refs=connections.filter(e=>!used.has(e.to))
 for(let i=0;i<refs.length;i+=8){
   const part=refs.slice(i,i+8)
   add('Linked articles',join(part.map(e=>link(e.to)))+'.')
   for(const e of part)cite(e.source,e.reason)
 }
 const summary=[...sections].map(([heading,paragraphs],i)=>`<details class="entry-section" open id="section-${i}"><summary>${esc(heading)}</summary>${paragraphs.join('')}</details>`).join('')
 const contents=[...sections.keys()].map((h,i)=>`<button data-section="${i}">${esc(h)}</button>`).join('')
 const byline=attribution(doc)
 const sourceList=[...sources].map(([src,label])=>`<li>${ext(src,label)}</li>`).join('')
 const outline=`<nav class="read-outline" aria-label="Jump to a section">${contents}</nav>`
 const trail=state.route.map(x=>title(x)).join(' <span aria-hidden="true">›</span> ')
 // Hops left is the thing a player watches, so the bar shows it as a track.
 const pips=Array.from({length:8},(_,i)=>`<i class="${i<state.hops.length?'on':''}"></i>`).join('')
 const area=p.kind==='person'&&p.area!==p.role?' · '+esc(p.area):''
 return `<div class="read-bar"><div class="bar-row">
 <div class="read-run"><button data-action="route" class="read-hops"><b>${state.hops.length}</b><span>/8 hops</span></button>
 <span class="hop-pips" aria-hidden="true">${pips}</span>
 <span class="read-watch" id="elapsed">${clockText(time)}</span><span class="read-par">Par ${round.par}</span></div>
 <button data-action="read-target" class="read-goal"><span class="goal-text"><small>Target ${icon('info')}</small><b>${title(round.target)}</b></span>${avatar(round.target)}</button></div>
 <div class="bar-row bar-second"><button data-action="route" aria-label="Your route and sources" class="crumbs">${trail}</button>
 <div class="bar-actions"><button data-action="undo" ${state.depth?'':'disabled'}>${icon('undo')} Back</button><button data-action="hint" ${state.hinted?'disabled':''}>${icon('hint')} ${state.hinted?'Hint used':'Hint +1'}</button><button data-action="home">Exit</button></div></div></div>
 <div class="read-sheet"><article>
 <div class="entry-lead"><button class="lead-face" data-action="read-info" aria-label="About this page">${avatar(id)}</button>
 <div class="lead-text"><p class="entry-kicker">Article no.&thinsp;${today.number} · you are here</p><h2 tabindex="-1">${subject}</h2><p class="entry-role">${esc(p.role)}${area}</p></div></div>
 <div class="entry-guide">${keyHTML}<span class="link-count">${used.size} links</span></div>
 ${outline}
 ${summary}
 <footer class="entry-foot">${byline}${credit(id)}<details><summary>Sources (${sources.size})</summary><ol>${sourceList}</ol></details></footer>
 </article></div>`
}
