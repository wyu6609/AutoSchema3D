// US configurations. Hybrid hp is total system output. Individual engine
// and motor torque ratings are not comparable to combined powertrain torque.
export const core = {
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
