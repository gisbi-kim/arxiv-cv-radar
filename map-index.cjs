// Preserve map.json ordering: a neighbor is an index in these same arrays.
// No abstracts, titles, bylines or neighbor lists are needed to plot the dots.
module.exports=function makeMapIndex(graph,lookup,emit){
 const {ids,xy,model,dim,nn}=graph
 const mapCount=ids.length
 if(new Set(ids).size!==mapCount||xy.length!==2*mapCount||nn.length!==mapCount)throw Error('Invalid map')
 const g=[],dateRuns=[],cardFiles=[],cardSize=128
 for(let start=0;start<mapCount;start+=cardSize){
  const cards=[]
  for(let i=start;i<Math.min(mapCount,start+cardSize);i++){
   const p=lookup(ids[i])
   if(!p)throw Error('Missing map paper '+ids[i])
   if(nn[i].length%2||nn[i].some((n,k)=>k%2===0&&!ids[n]))throw Error('Invalid neighbors '+ids[i])
   g.push(p.g)
   // Original map order has long runs of papers announced on the same day.
   const last=dateRuns.at(-1)
   if(last&&last[0]===p.d)last[1]++
   else dateRuns.push([p.d,1])
   cards.push([p.v,p.k,p.t,p.tHtml,p.tldr||p.summary,nn[i]])
  }
  cardFiles.push(emit('cards',cards))
 }
 const pointFile=emit('points',{ids,xy,model,dim,g,dateRuns})
 return {mapCount,pointFile,cardSize,cardFiles}
}
