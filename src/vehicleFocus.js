// The link still opens a normal viewer document. Only the visual handoff
// spans the navigation, so Back, sharing and direct links stay independent.
const ease='cubic-bezier(.22,.74,.24,1)'

export function resetFocus(intro){
  intro.hidden=true
  if(!intro.classList.contains('departing'))return
  intro.classList.remove('launchFocus','departing')
  const art=intro.querySelector('.launchArt')
  for(const animation of art.getAnimations({subtree:true}))animation.cancel()
  art.querySelector('.fromCard')?.remove()
  art.querySelector('img').removeAttribute('src')
  document.querySelector('[data-launch-source]')?.removeAttribute('data-launch-source')
  document.getElementById('root').inert=false
}

export function focusVehicle(intro,source,id,href){
  const start=source.getBoundingClientRect()
  const art=intro.querySelector('.launchArt')
  const image=art.querySelector('img')
  image.src='./showroom/hero/'+id+'.webp'
  intro.classList.add('launchFocus','departing')
  intro.hidden=false
  document.getElementById('root').inert=true
  const fromCard=source.closest('.cardImage')
  const original=fromCard||source.closest('.displayArt')
  original.dataset.launchSource=''
  const target=art.getBoundingClientRect()
  const dx=start.left+start.width/2-target.left-target.width/2
  const dy=start.top+start.height/2-target.top-target.height/2
  const duration=fromCard?620:520
  if(fromCard){
    const exterior=source.cloneNode()
    exterior.className='fromCard'
    exterior.loading='eager'
    art.append(exterior)
    exterior.animate([{opacity:1,offset:.32},{opacity:0}],{duration,fill:'forwards'})
  }
  // Move the artwork from its actual on-screen rectangle. Transform only
  // the picture, leaving the independent studio wash fixed in the viewport.
  const motion=art.animate([
    {transform:`translate(${dx}px,calc(-4vh + ${dy}px)) scale(${start.width/target.width})`},
    {transform:'translateY(-4vh) scale(1)'}
  ],{duration,easing:ease,fill:'both'})
  const go=()=>{
    if(intro.classList.contains('departing'))location.assign(href)
  }
  motion.finished.then(go,()=>{})
}

// Synchronize the reveal to the real first WebGL draw. The canvas can be
// off-center because the controls take different space in portrait and film.
export function revealVehicle(intro,complete){
  const art=intro.querySelector('.launchArt')
  const canvas=document.querySelector('.viewport canvas')
  const start=art.getBoundingClientRect(),end=canvas.getBoundingClientRect()
  const x=start.left+start.width/2-end.left-end.width/2
  const y=start.top+start.height/2-end.top-end.height/2
  // The first camera frames by height on desktop and by width on phones.
  // Match that footprint before settling, without changing the user's orbit.
  const film=canvas.closest('.film')
  const width=Math.min(end.width*.82,end.height*(film?1.22:1.55))
  const zoom=Math.min(2.2,Math.max(1.04,.97*start.width/width))
  const duration=840
  const animation=(el,frames,options={})=>el.animate(frames,{duration,fill:'both',easing:'ease-in-out',...options})
  const panel=intro.querySelector('.loadPanel')
  const settle=animation(canvas,[
    {transform:`translate(${x}px,${y}px) scale(${zoom})`,filter:'blur(7px)',offset:.22},
    {transform:`translate(${x*.95}px,${y*.95}px) scale(${zoom*.975})`,filter:'blur(0)',offset:.43,easing:ease},
    {transform:'none',filter:'blur(0)'}
  ],{easing:'linear'})
  const motions=[
    settle,
    animation(intro,[{opacity:1,offset:.15},{opacity:0,offset:.6}]),
    animation(art,[
      {transform:'translateY(-4vh) scale(1)',filter:'blur(0)',opacity:1},
      {transform:'translateY(-4vh) scale(1.025)',filter:'blur(1px)',opacity:1,offset:.2},
      {transform:'translateY(-4vh) scale(1.015)',filter:'blur(10px)',opacity:0,offset:.49}
    ],{easing:'linear'}),
    animation(panel,[{opacity:getComputedStyle(panel).opacity},{opacity:0}],{duration:140}),
  ]
  for(const control of document.querySelectorAll('main > header,.identity,.dock,.orbit,.tray,.markers')){
    motions.push(animation(control,[{opacity:0,offset:.46},{opacity:1}]))
  }
  let done=false
  function finish(){
    if(done)return
    done=true
    clearTimeout(timeout)
    for(const motion of motions)motion.cancel()
    intro.remove()
    complete()
  }
  const timeout=setTimeout(finish,duration+250)
  settle.finished.then(finish,()=>{})
  return ()=>{
    done=true
    clearTimeout(timeout)
    for(const motion of motions)motion.cancel()
  }
}
