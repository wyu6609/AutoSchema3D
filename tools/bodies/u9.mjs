// The GLB uses the same carbon, glass and paint across different panels.
// Classify connected pieces within each named kit, before simplification.
export function u9Section({mesh,x,y,z,dx,dy,dz}){
  const side=z>0?'L':'R',w=Math.abs(z),low=y-dy/2,top=y+dy/2
  const extent=w+dz/2,inner=w-dz/2,fore=x-dx/2
  if(mesh===31)return // scene origin helper
  if(mesh===32||mesh===29)return 'hood'
  if(mesh>=33&&mesh<=39){
    if(mesh===35||w>1||x<-.51&&low>.77&&inner>.85)return 'mirror'+side
    if(mesh===36)return 'panefront'+side
    return 'front'+side
  }
  // The interior kit includes door cards, seat hardware and dashboard trim.
  // The orange belt guides share their paint with the outer door skin.
  if(mesh>=18&&mesh<=21){
    if(low>1.01||x>.355&&inner>.53&&y>.96)return 'cabin'
    if(mesh===18)return w>.65?'front'+side:w>.09?'seat'+side:'dash'
    if(mesh===19)return w>.65?'front'+side:'dash'
    if(inner>.55&&fore>-.86&&x+dx/2<.43&&y>.29&&top<.97)return 'front'+side
    if(w>.10&&fore>-.38&&x>-.18&&extent<.63&&x+dx/2<.46)return 'seat'+side
    if(mesh===20&&extent>.61)return 'shell'
    if(top>1.18||dx>1.62||fore>.435||top<.32||x>.35)return 'cabin'
    if(x<-.285&&x>-.52&&z>.13&&inner>.12&&extent<.60&&y>.65&&dx<.27)return 'steering'
    if(x<-.29||w<.12&&y<.77)return 'dash'
    return 'cabin'
  }
  if(mesh===24||mesh===25)return 'head'+side
  if(mesh>=22&&mesh<=30){
    if((mesh===22&&x< -2.18&&dz>.82)||mesh===23||mesh===26||mesh===30)return 'nose'
    return x< -1.8&&y<.52?'nose':'fender'+side
  }
  if(mesh===11){
    if(low>.88&&fore>1.8&&extent<.70)return 'lid'
    return y<.665&&x>1.66?'bumper':'shell'
  }
  if(mesh===12||mesh===16){
    if(fore>1.51&&(top>1.22||low>1.05))return 'wing'
    if(fore>.74&&low>.9&&extent<.69)return 'lid'
    if(x>1.85&&y<.55)return 'diffuser'
    if(x>1.85&&y<.78)return 'bumper'
    if(x<.49&&top>1.12)return 'roof'
    return 'shell'
  }
  if(mesh===14&&x<0)return dz>1?'windshield':'quarter'+side
  if(mesh===15)return 'bumper'
  if(mesh===13||mesh===14){
    if(y>1.2)return 'roof'
    if(low>.93)return 'lid'
    if(y<.6)return 'diffuser'
    return 'tail'+side
  }
  return 'shell'
}
