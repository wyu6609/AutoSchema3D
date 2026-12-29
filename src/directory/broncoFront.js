import {broncoLetters} from './broncoRear.js'
import {curve,material,mix,seq} from '../cars/bodyKit.js'

// US 200A front. The stations below are photo estimates in metres from
// docs/references/07-broncosport.md. The bevel sections are inferred.
const sides=[-1,1]
const close=p=>[...p,p[0]]
const rect=(x,y,w,h,r)=>[[x+r,y],[x+w-r,y],[x+w,y+r],[x+w,y+h-r],
  [x+w-r,y+h],[x+r,y+h],[x,y+h-r],[x,y+r]]

export function broncoFront(c){
  const {begin,skin,panel,nose,side,fx,black,liner,seal,paint,trim}=c
  const gray=material('Carbonized Gray grille',0x4a4d54,.45,.285)
  const mesh=material('Grille perforations',0x282c31,.32,.39)
  const white=material('White molded grille letters',0xf2f2ed,.065,.29)
  const amber=material('Front side marker',0xf18c1a,.18,.26,0x4b1c04)
  const chrome=material('Projector bowl',0xbac5ca,.71,.173)
  const pearl=material('Headlamp diffuser',0xd7dfe5,.24,.21)
  const optic=material('Projector lens',0x445669,.53,.113)
  const cover=material('Clear headlamp cover',0xa9bfd0,.08,.09,0,.123)

  // Keep the same sample count across each bend of a stepped surround.
  function sweep(at,mat,...layers){
    const rows=layers.map(()=>[])
    for(let i=1;i<layers[0][1].length;i++){
      const n=Math.max(...layers.map(([,p])=>{
        const [a,b]=p[i-1],[x,y]=p[i]
        return Math.max(1,Math.ceil(Math.hypot(a-x,b-y)/(Math.max(Math.abs(a),Math.abs(x))>.77?.008:.021)))
      }))
      layers.forEach(([d,p],j)=>{
        const [a,b]=p[i-1],[x,y]=p[i]
        for(let k=i===1?0:1;k<=n;k++)rows[j].push(at(mix(a,x,k/n),mix(b,y,k/n),d))
      })
    }
    skin(mat,rows)
  }
  // Profile entries hold the lateral station, lower edge and upper edge.
  function sheet(at,mat,profile,d,n=4){
    sweep(at,mat,...seq(n,t=>[d,profile.map(([x,a,b])=>[x,mix(a,b,t)])]))
  }
  const band=(at,mat,x0,x1,y0,y1,d,n)=>sheet(at,mat,[[x0,y0,y1],[x1,y0,y1]],d,n)
  const rim=(at,mat,outer,inner,h,d,base=.001)=>{
    sweep(at,mat,[base,close(outer)],[h,close(outer)],[h+.002,close(inner)],[d,close(inner)])
  }

  // Upper painted shelf meets the hood. The black lower cover steps up
  // toward the wheel openings and wraps into the marker at each corner.
  begin('Front bumper cover',[-1.07,.12,0])
  const zz=seq(120,t=>mix(-.92,.92,t))
  const split=z=>.605+.048*curve(.43,.92,Math.abs(z))
  const row=(a,b,t)=>zz.map(z=>nose(z,mix(a(z),b(z),t)))
  skin(trim,seq(26,t=>row(()=>.295,split,t)))
  skin(paint,seq(28,t=>row(split,()=>1.024,t)))
  skin(seal,[zz.map(z=>nose(z,split(z)-.006,.003)),zz.map(z=>nose(z,split(z),.003))])
  skin(seal,[zz.map(z=>nose(z,1.014,.003)),zz.map(z=>nose(z,1.023,.002))])
  skin(liner,[zz.map(z=>nose(z,.295)),zz.map(z=>{
    const [x,y,w]=nose(z,.295)
    return [mix(x,fx,.76),y,w]
  })])

  // The broad rubbing strip spans a flat center and two proud end pads.
  sweep(nose,trim,[0,[[-.45,.439],[.45,.439]]],[.015,[[-.449,.45],[.449,.45]]],
    [.019,[[-.447,.53],[.447,.53]]],[.017,[[-.447,.572],[.447,.572]]],[0,[[-.45,.581],[.45,.581]]])
  for(const s of sides){
    const f=(z,y,d)=>nose(s*z,y,d)
    const pad=[[.453,.452,.574],[.468,.448,.577],[.61,.457,.582],[.737,.472,.598],
      [.828,.487,.605],[.866,.501,.603],[.879,.511,.594]]
    const bottom=pad.map(([z,y])=>[z,y]),top=pad.map(([z,,y])=>[z,y])
    const outer=close([...bottom,...top.slice().reverse()])
    const inner=outer.map(([z,y])=>[mix(.667,z,.957),mix(.529,y,.855)])
    sweep(f,seal,[0,outer],[.019,outer])
    sweep(f,trim,[.019,outer],[.027,inner])
    sheet(f,trim,pad.map(([z,y,h])=>[mix(.667,z,.957),mix(.529,y,.855),mix(.529,h,.855)]),.027,7)

    // 200A without 96B uses solid black plugs in the fog-light recesses.
    const plug=[[.744,.493],[.835,.509],[.853,.523],[.853,.577],[.843,.586],[.742,.573]]
    const insert=plug.map(([z,y])=>[mix(.8,z,.86),mix(.539,y,.81)])
    rim(f,seal,plug,insert,.029,.027,.026)
    sheet(f,black,[[.751,.499,.568],[.838,.515,.579],[.848,.525,.572]],.028)
    sheet(f,trim,[[.757,.506,.562],[.836,.519,.573],[.841,.526,.568]],.029)

    // Small amber marker wraps the corner seam, forward of the front arch.
    const wing=(z,y,d)=>z<=.92?f(z,y,d):side(s,fx+(z-.92),y,d)
    const tab=rect(.894,.558,.094,.05,.006)
    const marker=rect(.898,.562,.086,.042,.004)
    rim(wing,seal,tab,marker,.006,.004)
    band(wing,amber,.898,.984,.562,.604,.005)
    for(let i=0;i<8;i++){
      const z=.904+.01*i
      sweep(wing,amber,[.005,[[z,.566],[z,.6]]],[.007,[[z+.003,.566],[z+.003,.6]]])
    }
  }

  begin('Upper grille and lower cooling intake',[-1.49,.22,0])
  // Cross-car grille shell. Roll the gray outer edge into the lamp wings.
  for(const s of sides){
    const f=(z,y,d)=>nose(s*z,y,d)
    const mask=[[0,.717,1.003],[.422,.723,1.005],[.531,.728,1.007],[.623,.735,1.01],
      [.731,.747,1.013],[.809,.759,1.014],[.875,.777,1.014],[.911,.799,1.013],[.92,.808,1.012]]
    const edge=mask.map(([z,y])=>[z,y])
    const brow=mask.map(([z,,y])=>[z,y])
    sheet(f,gray,mask,.008,14)
    sweep(f,gray,[.001,edge],[.009,edge],[.014,edge.map(([z,y])=>[z,y+.012])],
      [.008,edge.map(([z,y])=>[z,y+.025])])
    sweep(f,seal,[.001,brow.map(([z,y])=>[z,y+.01])],[.01,brow],[.008,brow.map(([z,y])=>[z,y-.005])])
  }

  // Two rows of three chamfered slots. Only the outer ends of the bottom
  // slots retain the fine perforations. The rest expose the dark shutters.
  for(const y of [.785,.94]){
    for(const s of sides)band(nose,seal,s*.14,s*.234,y-.004,y+.004,.01,1)
    for(const offset of [-.372,0,.372]){
      const f=(x,h,d)=>nose(x+offset,h,d)
      const outer=rect(-.147,y-.024,.294,.048,.014)
      const inner=rect(-.141,y-.019,.282,.038,.012)
      rim(f,gray,outer,inner,.015,.009,.008)
      sheet(f,liner,[[-.141,y-.007,y+.007],[-.129,y-.019,y+.019],
        [.129,y-.019,y+.019],[.141,y-.007,y+.007]],.009,2)
      for(let i=0;i<3;i++){
        const h=y+(i-1)*.011
        for(let k=-11;k<=11;k++){
          const x=.0115*k+.00575*(i%2)
          if(y<.8&&Math.abs(offset+x)<.397)continue
          const cell=(r,d)=>seq(6,t=>f(x+r*Math.cos(t*Math.PI*2),h+r*Math.sin(t*Math.PI*2),d))
          skin(mesh,[cell(.0065,.0115),cell(.004,.0125),cell(.004,.009)])
        }
      }
    }
  }
  const plinth=rect(-.541,.831,1.082,.068,.014)
  const inset=rect(-.534,.835,1.068,.06,.011)
  rim(nose,gray,plinth,inset,.019,.017,.008)
  band(nose,gray,-.533,.533,.835,.895,.021,4)
  broncoLetters(panel,white,'BRONCO',(z,y,d)=>nose(z,y+.865,d+.025),.795,.043)

  // The two narrow bumper openings have one long cross rib and four dividers.
  for(const [w,y,h] of [[.442,.577,.115],[.4,.35,.068]]){
    const frame=rect(-w,y,2*w,h,.015)
    const throat=rect(-w+.014,y+.011,2*w-.028,h-.022,.009)
    rim(nose,black,frame,throat,.019,.005)
    sheet(nose,liner,[[-w+.014,y+.02,y+h-.02],[-w+.023,y+.011,y+h-.011],
      [w-.023,y+.011,y+h-.011],[w-.014,y+.02,y+h-.02]],.005,5)
    const m=y+h*.5
    sweep(nose,trim,[.006,[[-w+.014,m-.012],[w-.014,m-.012]]],
      [.016,[[-w+.014,m-.004],[w-.014,m-.004]]],
      [.016,[[-w+.014,m+.004],[w-.014,m+.004]]],
      [.006,[[-w+.014,m+.012],[w-.014,m+.012]]])
    for(const k of [-3,-1,1,3]){
      const z=k*w*.188
      sweep(nose,black,[.005,[[z-.008,y+.011],[z-.008,y+h-.011]]],
        [.017,[[z-.005,y+.011],[z-.005,y+h-.011]]],
        [.017,[[z+.005,y+.011],[z+.005,y+h-.011]]],
        [.005,[[z+.008,y+.011],[z+.008,y+h-.011]]])
    }
  }
  for(const s of sides){
    const f=(x,y,d)=>nose(s*x,y,d)
    const pocket=[[.427,.427],[.704,.451],[.696,.406],[.665,.373],[.607,.36],[.459,.351]]
    const recess=pocket.map(([x,y])=>[mix(.558,x,.89),mix(.395,y,.78)])
    rim(f,trim,pocket,recess,.015,.005)
    sheet(f,seal,[[.443,.42,.42],[.47,.361,.422],[.599,.368,.431],
      [.653,.378,.435],[.681,.405,.438],[.688,.438,.438]],.005)
    for(let i=0;i<4;i++){
      const a=.368+i*.012
      const b=.608+.021*i
      band(f,mesh,.477,b,a,a+.003,.008,1)
    }
  }
  for(const z of [-.285,0,.285]){
    const fin=rect(z-.071,.297,.142,.045,.008)
    const lip=rect(z-.062,.301,.124,.038,.006)
    rim(nose,seal,fin,lip,.014,.015)
    band(nose,trim,z-.062,z+.062,.301,.339,.015)
  }

  for(const s of sides){
    begin((s>0?'Left':'Right')+' headlamp',[-1.45,.52,.675*s])
    // The outboard lens keeps turning above the amber marker, then ends
    // just aft of the joint between the fascia and the fender.
    const f=(z,y,d=0)=>z<=.92?nose(s*z,y,d):side(s,fx+z-.92,y,d)
    const lamp=[[.516,.857,.884],[.529,.823,.93],[.547,.792,.954],
      [.565,.773,.967],[.592,.762,.974],[.65,.765,.98],[.742,.782,.99],
      [.801,.799,.997],[.855,.808,.996],[.9,.811,.993],[.92,.814,.991],
      [.935,.824,.988],[.943,.844,.977],[.945,.876,.957]]
    const outline=close([...lamp.map(([z,y])=>[z,y]),...lamp.slice().reverse().map(([z,,y])=>[z,y])])
    const inset=outline.map(([z,y])=>[mix(.72,z,.953),mix(.878,y,.908)])
    // Fade out the lens projection along the wing, preserving the width.
    const at=(z,y,d)=>f(z,y,d*(1-.74*curve(.787,.945,z)))
    sheet(at,black,lamp,.013,9)
    sweep(at,seal,[0,outline],[.022,outline],[.026,inset],[.012,inset])
    sheet(at,optic,[[.558,.902,.926],[.577,.899,.941],[.639,.911,.954],[.655,.914,.917]],.015,2)
    sheet(at,trim,[[.55,.831,.839],[.574,.807,.839],[.642,.815,.851],[.666,.832,.852]],.015,3)
    for(const h of [.821,.827,.833]){
      sweep(at,chrome,[.016,[[.573,h],[.645,h+.012]]],[.017,[[.573,h+.002],[.645,h+.014]]])
    }
    const arc=(r,d,a=0,b=2*Math.PI)=>seq(40,t=>{
      const angle=mix(a,b,t)
      return at(.73+r*Math.cos(angle),.885+r*Math.sin(angle),d)
    })
    skin(trim,[arc(.089,.013),arc(.082,.02),arc(.058,.018)])
    skin(chrome,[arc(.061,.018),arc(.054,.024),arc(.042,.017)])
    skin(optic,[arc(.042,.017),arc(.035,.022),arc(.02,.026),arc(.001,.028)])
    // The Big Bend's plain LED projector has a reflective C-shaped bezel.
    // No emissive signature ring or optional fog lamps on this assembly.
    const guide=(r,d)=>arc(r,d,.713,2*Math.PI+.389)
    skin(pearl,[guide(.077,.019),guide(.075,.024),guide(.065,.024),guide(.063,.02)])
    const bar=[[.455,.85,.88],[.462,.844,.886],[.53,.848,.89],[.617,.858,.901],[.665,.863,.905]]
    sheet(at,chrome,bar,.025,3)
    sheet(at,pearl,bar.map(([z,y,h])=>[z,y+.006,h-.006]),.027,3)
    for(const z of [.468,.51,.55,.59,.63]){
      const y=.85+.078*(z-.47)
      sweep(at,chrome,[.027,[[z,y],[z,y+.027]]],[.028,[[z+.0015,y],[z+.0015,y+.027]]])
    }
    sheet(at,cover,lamp,.03,10)
  }
}