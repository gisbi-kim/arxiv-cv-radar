const makeMapIndex=require('./map-index.cjs')
const fs=require('node:fs')
const {createHash}=require('node:crypto')
const {gzipSync}=require('node:zlib')
const {groups,fields,classify}=require('./taxonomy.cjs')
const {reportingCodes,institutionKey,bylineBucket}=require('./docs/regions.js')
const renderText=require('./math.cjs')
const summarize=require('./summary.cjs')
const read=file=>fs.readFileSync(file,'utf8')
const doc=file=>read('docs/'+file)
const manifest=JSON.parse(read('snapshot.json'))
if(manifest.incomplete_preview)throw Error('Historical enrichment is still pending')
const {checked,feed}=JSON.parse(read('data/checked.json'))
const allMonths=fs.readdirSync('data/papers').filter(name=>/^\d{4}-\d\d\.jsonl$/.test(name)).sort().reverse()
const papers=allMonths.flatMap(name=>read('data/papers/'+name).trim().split('\n').map(s=>JSON.parse(s)))
const institutions=JSON.parse(read('affiliations.json'))
const summaries=fs.existsSync('summaries.json')?JSON.parse(read('summaries.json')):{}
const kinds=['new','cross','replace','replace-cross']
const tags=groups.flatMap(g=>Object.keys(g[3]))
const tagIDs=new Map(tags.map((value,i)=>[value,i]))
if(tags.length!==tagIDs.size)throw Error('Duplicate topic name')
if(!papers.length||papers.length<manifest.notices)throw Error('Missing historical data')
const out='dist/'
fs.mkdirSync(out+'flags',{recursive:true})
const outputs=new Set()
const digest=bytes=>createHash('sha256').update(bytes).digest('hex').slice(0,16)
function emit(prefix,items){
 const json=JSON.stringify(items)
 const file=prefix+'-'+digest(json)+'.json'
 fs.writeFileSync(out+file,json)
 fs.writeFileSync(out+file+'.gz',gzipSync(json))
 outputs.add(file)
 return file
}
const byID=new Map()
for(const p of papers){
 if(!byID.has(p.id)||p.v>byID.get(p.id).v)byID.set(p.id,p)
}
const unique=papers.filter(p=>(p.current=byID.get(p.id)===p))
// A previously generated summary remains attached to its original revision
// until a new pair of translations is supplied. Never modify the source file.
for(const [id,{v,digest:stamp}] of Object.entries(JSON.parse(read('data/summary-versions.json')))){
 if(summaries[id]&&digest(JSON.stringify(summaries[id]))===stamp){
  summaries[id+'v'+v]=summaries[id]
  delete summaries[id]
 }
}
const nameKey=name=>name.normalize('NFC').toLowerCase().replace(/[\s.\-]+/g,'')
const identities=new Map()
const regions=new Set()
const entries=Object.entries(institutions)
for(const [id,org] of entries){
 if(!byID.has(id)||!org.top.length||org.top.length!==org.countries.length)throw Error('Invalid institution data for '+id)
 org.countries=org.countries.map(reportingCodes)
 for(const cc of org.countries)for(const c of cc.split(' '))if(c)regions.add(c)
 org.people?.forEach((list,i)=>{
  const key=institutionKey(org,i)+'|'
  for(const [name,aid] of list){
   if(!aid)continue
   const person=key+nameKey(name)
   identities.set(person,identities.has(person)&&identities.get(person)!==aid?'':aid)
  }
 })
}
// Store bylines separately, fetched only for a selected institution or author.
// One institution always maps to the same bucket, including name aliases.
const orgNames=[],dictionary=new Map(),links={},authorNames={},bylines=Array.from({length:64},()=>[])
for(const [id,org] of entries){
 const pairs=org.top.map(([name,n],i)=>{
  const key=JSON.stringify([name,org.countries[i]])
  if(!dictionary.has(key)){
   dictionary.set(key,orgNames.length)
   orgNames.push([name,org.countries[i]])
  }
  return [dictionary.get(key),n]
 })
 links[id]=[org.source,org.covered,org.total,org.pdf?1:0,pairs]
 const seenNames=new Set(),names=[]
 org.people?.forEach((list,i)=>{
  const key=institutionKey(org,i)
  for(const person of list){
   person[1]=person[1]||identities.get(key+'|'+nameKey(person[0]))||'name:'+nameKey(person[0])
   if(!seenNames.has(person[0])){seenNames.add(person[0]);names.push(person[0])}
  }
  if(list.length)bylines[bylineBucket(key)].push([id,i,list])
 })
 if(names.length)authorNames[id]=names.join(', ')
 delete org.people
}
const orgFile=emit('institutions',[orgNames,links])
const summaryFile=emit('summaries',summaries)
const authorSearchFile=emit('author-names',authorNames)
const coordinates=fs.existsSync('map.json')?JSON.parse(read('map.json')):null
const mapFile=coordinates?emit('map',coordinates):''
const mapIds=new Set(coordinates?.ids)
const peopleFiles=bylines.map((items,i)=>emit('authors-'+i,items))
for(const code of regions){
 if(!/^[A-Z]{2}$/.test(code))throw Error('Invalid region code')
 const f=code.toLowerCase()+'.svg'
 fs.copyFileSync('node_modules/flag-icons/flags/4x3/'+f,out+'flags/'+f)
}
fs.copyFileSync('node_modules/flag-icons/LICENSE',out+'flags/LICENSE.txt')
const seed=new Set([...papers.slice(0,50),...unique.slice(0,50)].map(p=>p.id))
const first=[],files=[],months=[],mapCards=new Map()
let index=[],bodies=[],period=''
function flush(){
 if(!index.length)return
 files.push({period,count:index.length,index:emit('feed-'+period,index),body:emit('abstracts-'+period,bodies)})
 months.push(period)
 index=[]
 bodies=[]
}
// The index is enough for filters, trends, rankings and pagination. Abstracts
// stay in their own content-addressed month until needed for details or search.
for(const [idx,p] of papers.entries()){
 if(p.d.slice(0,7)!==period){
  flush()
  period=p.d.slice(0,7)
 }
 classify(p)
 summarize(p)
 if(!fields[p.g]?.[p.sub]||!kinds.includes(p.k))throw Error('Unknown field or type '+p.id)
 const title=renderText(p.t)
 const body=renderText(p.b)
 const summary=p.briefHtml?null:p.b.slice(...p.brief)
 const row=[p.id,p.d.slice(-2),p.v,kinds.indexOf(p.k),p.t,title,p.g,p.sub,p.tags.map(t=>tagIDs.get(t)),summary,p.briefHtml||null,+p.current]
 // Leave the existing index format unchanged for papers with coordinates.
 if(mapFile&&!mapIds.has(p.id)){p.unmapped=true;row.push(1)}
 index.push(row)
 bodies.push(body?[p.b,body]:[p.b])
 const tldr=summaries[p.id+'v'+p.v]||(p.current&&summaries[p.id])
 if(p.current&&mapIds.has(p.id)){
  mapCards.set(p.id,{v:p.v,k:p.k,g:p.g,d:p.d,t:p.t,tHtml:title,summary,tldr})
 }
 if(seed.has(p.id)){
  first.push({...p,idx,summary,tHtml:title,bHtml:body,org:institutions[p.id],...(tldr?{tldr}:{})})
 }
}
flush()
const start=new Date(Date.parse(checked.slice(0,10))-6*86400000).toISOString().slice(0,10)
const stats=rows=>{
 const counts=groups.map(()=>0),children=fields.map(a=>a.map(()=>0))
 let week=0,last=0
 for(const p of rows){
  counts[p.g]++
  children[p.g][p.sub]++
  if(p.d>=start)week++
  if(p.d===rows[0].d)last++
 }
 return {total:rows.length,week,last,counts,children}
}
const origin={from:manifest.from_kst,through:manifest.through_kst,notices:manifest.notices,ids:manifest.ids,versions:manifest.versions,days:manifest.days}
const snapshot={groups,fields,tags,kinds,checked,feed,origin,first,months,files,orgFile,summaryFile,authorSearchFile,...(mapFile?{mapFile,...makeMapIndex(coordinates,id=>mapCards.get(id),emit)}:{}),peopleFiles,latest:stats(unique),notices:stats(papers)}
const safe=JSON.stringify(snapshot).replaceAll('<','\\u003c')
const scripts=['regions.js','rankings.js','links.js','archive.js','map.js','app.js'].map(doc).join('\n')
const html=doc('index.html')
 .replace('<!--MAP-PRELOAD-->',()=>snapshot.pointFile?'<script>'+doc('preload.js').replace('POINT_FILE',snapshot.pointFile)+'</script>':'')
 .replace('<link rel="stylesheet" href="styles.css?v=3">',()=>'<style>'+doc('styles.css')+'</style>')
 .replace('<!--BOOT-->',()=>'<script id="snapshot" type="application/json">'+safe+'</script><script>'+scripts+'</script>')
if(!html.includes('id="snapshot"')||html.includes('rel="stylesheet"'))throw Error('Check page template')
fs.writeFileSync(out+'index.html',html)
// Only remove previously generated, content-addressed files from this build directory.
for(const f of fs.readdirSync(out)){
 if(/^(?:feed-\d{4}-\d{2}|abstracts-\d{4}-\d{2}|institutions|summaries|author-names|map|points|cards|authors-\d+)-[a-f0-9]{16}\.json(?:\.gz)?$/.test(f)&&!outputs.has(f.replace(/\.gz$/,'')))fs.unlinkSync(out+f)
}
console.log('First page bytes',Buffer.byteLength(html),'papers',unique.length,'notices',papers.length,'months',months.length,'institutions available',entries.length)
