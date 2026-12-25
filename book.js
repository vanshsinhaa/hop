// The reader is a closed edition. Both the client and the score validator
// build the same undirected index, including every printed cross-reference.
import {graph} from './game.js'
export const referencePattern=/\[\[([a-z0-9_-]+)\|([^\]]+)\]\]/gi

export function articleIndex(people,links,articles){
 const records=people.map(p=>({...p,kind:'person'}))
 const ids=new Set(records.map(p=>p.id))
 const indexed=[],pairs=new Set()
 const index=(a,b,type,reason,source,via)=>{
   if(a===b||!ids.has(a)||!ids.has(b))return
   const key=a<b?a+'|'+b:b+'|'+a
   if(pairs.has(key))return
   pairs.add(key)
   indexed.push({a,b,type,reason,source,via})
 }
 const topics=new Map()
 const addTopic=(id,name,kind,role,source,headline)=>{
   if(ids.has(id))throw Error('Duplicate article '+id)
   ids.add(id)
   records.push({id,name,kind,role,tag:role,area:role,bio:[{text:headline,source}]})
 }
 for(const [id,[name,url,kind]] of Object.entries(articles)){
  if(kind!=='person')addTopic(id,name,kind,kind==='place'?'Place':'Topic',url,'Read the adapted article and its sources.')
 }
 const role={film:'Film',music:'Recording',basketball:'Basketball squad',cricket:'Cricket squad',football:'Football squad',other:'Television'}
 for(const e of links){
  let via
  if(e.type!=='family'){
   // Never merge different seasons or productions based on a shared title.
   const code=JSON.stringify([e.type,e.reason,e.source])
   if(!topics.has(code)){
    const id='work-'+topics.size
    topics.set(code,id)
    addTopic(id,e.reason,'topic',role[e.type],e.source,role[e.type]+' · '+e.reason)
   }
   via=topics.get(code)
   index(e.a,via,e.type,e.reason,e.source,'credit')
   index(e.b,via,e.type,e.reason,e.source,'credit')
  }
  index(e.a,e.b,e.type,e.reason,e.source,via)
 }
 for(const [id,[title,url,kind,sections]] of Object.entries(articles)){
   for(const [,text] of sections)for(const [,other]of text.matchAll(referencePattern)){
      if(!ids.has(other))throw Error('Unknown article '+other)
      index(id,other,'other','Mentioned in '+title,url,'article')
   }
 }
 return graph(records,indexed)
}
export function readingRound(book,puzzle,n){
 return book.round({start:puzzle.start,target:puzzle.target,rule:'article'},n)
}
