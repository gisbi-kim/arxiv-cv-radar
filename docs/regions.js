function reportingCodes(codes){
 const mapped=codes.split(' ').map(c=>c==='HK'||c==='MO'?'CN':c)
 return [...new Set(mapped.filter(Boolean))].sort().join(' ')
}
const aliases=new Map([
 ['DGIST','Daegu Gyeongbuk Institute of Science and Technology'],['KAIST','Korea Advanced Institute of Science and Technology'],
 ['SJTU','Shanghai Jiao Tong University'],['SCUT','South China University of Technology'],
 ['HUST','Huazhong University of Science and Technology'],['NJU','Nanjing University'],
 ['NVIDIA','Nvidia (United States)'],['Google','Google (United States)']
])
const shortNames=new Map([...aliases].map(([short,long])=>[long,short]))
const canonical=org=>aliases.get(org)||org
// Use the same institution key at build time and in browser filters.
const institutionKey=(org,i)=>JSON.stringify([canonical(org.top[i][0]),org.countries[i]||''])
function bylineBucket(key){
 let n=0
 for(let i=0;i<key.length;i++)n=(Math.imul(n,31)+key.charCodeAt(i))>>>0
 return n%64
}
if(typeof module!=='undefined')module.exports={reportingCodes,institutionKey,bylineBucket}
