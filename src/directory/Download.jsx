import React,{useLayoutEffect,useRef,useState} from 'react'
import {Video,Square} from 'lucide-react'
import {Sheet} from '../controls.jsx'
import {useText} from '../uiText.js'
import {detailText} from '../detailText.js'
import {languages} from '../languageOptions.js'

const unavailable='This browser cannot record MP4 with narration. Try the latest desktop Chrome or Edge.'
const failure='Recording failed. Check that narration plays, then try again at a lower graphics quality.'

// WebGL clears its transparent drawing buffer after presentation. Composite in
// the viewer's own frame, with a fixed encoder size even as render quality adapts.
function recordingSurface(canvas) {
  const output=document.createElement('canvas')
  const scale=Math.min(1,1920/Math.max(canvas.width,canvas.height),1080/Math.min(canvas.width,canvas.height))
  const w=output.width=2*Math.round(canvas.width*scale/2)
  const h=output.height=2*Math.round(canvas.height*scale/2)
  const ctx=output.getContext('2d',{alpha:false})
  const wash=getComputedStyle(canvas).getPropertyValue('--wash').trim()||'#eff2f6'
  const backdrop=ctx.createRadialGradient(w*.5,h*.4,0,w*.5,h*.4,Math.hypot(w*.5,h*.6))
  backdrop.addColorStop(.25,'white')
  backdrop.addColorStop(1,wash)
  let last=-Infinity
  function draw(){
    const now=performance.now()
    if(now-last<30)return
    last=now
    ctx.fillStyle=backdrop
    ctx.fillRect(0,0,w,h)
    const ratio=Math.min(w/canvas.width,h/canvas.height)
    const width=canvas.width*ratio,height=canvas.height*ratio
    ctx.drawImage(canvas,(w-width)/2,(h-height)/2,width,height)
  }
  return {draw,stream:output.captureStream(30)}
}

function save(chunks,filename) {
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob(chunks,{type:'video/mp4'}))
  link.download=filename
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),60000)
}

function record(v,mimeType,filename,report) {
  const audio=v.audioProps.ref.current
  const lifetime=new AbortController()
  const {signal}=lifetime
  const chunks=[]
  let surface,sound,mix,recorder,problem
  function stop(reason){
    if(signal.aborted)return
    lifetime.abort()
    if(v.captureFrame.current===surface?.draw)v.captureFrame.current=null
    problem=reason
    if(recorder?.state==='recording'){
      report('saving')
      recorder.stop()
    }else report(reason||'')
    surface?.stream.getTracks().forEach(t=>t.stop())
    mix?.release()
    sound?.getTracks().forEach(t=>t.stop())
  }
  async function start(){
    surface=recordingSurface(v.canvas.current)
    v.captureFrame.current=surface.draw
    if(audio.error)audio.load()
    // Start the encoder with a stationary first frame. On slower devices,
    // starting playback before captureStream can lose the first syllable.
    audio.pause()
    v.seek(0)
    if(audio.readyState<2){
      audio.preload='auto'
      await new Promise((resolve,reject)=>{
        // loadeddata may have already fired when restarting from mid-tour.
        for(const event of ['loadeddata','canplay'])audio.addEventListener(event,resolve,{signal,once:true})
        audio.addEventListener('error',reject,{signal,once:true})
        signal.addEventListener('abort',resolve,{once:true})
      })
    }
    if(signal.aborted)return
    // captureStream has no audio track until the selected language has loaded.
    sound=audio.captureStream()
    const [track]=sound.getAudioTracks()
    if(!track||track.readyState!=='live')return stop(unavailable)
    // A missing effects graph must never block the original recording path.
    try{mix=v.captureSound?.(sound)}catch{}
    surface.stream.addTrack(mix?.track??track)
    recorder=new MediaRecorder(surface.stream,{mimeType,videoBitsPerSecond:5000000,audioBitsPerSecond:128000})
    recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
    recorder.onerror=()=>{problem=failure;stop(failure)}
    recorder.onstop=()=>{
      stop(problem)
      if(problem||!chunks.length)return report(problem||'Record a longer clip to save an MP4.')
      save(chunks,filename)
      report('')
    }
    recorder.start(1000)
    await audio.play()
    if(signal.aborted)return
    audio.addEventListener('pause',()=>stop(),{signal})
    audio.addEventListener('ended',()=>stop(),{signal})
    audio.addEventListener('error',()=>stop(failure),{signal})
    document.addEventListener('visibilitychange',()=>{if(document.hidden)audio.pause()},{signal})
  }
  start().catch(()=>stop(failure))
  return ()=>stop()
}

export function DirectoryDownload({car,lang,v}){
  const t=useText(detailText)
  const current=useRef(null)
  const [status,setStatus]=useState('')
  useLayoutEffect(()=>{
    setStatus('')
    return ()=>{
      const pending=current.current
      current.current=null
      pending?.stop()
    }
  },[car.id,lang])
  function start(){
    const session=current.current={}
    setStatus('recording')
    session.stop=record(v,status, 'AutoSchema3D-'+car.id+'-'+lang+'.mp4',state=>{
      if(session===current.current)setStatus(state)
    })
  }
  const recording=status==='recording',saving=status==='saving'
  const language=t(languages[lang])
  const label=recording?t('Stop recording and save clip'):saving?t('Saving MP4'):t('Record MP4, {language}',{language})
  function choose(){
    if(recording){
      current.current.stop()
      v.audioProps.ref.current.pause()
      return
    }
    const mime=['video/mp4;codecs=avc1,mp4a.40.2','video/mp4'].find(t=>window.MediaRecorder?.isTypeSupported?.(t))
    setStatus(mime&&v.canvas.current?.captureStream&&v.audioProps.ref.current?.captureStream?mime:unavailable)
  }
  const confirm=status.startsWith('video/')
  return <>
    <button type="button" className={'icon download'+(recording?' active':'')} disabled={v.loading||!!v.error||saving}
      aria-label={label} title={label} onClick={choose}>
      {recording?<Square size={16} fill="currentColor"/>:<Video size={19}/>}
      <span>{t(recording?'Stop & save':saving?'Saving':'Record MP4')}</span>
    </button>
    {status&&!saving&&!recording&&<Sheet title={t('Record MP4')} close={()=>setStatus('')}>
      {confirm?<><p>{t('Record the 3D view with {language} narration from the beginning. Controls, captions and labels stay out of the video.',{language})}</p>
        <p>{t('Keep this tab visible. The MP4 downloads when playback ends. Pause or stop early to save a clip.')}</p>
        <button className="primary apply" onClick={start}>{t('Start recording')}</button></>:<p role="alert">{t(status)}</p>}
    </Sheet>}
  </>
}
