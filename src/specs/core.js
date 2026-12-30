// US configurations. Hybrid hp is total system output. Individual engine
// and motor torque ratings are not comparable to combined powertrain torque.
export const core = {
  elantran: {
    body:'sedan',seats:5,drive:'FWD',fuel:'gas',engine:'2.0 L turbo inline-4',
    transmission:'manual',speeds:6,hp:276,torque:289,mpg:[21,29,24],
    sources:[
      'https://www.fueleconomy.gov/feg/noframes/47572.shtml',
      'https://www.cars.com/research/hyundai-elantra_n-2024/specs/',
      'https://www.hyundaicanada.com/-/media/hyundai/feature/ownerssection/manuals/english/2024/elantra-n/002-vehicle-information-and-reporting-safety-defects.pdf#page=8',
    ],
  },
  fk8: {
    body:'hatchback', seats:4, drive:'FWD', fuel:'gas', engine:'2.0 L turbo inline-4',
    transmission:'manual', speeds:6, hp:306, torque:295, mpg:[22,28,25],
    sources:[
      'https://hondanews.com/en-US/honda-automobiles/releases/release-0105593f978caa92e9791e015d009911-2021-civic-type-r-specifications-features',
      'https://www.hondainfocenter.com/2021/Civic-Type-R/Feature-Guide/EPA-Fuel-Economy-Ratings/',
    ],
  },
  gt3rs: {
    body:'coupe', seats:2, drive:'RWD', fuel:'gas', engine:'4.0 L flat-6',
    transmission:'dct', speeds:7, hp:520, torque:346, mpg:[15,19,16],
    sources:[
      'https://newsroom.porsche.com/dam/jcr%3Ae00c2789-42c7-4dab-a818-a732003194b0/2019_911_GT3_RS_Technical_Specifications.pdf.PDF',
      'https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=40685',
    ],
  },
  rav4: {
    body: 'suv', seats: 5, drive: 'AWD', fuel: 'hybrid',
    engine: '2.5 L inline-4', transmission: 'eCVT',
    hp: 219, mpg: [41, 38, 40],
    sources: [
      'https://www.toyota.com/content/dam/toyota/brochures/pdf/2022/rav4_ebrochure.pdf#page=24',
      'https://www.fueleconomy.gov/feg/noframes/45009.shtml',
    ],
  },
  // The model has the two-row cabin and 19-inch wheels. EPA lists Premium
  // AWD as Long Range AWD. Tesla does not publish a US combined hp figure.
  juniper: {
    body: 'suv', seats: 5, drive: 'AWD', fuel: 'ev',
    engine: 'Dual electric motors', transmission: 'single',
    mpge: [130, 115, 123], range: 327,
    sources: [
      'https://www.tesla.com/modely/premium',
      'https://www.fueleconomy.gov/feg/noframes/49744.shtml',
      'https://www.edmunds.com/tesla/model-y/2026/st-402097353/features-specs/',
    ],
  },
  model3:{
    body:'sedan',seats:5,drive:'AWD',fuel:'ev',engine:'Dual electric motors',transmission:'single',
    mpge:[137,124,130],range:342,
    sources:['https://www.fueleconomy.gov/feg/noframes/47908.shtml','https://service.tesla.com/docs/Public/OwnersManual/model3/en_us/GUID-56562137-FC31-4110-A13C-9A9FC6657BF0.html']
  },
  // The EPA's 2021 listings don't include the Plaid. Show the wheelbase
  // of the illustrated five-seat configuration instead of a later rating.
  models:{
    body:'fastback',seats:5,drive:'AWD',fuel:'ev',engine:'Tri electric motors',transmission:'single',
    mpge:[102,99,101],range:348,
    sources:[
      'https://www.fueleconomy.gov/feg/noframes/44069.shtml',
      'https://www.tesla.com/ownersmanual/models/en_us/GUID-91E5877F-3CD2-4B3B-B2B8-B5DB4A6C0A05.html',
    ]
  },
  civictyper:{
    body:'hatchback',seats:4,drive:'FWD',fuel:'gas',engine:'2.0 L turbo I4',transmission:'manual',speeds:6,
    hp:315,torque:310,mpg:[22,28,24],
    sources:[
      'https://hondanews.com/en-US/honda-automobiles/releases/release-1503019bd8a757ea08267d79440f3aae-2023-honda-civic-type-r-specifications-features',
      'https://hondanews.com/en-US/releases/release-907c81858bdfe231c1cc3d0f70179fdc-2023-honda-civic-type-r-press-kit',
    ]
  },
  bz4x:{
    body:'suv',seats:5,drive:'AWD',fuel:'ev',engine:'Dual electric motors',transmission:'single',
    mpge:[112,92,102],range:222,
    sources:[
      'https://www.fueleconomy.gov/feg/noframes/45759.shtml',
      'https://pressroom.toyota.com/vehicle/2023-toyota-bz4x/',
    ]
  },
  ls500h:{
    body:'sedan',seats:5,drive:'AWD',fuel:'hybrid',engine:'3.5 L V6',transmission:'multistage',
    hp:354,mpg:[22,29,25],sources:[
      'https://www.lexus.com/content/dam/lexus/documents/brochures/models/2023/MY23-Lexus-LS-Brochure.pdf#page=24',
      'https://pressroom.lexus.com/vehicle/2023-lexus-ls/',
    ]
  },
  raptor:{
    body:'pickup',seats:5,drive:'4WD',fuel:'gas',engine:'3.5 L twin-turbo V6',transmission:'automatic',speeds:10,
    hp:450,torque:510,mpg:[15,18,16],sources:[
      'https://media.ford.com/content/dam/fordmedia/North%20America/US/product/2020/f150/2020-Ford-F-150-Raptor-tech-specs.pdf',
      'https://fueleconomy.gov/feg/noframes/42178.shtml',
    ]
  },
  gx550:{
    body:'suv',seats:5,drive:'4WD',fuel:'gas',engine:'3.4 L twin-turbo V6',transmission:'automatic',speeds:10,
    hp:349,torque:479,mpg:[15,21,17],sources:[
      'https://pressroom.lexus.com/a-new-legend-is-born-the-all-new-2024-lexus-gx/',
      'https://www.lexus.com/content/dam/lexus/documents/brochures/models/2024/MY24-Lexus-GX-Brochure.pdf#page=22',
    ]
  },
  m2:{
    body:'coupe',seats:4,drive:'RWD',fuel:'gas',engine:'3.0 L twin-turbo I6',transmission:'manual',speeds:6,
    hp:453,torque:406,mpg:[16,24,19],sources:[
      'https://www.press.bmwgroup.com/usa/article/attachment/T0404581EN_US/568106',
      'https://www.fueleconomy.gov/feg/Find.do?action=sbs&id=46120',
    ]
  },
  zr1:{
    body:'coupe',seats:2,drive:'RWD',fuel:'gas',engine:'6.2 L supercharged V8',transmission:'manual',speeds:7,
    hp:755,torque:715,mpg:[13,19,15],sources:[
      'https://www.auto-brochures.com/makes/Chevrolet/Corvette/Chevrolet_US%20Corvette_2019-pb.pdf#page=6',
      'https://www.fueleconomy.gov/feg/noframes/39961.shtml',
    ]
  },
  modelx:{
    body:'suv',seats:5,drive:'AWD',fuel:'ev',engine:'Tri electric motors',transmission:'single',
    hp:1020,wheelbaseMm:2965,
    sources:[
      'https://www.edmunds.com/tesla/model-x/2021/st-401850994/features-specs/',
      'https://www.tesla.com/ownersmanual/modelx/en_us/GUID-91E5877F-3CD2-4B3B-B2B8-B5DB4A6C0A05.html',
    ]
  },
  cybertruck:{
    body:'pickup',seats:5,drive:'AWD',fuel:'ev',engine:'Dual electric motors',transmission:'single',
    mpge:[85,72,79],range:325,
    sources:['https://www.tesla.com/cybertruck','https://www.tesla.com/ownersmanual/cybertruck/en_us/GUID-12A976DD-EB60-431B-AFF1-5A37E95006DB.html','https://www.fueleconomy.gov/feg/noframes/50039.shtml']
  },
  f150: {
    body: 'pickup', seats: 5, drive: '4WD', fuel: 'gas',
    engine: '5.2 L supercharged V8', transmission: 'automatic', speeds: 10,
    hp: 720, torque: 640, mpg: [10, 15, 12],
    sources: [
      'https://www.ford.com/trucks/f150/2026/models/raptor/',
      'https://www.fueleconomy.gov/feg/noframes/50104.shtml',
      'https://www.ford.com/trucks/f150/compare-models/?models=raptor%7Cxlt',
    ],
  },
  crv: {
    body: 'suv', seats: 5, drive: 'AWD', fuel: 'hybrid',
    engine: '2.0 L Atkinson inline-4', transmission: 'hybrid',
    hp: 204, mpg: [40, 34, 37],
    sources: [
      'https://hondanews.com/en-US/honda-automobiles/releases/release-2ecca7d29f72bf212c56033cca000993-2026-honda-cr-v-specifications-features-updated',
      'https://www.fueleconomy.gov/feg/noframes/49488.shtml',
      'https://www.edmunds.com/honda/cr-v/2026/st-402070905/features-specs/',
    ],
  },
  camry2020: {
    body: 'sedan', seats: 5, drive: 'FWD', fuel: 'gas',
    engine: '3.5 L naturally aspirated V6', transmission: 'automatic', speeds: 8,
    hp: 301, torque: 267, mpg: [22, 33, 26],
    sources: [
      'https://engage.toyota.com/static/sourcebooks/2020_camry_en_SourceBook.pdf#page=50',
      'https://www.toyota.com/content/dam/toyota/toyota-fleet-vehicles/pdf/2020_Fleet_Guide.pdf#page=46',
    ],
  },
  camry: {
    body: 'sedan', seats: 5, drive: 'FWD', fuel: 'gas',
    engine: '3.5 L naturally aspirated V6', transmission: 'automatic', speeds: 8,
    hp: 301, torque: 267, mpg: [22, 31, 25],
    sources: [
      'https://www.toyota.com/content/dam/toyota/brochures/pdf/2024/camry_ebrochure.pdf#page=22',
      'https://www.fueleconomy.gov/feg/noframes/47086.shtml',
    ],
  },
}
