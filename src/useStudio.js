import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createControls } from './interaction.js'
import { home } from './catalog.js'
import { graphicsSettings } from './renderQuality.js'

// The renderer owns the frame clock. Idle inspections submit no frames.
// Narration is the master clock for both playback and frame-accurate seeks.
export function useStudio(car, film, lang, track, labels) {
  const canvas=useRef(), audio=useRef(), markers=useRef()
  const [progress,setProgress]=useState(3)
  const [loading,setLoading]=useState(true), [error,setError]=useState('')
  const [mode,setMode]=useState('all'), [spin,setSpin]=useState(false)
  const [selected,setSelected]=useState(null), [amount,setAmount]=useState(0)
  const [time,setTime]=useState(0), [playing,setPlaying]=useState(false)
  const [audioError,setAudioError]=useState(false)
  const ref=useRef({ready:false,mode:'all',amount:0,orbit:home('all'),time:0,queue:Promise.resolve()})
  const s=ref.current
  function select(part){s.selected=part;setSelected(part);paint()}
  function rotate(enable){s.spin=enable;setSpin(enable);paint()}
  function system(name){
    s.mode=name
    s.orbit=home(name,s.film)
    setMode(name)
    s.transition=null
    spread(0)
    select(null)
    rotate(false)
    paint()
  }
  function spread(next) {
    s.transition=null
    s.amount=next
    setAmount(next)
    paint()
  }
  function toggle() {
    const to=s.amount>.005&&!s.transition || s.transition?.to===1 ? 0:1
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) return spread(to)
    s.transition={from:s.amount,to,start:performance.now()}
    paint()
  }
  function seek(t) {
    t=Math.max(0,Math.min(car.duration,t))
    s.time=t
    audio.current.currentTime=t
    setTime(t)
    paint()
  }
  function play() {
    const a=audio.current
    if(!a.paused)return a.pause()
    if(s.time>=car.duration-.05)seek(0)
    if(a.error) {
      a.load()
      a.currentTime=s.time
      setAudioError(false)
    }
    a.play().catch(e=>{if(e.name!=='AbortError')setAudioError(true)})
  }
  function paint(){
    if(s.ready && !s.raf)s.raf=requestAnimationFrame(frame)
  }
  function frame(now) {
    s.raf=0
    if(!s.ready)return
    const gap=(now-s.last)/1000
    const dt=gap>0 && gap<.4?gap:0
    s.last=now
    if(s.spin) s.orbit.yaw+=dt*16
    if(s.transition) {
      const {start,from,to}=s.transition
      const k=Math.min(1,Math.max(0,(now-start)/970))
      s.amount=from+(to-from)*k*k*(3-2*k)
      // Only the displayed percentage needs a React render.
      setAmount(Math.round(s.amount*100)/100)
      if(k===1)s.transition=null
    }
    const running=s.film && !audio.current.paused
    if(running) {
      s.time=Math.min(s.duration,audio.current.currentTime)
      if(!s.report || now-s.report>=50) {setTime(s.time);s.report=now}
    }
    s.markers=markers.current
    try {s.viewer.draw(s,dt)} catch(e){fail(e);return}
    if(s.spin||s.transition||running)paint()
    else if(dt) {
      // Recover full idle resolution after an orbit or drag.
      clearTimeout(s.timer)
      s.timer=setTimeout(()=>{if(!s.raf&&s.ready){s.last=0;paint()}},420)
    }
  }
  function fail(err) {
    console.error(err)
    s.ready=false
    audio.current?.pause()
    setError('The 3D view could not load. Check your connection and WebGL support.')
    setLoading(false)
  }
  useEffect(()=>{
    const c=canvas.current
    const observer=new ResizeObserver(paint)
    observer.observe(c)
    s.controls=createControls(c,s,paint,select,()=>rotate(false))
    c.addEventListener('webglcontextlost',e=>{e.preventDefault();fail(Error('Graphics context lost'))})
    c.addEventListener('webglcontextrestored',()=>location.reload())
    return ()=>{observer.disconnect();cancelAnimationFrame(s.raf);clearTimeout(s.timer)}
  },[])
  useLayoutEffect(()=>{
    let cancelled=false
    const warm=s.viewer?.ready(car.id)
    const report=fraction=>{
      if(!cancelled)setProgress(Math.min(99,Math.round(8+fraction*92)))
    }
    s.ready=false
    s.film=film
    s.duration=car.duration
    s.time=0
    setTime(0)
    setPlaying(false)
    setLoading(!warm)
    setProgress(warm?100:3)
    setError('')
    system('all')
    s.queue=s.queue.then(async()=>{
      if(cancelled)return
      if(!s.viewer){
        const {createViewer}=await import('./viewer.js')
        if(cancelled)return
        setProgress(7)
        s.viewer=createViewer(canvas.current,graphicsSettings().preset)
      }
      await s.viewer.load(car.id,report)
      if(cancelled)return
      s.ready=true
      s.markers=markers.current
      s.viewer.draw(s)
      setProgress(100)
      setLoading(false)
      s.viewer.preload()
    }).catch(e=>{if(!cancelled)fail(e)})
    return ()=>{cancelled=true;s.ready=false;audio.current?.pause()}
  },[car,film])
  useEffect(()=>{
    const a=audio.current
    const resume=!a.paused
    s.lang=lang
    s.labels=track.labels
    select(null)
    setAudioError(false)
    if(!film){a.muted=false;a.removeAttribute('src');a.load();return}
    a.src=track.source
    a.currentTime=s.time
    if(resume)a.play().catch(e=>{if(e.name!=='AbortError')setAudioError(true)})
    paint()
  },[film,track,lang])
  useEffect(paint,[labels])
  const audioProps={
    ref:audio,preload:'metadata',
    onPlay:()=>{setPlaying(true);paint()},
    onPause:()=>{setPlaying(false);setTime(s.time);paint()},
    onEnded:()=>{s.time=s.duration;setTime(s.duration);paint()},
    onSeeked:paint,
    onError:()=>{if(audio.current?.hasAttribute('src'))setAudioError(true)}
  }
  return {canvas,audioProps,markers,loading,progress,error,mode,spin,selected,amount,time,playing,audioError,
    select,rotate,system,spread,toggle,seek,play,zoom:factor=>s.controls.zoom(factor),reset:()=>s.controls.reset()}
}
