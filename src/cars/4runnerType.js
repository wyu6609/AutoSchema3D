// Monoline badges, bent over the actual host surface. No canvas textures.
const strokes={
  T:['0999','4940'],R:['00097998957404','4490'],D:['00096997926000'],
  O:['200207297997927020'],Y:['094499','4440'],A:['00396990','2272'],
  U:['090220709299'],P:['00097997957404'],'4':['790393','7970'],
  N:['00099099'],E:['99090090','0474'],' ':[]
}
export function lettering(word,point,w,h,stroke){
  for(let i=0;i<word.length;i++){
    for(const line of strokes[word[i]]){
      const coords=[]
      for(let j=0;j<line.length;j+=2){
        const x=i-(word.length-1)/2+(Number(line[j])-4.5)/12
        const y=Number(line[j+1])/9-.5
        coords.push(point(x*w,y*h))
      }
      stroke(coords)
    }
  }
}
