// Run from the app root with FFMPEG set if ffmpeg isn't on PATH.
// Reuse complete, verified five-second dry speech cues with their translations.
// Each chapter lists a title (or a translated title reference) and two cues.
import {readFileSync,writeFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'

const languages=['en','cmn','zh','hi','bn-BD']
const tours={
  fk8:[
    ['Civic Type R FK8','civictyper:0','civictyper:1'],
    ['K20C1','civictyper:2','civictyper:3'],
    ['civictyper:4','gryaris:6','everest:5'],
    ['civictyper:6','civictyper:6','civictyper:7'],
    ['civictyper:8','gryaris:8','gryaris:9'],
    ['civictyper:10','civictyper:10','civictyper:11'],
    ['civictyper:12','civictyper:12','civictyper:13'],
    ['civictyper:14','civictyper:14','civictyper:15'],
    ['civictyper:16','civictyper:16','civictyper:17'],
  ],
  captiva:[
    ['Captiva XL Premier','sienna:1','civictyper:0'],
    ['4runner:2','sienna:3','m2:3'],
    ['gryaris:4','gryaris:4','gryaris:5'],
    ['everest:4','everest:4','everest:5'],
    ['everest:6','everest:6','everest:7'],
    ['civictyper:10','m2:14','civictyper:10'],
    ['nx350h:14','gryaris:14','nx350h:15'],
    ['everest:14','everest:14','everest:15'],
    ['gx550:16','civictyper:16','gx550:17'],
  ],
  gt3rs:[
    ['911 GT3 RS Weissach','amggt3:17','zr1:1'],
    [['4.0 L flat-six','4.0 升水平对置六缸','4.0 公升水平對置六缸','4.0 लीटर फ्लैट-सिक्स','৪.০ লিটার ফ্ল্যাট সিক্স'],'raptor:3','amggt3:3'],
    ['amggt3:4','amggt3:4','amggt3:5'],
    ['amggt3:6','amggt3:6','amggt3:7'],
    ['PDK','amggt3:8','zr1:8'],
    ['m2:14','m2:14','m2:15'],
    ['amggt3:12','amggt3:12','amggt3:13'],
    ['zr1:14','zr1:14','zr1:15'],
    ['amggt3:10','m2:16','m2:17'],
  ],
}

const tag='AutoSchema3D-Voice-1', slot=44100*2*5
const pcm=['-f','s16le','-ar','44100','-ac','1']
function ffmpeg(args,input){
  const run=spawnSync(process.env.FFMPEG||'ffmpeg',['-v','error',...args],{input,maxBuffer:slot*20,windowsHide:true})
  if(run.error)throw run.error
  if(run.status)throw Error(run.stderr.toString())
  return run.stdout
}
const id=process.argv[2]
if(!Object.hasOwn(tours,id))throw Error('Specify one of '+Object.keys(tours).join(', '))
const timed=JSON.parse(readFileSync('src/animation/narration.json','utf8')).breaks[id]
const script=timed?.en?{en:JSON.parse(readFileSync('src/cars/'+id+'-tour.json','utf8')).en}:{}
for(const [index,lang] of languages.entries()){
  if(lang==='en'&&timed?.en)continue // Recorded separately with edition_narration.py
  if(lang==='en'&&timed?.en)continue // Recorded separately with edition_narration.py
  const cache=new Map(),clips=[]
  function cue(ref,title=false){
    const [model,n]=ref.split(':')
    if(!cache.has(model)){
      const path='public/media/'+model+'-'+lang+'.mp3'
      if(!readFileSync(path).subarray(0,4096).includes(tag))throw Error('Expected dry speech in '+path)
      const data=ffmpeg(['-i',path,...pcm,'pipe:1'])
      if(data.length!==slot*18)throw Error('Unexpected recording length in '+path)
      cache.set(model,{data,lines:JSON.parse(readFileSync('src/cars/'+model+'-tour.json','utf8'))[lang]})
    }
    const {data,lines}=cache.get(model)
    const row=lines[Math.floor(n/2)]
    if(title)return row[0]
    clips.push(data.subarray(n*slot,(+n+1)*slot))
    return row[1+n%2]
  }
  script[lang]=tours[id].map(([title,a,b])=>[
    Array.isArray(title)?title[index]:title.includes(':')?cue(title,true):title,cue(a),cue(b),
  ])
  ffmpeg([...pcm,'-i','pipe:0','-codec:a','libmp3lame','-b:a','112k','-metadata','comment='+tag,
    '-y','public/media/'+id+'-'+lang+'.mp3'],Buffer.concat(clips))
  console.log(id,lang)
}
writeFileSync('src/cars/'+id+'-tour.json',JSON.stringify(script,null,2)+'\n')
