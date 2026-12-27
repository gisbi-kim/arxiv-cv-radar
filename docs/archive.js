// Fetch the small feed index first. A paper needs only its own month's
// abstracts. Author drill-down loads only the selected institution's bucket.
const foldText=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const parseQuery=raw=>foldText(raw).replace(/[,;()]+/g,' ').trim().split(/\s+/).filter(Boolean)
const wordMatches=(hay,w)=>{if(!hay)return false;if(hay.includes(w))return true;const wc=w.replace(/[-_.'’]+/g,'');return wc.length>=2&&wc!==w&&hay.includes(wc)}
const inFlight=new Map(),recentBodies=new Map(),indexed=new Set(),loadedAuthors=new Set()
let organizations={},groups=[],job=null,authorNamesLoaded=false
function payload(file){
 if(inFlight.has(file))return inFlight.get(file)
 const request=(async()=>{
  if(window.DecompressionStream){
   try{
    const packed=await fetch(file+'.gz')
    if(packed.ok){
     const bytes=new Uint8Array(await packed.arrayBuffer())
     if(bytes[0]===31 && bytes[1]===139){
      const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
      return await new Response(stream).json()
     }
     return JSON.parse(new TextDecoder().decode(bytes))
    }
   }catch{/* Retry the uncompressed fallback below. */}
  }
  const r=await fetch(file)
  if(!r.ok)throw Error(file)
  return await r.json()
 })().finally(()=>inFlight.delete(file))
 inFlight.set(file,request)
 return request
}
async function workQueue(list,limit,worker){
 let cursor=0
 const take=async()=>{
  while(cursor<list.length){
   const idx=cursor++
   await worker(list[idx],idx)
  }
 }
 await Promise.all(Array.from({length:Math.min(list.length,limit)},take))
}
function reportError(error,retry){
 console.error(error)
 $('retry').hidden=false
 $('retry').textContent=L('자료를 불러오지 못했습니다 · 다시 시도','Could not load data · Retry')
 $('retry').onclick=()=>{$('retry').hidden=true;retry()}
}
async function loadOrganizations(){
 const [dictionary,links]=await payload(data.orgFile)
 for(const [id,[source,covered,total,pdf,pairs]] of Object.entries(links)){
  const top=pairs.map(([key,n])=>[dictionary[key][0],n])
  const countries=pairs.map(([key])=>dictionary[key][1])
  const org={source,covered,total,pdf,top,countries}
  org.keys=top.map((_,i)=>institutionKey(org,i))
  organizations[id]=org
 }
}
let archiveLoading=false
async function loadArchive(){
 if(archiveReady||archiveLoading)return
 archiveLoading=true
 try{
  const chunks=new Array(data.files.length)
  let start=0
  for(const f of data.files){f.start=start;start+=f.count}
  let ready=0
  const orgs=loadOrganizations()
  const tldrs=data.summaryFile?payload(data.summaryFile):Promise.resolve({})
  const feeds=workQueue(data.files,4,async(f,i)=>{
   const chunk=await payload(f.index)
   if(chunk.length!==f.count)throw Error('Incomplete index '+f.period)
   chunks[i]=chunk.map(([id,dd,v,k,t,tHtml,g,sub,tags,summary,briefHtml,current,unmapped],j)=>({
    id,d:f.period+'-'+dd,v,k:data.kinds[k],t,tHtml,g,sub,tags:tags.map(n=>data.tags[n]),summary,briefHtml,
    current:!!current,unmapped:!!unmapped,idx:f.start+j,file:i,org:null
   }))
   ready+=f.count
   setProgress(ready,data.notices.total,L('논문 목록','Paper index'))
  })
  const [, ,tldrMap]=await Promise.all([feeds,orgs,tldrs])
  const rows=chunks.flat()
  if(rows.length!==data.notices.total||rows.filter(p=>p.current).length!==data.latest.total)throw Error('Incomplete archive')
  for(const p of rows){
   p.org=organizations[p.id]
   const tldr=tldrMap[p.id+'v'+p.v]||(p.current&&tldrMap[p.id])
   if(tldr)p.tldr=tldr
  }
  for(const p of data.first)Object.assign(rows[p.idx],{b:p.b,bHtml:p.bHtml})
  install(rows)
  archiveReady=true
  $('retry').hidden=true
  $('progress').hidden=true
  restoreLink(false)
  performance.mark('archive-ready')
 }catch(error){
  $('progress').hidden=true
  reportError(error,loadArchive)
 }finally{archiveLoading=false}
}
function setProgress(n,total,label){
 const line=$('progress')
 line.hidden=false
 const percent=Math.floor(100*n/total)
 line.querySelector('span').style.width=percent+'%'
 line.title=label+' · '+percent+'%'
 line.setAttribute('aria-label',label)
 line.setAttribute('aria-valuenow',percent)
}
async function fetchMonth(file){
 if(recentBodies.has(file.period))return recentBodies.get(file.period)
 const body=await payload(file.body)
 if(body.length!==file.count)throw Error('Incomplete abstracts '+file.period)
 recentBodies.set(file.period,body)
 if(recentBodies.size>2)recentBodies.delete(recentBodies.keys().next().value)
 return body
}
async function showAbstract(p){
 const target=$('detail').querySelector('.abstract')
 if(!target)return
 if(p.b){highlightAbstract();return}
 const file=data.files[p.file]
 try{
  const [body,math]=(await fetchMonth(file))[p.idx-file.start]
  if(!target.isConnected||activePaper!==paperKey(p))return
  if(math)target.innerHTML=math
  else target.textContent=body
  highlightAbstract()
 }catch{
  if(!target.isConnected)return
  target.innerHTML=btn(L('초록 다시 불러오기','Retry abstract'),'openPaper('+p.idx+')')
 }
}
async function indexMonth(f){
 const body=await fetchMonth(f)
 for(let j=0;j<body.length;j++)records[f.start+j].bodySearch=body[j][0].toLowerCase()
 indexed.add(f.period)
}
async function loadPeople(n){
 const items=await payload(data.peopleFiles[n])
 for(const [id,index,list] of items){
  const org=organizations[id]
  org.people??=org.top.map(()=>[])
  org.people[index]=list
 }
 loadedAuthors.add(n)
}
async function loadAuthorNames(){
 if(authorNamesLoaded||!data.authorSearchFile){authorNamesLoaded=true;return}
 const map=await payload(data.authorSearchFile)
 const norm=new Map()
 for(const [id,raw] of Object.entries(map)){
  const low=foldText(raw)
  const noHyphen=low.replace(/[-.'’]+/g,'')
  const compact=low.split(',').map(n=>n.replace(/[\s\-.'’]+/g,'')).join(' ')
  norm.set(id,low+' '+noHyphen+' '+compact)
 }
 for(const p of records){
  const s=norm.get(p.id)
  if(s)p.authorSearch=s
 }
 authorNamesLoaded=true
}
// Finish the requested portion before displaying any filtered totals.
function waitForDetails(words,cutoff,n){
 const requested=rankFilters.filter(f=>f.author||(view===2&&report===4&&!f.country)).map(f=>bylineBucket(f.author?f.org:f.key))
 const buckets=[...new Set(requested)].filter(k=>!loadedAuthors.has(k))
 const needAuthors=!!(words[0]&&data.authorSearchFile&&!authorNamesLoaded)
 const selected=words[0]?data.files.filter(f=>(!month||f.period.startsWith(month))&&(!date||date.startsWith(f.period))&&(!days||f.period>=cutoff.slice(0,7))):[]
 const monthsToRead=selected.filter(f=>!indexed.has(f.period))
 if(!buckets.length&&!monthsToRead.length&&!needAuthors){
  if(job)job.cancel=true
  $('progress').hidden=true
  $('retry').hidden=true
  return false
 }
 page=n
 const label=monthsToRead.length?L('전체 초록 검색 준비 중','Preparing full-text search'):L('소속 저자 확인 중','Loading authors')
 $('pages').innerHTML=$('filters').innerHTML=''
 $('count').textContent=label+'…'
 $('list').innerHTML='<div class="empty-cell" role="status" id="waiting">'+label+'…</div>'
 if(job){
  if(job.key!==selected.map(f=>f.period).join(','))job.cancel=true
  return true
 }
 const active={key:selected.map(f=>f.period).join(','),cancel:false}
 job=active
 const tasks=[...(needAuthors?[()=>loadAuthorNames()]:[]),...buckets.map(i=>()=>loadPeople(i)),...monthsToRead.map(f=>()=>indexMonth(f))]
 let complete=0
 function progress(){
  const wait=$('waiting')
  if(!wait||active.cancel||active!==job)return
  wait.textContent=label+' · '+complete+' / '+tasks.length
  setProgress(complete,tasks.length,label)
 }
 progress()
 workQueue(tasks,3,async task=>{
  if(active.cancel)return
  await task()
  complete++
  progress()
 }).then(()=>{
  job=null
  $('progress').hidden=true
  if(!active.cancel||$('waiting'))restoreLink(false)
 }).catch(error=>{
  job=null
  active.cancel=true
  $('progress').hidden=true
  if($('waiting')){
   $('waiting').textContent=L('일부 자료가 누락되어 집계를 보류했습니다.','Some data could not be loaded.')
   reportError(error,()=>restoreLink(false))
  }
 })
 return true
}
function matchesWords(p,words){
 if(!words[0])return true
 const meta=p.search??=foldText([p.id,p.t,p.t.replace(/[-_]+/g,''),(p.tHtml||'').replace(/<[^>]*>/g,''),...groups[p.g].slice(0,2),
  ...data.fields[p.g][p.sub],...p.tags,...(p.tldr||[]),...(p.org?.top.flatMap(([name])=>[name,shortNames.get(name)||''])||[])].join(' '))
 return words.every(w=>wordMatches(meta,w)||wordMatches(p.bodySearch,w)||wordMatches(p.authorSearch,w))
}
