import {Z,circle} from '../cars/castings.js'

// Six opposed pistons and two annuli separated by a pillar-fin air gap.
// Only the 380 mm friction diameter and piston count are published.
export function ultimateFrontBrake({item,low},{x,z,radius:y,brake:R,sign},s,label){
  const pt=(a,b,c)=>[x+a,y+b,s*(z+c)]
  const hub=pt(0,0,0),red=0xb61b25,carbon=0x252329,iron=0x52565b,silver=0x999ea3
  const rotor=item(label+'380 mm pillar-fin ventilated rotor','brakes',[sign*.176,.013,s*.794],{pivot:hub,dir:Z})
  const n=low?32:56
  rotor.disk(iron,hub,Z,.093,.043,n)
  rotor.disk(carbon,pt(0,0,.023),Z,.101,.008,n)
  for(const k of [-1,1]){
    rotor.lathe(silver,pt(0,0,k*.012),Z,[[.097,-.004],[R-.002,-.004],[R,-.002],[R,.003],[R-.001,.004],[.097,.004],[.097,-.004]],n)
  }
  circle(low?24:42,a=>{
    for(const [offset,r] of [[0,.118],[.071,.148],[0,.176]]){
      rotor.disk(iron,pt(r*Math.cos(a+offset),r*Math.sin(a+offset),0),Z,.0055,.016,6)
    }
  })
  circle(10,a=>rotor.disk(iron,pt(.094*Math.cos(a),.094*Math.sin(a),.023),Z,.005,.011,6))
  const cal=item(label+'6-piston brake caliper and pads','brakes',[-sign*.282,.171,s*.598])
  const arc=(a,r,d)=>pt(r*Math.cos(a),r*Math.sin(a),d)
  for(const side of [-1,1]){
    cal.box(carbon,pt(.154,0,side*.02),[.045,.156,.006],.002)
    for(const a of [-.335,0,.335]){
      const radius=a===0?.025:.023
      cal.disk(red,arc(a,.16,side*.036),Z,radius+.006,.032,18)
      cal.disk(iron,arc(a,.16,side*.022),Z,radius,.005,16)
      cal.disk(red,arc(a,.16,side*.053),Z,radius-.004,.006,16)
    }
    for(let i=-4;i<4;i++)cal.bar(red,arc(i*.115,.186,side*.036),arc((i+1)*.115,.186,side*.036),.025,.026)
    cal.box(red,pt(.159,0,side*.054),[.029,.13,.009],.004)
  }
  for(const a of [-.414,.414]){
    cal.bar(red,arc(a,.199,-.044),arc(a,.199,.044),.023,.024)
    cal.disk(silver,arc(a,.177,.051),Z,.006,.009,6)
  }
  cal.path(carbon,[pt(.128,.055,-.057),pt(.103,.108,-.122),pt(.049,.138,-.184),pt(.007,.113,-.241)],.005)
  const flange=item(label+'hub flange and wheel studs','suspension',[sign*.085,-.061,.526*s],{pivot:hub,dir:Z})
  flange.disk(iron,pt(0,0,-.047),Z,.078,.055)
  circle(5,a=>flange.disk(silver,arc(a,.05715,.014),Z,.006,.122,8))
}
