// ItsDiyor's Camry has separate door skins and continuous side frames.
// Keep the connected surfaces intact, including the window surrounds.
export function camrySections(finishes){
  Object.assign(finishes[0],{metal:.35,rough:.35})
  // The lamp lenses share a UV atlas with the bulbs. The windshield uses
  // that same source material but needs the project's clear glazing finish.
  Object.assign(finishes[3],{metal:.18,rough:.18})
  finishes[5]={color:[.035,.039,.045,1],metal:.41,rough:.23}
  // The US XLE V6 has a panoramic roof over the front and rear seats.
  // https://engage.toyota.com/static/sourcebooks/2020_camry_en_SourceBook.pdf
  finishes[6]={color:[.012,.018,.025,.86],metal:.34,rough:.14,alpha:'BLEND'}
  return ({x,y,z,dx,dy,dz,mat,key})=>{
    const w=Math.abs(z),side=z>0?'L':'R'
    if(mat===2){
      if(x<-1.6)return ['head'+side,3]
      if(x>2.3&&y<.6)return ['bumper',3]
      if(x>1.8&&y<1.05){
        if(y<.8)return [] // LE decal
        return [w<.58?'lid':'tail'+side,3]
      }
      if(x>1.32)return ['backlight',mat]
      if(x<-.48||dz>1)return ['windshield',mat]
      return [x<.32?'panefront'+side:'panerear'+side,mat]
    }
    if(key==='roof'&&dx>1.6&&dz>1)return mat===4?['sunroof',6]:[]
    if(mat===4){
      if(dx>1.9||Math.abs(x)<1.6&&(y<.25||y<.31&&dx<.1))return ['shell',mat]
      if(x< -1.01){
        if(y>.752&&w<.72)return ['hood',mat]
        return [x< -1.63?'nose':'fender'+side,mat]
      }
      if(x>1.32){
        if(x>=1.98&&y>.655&&w<.634&&dx<.6&&dz<1.35&&!(w>.56&&y<.8))return ['lid',mat]
        return [x>1.7&&y<.8?'bumper':'shell',mat]
      }
      if(key==='lid'||y<.33&&dx>1.5)return ['shell',mat]
      return [key,mat]
    }
    // Omit the donor's flat ground shield, duplicate cabin and running gear.
    if(!key||dx>4||y<.295&&w<.65)return []
    if((dx>2&&y<1.01)||(Math.abs(x)<1&&dz>1.5&&y<.86))return []
    // The source LE has a single outlet on the right. The two XLE
    // exhausts are part of the live underbody instead.
    if(x>1.8&&z<-.28&&z>-.72&&y<.367&&dz<.32&&dy<.125)return []
    if(x< -1.69&&y>.61&&w>.415)return ['head'+side,mat]
    if(x< -1.73&&y<.61&&key.startsWith('head'))return ['nose',mat]
    if(Math.abs(x)<1.25&&y<.56)return ['shell',mat]
    if(x<-.47&&x>-.88&&dx>.56&&w<.69&&y>1.06)return ['windshield',mat]
    if(x<-.74&&x>-.92&&y<.94&&w<.73)return ['shell',mat]
    if(x< -2.04&&y>.255&&y<.57&&dz>.8&&dy<.06)return ['nose',5]
    if(x>1.8&&y>.79&&y<1.06){
      // The LE lamp housings bridge the deck seam behind both lenses.
      if((x<2.23||dz>.39)&&w<.6&&w>.29)return []
      return [w<.58?'lid':'tail'+side,mat]
    }
    if(x>1.35&&y>1.06)return ['backlight',mat]
    if(x>1.8&&y<.69)return ['bumper',mat]
    if(dx>1.9||key==='lid'&&w>.64)return ['shell',mat]
    if(Math.abs(x)<1.25&&w<.696&&y<.94)return []
    if(y>1.29&&w>.59&&x>-.25&&x<1.24)return [x<.31?'front'+side:'rear'+side,mat]
    return [key,mat]
  }
}
