export function vehiclePreview(id,front=false){
  return {
    src:front?'./showroom/hero/'+id+'-small.webp':'./showroom/cards/'+id+'.webp',
    onError(e){
      const img=e.currentTarget
      if(img.src.includes('/hero/'))img.src='./showroom/cards/'+id+'.webp'
      else if(img.src.includes('/cards/'))img.src='./thumbs/'+id+'-all.webp'
    }
  }
}
