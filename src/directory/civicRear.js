import {material,mix,curve,seq} from '../cars/bodyKit.js'
import {accordEmblem} from './accordFront.js'

const sides=[-1,1]
const range=(a,b,n)=>seq(n,t=>mix(a,b,t))
const hill=(a,w)=>Math.exp(-((a/w)**2))
const characters={
  C:[[3,0],[14,0],[14,1.8],[4.2,1.8],[2.8,3],[2.8,6],[4.2,7.2],[14,7.2],
    [14,9],[3,9],[.8,7.3],[0,5.7],[0,3.2],[.8,1.6]],
  I:[[0,0],[3.2,0],[3.2,9],[0,9]],
  V:[[6.2,0],[9.8,0],[16,9],[12.5,9],[8,2.1],[3.4,9],[0,9]]
}

// FE2 LX sedan. The straight-on and quarter views in 13-civic.md
// separate the light on the trunk lid from the outer dogleg.
export function civicRear(c){
  const {tail,backlight,skin,panel,bead,rod,begin,paint,seal,liner,black,
    trim,silver,short}=c
  const chrome=material('Polished Civic lettering',0xf1f5fa,.63,.16,0x2c3238)
  const ruby=material('Deep red lens',0x670512,.24,.17,0x1c0103)
  const red=material('Red reflector',0xc40a16,.24,.16,0x510209)
  const led=material('Red LED guide',0xf80e1a,.19,.13,0x96020c)
  const clear=material('Prismatic lens',0xa8b4bd,.48,.19)
  const smoke=material('Smoked lamp pocket',0x313948,.53,.19)
  const amber=material('Amber bulb',0xdf8332,.31,.24)
  const half=[0,...range(.04,.275,short?5:9),.295,.31,.33,.35,...range(.361,.451,10),
    .47,.485,.50,.512,.524,.536,.548,.56,.573,.586,.599,.612,.626,.64,.656,.671,
    .686,.701,.715,.729,.744,.76,.775,...range(.79,1,short?14:21)]
  const span=[...half.slice(1).reverse().map(v=>-v),...half]
  const row=fn=>span.map(v=>fn(v,Math.abs(v)))
  function strip(mat,at,sections,n){
    const rows=sections.map(([y,a,b,d])=>seq(n,t=>at(mix(a,b,t),y,d)))
    skin(mat,rows)
    return rows
  }

  begin('Trunk lid',[.716,1.075,0])
  // The LX has a short stamped return on the deck. Its rolled edge is
  // continuous through both shoulders, with no pedestal or add-on lip.
  const height=a=>1.069-.035*a*a
  const lip=(a,y)=>.0065*curve(.995,1.057,y)*curve(1,.59,a)
  const deck=(v,t,d=0)=>{
    const a=Math.abs(v),h=height(a)
    const [x,y,z]=backlight(0,v),[r,b,w]=tail(v,h,lip(a,h))
    const sweep=(1-a*a)*(.011*Math.sin(Math.PI*t)+.002*hill(t-.49,.18)*t*(1-t))
    return [mix(x,r,t),mix(y,b,t)-sweep+d,mix(z,w,t)]
  }
  const stations=[...range(0,.89,short?8:13),.93,.97,.988,1]
  const cap=stations.map(t=>span.slice(1,-1).map(u=>deck(u,t)))
  skin(paint,cap)
  for(const s of sides){
    const tip=deck(s,1),edge=cap.map(line=>line.at(s===1?-1:0))
    if(s===1)edge.reverse()
    for(let i=1;i<edge.length;i++){
      panel(paint,[[0,0],[1,0],[0,1]],(u,v)=>u?edge[i-1]:v?edge[i]:tip)
    }
    const cut=stations.map(t=>deck(s*(.775-.089*t+.042*Math.sin(Math.PI*Math.sqrt(t))),t,.001))
    for(const y of [1.038,1.019,.99,.949]){
      const a=.686-.005*curve(1.015,.949,y)
      cut.push(tail(s*a,y,.0015+lip(a,y)))
    }
    bead(seal,cut,.0021,5)
  }

  // A deep raked well runs from the camera shelf to the raised sill.
  // The sloped sides align with the diagonal under each reversing light.
  const hem=a=>.589+.012*curve(.474,.544,a)+.126*Math.min(1,Math.max(0,(a-.523)/.081))
    +.022*curve(.721,.892,a)+.036*curve(.96,1,a)
  function pressed(u,y,d=0){
    const a=Math.abs(u)
    const k=(y-.619)/.217,w=.507-.218*k
    const well=.044*curve(.604,.65,y)*curve(.845,.809,y)*curve(w+.026,w-.014,a)
    const ridge=.004*hill(a-w-.022,.013)*curve(.605,.635,y)*curve(.846,.813,y)
    const edge=.008*hill(y-.617,.009)*curve(.55,.49,a)
    const brow=.007*hill(y-.847,.012)*curve(.382,.289,a)
    return tail(u,y,lip(a,y)+edge+brow+ridge-well+d)
  }
  // Track the moving side of the plate recess with the same columns
  // on each row. Uniform lateral sampling stair-steps this diagonal.
  const offset=k=>.507-.218*(mix(.589,.852,k)-.619)/.217-.397
  const aligned=(shift,point)=>row((v,a)=>{
    const weight=Math.min(1,a/.351,Math.max(0,(.523-a)/.119))
    const u=v+Math.sign(v)*weight*Math.min(.1,shift)
    return point(u,Math.abs(u))
  })
  const pressingRow=k=>aligned(offset(k),(u,a)=>pressed(u,mix(hem(a),.852,k)))
  const base=pressingRow(0)
  const stationsY=[.036,.061,.095,.112,.136,.17,.216,.275,.343,.437,.548,.659,.755,
    .81,.851,.891,.929,.962,1]
  const lid=stationsY.map(pressingRow)
  const crown=[.862,.883,.902,.92,.936,.954,.978,.994,1.012]
    .map(y=>aligned(offset(1)*curve(.994,.852,y),u=>pressed(u,y)))
  const turn=[.24,.56,.82,.934,.98,1].map(k=>row((u,a)=>pressed(u,mix(1.012,height(a),k))))
  skin(paint,[base,...lid,...crown,...turn])
  const cut=span.filter(u=>Math.abs(u)<=.612)
  skin(seal,[0,.0042].map(h=>cut.map(u=>pressed(u,hem(Math.abs(u))+h,.002))))

  const plate=(u,v,d)=>[tail(0,.717)[0]-.029-v*.299+d,.722+v*.954,u]
  panel(seal,[[-.161,-.082],[.161,-.082],[.161,.082],[-.161,.082]],plate,.011)
  panel(silver,[[-.1524,-.0762],[.1524,-.0762],[.1524,.0762],[-.1524,.0762]],
    (u,v,d)=>plate(u,v,.011+d),.002)
  for(const s of sides)for(const h of [-.057,.057]){
    rod(trim,plate(.089*s,h,.013),plate(.089*s,h,.016),.004,10)
  }
  strip(black,pressed,[[.818,-.232,.232,.008],[.827,-.247,.247,.011],
    [.835,-.253,.253,.004]],17)
  rod(seal,pressed(.102,.829),pressed(.102,.819,.025),.011,12)
  rod(smoke,pressed(.102,.819,.025),pressed(.102,.818,.027),.006,10)
  // Chrome relief on body color. No trim-level plaque on the right.
  const badge=(u,v,d=0)=>pressed(u,.919+v,.004+d)
  accordEmblem(c,chrome,badge,.111)
  const starts=[0,16,22,40,46]
  for(const [i,ch] of [...'CIVIC'].entries()){
    const letter=(u,v,d)=>pressed(.615-.00242*(starts[i]+u+.16*v),.944+.00243*v,.0016+d)
    panel(black,characters[ch],letter,.003)
    panel(chrome,characters[ch],(u,v,d)=>letter(u,v,d+.0029),.0015)
  }

  for(const s of sides){
    begin((s>0?'Left':'Right')+' tail lamp',[1.173,.529,s*.759])
    const face=(u,y,d=0)=>tail(s*u,y,d)
    // The outboard housing returns to the shoulder at X about 1.93.
    // The lower taper becomes the black wedge under the white insert.
    const outline=[[.727,.603,.652],[.735,.578,.743],[.742,.56,.813],
      [.753,.532,.852],[.773,.481,.877],[.795,.426,.9],[.817,.368,.918],
      [.831,.323,.932],[.836,.252,.937],[.841,.244,.941],[.85,.252,.947],
      [.88,.281,.959],[.89,.302,.962],[.903,.368,.963],[.915,.487,.96],
      [.932,.628,.95],[.945,.742,.929],[.949,.81,.902]]
    const bed=strip(black,face,outline.map(([y,a,b])=>[y,a,b,.012]),short?16:26)
    for(const k of [0,-1]){
      const [y,a,b]=outline.at(k)
      skin(seal,[bed.at(k),seq(bed.at(k).length-1,t=>face(mix(a,b,t),y,-.006))])
      skin(seal,[bed.map(r=>r.at(k)),outline.map(([h,l,r])=>face(k===0?l:r,h,-.006))])
    }
    const recess=[[.738,.603,.66,.013],[.749,.573,.764,.014],
      [.774,.511,.77,.014],[.801,.445,.776,.014],[.823,.388,.78,.014],
      [.838,.328,.782,.014],[.856,.412,.777,.014],[.866,.74,.773,.014]]
    strip(smoke,face,recess,short?13:21)
    strip(clear,face,[[.783,.649,.765,.015],[.795,.652,.769,.016],
      [.851,.669,.777,.017],[.854,.674,.771,.016]],9)
    strip(clear,face,[[.805,.432,.62,.015],[.813,.405,.624,.016],
      [.836,.363,.629,.017],[.841,.616,.633,.017]],13)
    strip(black,face,[[.756,.634,.757,.017],[.776,.642,.763,.017]],9)
    strip(silver,face,[[.756,.649,.755,.018],[.763,.651,.756,.019]],9)
    strip(smoke,face,[[.803,.43,.619,.016],[.815,.404,.623,.017]],11)
    for(const i of short?[0,7,9,11]:range(0,11,11)){
      const u=.654+i*.009
      strip(i>6&&i<10?amber:smoke,face,[[.79,u,u+.002,.018],
        [.851,u+.017,u+.019,.019]],1)
    }
    for(const i of short?[0,4,8]:range(0,8,8)){
      const u=.478+i*.009
      strip(silver,face,[[.813,u,u+.002,.018],[.838,u+.005,u+.007,.019]],1)
    }

    // Upper blade and hooked outer stop-light optic. A slim dark gap
    // follows the real division between the lid and the quarter panel.
    const blade=[[.846,.258,.548,.016],[.852,.263,.748,.017],
      [.864,.277,.874,.017],[.88,.296,.945,.017],[.899,.37,.95,.017],
      [.919,.555,.946,.017],[.937,.736,.926,.017],[.943,.814,.898,.017]]
    strip(ruby,face,blade,short?22:37)
    strip(ruby,face,[[.746,.772,.814,.016],[.754,.769,.844,.016],
      [.772,.77,.875,.017],[.817,.778,.913,.017],[.858,.78,.942,.017],
      [.878,.784,.945,.016]],17)
    const path=[[.268,.85,.002],[.298,.865,.009],[.337,.871,.012],
      [.457,.877,.015],[.572,.884,.018],[.64,.888,.019],[.688,.891,.018],
      [.715,.893,.017],[.736,.895,.017],[.755,.895,.017],[.772,.894,.015],
      [.785,.891,.014],[.796,.882,.013],[.802,.868,.012]]
    const guide=(a,d)=>path.map(([u,y,w])=>face(u,y+w*a,d))
    skin(red,[guide(-1.25,.018),guide(-1,.021),guide(1,.021),guide(1.25,.018)])
    skin(led,[guide(-.59,.0215),guide(0,.023),guide(.62,.0215)])
    strip(red,face,[[.75,.775,.805,.02],[.759,.773,.825,.021],
      [.842,.786,.838,.021],[.875,.789,.858,.022],[.9,.783,.946,.021],
      [.922,.793,.926,.021],[.932,.813,.905,.02]],15)
    strip(led,face,[[.76,.79,.805,.022],[.768,.786,.811,.023],
      [.828,.795,.82,.023],[.875,.793,.818,.024]],6)
    const divide=t=>[mix(.603,.681,t),mix(.728,.943,t)]
    skin(seal,[-.003,.003].map(d=>seq(15,t=>{
      const [u,y]=divide(t)
      return face(u+d,y,.025)
    })))
  }

  begin('Rear bumper and diffuser',[1.138,-.35,0])
  // Upright bumper face with a separate reflex lens in each shallow
  // corner scallop. The actual center high point stays at Y=.518.
  const rim=a=>.335-.009*curve(.558,.812,a)-.092*curve(.821,.975,a)
  const cover=(u,y,d=0)=>{
    const a=Math.abs(u),shoulder=curve(.461,.558,a)*curve(.932,.83,a)
    const pocket=.017*curve(.486,.507,y)*curve(.551,.532,y)
    const edge=.006*hill(y-.484,.012)+.003*hill(y-.555,.016)
    return tail(u,y,d+shoulder*(edge-pocket))
  }
  const lower=row((u,a)=>cover(u,rim(a)))
  const rows=[.036,.089,.171,.242,.404,.523,.665,.779,.881,.94].map(t=>
    row((u,a)=>cover(u,mix(rim(a),.464,t))))
  skin(paint,[lower,...rows,...[.464,.473,.482,.49,.499,.509,.518,.531,.543,.554,.562,.578]
    .map(y=>aligned(offset(0)*curve(.464,.578,y),u=>cover(u,y))),...[.123,.289,.483,.67,.829,.935]
    .map(t=>aligned(offset(0),(u,a)=>cover(u,mix(.578,hem(a),t)))),base])
  for(const s of sides){
    const face=(a,y,d=0)=>tail(s*a,y,d)
    skin(seal,[0,.003].map(d=>seq(10,t=>face(mix(.941,1,t),.846-.076*t+d,.002))))
    strip(seal,face,[[.494,.536,.847,-.002],[.5,.534,.854,-.002],
      [.52,.547,.852,-.002],[.531,.565,.839,-.002]],18)
    strip(red,face,[[.498,.543,.842,.001],[.504,.545,.845,.002],
      [.519,.555,.842,.002],[.527,.569,.834,.001]],17)
    strip(ruby,face,[[.498,.545,.84,.002],[.502,.546,.841,.003]],17)
  }

  // No chrome tip on the LX. Roll the lower edge in toward the floor,
  // preserving space around the right side downturned outlet.
  const heel=a=>.259-.038*curve(.836,1,a)
  const skirt=(t,d)=>row((u,a)=>tail(u,mix(rim(a),heel(a),t),d*curve(1,.94,a)))
  const bottom=skirt(1,-.004)
  skin(trim,[lower,skirt(.061,-.004),skirt(.106,-.008),skirt(.26,-.009),
    skirt(.543,-.012),skirt(.752,-.009),skirt(.889,-.006),bottom])
  skin(liner,[bottom,skirt(1,-.033)])
  const blade=(a,y,d)=>tail(a,y,d)
  strip(black,blade,[[.262,-.603,.603,.001],[.272,-.579,.579,.003],
    [.304,-.529,.529,.001],[.311,-.493,.493,0]],short?19:29)
  strip(paint,blade,[[.269,-.555,.555,.004],[.274,-.54,.54,.006],
    [.288,-.504,.504,.008],[.294,-.476,.476,.006],[.297,-.439,.439,.002]],short?20:30)
}
