// Some Windows encoders advertise AAC, then reject it in the first frame.
// Test the actual output size, frame rate, track count and bitrates, without
// moving the user's playhead or mixing a second soundtrack into the clip.
const choices=[
  ['avc1,mp4a.40.2','H.264 + AAC'],
  ['avc1,opus','H.264 + Opus'],
  ['vp9,opus','VP9 + Opus']
]
export function mp4Options(mimeType){
  return {mimeType,videoBitsPerSecond:5000000,audioBitsPerSecond:128000}
}

export function probeEncoder(stream,draw,mimeType,signal){
  return new Promise(resolve=>{
    let recorder,frames,finish,watchdog,bytes=0,finished=false
    function done(success){
      if(finished)return
      finished=true
      clearInterval(frames)
      clearTimeout(finish)
      clearTimeout(watchdog)
      signal.removeEventListener('abort',cancel)
      try{if(recorder?.state==='recording')recorder.stop()}catch{}
      resolve(success)
    }
    const cancel=()=>done(false)
    if(signal.aborted)return cancel()
    signal.addEventListener('abort',cancel,{once:true})
    try{
      recorder=new MediaRecorder(stream,mp4Options(mimeType))
      recorder.ondataavailable=e=>{bytes+=e.data.size}
      recorder.onerror=cancel
      recorder.onstop=()=>done(bytes>0)
      recorder.start()
      frames=setInterval(draw,34)
      finish=setTimeout(()=>{
        try{if(recorder.state==='recording')recorder.stop()}catch{cancel()}
      },550)
      watchdog=setTimeout(cancel,3500)
    }catch{cancel()}
  })
}

export async function checkMp4(surface,signal){
  const stream=surface.stream
  let context
  try{
    context=new AudioContext()
    const silent=context.createMediaStreamDestination()
    const source=context.createConstantSource()
    source.offset.value=0
    source.connect(silent)
    source.start()
    stream.addTrack(silent.stream.getAudioTracks()[0])
    for(const [codecs,label] of choices){
      if(signal.aborted)return
      const mimeType='video/mp4;codecs='+codecs
      if(MediaRecorder.isTypeSupported(mimeType)&&await probeEncoder(stream,surface.draw,mimeType,signal)){
        return {mimeType,label}
      }
    }
  }finally{
    stream.getTracks().forEach(track=>track.stop())
    context?.close().catch(()=>{})
  }
}
