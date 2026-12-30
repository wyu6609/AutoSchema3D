// Meter compressed network bytes before decompressing. Content-Length may
// be unavailable (chunked response) or refer to an extra HTTP encoding.
export function panelStream(response,report){
  const size=Number(response.headers.get('Content-Length'))
  const total=size>0&&!response.headers.get('Content-Encoding')?size:0
  if(!report||typeof TransformStream==='undefined')return response.body
  let received=0,last=-1
  return response.body.pipeThrough(new TransformStream({
    transform(chunk,controller){
      received+=chunk.byteLength
      const step=total?Math.floor(100*received/total):Math.floor(received/100000)
      if(step!==last){
        report(received,total)
        last=step
      }
      controller.enqueue(chunk)
    },
  }))
}

export async function unpackPanels(response,report){
  const stream=panelStream(response,report).pipeThrough(new DecompressionStream('gzip'))
  return new Response(stream).arrayBuffer()
}
