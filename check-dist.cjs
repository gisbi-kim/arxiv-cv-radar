// Audit every payload and compare each deployed row with its source notice.
const fs=require('node:fs'), assert=require('node:assert/strict')
const {gunzipSync}=require('node:zlib')
const {createHash}=require('node:crypto')
const {institutionKey,bylineBucket,reportingCodes}=require('./docs/regions.js')
const read=f=>fs.readFileSync(f,'utf8')
const html=read('dist/index.html')
const snapshot=JSON.parse(html.match(/<script id="snapshot" type="application\/json">([\s\S]*?)<\/script>/)[1])
const manifest=JSON.parse(read('snapshot.json'))
const db=JSON.parse(read('affiliations.json'))
const unsafe=/(?:slack\.com|zapier\.com|Message TS:|xox[baprs]-|[a-z0-9_.+-]+@[a-z0-9_.-]+\.[a-z]{2,}\b|C:\\Users\\|github_pat_[a-zA-Z0-9_]{20,}|gh[pours]_\w{30,})/i
function load(path){
 const bytes=fs.readFileSync('dist/'+path)
 const zip=fs.readFileSync('dist/'+path+'.gz')
 const hash=createHash('sha256').update(bytes).digest('hex').slice(0,16)
 assert.ok(path.endsWith('-'+hash+'.json'))
 assert.ok(gunzipSync(zip).equals(bytes))
 const text=bytes.toString('utf8')
 if(unsafe.test(text))throw Error('Unexpected private fields in '+path)
 return JSON.parse(text)
}
assert.equal(html.includes('arXiv Computer Vision Radar'),true)
assert.equal(html.includes('<!--BOOT-->'),false)
assert.equal(unsafe.test(html),false)
assert.ok(!manifest.incomplete_preview,'Cannot publish a draft archive')
const [names,orgs]=load(snapshot.orgFile)
assert.equal(Object.keys(orgs).length,Object.keys(db).length)
const summaryMap=snapshot.summaryFile?load(snapshot.summaryFile):{}
for(const [id,pair] of Object.entries(summaryMap)){
 assert.ok(Array.isArray(pair)&&pair.length===2&&pair.every(s=>typeof s==='string'&&s.length>0),'Invalid summary for '+id)
}
if(snapshot.authorSearchFile){
 const an=load(snapshot.authorSearchFile)
 for(const [id,names] of Object.entries(an)){
  assert.ok(typeof names==='string'&&names.length>0,'Invalid author names for '+id)
 }
}
let mapIds
if(snapshot.mapFile){
 const m=load(snapshot.mapFile)
 mapIds=new Set(m.ids)
 assert.equal(mapIds.size,m.ids.length)
 assert.equal(snapshot.mapCount,mapIds.size)
 assert.match(m.model,/^Qwen3-Embedding-/)
 assert.equal(m.ids.length*2,m.xy.length)
 assert.equal(m.ids.length,m.nn.length)
}
const bylines=new Set()
for(const [index,file] of snapshot.peopleFiles.entries()){
 for(const [id,i,list] of load(file)){
  const item=db[id]
  const [j]=orgs[id][4][i]
  const [name,codes]=names[j]
  const key=institutionKey({top:[[name,0]],countries:[codes]},0)
  assert.equal(bylineBucket(key),index)
  assert.equal(item.people[i].length,list.length)
  for(const [n,[author,aid]] of list.entries()){
   assert.equal(item.people[i][n][0],author)
   assert.ok(/^(?:A[0-9]+|name:.+)$/.test(aid))
  }
  assert.ok(!bylines.has(id+':'+i))
  bylines.add(id+':'+i)
 }
}
for(const [id,org] of Object.entries(db)){
 assert.match(org.source,/^(?:W[0-9]+|COMET|v[1-9]\d*)$/)
 assert.ok(org.total>=org.covered && org.covered>0)
 const [source,covered,total,pdf,top]=orgs[id]
 assert.equal(source,org.source)
 assert.equal(covered,org.covered)
 assert.equal(total,org.total)
 assert.equal(pdf,+!!org.pdf)
 assert.ok(top.length<=5&&top.length===org.top.length)
 for(const [i,[j,n]] of top.entries()){
  assert.deepEqual(names[j],[org.top[i][0],reportingCodes(org.countries[i])])
  assert.ok(n===org.top[i][1]&&n>0&&n<=covered)
  if(org.people?.[i]?.length)assert.ok(bylines.has(id+':'+i))
  for(const c of names[j][1].split(' ').filter(Boolean))assert.ok(fs.existsSync('dist/flags/'+c.toLowerCase()+'.svg'))
 }
}
const latest=new Map(),versions=new Set(),ids=new Set()
let n=0,topCount=0
const preview=new Map(snapshot.first.map(p=>[p.idx,p]))
for(const chunk of snapshot.files){
 const raw=read('data/papers/'+chunk.period+'.jsonl').trimEnd().split('\n')
 const rows=load(chunk.index),details=load(chunk.body)
 assert.equal(rows.length,chunk.count)
 assert.equal(raw.length,rows.length)
 assert.equal(details.length,rows.length)
 for(const [i,[id,dd,v,k,t,titleHtml,g,sub,tags,summary,briefHtml,current,unmapped]] of rows.entries()){
  const p=JSON.parse(raw[i])
  const [b,bodyHtml]=details[i]
  assert.deepEqual(p,{id,d:chunk.period+'-'+dd,t,v,k:snapshot.kinds[k],b})
  assert.equal(!!unmapped,!!mapIds&&!mapIds.has(id))
  assert.ok(snapshot.fields[g]?.[sub])
  assert.ok(new Set(tags).size===tags.length&&tags.every(t=>snapshot.tags[t]))
  assert.ok(briefHtml||(summary&&b.includes(summary)))
  for(const part of [titleHtml,briefHtml,bodyHtml]){
   if(part&&/<(?:script|iframe|object|img|svg)\b|\bon(?:error|load|focus)=/i.test(part))throw Error('Unexpected HTML '+id)
  }
  if(current){
   assert.ok(!latest.has(id))
   latest.set(id,v)
   topCount++
  }
  ids.add(id)
  versions.add(id+'v'+v)
  if(preview.has(n)){
   const a=preview.get(n)
   assert.equal(a.b,p.b)
   assert.equal(a.id,id)
   assert.equal(a.g,g)
   assert.equal(a.sub,sub)
   assert.equal(!!a.unmapped,!!unmapped)
   assert.deepEqual(a.tldr,summaryMap[id+'v'+v]??(current?summaryMap[id]:undefined))
  }
  n++
 }
}
assert.equal(n,snapshot.notices.total)
assert.equal(topCount,snapshot.latest.total)
assert.equal(topCount,ids.size)
for(const key of versions){
 const [id,v]=key.split('v')
 assert.ok(latest.get(id)>=+v)
}
for(const id in orgs)assert.ok(ids.has(id))
for(const id of mapIds||[])assert.ok(ids.has(id),'Unknown map ID '+id)
for(const id in summaryMap)assert.ok(ids.has(id)||versions.has(id),'Unknown summary ID '+id)
console.log('Verified',n,'notices,',versions.size,'versions,',topCount,'paper IDs and',bylines.size,'institution bylines.')
