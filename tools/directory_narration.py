"""Render local tours from src/cars/<id>-tour.json with Microsoft Read Aloud.
Requires Node.js, Python 3.11+, numpy, edge-tts 7.4.3 and FFmpeg. Only the narration text
is sent to the speech service. Run with explicit IDs and a cache outside git.
Example: python tools/directory_narration.py --cache ../speech-cache civic accord
Use --verify to decode existing local files without a network connection.
"""
import argparse, asyncio, array, hashlib, json, math, os, re, subprocess, tempfile, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VOICES = {'en':'en-US-GuyNeural','cmn':'zh-CN-YunyangNeural',
          'zh':'zh-HK-WanLungNeural','hi':'hi-IN-MadhurNeural','bn-BD':'bn-BD-PradeepNeural'}
LANGS = list(VOICES)
RATE = 24000
FFMPEG = os.environ.get('FFMPEG','ffmpeg')
def run(args, raw=None):
    return subprocess.run([FFMPEG,'-nostdin','-loglevel','error','-xerror',*args],
                          input=raw,stdout=subprocess.PIPE,check=True).stdout
def pcm(src):
    a=array.array('h')
    a.frombytes(run(['-i',str(src),'-ar',str(RATE),'-ac','1','-f','s16le','-']))
    return a
def db(a): return 10*math.log10(max(1,sum(v*v for v in a)/max(1,len(a))))-90.309
def norm(s): return ''.join(c for c in unicodedata.normalize('NFD',s) if c.isalnum()).casefold()
def verify(path, times=None):
    if times is None:
        from audio.mix_score import voice_cuts
        times=voice_cuts(path.name.split('-',1)[0])
    with path.open('rb') as source:
        mixed=b'AutoSchema3D-Pearl-2' in source.read(1024)
    a=pcm(path)
    assert abs(len(a)/RATE-times[-1])<.015, (path,len(a))
    levels=[]
    for j,(start,stop) in enumerate(zip(times,times[1:])):
        win=a[round(start*RATE):round(stop*RATE)]
        levels.append(round(db(win),1))
        assert levels[-1]>-43,(path,j,levels[-1])
        # Only dry speech must be silent at the cue boundaries.
        if not mixed:
            assert db(win[:1200])<-51 and db(win[-1200:])<-51,(path,j,db(win[:1200]),db(win[-1200:]))
        else:
            assert max(db(win[i:i+2400]) for i in range(0,len(win),2400))>-34,(path,j,'quiet cue')
    peak=max(max(a),-min(a))
    assert peak<32765,(path,'clipping')
    return dict(seconds=len(a)/RATE,peak=peak,levels=levels,average=round(db(a),1))

def encode(base,dest):
    from audio.mix_score import SCORE, VOICE_ONLY, mix, samples, voice_cuts
    model=dest.name.split('-',1)[0]
    times=voice_cuts(model)
    doc=json.loads(base.with_suffix('.json').read_text(encoding='utf8'))
    cues=doc['cues']
    lines=doc['lines']
    a=pcm(base.with_suffix('.mp3'))
    levels=[db(a[i:i+240]) for i in range(0,len(a),240)]
    assert len(a)/RATE>=sum(cues[-1][:2])-.42,'truncated stream'
    starts=[]
    i=0
    for line in lines:
        starts.append(cues[i][0])
        actual=norm(cues[i][2]);i+=1
        while i<len(cues) and len(actual)<len(norm(line)) and norm(line).startswith(actual):
            actual+=norm(cues[i][2]);i+=1
        assert actual==norm(line),(i,actual,norm(line))
    assert len(starts)==len(times)-1 and i==len(cues),'sentence markers'
    # The sentence boundary belongs to the speech service. Split at the nearby
    # quietest gap so timing adjustments never join the end of one cue to another.
    ends=[0]
    for start in starts[1:]:
        at=round(100*start)
        boundary=min(range(at-52,at+26),key=lambda i:max(levels[i-3:i+3])+.29*abs(i-at))
        assert max(levels[boundary-2:boundary+2])<-46,(boundary,'no silence between lines')
        ends.append(boundary)
    ends.append(len(levels))
    chunks=[]
    speeds=[]
    for j,(lo,hi) in enumerate(zip(ends,ends[1:])):
        speech=[i for i in range(lo,hi) if levels[i]>-53]
        assert len(speech)>40,(j,'empty cue')
        raw=a[max(lo,speech[0]-8)*240:min(hi,speech[-1]+10)*240]
        dur=len(raw)/RATE
        budget=times[j+1]-times[j]
        speed=max(.95,dur/(budget-.34))
        if .998<speed<1.015:speed=1.015
        speeds.append(round(speed,3))
        if speed>1.36: print('fast',dest.name,j,round(speed,3),flush=True)
        if speed>1.53:raise ValueError(('rewrite long cue',j,round(speed,3)))
        clip=run(['-f','s16le','-ac','1','-ar',str(RATE),'-i','pipe:0','-af',f'atempo={speed:.7f}','-f','s16le','-'],raw.tobytes())
        size=round(budget*RATE)*2
        assert len(clip)<=size-9600,(j,len(clip))
        chunks.append(bytes(6000)+clip+bytes(size-6000-len(clip)))
    raw=b''.join(chunks)
    loud=db(array.array('h',raw))
    out=base.with_suffix('.render.mp3')
    tag=['-metadata','comment=AutoSchema3D-Voice-1'] if model in VOICE_ONLY else []
    run(['-y','-f','s16le','-ac','1','-ar',str(RATE),'-i','pipe:0','-af',
         f'volume={-25-loud:.2f}dB,alimiter=limit=0.82:level=false:latency=true',
         '-codec:a','libmp3lame','-b:a','112k','-ac','1','-ar','44100',*tag,str(out)],raw)
    score=verify(out,times)
    score['speed']=speeds
    if model in VOICE_ONLY:
        encoded=out.read_bytes()
    else:
        with tempfile.TemporaryDirectory(dir=base.parent) as mix_dir:
            score['mix']=mix(out,Path(mix_dir),{44100:samples(SCORE,44100,1)[:,0]})
            encoded=(Path(mix_dir)/out.name).read_bytes()
    # The cache may be on a different drive. Publish only a verified full file.
    with tempfile.NamedTemporaryFile(dir=dest.parent,delete=False) as temp:
        temp.write(encoded)
        temp.flush()
        os.fsync(temp.fileno())
    temp_path=Path(temp.name)
    try:
        temp_path.replace(dest)
    finally:
        temp_path.unlink(missing_ok=True)
    score['audio_sha256']=hashlib.sha256(dest.read_bytes()).hexdigest()
    base.with_suffix('.qa.json').write_text(json.dumps(score),encoding='utf8')
    return score

async def synth(base,lang,lines,attempt):
    import edge_tts
    voice=VOICES[lang]
    if lang=='zh':
        voice=(voice,'zh-HK-HiuMaanNeural','zh-HK-HiuGaaiNeural')[attempt%3]
    elif lang=='hi' and attempt%2:
        voice='hi-IN-SwaraNeural'
    cues=[]
    partial=base.with_suffix('.partial')
    async with asyncio.timeout(210):
        with partial.open('wb') as audio:
            async for part in edge_tts.Communicate(' '.join(lines),voice,rate='+7%',receive_timeout=60).stream():
                if part['type']=='audio': audio.write(part['data'])
                elif part['type']=='SentenceBoundary':
                    cues.append([part['offset']/1e7,part['duration']/1e7,part['text']])
    if len(cues)<len(lines):raise ValueError(('incomplete markers',len(cues)))
    partial.replace(base.with_suffix('.mp3'))
    base.with_suffix('.json').write_text(json.dumps(dict(lines=lines,cues=cues,voice=voice),ensure_ascii=False),encoding='utf8')

async def main(args):
    # Set the opening in the caption source before computing voice cache keys.
    if not args.verify:
        subprocess.run(['node',str(ROOT/'tools/bugatti-intro.mjs'),*args.ids],check=True)
    args.cache.mkdir(parents=True,exist_ok=True)
    net=asyncio.Semaphore(5)
    cpu=asyncio.Semaphore(2)
    failures=[]
    async def task(id,lang):
        assert re.fullmatch('[a-z0-9]+',id)
        data=json.loads((ROOT/f'src/cars/{id}-tour.json').read_text(encoding='utf8'))
        lines=[text for row in data[lang] for text in row[1:]]
        assert len(lines)==18 and all(text.strip() for text in lines)
        if id=='models':
            suffix='' if lang=='en' else '-'+lang
            camera=json.loads((ROOT/f'src/juniper-tour{suffix}.json').read_text(encoding='utf8'))
            outro=json.loads((ROOT/'src/animation/teslaOutro.json').read_text(encoding='utf8'))
            lines.extend(camera[8][1:]+camera[9][1:3]+outro[id][lang])
            assert len(lines)==25
        key=hashlib.sha256((VOICES[lang]+str(lines)).encode('utf8')).hexdigest()[:12]
        base=args.cache/f'{id}-{lang}-{key}'
        dest=ROOT/f'public/media/{id}-{lang}.mp3'
        try:
            if args.verify:
                async with cpu: score=await asyncio.to_thread(verify,dest)
            else:
                qa=base.with_suffix('.qa.json')
                if dest.exists() and qa.exists() and not args.force:
                    checksum=json.loads(qa.read_text(encoding='utf8')).get('audio_sha256')
                    if checksum==hashlib.sha256(dest.read_bytes()).hexdigest():return
                if not base.with_suffix('.json').exists():
                    for attempt in range(6):
                        try:
                            async with net:await synth(base,lang,lines,attempt)
                            break
                        except Exception as err:
                            if attempt==5:raise
                            print('retry',dest.stem,ascii(str(err))[:120],flush=True)
                            await asyncio.sleep(4*(attempt+1))
                print('synth',dest.stem,flush=True)
                async with cpu:score=await asyncio.to_thread(encode,base,dest)
            print('pass',dest.stem,score['seconds'],score['average'],max(score.get('speed',[0])),flush=True)
        except Exception as err:
            failures.append(dest.stem)
            print('review',dest.stem,type(err).__name__,ascii(str(err))[:210],flush=True)
    await asyncio.gather(*(task(id,lang) for id in args.ids for lang in args.languages))
    print('failures',failures,flush=True)
    if failures:raise SystemExit(1)
if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--cache',required=True,type=Path)
    parser.add_argument('--verify',action='store_true')
    parser.add_argument('--force',action='store_true')
    parser.add_argument('ids',nargs='+')
    parser.add_argument('--languages',nargs='+',choices=LANGS,default=LANGS)
    asyncio.run(main(parser.parse_args()))
