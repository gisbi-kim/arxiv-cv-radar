const assert=require('node:assert/strict')
const {classify,groups,fields}=require('./taxonomy.cjs')
const {reportingCodes,bylineBucket,institutionKey}=require('./docs/regions.js')
const summarize=require('./summary.cjs')
const render=require('./math.cjs')
assert.equal(groups.length,fields.length)
assert.equal(groups.length,13)
const fixtures=[
 ['Open-vocabulary semantic segmentation',0,0],
 ['Learning SLAM with Gaussian splatting',1,0],
 ['Metric depth estimation in the wild',1,2],
 ['Few-shot 3D Gaussian splatting',1,3],
 ['Visual reasoning with multimodal models',2,0],
 ['Image editing with diffusion models',3,2],
 ['World models from video prediction',3,1],
 ['Online multi-object tracking',4,0],
 ['Super-resolution with diffusion models',5,0],
 ['Portrait avatars from image sequences',6,2],
 ['Tumor segmentation in medical images',7,3],
 ['Perception for autonomous driving',8,0],
 ['Vision-language-action for manipulation',8,3],
 ['Change detection in satellite imagery',9,0],
 ['Vision transformer quantization',10,0],
 ['Deepfake detection in synthetic images',11,0],
 ['Omni-Agent: Harnessing Agents for Any Modality',2,4,'Examples include medical volumes and seismic measurements.'],
 ['An abstract question',12,0]
]
for(const [t,g,sub,b=''] of fixtures){
 const p=classify({t,b})
 assert.deepEqual([p.g,p.sub],[g,sub],t)
 for(const key of p.tags)assert.ok(groups.some(row=>Object.hasOwn(row[3],key)))
}
assert.equal(reportingCodes('HK CN MO US'),'CN US')
const key=institutionKey({top:[['KAIST',1]],countries:['KR']},0)
assert.match(key,/Korea Advanced Institute/)
assert.ok(bylineBucket(key)>=0&&bylineBucket(key)<64)
const paper={t:'Deconvolution for microscopy',b:'Cells are small. We present a deconvolution model for efficient microscopy. We open-source the code.'}
summarize(paper)
assert.match(paper.b.slice(...paper.brief),/^We present/)
assert.doesNotMatch(render('<img onerror=bad> $x^2$'),/<img/)
console.log('Taxonomy, affiliation keys, summary and math tests passed.')
