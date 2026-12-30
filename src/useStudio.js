import {retryModuleLoad} from './viewerRecovery.js'
import {forwardLook} from './driverView.js'
import {playbackFile} from './playbackFile.js'
import {models} from './cars/models.js'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createControls } from './interaction.js'
import { home } from './catalog.js'
import { deviceProfile, graphicsSettings } from './renderQuality.js'
import { prepareRav4 } from './prepareRav4.js'
import { automaticTransparency, defaultTransparency } from './animation/transparency.js'
import { advanceDoors, toggleDoors } from './doorControls.js'
import { nextExplodedAmount } from './explodedToggle.js'

// The renderer owns the frame clock. Idle inspections submit no frames.
// Narration is the master clock for both playback and frame-accurate seeks.
export function useStudio(car, film, lang, track, labels, directEngine=false, mobile=false) {
  // Keep film export paths unchanged. The browser and cache worker use the
  // same URL so an older, still-active worker cannot serve a previous mix.
  const audioSource=playbackFile(track.source)
  const captureFrame=useRef(null)
  const canvas=useRef(), audio=useRef(), markers=useRef(), glow=useRef()
  const [restore,setRestore]=useState(0)
  const [progress,setProgress]=useState(3)
  const [status,setStatus]=useState('Starting viewer')
  const [loading,setLoading]=useState('startup'), [error,setError]=useState('')
  const [mode,setMode]=useState('all'), [spin,setSpin]=useState(false)
  const [selected,setSelected]=useState(null), [amount,setAmount]=useState(0)
  const [doorTargets,setDoorTargets]=useState(null)
  const [panels,setPanels]=useState({keys:[]})
  const [xray,setXray]=useState(false)
  const [follow,setFollow]=useState(true)
  // Undefined follows the storyboard. Zero and 75 are valid manual choices.
  const [glass,setGlass]=useState({})
  const glassKey=film?'tour':'inspection'
  const override=glass[glassKey]
  const setTransparency=value=>setGlass(prev=>({...prev,[glassKey]:value}))
  const inspecting=!film && (mode!=='all' || !!selected)
  const [time,setTime]=useState(0), [playing,setPlaying]=useState(false)
  const transparency=override ?? (film ? automaticTransparency(car.id,time) : defaultTransparency)
  const [audioError,setAudioError]=useState(false)
  const ref=useRef({ready:false,mode:'all',amount:0,orbit:home('all'),time:0,queue:Promise.resolve()})
  const s=ref.current
  const [seated,setSeated]=useState(false)
  function sit(enter){
    if(enter&&(!s.ready||s.film||!panels.hasDriver||s.transition))return
    s.look=enter?forwardLook():null
    setSeated(enter)
    paint()
  }
  function select(part){s.selected=part;setSelected(part);paint()}
  function rotate(enable){s.spin=enable;setSpin(enable);paint()}
  function closeDoors(){
    if(!s.doorTargets)return
    s.doors=s.doorTargets=s.doorMoves=null
    setDoorTargets(null)
  }
  function moveDoor(key){
    if(!s.ready||s.film||s.mode!=='all'||s.selected||s.xray||s.amount||s.transition||!panels.keys.length)return
    setDoorTargets(toggleDoors(s,key,performance.now(),s.reducedMotion.matches,panels.keys))
    paint()
  }
  function cutaway(enabled){
    if(enabled)closeDoors()
    s.xray=enabled
    setXray(enabled)
    select(null)
  }
  function toggleXray(){
    // Jump out of isolated trim or suspension views to reveal the whole system.
    const cutawayModes=['all','engine','hybrid','gearbox','blower','boost','drive','frame',
      'battery','transaxle','inverter','rear','front','pack','cut','charging']
    if(!s.xray&&!cutawayModes.includes(s.mode))system('all')
    cutaway(!s.xray)
  }
  function system(name){
    closeDoors()
    cutaway(!!models[car.id] && ['engine','blower','boost','hybrid'].includes(name))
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
    if(next)closeDoors()
    s.transition=null
    s.amount=next
    setAmount(next)
    paint()
  }
  function toggle() {
    closeDoors()
    // The primary action always uses the full endpoints. The RAV4 50% detent
    // remains a manual slider stop for grouped-assembly inspection.
    const to = nextExplodedAmount(s.amount, s.transition)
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
  // Use the initiating tap to unlock narration in mobile browsers. Switching
  // the view later must not reset the src or interrupt this play request.
  function startFilm() {
    const a=audio.current
    if(!s.ready || s.film || !a)return
    if(a.getAttribute('src')!==audioSource)a.src=audioSource
    play()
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
    a.play().catch(e=>{
      if(e.name==='AbortError')return
      setPlaying(false)
      if(e.name!=='NotAllowedError')setAudioError(true)
    })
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
    const trace=s.carId==='camryhybrid'&&s.mode==='pack'&&!s.amount&&!s.selected&&!s.highlight
    const live=(s.xray||trace)&&s.carId!=='rav4'&&!s.film&&!s.reducedMotion.matches
    if(live)s.engineTime=(s.engineTime||0)+dt
    if(s.spin&&!s.look) s.orbit.yaw+=dt*16
    advanceDoors(s,now,s.reducedMotion.matches)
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
    // Move one backdrop with the orbit, using the existing frame clock.
    if(glow.current){
      const angle=(s.orbit.yaw+(s.film?s.time*5:0))*Math.PI/180
      const shift=s.reducedMotion.matches?0:Math.round(Math.sin(angle)*220)/10
      if(shift!==s.lightShift){
        glow.current.style.transform='translateX('+shift+'%)'
        s.lightShift=shift
      }
    }
    s.markers=markers.current
    let transitioning
    try {transitioning=s.viewer.draw(s,dt)} catch(e){fail(e);return}
    captureFrame.current?.()
    if(transitioning||s.spin&&!s.look||s.transition||s.doorMoves||running||live&&!s.look)paint()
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
    s.reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
    s.reducedMotion.addEventListener('change',paint)
    s.controls=createControls(c,s,paint,select,()=>rotate(false))
    let timeout
    function release(){
      s.ready=false
      s.load?.abort()
      clearTimeout(s.timer)
      cancelAnimationFrame(s.raf)
      s.raf=0
      const viewer=s.viewer
      s.viewer=null
      // A model may still be decoding. Dispose it before a replacement
      // renderer starts using this canvas.
      if(viewer)s.queue=s.queue.then(()=>viewer.dispose()).catch(console.error)
    }
    function lost(event){
      event.preventDefault()
      s.lost=true
      release()
      audio.current?.pause()
      setLoading('switch')
      setStatus('Setting up 3D graphics')
      setProgress(3)
      clearTimeout(timeout)
      timeout=setTimeout(()=>fail(Error('Graphics context was not restored')),10000)
    }
    function restored(){
      if(!s.lost)return
      clearTimeout(timeout)
      s.lost=false
      setRestore(n=>n+1)
    }
    c.addEventListener('webglcontextlost',lost)
    c.addEventListener('webglcontextrestored',restored)
    return ()=>{
      clearTimeout(timeout)
      c.removeEventListener('webglcontextlost',lost)
      c.removeEventListener('webglcontextrestored',restored)
      s.reducedMotion.removeEventListener('change',paint)
      observer.disconnect()
      release()
    }
  },[])
  useLayoutEffect(()=>{
    if(s.lost)return
    const load=s.load=new AbortController()
    const {signal}=load
    const warm=s.viewer?.ready(car.id)
    const report=(fraction,stage)=>{
      if(signal.aborted || warm)return
      setProgress(Math.min(99,Math.round(8+fraction*92)))
      if(stage)setStatus(stage)
    }
    s.ready=false
    s.duration=car.duration
    setLoading(warm ? false : s.viewer || restore ? 'switch' : 'startup')
    setProgress(warm?100:3)
    setStatus(s.viewer ? 'Preparing components' : 'Starting viewer')
    setError('')
    s.queue=s.queue.then(async()=>{
      if(signal.aborted)return
      let prepared
      if(!s.viewer){
        // Start mechanical assembly alongside the renderer download and
        // environment setup instead of waiting for the model import.
        const {preset}=graphicsSettings()
        if(car.id==='rav4') prepared=prepareRav4(undefined,{...deviceProfile(preset),signal})
        const {createViewer}=await import('./viewer.js')
        if(signal.aborted)return
        setProgress(7)
        setStatus('Setting up 3D graphics')
        s.viewer=createViewer(canvas.current,preset,paint)
      }
      const available=await s.viewer.load(car.id,report,prepared,signal)
      if(signal.aborted)return
      setPanels(available)
      s.ready=true
      s.markers=markers.current
      s.viewer.draw(s)
      setProgress(100)
      setLoading(false)
    }).catch(e=>{
      if(!signal.aborted&&!retryModuleLoad(e))fail(e)
    })
    return ()=>{load.abort();s.ready=false;audio.current?.pause()}
  },[car,restore])
  // A mode change only switches the camera and controller of the resident car.
  // It never re-enters the vehicle loader or remounts the audio element.
  useLayoutEffect(()=>{
    const a=audio.current
    if(s.look)sit(false)
    const sameCar=s.carId===car.id
    if(!sameCar){
      s.inspection=null
      // Honor a shared chapter link on entry only. Mode and language switches
      // must preserve the current playhead, including paused seeks.
      const start=film && !s.carId ? Number(new URLSearchParams(location.search).get('t')) : 0
      s.time=start>0 && start<car.duration ? start : 0
      setGlass({})
    }else if(film&&!s.film){
      // Keep inspection controls independent of the scripted camera and assembly.
      const {mode,amount,spin,xray,selected,context,transparency,orbit}=s
      advanceDoors(s,performance.now(),true)
      s.inspection={mode,amount,spin,xray,selected,context,transparency,
        doors:s.doors,doorTargets:s.doorTargets,orbit:{...orbit}}
    }else if(s.film&&!film){
      s.time=Math.min(s.duration,a.currentTime)
    }
    if(!film)a.pause()
    s.film=film
    s.carId=car.id
    s.last=0
    s.report=0
    s.transition=null
    setTime(s.time)
    setPlaying(!a.paused)
    if(!film && s.inspection && directEngine===!!(models[car.id]?.part && s.inspection.mode===(car.electric?'hybrid':'engine'))){
      Object.assign(s,s.inspection)
      setDoorTargets(s.doorTargets)
      setMode(s.mode)
      setAmount(s.amount)
      setSpin(s.spin)
      setXray(s.xray)
      setSelected(s.selected)
      paint()
    }else{
      system(directEngine?(car.electric?'hybrid':'engine'):'all')
    }
    if(!film)s.inspection=null
  },[car,film,directEngine])
  useEffect(()=>{
    const a=audio.current
    const resume=!a.paused
    s.lang=lang
    s.labels=track.labels
    setAudioError(false)
    if(a.getAttribute('src')!==audioSource) {
      a.src=audioSource
      if(s.time)a.currentTime=s.time
      if(resume && film)play()
    }
    paint()
  },[track,lang,audioSource])
  // Changing the presentation must not reload the car or restart narration.
  useLayoutEffect(()=>{s.follow=follow;paint()},[follow])
  useLayoutEffect(()=>{
    s.mobile=mobile
    s.context=inspecting
    s.transparency=override
    paint()
  },[inspecting,override,mobile])
  useEffect(paint,[labels,loading])
  const audioProps={
    ref:audio,preload:'none',
    onPlay:()=>{setPlaying(true);paint()},
    onPause:()=>{setPlaying(false);setTime(s.time);paint()},
    onEnded:()=>{s.time=s.duration;setTime(s.duration);paint()},
    onSeeked:paint,
    onError:()=>{if(audio.current?.hasAttribute('src'))setAudioError(true)}
  }
  function repaint(rgb){
    if(!s.ready)return
    s.viewer.repaint(rgb)
    paint()
  }
  return {canvas,audioProps,repaint,captureFrame,markers,glow,loading:!!loading,switching:loading==='switch',progress,status,error,mode,spin,selected,amount,time,playing,audioError,
    inspectionMode:s.inspection?.mode,follow,toggleFollow:()=>setFollow(on=>!on),inspecting,transparency,setTransparency,automatic:override===undefined,
    seated,sit,panels,doorTargets,moveDoor,xray,toggleXray,select,rotate,system,spread,toggle,seek,startFilm,play,zoom:factor=>s.controls.zoom(factor),reset:()=>{if(!s.look)closeDoors();s.controls.reset()}}
}
