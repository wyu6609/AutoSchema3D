export function regions(g){
 const idx=g.index.array, n=g.attributes.position.count, link=new Uint32Array(n)
 for(let i=0;i<n;i++)link[i]=i
 function find(i){while(link[i]!==i){link[i]=link[link[i]];i=link[i]}return i}
 for(let i=0;i<idx.length;i+=3){
   const j=find(idx[i]); link[find(idx[i+1])]=j;link[find(idx[i+2])]=j
 }
 const parts=new Map()
 for(let i=0;i<idx.length;i++){
   const j=find(idx[i])
   if(!parts.has(j))parts.set(j,[])
   parts.get(j).push(idx[i])
 }
 return [...parts.values()].sort((a,b)=>b.length-a.length)
}
