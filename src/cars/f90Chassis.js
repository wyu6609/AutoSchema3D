import {engineTrim} from './f90EngineTrim.js'
// The three front strut braces follow the 2023 F90 LCI parts layout.
// Attachment centres follow the working suspension. The sheet sections and
// rib spacing are schematic bends, not measured stampings.
export function auxiliaries(c){
  engineTrim(c,'f90')
  const {item,axis:a,base,floor,trackFront,running:r,front}=c
  const Y=[0,1,0],silver=0xb4bac3,iron=0x49535c,black=0x20242b,light=0x737d86
  const towerZ=trackFront-r.width/2-.083
  const brace=item('Front suspension bulkhead brace','frame',[-.104,.432,0])
  const bridgeX=base-.075,bridgeY=.814
  brace.box(black,[bridgeX,bridgeY,0],[.052,.036,.733],.008)
  const tunnel=item('Transmission tunnel and heat shields','frame',[0,-.138,0])
  const tunnelY=floor-.023
  const shield=item('Lower oil cooler and protective frame','cooling',[-.447,-.21,0])
  const oilX=front+.269
  shield.box(iron,[oilX,.172,0],[.219,.048,.537],.009)
  for(let n=-10;n<=10;n++)shield.box(silver,[oilX,.147,.024*n],[.209,.005,.006])
  tunnel.box(iron,[a-.512,.156,0],[.039,.021,.133])
  for(const s of [-1,1]){
    const side=s>0?'Driver':'Passenger'
    const plate=item(side+' floor pan and longitudinal sill','frame',[.017,-.294,s*.465])
    const braceSide=item(side+' strut tower reinforcement','frame',[-.296,.485,s*.296])
    const mount=[-a+.045,r.tower,s*towerZ]
    const anchor=[bridgeX,bridgeY,s*.337]
    braceSide.disk(black,mount,Y,.074,.035,18)
    braceSide.path(black,[mount,[-a+.115,mount[1]+.014,s*(towerZ-.023)],
      [base-.314,.818,s*.423],anchor],.021,16,8)
    for(const end of [mount,anchor]){
      braceSide.disk(iron,end,Y,.039,.049)
      braceSide.disk(silver,[end[0],end[1]+.026,end[2]],Y,.012,.018,6)
    }
    // The forward and aft pairs leave the driveshaft and exhaust channel open.
    for(const [x,l] of [[-.349,1.053],[.602,.84]]){
      plate.box(iron,[x,tunnelY,s*.499],[l,.018,.562],.006)
      for(const z of [.28,.347,.574,.636,.706]){
        plate.box(light,[x,tunnelY-.014,s*z],[l-.126,.013,.027],.006)
      }
      for(const d of [-1,1])plate.disk(black,[x+d*.253,tunnelY-.015,s*.51],Y,.022,.018,12)
    }
    plate.box(black,[.061,floor-.028,s*.784],[2.005,.084,.081],.012)
    plate.box(light,[.061,floor-.074,s*.784],[1.983,.016,.028])
    for(const x of [-.739,.874])plate.box(black,[x,floor-.094,s*.755],[.109,.039,.07],.009)
    tunnel.box(silver,[.31,tunnelY+.036,s*.216],[1.407,.082,.008])
    tunnel.box(light,[.31,tunnelY+.081,s*.179],[1.407,.015,.081])
    // Bolt-on V ties below the rear axle, leaving the output shaft accessible.
    const tie=item(side+' rear axle diagonal brace','frame',[.317,-.309,s*.205])
    const p=[a-.512,.156,s*.047], q=[a-.15,.204,s*.427]
    tie.bar(iron,p,q,.038,.019)
    tie.bar(iron,p,[a-.512,tunnelY+.028,s*.217],.026,.017)
    tie.bar(iron,q,[a-.15,.456,s*r.rail],.027,.026)
    for(const b of [p,q])tie.disk(silver,b,Y,.018,.031,8)
    shield.box(black,[oilX,.143,s*.274],[.24,.03,.029])
    shield.path(iron,[[oilX,.155,.273*s],[oilX+.171,.171,.308*s],[-a-.413,.475,.41*s]],.013)
  }
}
