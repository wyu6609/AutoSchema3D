// ItsDiyor E210 sedan. Classify connected components before simplification
// so the fixed quarter panels never get sliced along the door boundaries.
export function corollaSections(finishes){
  Object.assign(finishes[0],{metal:.27,rough:.38})
  Object.assign(finishes[3],{metal:.24,rough:.33})
  return ({x,y,z,dx,dy,dz,mat,key})=>{
    const side=z>0?'L':'R',w=Math.abs(z)
    // The lamp atlas doubles as glass. Keep the original lamp UVs but
    // give the passenger compartment clear, independently selectable glass.
    if(mat===1||mat===2){
      if(x< -1.52)return [y>.54?'head'+side:'nose',2]
      if(x>1.87)return [y<.64?'bumper':w<.57?'lid':'tail'+side,2]
      if(y>1.37)return ['sunroof',1]
      if(x>1.24)return ['backlight',1]
      if(x<-.65&&w<.65||dz>1)return ['windshield',1]
      if(w>.82)return ['mirror'+side,2]
      return [x<.26?'panefront'+side:'panerear'+side,1]
    }
    if(mat===4){
      if(dx>2)return ['shell',mat]
      return key?[key,mat]:[]
    }
    // Discard the flat undertray, wheel discs and simplified donor cabin.
    if(dx>4||!key||y<.29&&w<.62&&Math.abs(x)<1.8)return []
    if(y<.32&&dx>1.25)return ['shell',mat]
    if(x>1.78&&y>.73&&y<1.01&&dz>1.35)return []
    if(x>1.78&&y>.73&&y<1.01)return [w<.57?'lid':'tail'+side,mat]
    if(x< -1.55&&w>.32&&y>.6)return ['head'+side,mat]
    if(y>1.06&&x>1.3)return ['backlight',mat]
    if(dx>1.9)return ['shell',mat]
    if(Math.abs(x)<1.2&&w<.59&&y<.9)return []
    if(y>1.23&&w>.56&&x>-.3&&x<1.2)return [x<.26?'front'+side:'rear'+side,mat]
    return [key,mat]
  }
}
