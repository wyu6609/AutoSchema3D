// Only the first device open on this page needs a cold start.
const initialized=new WeakSet()

// Audio is optional. Only a direct gesture may create or resume the context.
export function pickerFeedback(host){
  let context,voice,armed=false,sound=true,last=-Infinity
  let connecting=false,pending=false
  function close(ctx){
    connecting=pending=false
    if(!ctx)return
    ctx.onstatechange=null
    try{ctx.close().catch(()=>{})}catch{}
  }
  function open(Audio,unmuting){
    if(initialized.has(host)||typeof Audio.prototype?.setSinkId!=='function')return new Audio()
    initialized.add(host)
    // An explicit unmute can open the device directly. During a first swipe,
    // attach the default output asynchronously to keep the gesture responsive.
    if(unmuting)return new Audio()
    let ctx
    try{
      ctx=new Audio({sinkId:{type:'none'}})
      if(ctx.sinkId?.type==='none'){
        // A device change can briefly suspend audio. Play at most the most
        // recent detent when it becomes audible, never a backlog of clicks.
        const connected=()=>{
          if(context!==ctx||ctx.state!=='running'||ctx.sinkId?.type==='none')return
          connecting=false
          ctx.onstatechange=null
          const now=host.performance.now()
          if(pending&&sound&&now-last<90){
            last=now
            play()
          }
          pending=false
        }
        connecting=true
        ctx.onstatechange=connected
        ctx.setSinkId('').then(connected,()=>{
          if(context!==ctx)return
          close(ctx)
          context=null // Retry normally on the next gesture.
        })
      }
      return ctx
    }catch{
      close(ctx)
      return new Audio()
    }
  }
  function prime(unmuting=false){
    armed=true
    if((!sound&&!unmuting)||context?.state==='running')return
    try{
      const Audio=host.AudioContext||host.webkitAudioContext
      if(!Audio)return
      context??=open(Audio,unmuting)
      if(context.state!=='running')context.resume().catch(()=>{})
    }catch{}
  }
  function stop(){
    if(!voice)return
    const {osc,gain}=voice
    voice=null
    osc.onended=null
    try{osc.stop()}catch{}
    osc.disconnect()
    gain.disconnect()
  }
  function play(){
    try{tick()}catch{stop()}
  }
  function tick(){
    stop()
    const osc=context.createOscillator(),gain=context.createGain()
    voice={osc,gain}
    const t=context.currentTime
    osc.type='sine'
    osc.frequency.setValueAtTime(1200,t)
    osc.frequency.exponentialRampToValueAtTime(300,t+.012)
    gain.gain.setValueAtTime(0,t)
    gain.gain.linearRampToValueAtTime(.04,t+.001)
    gain.gain.exponentialRampToValueAtTime(.0001,t+.013)
    osc.connect(gain)
    gain.connect(context.destination)
    osc.onended=()=>{
      osc.disconnect()
      gain.disconnect()
      if(voice?.osc===osc)voice=null
    }
    osc.start(t)
    osc.stop(t+.014)
  }
  return {prime,
    setSound(on){
      sound=on
      if(!sound){pending=false;stop()}
    },
    detent(){
      if(!armed)return
      const now=host.performance.now()
      if(now-last<50)return
      last=now
      const nav=host.navigator
      try{
        if(typeof nav.vibrate==='function'&&nav.userActivation?.hasBeenActive!==false)nav.vibrate(8)
      }catch{}
      if(!sound||!context)return
      pending=connecting
      if(!pending&&context.state==='running')play()
    },
    destroy(){
      armed=false
      stop()
      close(context)
      context=null
    }
  }
}
