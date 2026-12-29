// The showroom strip and viewer picker share a small version of the
// exterior artwork on the Vehicles cards. Neither uses a WebGL render.
export function vehiclePreview(id,large=false){
  const full='./showroom/exterior/'+id+'.webp'
  return {
    src:large?full:'./showroom/strip/'+id+'.webp',
    onError(e){
      const img=e.currentTarget
      if(large||img.src.includes('/exterior/'))img.style.visibility='hidden'
      else img.src=full
    }
  }
}
