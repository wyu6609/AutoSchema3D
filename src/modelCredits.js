import donors from './cars/donors.json' with {type:'json'}

const exteriorCredits = {
  m3:['BMW M3 Competition, modified','VTX','bmw-m3-competition-641603169bfa4285a297a59883c653de',null,'BY-NC-SA'],
  ...donors,
  santafe:['2024 Hyundai Santa Fe','KOElkast1007','2024-hyundai-santa-fe-a1ee29b80c844b13ba56ac7e28971a53',null,'Standard'],
  g700:['2020 Mercedes-Benz G-Class AMG G 63','Ddiaz Design','2020-mercedes-benz-g-class-amg-g-63-64db1862be754722bbf4f23695bf06a5',null,'BY-NC-SA'],
  traffic:['Low Poly cars pack','matisosanimation','low-poly-cars-pack-1d942e1a2f564690a5d703fdc08657b3'],
  modelx:['Tesla Model X Plaid (2021)','geyges','tesla-model-x-plaid-2021-10e3e02cb14e40419e54151d2144c01a',null,'Standard'],
  models:['Tesla Model S Plaid (2021)','geyges','tesla-model-s-plaid-2021-1dc136976d8746deb1b90700bbd55232',null,'Standard'],
  k5:['Kia K5 2025','Doniyor 3D','kia-k5-2025-1fa025db826442f18db0401757f5695a',null,'BY'],
  rav4:['2023 RAV4 Hybrid','Ddiaz Design','2023-toyota-rav4-hybrid-ed155ad0cb7d447085a519eaff9aa2df',null,'BY-NC-SA'],
  camryhybrid:['2025 Camry Hybrid','Ddiaz Design','2025-toyota-camry-xv80-hybrid-53f8cbf2483940fba956f4e740a3a4ae',null,'BY-NC-SA'],
  supra:['GR Supra','J5nnym1r™','toyota-gr-supra-371c9c1ded6440699b7c261c0fb82a2c',null,'BY-NC'],
  f90:['M5 CS F90','fvrenbld','bmw-m5-cs-f90-8f74fb3420e24213aaeea33dc99450a3',null,'BY'],
  rs3:['2023 RS3 Sedan Performance','Ddiaz Design','2023-audi-rs3-sedan-performance-baeb16a9d4234577a0a2ebea8a9e380e',null,'BY-NC-SA'],
  rs5:['Audi RS5','WillisChiejina','audi-rs5-75d636ab26b1423ca61ffd0fd758fd0a',null,'BY'],
  civic:['Honda Civic','ItsDiyor','honda-civic-81317a396a1947d48fa17d1c1cb20108',null,'BY'],
  juniper:['Tesla Model Y 2025','joyemeng','tesla-model-y-2025-a66f7673a09d4fcb84d37111433f05a9','model-y'],
  model3:['2024 Tesla Model 3','RBLXSupercars','2024-tesla-model-3-fd22be415215453693d67e33aa7812d0','model-3'],
  cybertruck:['Tesla Cybertruck 2025','Nieve5677','tesla-cybertruck-2025-0fe4980c8cbc441382bfb7d4cf9f092e','cybertruck'],
}

// About and the README share one record per source. A locally authored or
// unlicensed input must never inherit another car's Sketchfab attribution.
export const modelCredits=Object.entries(exteriorCredits)
  .filter(([,entry])=>entry[4]!=='Local')
  .map(([id,[title,author,asset,study,license='BY']])=>({
    id,title,author,
    source:'https://sketchfab.com/3d-models/'+asset,
    terms:license==='Standard'?'Sketchfab Standard':'CC '+license+' 4.0',
    notice:id==='traffic'?'THIRD-PARTY-NOTICES.txt':id+'/CREDITS.txt',
    via:study?'https://vision-less.com/'+study+'?lang=en':null,
  }))
  .sort((a,b)=>a.author.localeCompare(b.author,'en')||a.title.localeCompare(b.title,'en'))
