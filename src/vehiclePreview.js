// The rail always shows intact bodywork. Keep its URLs independent of the
// low-resolution cutaways used while the large hero artwork decodes.
export function stripPreview(id){
  return {
    src:'./showroom/cards/'+id+'-small.webp',
    onError(e){
      const img=e.currentTarget
      if(img.src.endsWith('-small.webp'))img.src=vehiclePreview(id).src
    }
  }
}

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
