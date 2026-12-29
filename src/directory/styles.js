// Styling stations inferred from side and front elevations. The vehicle record
// owns the physical dimensions. These proportions are illustration inputs.
// Finish, cowl, header, roof end, backlight foot (fractions of body length),
// belt height / overall height, grille width / body width, grille and lamp cut.
const styles={
  civic:     [0x8393a1,.287,.443,.645,.875,.668,.58,'inset','blade'],
  accord:    [0x324453,.296,.445,.623,.884,.683,.64,'hex','blade'],
  corolla:   [0xd9dde1,.279,.433,.652,.851,.666,.70,'low','hook'],
  altima:    [0xb02530,.302,.451,.632,.862,.666,.67,'vee','swept'],
  sentra:    [0x365e8d,.285,.442,.642,.85,.678,.62,'vee','blade'],
  elantra:   [0x82888d,.288,.454,.633,.887,.679,.77,'diamond','strip'],
  mazda3:    [0x930f25,.325,.469,.661,.862,.682,.57,'shield','round'],
  rogue:     [0xa8b6c6,.273,.418,.80,.954,.634,.64,'vee','split'],
  tucson:    [0x405969,.265,.414,.777,.937,.623,.76,'diamond','wing'],
  sportage:  [0x234f57,.264,.404,.804,.945,.62,.71,'tiger','arrow'],
  cx5:       [0x88202b,.311,.443,.776,.941,.64,.61,'shield','round'],
  cx50:      [0x978d79,.316,.441,.818,.939,.648,.635,'shield','round'],
  forester:  [0x546751,.246,.392,.837,.961,.599,.53,'six','hook'],
  outback:   [0x405674,.268,.415,.816,.943,.619,.56,'six','swept'],
  highlander:[0x697277,.264,.418,.801,.956,.614,.61,'low','swept'],
  pilot:     [0x2f3845,.278,.404,.845,.972,.627,.56,'hex','blade'],
  telluride: [0x4c574f,.268,.384,.858,.974,.629,.57,'tiger','upright'],
  palisade:  [0x343c50,.271,.394,.858,.965,.623,.593,'square','upright'],
  explorer:  [0x214174,.296,.412,.823,.963,.634,.595,'hex','swept'],
  mustang:   [0x135baa,.387,.537,.668,.879,.72,.65,'gt','triple'],
}
export function styleFor(id){
  const [color,cowl,header,end,deck,belt,grille,face,lamp]=styles[id]
  return {color,cowl,header,end,deck,belt,grille,face,lamp}
}
