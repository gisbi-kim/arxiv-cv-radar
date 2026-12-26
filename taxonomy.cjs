// A task can have several topics but exactly one primary area and child.
// Larger scores reserve specific tasks (e.g. forgery detection) over methods.
// Stable array order is part of the public area/sub URL format. Append new rules.
const areas=[
 ['인식 · 검출 · 분할','Recognition','#0284c7',[
  ['영상 분할','Segmentation','Segmentation',/\b(?:segment(?:ation|ing)|segment anything|[a-z]*sam[- ]?(?:2|3))\b|semantic mask|image matting|salient object|panoptic|instance masks?/i,77],
  ['물체 검출 · 계수','Detection & counting','Detection',/object detect|object locali[sz]ation|detecting objects?|pedestrian detect|keypoint detect|object count|crowd count|counting objects?|\byolo\w*|bounding box|few.shot count|visual count|video counting|small target detect/i,76],
  ['이상 · 결함 탐지','Anomaly & defect detection','Anomaly detection',/anomal(?:y|ies|ous)|defect detect|defect locali|defect inspect|industrial inspect|crack detect|surface defect/i,83],
  ['검색 · 재식별','Retrieval & re-ID','Retrieval',/\b(?:image|visual|instance|cross.modal|object|composed image|sketch.based image) retrieval|re.identification|\bre-?id\b|near.duplicate|instance search/i,66],
  ['장면 · 관계 이해','Scene understanding','Scene graphs',/scene graph|scene understanding|scene recognition|visual relationship|relation detection|scene parsing|visual relation/i,59],
  ['분류 · 세부 인식','Classification','Classification',/classifi(?:cation|ers?|es)|fine.grained recognition|zero.shot recognition|object recognition|category discovery|visual categor|visual recognition|image recognition|species recognition|image clustering|visual search/i,52],
  ['시각 인식 일반','Visual recognition','Recognition',/detect(?:ion|ing|or)s?\b|recognition|\bcounting\b/i,19]
 ]],
 ['3D · 기하','3D & geometry','#0d9488',[
  ['SLAM · 측위','SLAM & localization','SLAM',/\bslam\b|odometr|place recognition|loop closure|visual locali[sz]ation|camera relocali[sz]ation|simultaneous locali[sz]ation|visual.inertial|ego.motion|absolute pose regression/i,91],
  ['자세 · 정합 · 보정','Pose & matching','Matching',/camera (?:pose|calibration|motion|locali[sz])|6[- ]?d(?:of)? (?:object )?pose|object pose|image matching|feature matching|dense matching|(?:2d|3d|point|image|keypoint|pixel|feature|geometric|dense|visual|scene) correspondenc|ransac|camera intrinsic|uncalibrated camera|point (?:cloud|set) registration|bundle adjustment|structure.from.motion|structure from motion|epipolar|homograph(?:y|ies)|geometric matching|extrinsic calibra|\bsfm\b/i,84],
  ['깊이 · 스테레오','Depth & stereo','Depth',/stereo matching|monocular depth|metric depth|depth (?:completion|prediction|estimation|map|recovery|model)|multi.view stereo|\bmvs\b|stereo vision|disparity estimat/i,84],
  ['가우시안 스플래팅','Gaussian splatting','3DGS',/gaussian splat|\b[234]d[- ]?gs\b|splatting|gaussian (?:primitive|surfel)|3d gaussians?/i,81],
  ['NeRF · 뷰 합성','NeRF & view synthesis','NeRF',/radiance field|\bnerfs?\b|novel.view|view synthesis|neural rendering|inverse rendering|relight|light field rendering|neural field/i,79],
  ['점군 · 3D 인식','Point clouds & 3D perception','Point clouds',/point.cloud|point set|\blidar\b|3d (?:object|scene|point|semantic|instance|detect|perception|recognition|understanding|grounding)|voxel|3d segment/i,78],
  ['3D · 4D 생성과 편집','3D & 4D generation','3D generation',/(?:text|image|video|sketch).to.[34]d|[34]d (?:asset |object |scene |shape |world |content )?(?:generat|synthesis|edit)|generat\w* (?:\w+ ){0,2}[34]d (?:scene|shape|asset|world)|generative 3d|3d print|3d design generation/i,88],
  ['재구성 · 형상','Reconstruction & shape','Reconstruction',/[34]d reconstruc|surface reconstruc|scene reconstruc|shape (?:completion|reconstruction|analysis|matching)|photogrammetr|implicit (?:surface|shape)|signed distance|scene geometry|\bmeshes?\b|\bmesh\b|\bcad\b|geometric foundation|multi.view|\b[34]d\b|geometric vision/i,56]
 ]],
 ['비전 · 언어','Vision & language','#7c3aed',[
  ['시각 질의응답 · 추론','Visual reasoning & QA','Visual reasoning',/visual (?:question|reason|thinking)|vision.centric reasoning|spatial (?:intelligence|reason|understanding)|multimodal (?:reason|chain.of.thought|math)|visual chain.of.thought|thinking (?:with|in) (?:images|video)|\bvqa\b|diagram reasoning|vision.language reason/i,79],
  ['그라운딩 · 지시 표현','Visual grounding','Grounding',/visual grounding|phrase grounding|referring (?:expression|image|video|object)|grounded (?:language|reasoning)|grounding (?:in|of)|gui grounding|language grounding/i,81],
  ['이미지 · 비디오 캡셔닝','Captioning','Captioning',/caption(?:ing| generation|s?\b)|image description|dense (?:image|video) description|alt.text generation/i,74],
  ['텍스트 인식 · 문서','OCR & documents','OCR',/\bocr\b|document (?:retrieval|image|understanding|analysis|parsing|layout|intelligence|question)|handwrit|text (?:spotting|recognition|detection)|scene text|table (?:recognition|extraction|structure)|formula recognition|chart (?:and table |table )?(?:understanding|reasoning|question)|math(?:ematical)? expression recognition|pdf parsing/i,89],
  ['시각 에이전트 · GUI','Visual agents & GUI','Visual agents',/\bgui\b|computer.use agent|web agent|visual agent|omni.agent|multimodal agent|vision.language agent|mobile agent|agentic (?:vision|multimodal)|agents? for (?:any|multi|visual)|generalist (?:visual|multi.modal) agent|screen (?:understanding|agent)|multimodal tool/i,80],
  ['이미지 · 텍스트 정렬','Image–text alignment','CLIP',/\b(?:open)?clip\b|\b(?:med|sig|bio|meta|mobile|long|tiny)clip\b|contrastive language.image|image.text (?:alignment|matching|retrieval|pair|representation)|cross.modal (?:matching|alignment|retrieval)|vision.language (?:representation|pre.training)|multimodal (?:alignment|representation)/i,71],
  ['시각 언어 모델','Vision-language models','VLM',/vision.language|visual.language|language.vision|vision.llm|multimodal (?:large )?language|large (?:multi.modal|multimodal|vision)|\b(?:mllm|lvlm|vlm|lmm)s?\b|\bllava\b|\bqwen[\w.-]*vl\b|visual instruction|vision (?:and|&|with) language|visual tokens?|multi.modal (?:large|model)/i,63],
  ['멀티모달 학습','Multimodal learning','Multimodal',/multi.?modal|cross.modal|language models?|\bllms?\b|omni.modal|any modality|arbitrary modalit|text.image|image.text|multimodality/i,32]
 ]],
 ['생성 · 편집','Generation','#db2777',[
  ['비디오 생성 · 편집','Video generation & editing','Video generation',/(?:text|image|audio|video).to.video|video (?:diffusion|synthesi|generat(?:i|or)|editing|inpainting|outpainting|stylization|customization|creation)|generat\w* (?:\w+ ){0,2}videos?\b|generative video|text.guided video|\bt2v\b|\bi2v\b/i,84],
  ['월드 모델 · 미래 예측','World models','World models',/\bworld[- ]?(?:action[- ]?)?(?:model|simulat|generation|predict)|video prediction|future frame|predictive world|environment simulator|camera control in video/i,86],
  ['이미지 편집 · 합성','Image editing','Editing',/image (?:edit|manipulation|inpainting|outpainting|customization|harmonization|translation|composit|morphing)|inpainting|style transfer|style customization|text.guided edit|\bimage.to.image\b|subject.driven|instruction.based edit|personalized (?:text.to.image|generation)|image stylization/i,83],
  ['텍스트 기반 이미지 생성','Text-to-image','Text-to-image',/text.to.image|\bt2i\b|text.guided (?:image|synthesis)|text.conditioned image|prompt.to.image/i,77],
  ['그래픽 · 디자인 생성','Design & graphics','Design',/graphic design|vector graphic|svg generat|layout generat|poster generat|graphic layout|font generat|typograph|logo generation|sketch generat|generative design|design generation/i,79],
  ['확산 · 플로 매칭','Diffusion & flow matching','Diffusion',/diffusion (?:process|model|transformer|prior|sampl|framework)|diffusion.based|latent diffusion|denoising diffusion|flow matching|rectified flow|diffusion probabilistic|\bdiffusion\b|\bdits?\b/i,41],
  ['이미지 생성 · 생성 모델','Generative models','Generative models',/image (?:generat|synthesi|creation)|visual generat|generative (?:model|adversarial|ai|prior)|generating images|generat\w* (?:\w+ ){0,2}images?\b|autoregressive (?:visual|image)|\bgans?\b|\bvaes?\b|image tokeni[sz]|text.to.visual|synthetic image/i,53]
 ]],
 ['비디오 · 동작','Video & motion','#d97706',[
  ['물체 · 포인트 추적','Tracking','Tracking',/object tracking|point tracking|target tracker|visual state track|multiple.object track|target tracking|visual tracking|tracking.any|tracking (?:objects?|points?)|tracklet|motion tracking|multiple object track|visual tracker|\bmot\b/i,84],
  ['광류 · 움직임 추정','Optical flow','Optical flow',/optical flow|scene flow|frame interpolat|motion (?:estimation|compensation|magnification|field)|video interpolat/i,83],
  ['행동 · 활동 인식','Action recognition','Action',/action (?:detection|segmentation|recognition|anticipat|locali[sz]|understanding|classif)|activity (?:recognition|detection|understanding)|human action|temporal action|skeleton.based|activity analysis/i,84],
  ['오디오 · 비주얼','Audio-visual','Audio-visual',/audio.visual|audiovisual|video.to.audio|face.voice|audio.video|visual sound|sound source|sound localization|music video|visual speech/i,78],
  ['시간 구간 · 요약 · 검색','Temporal localization','Video retrieval',/video (?:summari|retriev|grounding|moment|highlight|locali[zs]ation|search)|moment retriev|temporal (?:grounding|reasoning|locali[zs]ation)|highlight detection|text.to.video retrieval|video text retrieval/i,87],
  ['비디오 이해','Video understanding','Video understanding',/video (?:understanding|question|analy|classif|anomaly|reason|recognition|comprehension)|egocentric video|long.video|video.language|video.llm|spatio.temporal|spatiotemporal|video (?:representation|transformer|classification|analysis)|\bvideos?\b/i,43]
 ]],
 ['복원 · 영상처리','Imaging','#0891b2',[
  ['초해상도','Super-resolution','Super-resolution',/super.resolution|superresolution|image upsampl|video upscal|image upscal|pansharpen/i,85],
  ['복원 · 화질 개선','Image restoration','Restoration',/image (?:restoration|enhancement|denoising|recovery|degradation)|restoring (?:images|videos)|low.light|dehazing|deraining|desnowing|deblur|deconvol|motion blur|reflection removal|shadow removal|video restoration|image de.noising|underwater image enhancement|image cleanup|noise removal/i,84],
  ['색상 · 조명 · HDR','Color & lighting','Color',/colori[zs]ation|color (?:correction|transfer|constancy|reproduction|grading)|high dynamic range|\bhdr\b|white balance|exposure correction|tone mapping|illumination estimat/i,80],
  ['압축 · 전송','Compression & streaming','Compression',/(?:image|video|visual|point cloud|feature|neural) (?:codec|coding|compress|transmission|streaming)|neural codec|video bit|rate.distortion|video streaming|lossless compression|learned compression|perceptual compression/i,83],
  ['화질 · 심미성 평가','Quality assessment','Quality',/(?:image|video|visual|perceptual|aesthetic) quality (?:prediction|metric|estimat|evaluation|scor|model)|quality assess|perceptual metric|image aesthetic|\biqa\b|\bvqa metric/i,86],
  ['이벤트 카메라 · 센서','Event cameras & sensors','Event cameras',/event.based (?:camera|sensor|vision|imaging)|event cameras?|neuromorphic vision|single.photon|spiking camera|event streams?|light.field camera|time.of.flight|polarimetric imaging/i,81],
  ['계산 사진 · 역문제','Computational imaging','Computational imaging',/inverse problem|compressive sensing|computational (?:photograph|imaging)|holograph|coded aperture|image fusion|multi.focus|demosaic|image reconstruction|image registration|image filtering|image processing|lensless|image signal process|photometric stereo|imaging system|image stitching|denoising|image alignment/i,60]
 ]],
 ['사람 · 얼굴','People & faces','#9333ea',[
  ['얼굴 인식 · 생체 인증','Face & biometrics','Face recognition',/face (?:recognition|verification|identifi|anti.spoof)|facial (?:recognition|verification|identifi)|biometric|fingerprint|iris recognition|gait recognition|face detection|palmprint|face authentication/i,88],
  ['표정 · 감정 · 시선','Emotion & gaze','Emotion',/emotion|facial expression|micro.expression|affective comput|gaze|eye.tracking|affect recognition|engagement recognition/i,83],
  ['아바타 · 말하는 얼굴','Avatars & talking heads','Avatar',/avatars?|talking (?:head|face|portrait|human)|lip.sync|facial animat|face (?:reenact|animat|synthesi|generat|edit)|human animat|digital human|portrait animat|head avatar|head reconstruction/i,90],
  ['인체 · 손 · 자세','Body & pose','Human pose',/human (?:pose|body|shape|mesh|reconstruc)|hand (?:pose|shape|mesh|reconstruc|gesture|tracking)|body.pose|human digitization|\bsmpl|pose (?:estimation|lifting|tracking)|body reconstruction|person (?:reconstruction|pose)|full.body track/i,73],
  ['인체 동작 · 상호작용','Human motion & HOI','Human motion',/human (?:motion|movement|interaction)|motion (?:generat|synthesi|capture|retriev|edit|retarget|prediction)|human.object|hand.object|text.to.motion|motion reconstruction|dance generation|\bhoi\b|gesture (?:generat|recognition)|sign language|human.human interaction/i,85],
  ['의류 · 가상 착용','Fashion & try-on','Try-on',/virtual try.on|garment|fashion|cloth simulation|clothing|apparel|outfit|cloth drap/i,86],
  ['사람 · 신원 분석','People & identity','People',/facial|face images?|person re.identification|person search|head pose|human.centric|human perception|face analys|pedestrian (?:behavior|intention)|human behavior|human attention/i,68]
 ]],
 ['의료 · 생명 영상','Medical imaging','#e11d48',[
  ['병리 · 현미경','Pathology & microscopy','Pathology',/patholog|histolog|microscop|whole.slide|tissue section|cell segment|cell track|cell image|nuclei (?:segmentation|detection)|histopath|\bwsi\b/i,98],
  ['안저 · 안과','Ophthalmology','Retina',/retina|fundus|ophthalm|optical coherence tomography|diabetic retinopathy|glaucoma|optic disc/i,97],
  ['수술 · 내시경','Surgery & endoscopy','Surgery',/surgery|surgical|endoscop|colonoscop|laparoscop|polyp|instrument segmentation/i,98],
  ['의료 영상 분할','Medical segmentation','Medical segmentation',/medical (?:image )?segmentation|organ segmentation|tumou?r segmentation|lesion segmentation|anatomical segment|brain segmentation|cardiac segmentation/i,96],
  ['CT · MRI · 엑스레이','Radiology','Radiology',/\b(?:ct|mri|fmri|pet.ct|mra|cbct)\b|x.ray|ultrasound|tomograph|radiolog|radiograph|magnetic resonance|computed tomography|mammogra|echocardiog|medical report/i,93],
  ['질환 · 임상 진단','Clinical diagnosis','Diagnosis',/cancer|tumou?r|disease|diabetes|patient|clinical|lesion|diagnostic imaging|stroke|dermatolog|skin lesion|pulmonary|alzheimer|melanoma|pneumonia|cardia[co]|healthcare|malignant/i,74],
  ['의료 · 생체 영상','Biomedical imaging','Medical',/medical|biomedic|anatomical|brain (?:image|scan|decod|signal|tum)|neuroimag|blood vessel|radiotherapy|radiation therapy|biological imag|dental|fluorescen|electroencephal|\b(?:eeg|ecg|emg)\b|neural decoding|medic(?:ine|al)/i,91]
 ]],
 ['자율주행 · 로봇','Driving & robots','#059669',[
  ['자율주행 · 도로 인지','Autonomous driving','Driving',/autonomous driving|self.driving|autonomous vehicles?|driving scene|driving polic|driving agent|intelligent vehicle|driving system|end.to.end driving|driving world|driver assistance|automated driving|\badas\b/i,94],
  ['BEV · 점유 예측','BEV & occupancy','BEV',/bird.s.eye|bird.eye|\bbev\b|occupancy (?:predict|forecast|mapping|estimat|network)|semantic scene completion|hd map|lane detect|road segmentation|panoptic perception/i,90],
  ['교통 · 궤적 예측','Traffic & forecasting','Traffic',/trajectory (?:forecast|predict)|pedestrian (?:forecast|predict)|traffic (?:sign|signal|forecast|predict|flow|video|accident|surveillance|analy)|vehicle (?:trajectory|track|detect)|road (?:damage|sign|user)|driver (?:monitor|state|behavio)/i,87],
  ['체화 AI · VLA','Embodied AI & VLA','Embodied AI',/vision.language.action|\bvlas?\b|embodied (?:ai|intelligence|agent|reason|question|foundation|task)|physical ai|visuomotor|robot (?:learning|foundation|polic)|diffusion polic/i,93],
  ['내비게이션 · 탐색','Visual navigation','Navigation',/visual navigation|vision.and.language navigation|vision.language navigation|object navigation|embodied navigation|\bvln\b|robot navigation|image.goal navigation|autonomous navigation|visual exploration/i,95],
  ['로봇 조작 · 제어','Robotics & manipulation','Robotics',/\brobots?\b|robotic|dexterous|grasping|bimanual|quadruped|humanoid|manipulation polic|motion planning|tactile|haptic|autonomous agent|aerial vehicles?/i,72]
 ]],
 ['원격탐사 · 응용','Applied vision','#a16207',[
  ['원격탐사 · 위성','Remote sensing','Remote sensing',/remote sensing|satellite (?:image|imagery|video|data)|earth observation|synthetic aperture radar|\bsar (?:image|object|target)|geospatial|land (?:cover|use)|aerial (?:image|imagery|scene|object)|change detection|overhead imagery|geolocalization|hyperspectral|multispectral|geographic localization/i,95],
  ['항공 · 해양','Aerial & marine','Aerial',/drone|\buavs?\b|aerial (?:vehicle|view|vision)|underwater|marine (?:image|object|life|animal)|ship detection|maritime|marine debris/i,73],
  ['농업 · 환경','Agriculture & nature','Agriculture',/agricultur|crop (?:yield|mapping|disease)|plant (?:disease|phenotyp|leaf|species)|fruit detect|weed detect|pest detect|livestock|forest (?:fire|cover)|wildfire|wildlife|biodiversity|ecolog|animal (?:pose|behavio|tracking)|species identification|orchard/i,92],
  ['산업 · 구조물','Industrial vision','Industrial',/industrial (?:vision|defect|anomaly|inspection)|manufactur|structural (?:health|damage)|bridge inspection|weld defect|construction site|concrete crack|power line|photovoltaic/i,89],
  ['과학 · 스포츠 · 문화','Science, sport & culture','Applications',/astronom|astrophys|galax(?:y|ies)|cosmolog|solar (?:flare|image)|scientific imag|molecular|material science|fluid dynamic|climate|weather forecast|archaeolog|sports? (?:analy|video|understand)|soccer|football|basketball|cultural heritage|painting (?:analysis|classification)|food (?:recognition|image|analysis)|dietary/i,80]
 ]],
 ['학습 · 효율화','Learning','#4f46e5',[
  ['압축 · 경량화','Efficient models','Efficiency',/quantiz|quantis|pruning|model compress|efficient inference|token (?:reduction|selection|merging|compression|allocation|prun)|model acceleration|(?:kv |key.value )?cache compress|kv cache|inference acceleration|low.bit|model spars|edge (?:device|comput)|accelerating|lightweight|computational efficien/i,57],
  ['도메인 적응 · 일반화','Domain transfer','Domain adaptation',/domain (?:adapt|generali|shift|transfer)|cross.domain|unsupervised adaptation|test.time (?:adapt|train)|distribution shift|sim.to.real|sim2real/i,60],
  ['저표본 · 오픈월드','Few-shot & open world','Open vocabulary',/few.shot|zero.shot|open.vocabulary|open.world|open.set|long.tailed|class imbalance|novel class/i,36],
  ['지속 · 연합 학습','Continual & federated','Continual learning',/continual learn|incremental learn|lifelong learning|catastrophic forgetting|federated|multi.task learn|distributed training/i,58],
  ['비지도 · 자기지도','Self-supervision','Self-supervised',/self.supervi|semi.supervi|weakly.supervi|noisy.label learn|unsupervised learn|contrastive learn|masked image model|self.distill|label.efficient/i,39],
  ['적응 · 증류 · 최적화','Tuning & optimization','Fine-tuning',/knowledge distill|fine.tun|prompt tun|parameter.efficient|\blora\b|reinforcement learning|pre.training|post.training|preference optimi|gradient descent|loss function|optimization|training dynamics|model merging|transfer learning|prompt learn/i,31],
  ['아키텍처 · 표현 학습','Architecture & features','Representation',/vision transformer|visual backbone|\bvits?\b|visual representation|representation learning|foundation model|vision backbone|convolutional neural|architectur|feature learning|state.space model|feature representations?|implicit neural representation|attention mechanism|\bcnn[s]?\b|graph neural|visual encoder|spiking neural|state.space networks?|foundation vision|image embeddings?|wavelet convolution|attention network|transformers?|feature extraction|deep (?:neural|network)|machine learning|deep learning|neural networks?/i,22]
 ]],
 ['신뢰성 · 평가','Trust & evaluation','#be185d',[
  ['위변조 · 딥페이크','Forensics & deepfakes','Deepfake',/deep.?fake|forger(?:y|ies)|image forensic|media forensic|manipulation detect|detect(?:ing|ion of)? (?:ai.generated|generated|fake|synthetic)|(?:fake|synthetic media|ai.generated (?:image|video)s?) (?:detection|detector)|synthetic image detect|tamper(?:ing|ed)|falsified|misinformation|face spoof/i,99],
  ['워터마크 · 출처','Watermarks & provenance','Watermark',/watermark|steganograph|content provenance|image provenance|copyright protection|steganalysis/i,99],
  ['보안 · 프라이버시','Security & privacy','Privacy',/adversarial (?:attack|example|patch|robust|defen)|backdoor|data poisoning|privacy|membership inference|jailbreak|model inversion|robustness to adversarial|face anonymi/i,92],
  ['공정성 · 환각 · 안전','Fairness & safety','Safety',/hallucinat|fairness|gender bias|social bias|bias miti|debias|stereotyp|unlearning|safety align|model safety|harmful content|trustworthy/i,89],
  ['설명 가능성 · 불확실성','Explainability','Explainability',/interpretability|interpretable|explainab|saliency map|uncertainty (?:estim|quantif)|out.of.distribution|prediction calibration|model explain|feature attribution|mechanistic interpret|\bxai\b/i,62],
  ['데이터 · 벤치마크','Datasets & benchmarks','Benchmark',/benchmark(?:ing)?|evaluation (?:framework|protocol|metric)|data curation|data selection|synthetic data|dataset (?:distill|condens)|reproducib|a (?:new |large.scale )?dataset (?:of|for)|dataset for evaluating/i,26],
  ['서베이 · 동향','Surveys','Survey',/survey|systematic (?:literature )?review|comprehensive review|scoping review|meta.analysis|position paper|taxonomy of/i,28]
 ]],
 ['기타','Other','#64748b',[
  ['미분류','Unclassified',null,null,0]
 ]]
]
const rules=areas.flatMap((g,i)=>g[3].map(([, ,key,re,weight],j)=>({i,j,key,re,weight}))).filter(r=>r.re)
const groups=areas.map(([ko,en,color,children])=>[ko,en,color,Object.fromEntries(children.filter(c=>c[2]).map(c=>[c[2],1]))])
const fields=areas.map(g=>g[3].map(([ko,en])=>[ko,en]))
const also=[
 [1,'3D',/\b[34]d\b|three.dimensional/],
 [1,'LiDAR',/\blidar\b|laser scan/],
 [2,'LLM',/\bllms?\b|large language model/],
 [2,'MLLM',/\bmllms?\b|multimodal large language/],
 [2,'VQA',/\bvqa\b|visual question answering/],
 [3,'Flow matching',/flow matching|rectified flow/],
 [4,'Video',/\bvideos?\b/],
 [8,'VLA',/vision.language.action|\bvlas?\b/],
 [10,'Vision Transformer',/vision transformer|visual backbone|\bvits?\b/],
 [10,'Foundation models',/foundation models?/],
 [10,'Federated',/federated/],
 [10,'Distillation',/knowledge distill|model distill|data distill/],
 [10,'Contrastive',/contrastive (?:learning|pre.training|loss)/],
 [10,'RL',/reinforcement learning|reward modeling/],
 [10,'Zero-shot',/zero.shot/],
 [10,'Few-shot',/few.shot/],
 [11,'Dataset',/\b(?:dataset|data set|corpus)\b/]
]
for(const [g,key] of also)groups[g][3][key]=1
const normalize=s=>s.toLowerCase().replace(/[‒–—‑−]/g,'-').replace(/\s+/g,' ')
const literal={
  'Video understanding':/video (?:understanding|question|analy|classif|anomaly|reason|recognition|comprehension|representation|transformer)|video.language|video.llm|egocentric video/,
  'Reconstruction':/reconstruct|photogrammetr|surface recovery|scene geometry|neural surface|3d shape/,
  'Human pose':/human (?:pose|body|mesh)|hand (?:pose|mesh)|body.pose|person pose|body reconstruction|\bsmpl/,
  'Recognition':/recognition|visual classification/,
  'Open vocabulary':/open.vocab|open.world|open.set/,
  'Fine-tuning':/fine.tun|prompt tun|parameter.efficient|\blora\b/,
  'Continual learning':/continual|incremental learning|lifelong|forgetting/,
  'Self-supervised':/self.supervi|masked image|self.distill/,
  'Benchmark':/benchmark|evaluation (?:framework|protocol|metric)/,
  'Medical':/medical|clinical|biomedic|neuroimag/
 }
function classify(p){
 const title=normalize(p.t), body=normalize(p.b)
 const hits=[]
 const opening=body.slice(0,360)
 for(const rule of rules){
  const head=rule.re.test(title)
  if(!head && !rule.re.test(body))continue
  // A generic word in the title (e.g. "detection") carries less evidence
  // than a specific task. A topic mentioned only in later examples stays secondary.
  const score=rule.weight+(head?(rule.weight<32?58:93):rule.re.test(opening)?18:0)
  hits.push({i:rule.i,j:rule.j,key:rule.key,score})
 }
 hits.sort((a,b)=>b.score-a.score)
 p.g=hits[0]?.i??groups.length-1
 p.sub=hits[0]?.j??0
 const words=title+' '+body
 // Avoid giving generic 3D, video or network mentions a specific task tag.
 p.tags=hits.filter(r=>!literal[r.key]||literal[r.key].test(words)).map(r=>r.key)
 for(const [,key,re] of also)if(re.test(title)||re.test(body))p.tags.push(key)
 return p
}
module.exports={classify,groups,fields}
