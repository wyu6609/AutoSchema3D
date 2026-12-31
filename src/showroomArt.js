import atlas from './showroomAtlas.json'
import {cars} from './catalog.js'
import {slides} from './showroom.js'
import {vehiclePreview} from './vehiclePreview.js'
import alignment from './revealAlignment.json'

const tiles=new Map(atlas.ids.map((id,i)=>[id,i*2]))
export function tileStyle(id,strip){
  if(!tiles.has(id))return null
  const tile=tiles.get(id)+(strip?1:0)
  const {columns,rows}=atlas
  return {
    backgroundSize:columns*100+'% '+rows*100+'%',
    backgroundPosition:(tile%columns)*100/(columns-1)+'% '+Math.floor(tile/columns)*100/(rows-1)+'%',
  }
}

export async function decodePreview(event,ready,allowDetached=false){
  const img=event.currentTarget,url=img.src
  try{await img.decode()}catch{if(!img.naturalWidth)return}
  if((allowDetached||img.isConnected)&&img.src===url)ready(url)
}

// Keep three visible slots and up to seven recently loaded pairs. Retaining
// decoded offscreen pairs avoids rebuilding them on short direction reversals.
export function artworkWindow(track,placeholder,t){
  const pages=new Map()
  let sheet,active,settled,warm,prewarmTimer
  function preview(item){
    const {art,id}=item
    if(item.art.dataset.pair&&!item.failed)return
    let el
    if(sheet&&tiles.has(id)&&!item.failed){
      el=document.createElement('div')
      el.className='pairPreview'
      el.setAttribute('aria-hidden','true')
      for(const strip of [false,true]){
        const tile=document.createElement('div')
        tile.className='quickPreview'+(strip?' previewExterior':'')
        Object.assign(tile.style,tileStyle(id,strip),{backgroundImage:'url("'+sheet.src+'")'})
        el.append(tile)
      }
    }else{
      el=placeholder.cloneNode(true)
      el.lastElementChild.textContent=t(item.failed?'Preview unavailable for {name}':'Loading {name}',{name:cars[id].name})
    }
    item.preview?.remove()
    item.preview=el
    art.prepend(el)
  }
  function page(at){
    if(pages.has(at))return pages.get(at)
    const {id}=slides[at]
    const node=document.createElement('div'),art=document.createElement('div')
    node.className='carPage'
    art.className='displayArt'
    art.dataset.car=id
    node.append(art)
    const item={node,art,id}
    pages.set(at,item)
    preview(item)
    return item
  }
  function pair(item){
    if(item.full?.dataset.ready==='hero'&&item.exterior?.dataset.ready){
      item.art.dataset.pair='ready'
      item.status?.remove()
      item.preview?.remove();item.preview=null
      if(item.id===slides[active]?.id)scheduleNeighbors()
    }else if((item.exteriorFailed&&item.full?.dataset.ready)||item.full?.dataset.ready==='fallback'||item.failed){
      if(item.full?.dataset.ready){item.preview?.remove();item.preview=null}
      item.art.dataset.pair='unavailable'
      if(!item.status){
        item.status=document.createElement('p')
        item.status.className='revealUnavailable'
        item.art.append(item.status)
      }
      item.status.textContent=t(item.exteriorFailed?'Exterior preview unavailable':'Cutaway preview unavailable')
    }
  }
  function scheduleNeighbors(){
    clearTimeout(prewarmTimer)
    if(navigator.connection?.saveData)return
    const index=active
    prewarmTimer=setTimeout(()=>{
      if(active!==index)return
      warm=index
      load(index-1,true);load(index+1,true);prune()
    },80)
  }
  function exterior(item){
    if(item.exterior){
      if(item.id===slides[active]?.id)item.exterior.fetchPriority='high'
      return
    }
    const img=new Image(),layer=document.createElement('div')
    item.exterior=img
    layer.className='revealExterior'
    img.alt=''
    img.decoding='async'
    img.fetchPriority=item.id===slides[active]?.id?'high':'low'
    const [w,h,x,y]=alignment[item.id]||[100,112.5,0,-6.25]
    Object.assign(img.style,{width:w+'%',height:h+'%',left:x+'%',top:y+'%'})
    layer.append(img)
    item.art.append(layer)
    img.onload=e=>decodePreview(e,()=>{
      if(![...pages.values()].includes(item))return
      img.dataset.ready='true'
      pair(item)
    },true)
    img.onerror=()=>{item.exteriorFailed=true;pair(item)}
    img.src='./showroom/exterior/'+item.id+'.webp'
  }
  function load(at,full){
    if(!slides[at])return
    const item=page(at),{id,art}=item,key=full?'full':'draft'
    if(full)exterior(item)
    if(item.full?.dataset.ready)return
    if(item[key]){
      if(at===active)item[key].fetchPriority='high'
      return
    }
    const img=full?new Image(1600,800):new Image()
    item[key]=img
    img.className=full?'cutaway':'draftCutaway'
    img.alt=full?t('{name} engineering cutaway',{name:cars[id].name}):''
    img.decoding='async'
    img.fetchPriority=at===active?'high':'low'
    img.onload=e=>decodePreview(e,url=>{
      if(pages.get(at)!==item||item[key]!==img)return
      if(full){
        item.draft?.remove()
        item.draft=null
        img.dataset.ready=url.includes('/hero/')?'hero':'fallback'
        pair(item)
      }else img.dataset.ready='ready'
    },true)
    img.onerror=()=>{
      if(pages.get(at)!==item)return
      if(full&&img.src.includes('/hero/')){
        img.alt=cars[id].name
        img.src=vehiclePreview(id,true).src
      }else{
        img.remove()
        if(full){item.failed=true;pair(item);preview(item)}
      }
    }
    art.prepend(img)
    img.src='./showroom/hero/'+id+(full?'':'-small')+'.webp'
  }
  function prune(){
    for(const [at,item] of pages){
      if(Math.abs(at-active)<=1)continue
      item.node.remove()
      const keep=pages.size<=7
      if(!keep||(!item.full&&!item.draft)){
        pages.delete(at)
        for(const img of [item.full,item.draft,item.exterior]){
          if(img&&!img.dataset.ready){img.onload=null;img.onerror=null;img.removeAttribute('src')}
        }
      }
    }
  }
  return {
    show(index){
      active=index
      prune()
      for(let at=Math.max(0,index-1);at<=Math.min(slides.length-1,index+1);at++){
        const {node,art}=page(at),offset=at-index
        node.style.transform='translateX('+offset*100+'%)'
        node.dataset.offset=offset
        if(offset)art.setAttribute('aria-hidden','true')
        else art.removeAttribute('aria-hidden')
        if(!node.parentNode)track.append(node)
      }
      // Start the visible pair and both reversal neighbors during movement.
      // Existing sharp nodes are reused; requests remain confined to this window.
      load(index,true)
      clearTimeout(prewarmTimer)
      if(pages.get(index)?.art.dataset.pair==='ready')scheduleNeighbors()
      prune()
    },
    setSheet(image){
      if(!image)return
      sheet=image
      for(const item of pages.values())preview(item)
    },
    focus(index){
      settled=index
      load(index,true)
      // Both full-resolution layers share one readiness boundary; no single-side draft.
      prune()
    },
    neighbors(index){
      warm=index
      load(index-1,true)
      load(index+1,true)
      prune()
    },
    destroy(){
      clearTimeout(prewarmTimer)
      track.replaceChildren()
      pages.clear()
    }
  }
}
