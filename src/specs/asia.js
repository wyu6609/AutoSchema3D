// US trims. EPA estimates are city, highway and combined, in US mpg.
export const asia = {
  // US FWD reference with the 19-inch wheel package.
  camryhybrid: {
    body: 'sedan', seats: 5, drive: 'FWD', fuel: 'hybrid',
    engine: '2.5 L inline-4', transmission: 'eCVT',
    hp: 225, mpg: [48, 47, 47],
    sources: [
      'https://www.toyota.com/content/dam/toyota/brochures/pdf/2025/my25-camry-ebrochure.pdf',
      'https://fueleconomy.gov/feg/bymodel/2025_Toyota_Camry.shtml',
    ],
  },
  supra: {
    body: 'coupe', seats: 2, drive: 'RWD', fuel: 'gas',
    engine: '3.0 L turbo I6', transmission: 'automatic', speeds: 8,
    hp: 382, torque: 368, mpg: [23,31,26],
    sources: [
      'https://pressroom.toyota.com/take-a-victory-lap-in-the-2025-toyota-gr-supra/',
      'https://fueleconomy.gov/feg/bymodel/2025_Toyota_GR_Supra.shtml',
    ],
  },
  // 2025 hybrid uses the two-row, part-time 4WD configuration.
  '4runner': {
    body:'suv',seats:5,drive:'4WD',fuel:'hybrid',engine:'2.4 L turbo I4',transmission:'automatic',speeds:8,
    hp:326,torque:465,mpg:[23,24,23],
    sources:[
      'https://pressroom.toyota.com/the-all-new-2025-toyota-4runner-the-icon-that-inspires-exploration/',
      'https://www.fueleconomy.gov/feg/noframes/49062.shtml',
    ],
  },
  sienna: {
    body:'minivan',seats:7,drive:'AWD',fuel:'hybrid',engine:'2.5 L inline-4',transmission:'eCVT',
    hp:245,mpg:[35,36,35],
    sources:[
      'https://www.toyota.com/content/dam/toyota/brochures/pdf/2022/sienna_ebrochure.pdf#page=11',
      'https://www.fueleconomy.gov/feg/noframes/44552.shtml',
    ],
  },
  // GT1 is an equipment package on the 2025 GT with the wet dual clutch.
  k5: {
    body: 'sedan', seats: 5, drive: 'FWD', fuel: 'gas',
    engine: '2.5 L turbo I4', transmission: 'dct', speeds: 8,
    hp: 290, torque: 311, mpg: [23, 33, 27],
    sources: [
      'https://www.kiamedia.com/us/en/models/k5/2025/specifications',
      'https://www.fueleconomy.gov/feg/bymodel/2025_Kia_K5.shtml',
    ],
  },
  // 2024 Club soft top with the manual gearbox.
  miata: {
    body: 'roadster', seats: 2, drive: 'RWD', fuel: 'gas',
    engine: '2.0 L SKYACTIV-G I4', transmission: 'manual', speeds: 6,
    hp: 181, torque: 151, mpg: [26, 34, 29],
    sources: [
      'https://filecache.mediaroom.com/mr5mr_mazdausa2/223524/download/2024%20MX-5%20Spec%20Deck.pdf#page=10',
      'https://www.fueleconomy.gov/Feg/bymodel/2024_Mazda_MX-5.shtml',
      'https://www.edmunds.com/mazda/mx-5-miata/2024/st-402023602/features-specs/',
    ],
  },
  // 2023 Circuit Edition with GR-FOUR and a five-seat cabin.
  grcorolla: {
    body: 'hatchback', seats: 5, drive: 'AWD', fuel: 'gas',
    engine: '1.6 L turbo I3', transmission: 'manual', speeds: 6,
    hp: 300, torque: 273, mpg: [21, 28, 24],
    sources: [
      'https://www.toyota.com/content/dam/toyota/brochures/pdf/2023/gr-corolla_ebrochure.pdf#page=16',
      'https://pressroom.toyota.com/first-ever-gr-corolla-rockets-out-this-fall/',
    ],
  },
}
