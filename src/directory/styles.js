// Artistic control points sampled from MY24 side elevations, normalized to
// the bare sheet-metal length. Axles and overall dimensions come from the
// vehicle record. See docs/directory-silhouettes.md for the reference views.
//                  cowl header B     C    last glass   roof end deck  belt/H
const glasshouse={
  civic:          [.273,.437,.552,.734,.831,           .646,.895,.652],
  accord:         [.287,.446,.538,.721,.818,           .626,.892,.655],
  corolla:        [.251,.431,.551,.726,.803,           .654,.871,.647],
  altima:         [.266,.445,.538,.737,.802,           .638,.879,.651],
  sentra:         [.264,.432,.548,.724,.8,             .648,.853,.661],
  elantra:        [.248,.444,.537,.737,.825,           .632,.912,.658],
  mazda3:         [.283,.463,.557,.732,.789,           .641,.864,.666],
  rogue:          [.258,.425,.539,.736,.838,           .858,.958,.623],
  tucson:         [.251,.425,.531,.719,.852,           .801,.928,.605],
  sportage:       [.243,.413,.531,.728,.855,           .799,.939,.616],
  cx5:            [.291,.461,.57,.753,.827,            .77,.925,.632],
  cx50:           [.296,.462,.584,.759,.858,           .84,.948,.642],
  forester:       [.266,.408,.559,.776,.88,            .833,.963,.572],
  outback:        [.259,.436,.546,.771,.863,           .796,.949,.591],
  highlander:     [.267,.427,.514,.716,.874,           .803,.957,.606],
  pilot:          [.242,.393,.516,.743,.905,           .87,.974,.634],
  telluride:      [.251,.394,.521,.714,.863,           .847,.967,.631],
  palisade:       [.256,.4,.516,.745,.924,             .873,.967,.626],
  explorer:       [.252,.398,.529,.706,.85,            .827,.956,.623],
  mustang:        [.321,.49,.62,.69,.74,               .638,.908,.684],
}

// Metres for nose fall, rising waist and backlight header drop. Then
// tumblehome (side inset / rise), wheel arch exponent and outer lip width.
// Smoother arcs on the sedans, squared shoulders on the off-road cladding.
const contours={
  civic:      [.161,.05,.041,.36,1,.016],
  accord:     [.17,.061,.03,.375,1,.017],
  corolla:    [.212,.091,.054,.354,1,.017],
  altima:     [.204,.115,.042,.343,1,.015],
  sentra:     [.185,.099,.055,.36,1,.016],
  elantra:    [.199,.097,.032,.394,.992,.015],
  mazda3:     [.167,.086,.046,.38,1,.017],
  rogue:      [.135,.068,.021,.245,.81,.049],
  tucson:     [.148,.112,.047,.268,.755,.064],
  sportage:   [.139,.091,.04,.261,.832,.058],
  cx5:        [.152,.109,.041,.303,.968,.032],
  cx50:       [.132,.054,.032,.277,.796,.077],
  forester:   [.143,.123,.018,.223,.913,.039],
  outback:    [.176,.135,.059,.268,.944,.046],
  highlander: [.135,.118,.033,.25,.885,.033],
  pilot:      [.103,.072,.014,.21,.766,.049],
  telluride:  [.11,.096,.018,.206,.875,.039],
  palisade:   [.121,.084,.013,.222,.82,.028],
  explorer:   [.121,.079,.034,.246,.856,.035],
  mustang:    [.12,.064,.046,.437,.987,.019],
}

// Exterior finish, grille span, grille and lamp treatment.
const details={
  civic:     [0x8393a1,.58,'inset','blade'],
  accord:    [0x324453,.64,'hex','blade'],
  corolla:   [0xd9dde1,.70,'low','hook'],
  altima:    [0xb02530,.67,'vee','swept'],
  sentra:    [0x365e8d,.62,'vee','blade'],
  elantra:   [0x82888d,.77,'diamond','strip'],
  mazda3:    [0x930f25,.57,'shield','round'],
  rogue:     [0xa8b6c6,.64,'vee','split'],
  tucson:    [0x405969,.76,'diamond','wing'],
  sportage:  [0x234f57,.71,'tiger','arrow'],
  cx5:       [0x88202b,.61,'shield','round'],
  cx50:      [0x978d79,.635,'shield','round'],
  forester:  [0x546751,.53,'six','hook'],
  outback:   [0x405674,.56,'six','swept'],
  highlander:[0x697277,.61,'low','swept'],
  pilot:     [0x2f3845,.56,'hex','blade'],
  telluride: [0x4c574f,.57,'tiger','upright'],
  palisade:  [0x343c50,.593,'square','upright'],
  explorer:  [0x214174,.595,'hex','swept'],
  mustang:   [0x135baa,.65,'gt','triple'],
}
// Extra vehicle records may supply an 18-element style tuple in the order
// below. A body-class fallback keeps unprofiled records viewable.
export function styleFor(id,v={}){
  const fallback=v.kind==='coupe'?'mustang':v.kind==='wagon'?'outback':
    v.kind==='suv'?(v.seats>5?'pilot':'rogue'):'civic'
  const key=Object.hasOwn(glasshouse,id)?id:fallback
  const [finish,span,mask,optic]=details[key]
  const values=Array.isArray(v.style)&&v.style.length===18?v.style:
    [finish,...glasshouse[key],span,mask,optic,...contours[key]]
  const [color,cowl,header,pillar,doorCut,lightEnd,end,deck,belt,grille,face,lamp,nose,rise,drop,taper,power,lip]=values
  return {color,cowl,header,pillar,doorCut,lightEnd,end,deck,belt,grille,face,lamp,nose,rise,drop,taper,power,lip}
}
