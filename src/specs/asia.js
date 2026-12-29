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
  // 2024 TRD Pro has two rows and a part-time transfer case.
  '4runner': {
    body: 'suv', seats: 5, drive: '4WD', fuel: 'gas',
    engine: '4.0 L V6', transmission: 'automatic', speeds: 5,
    hp: 270, torque: 278, mpg: [16, 19, 17],
    sources: [
      'https://www.toyota.com/content/dam/toyota/brochures/pdf/2024/4runner_ebrochure.pdf#page=13',
      'https://fueleconomy.gov/feg/bymodel/2024_Toyota_4Runner.shtml',
      'https://www.edmunds.com/toyota/4runner/2024/st-401969856/features-specs/',
    ],
  },
  // GT1 is an equipment package on the 2026 GT with the wet dual clutch.
  k5: {
    body: 'sedan', seats: 5, drive: 'FWD', fuel: 'gas',
    engine: '2.5 L turbo I4', transmission: 'dct', speeds: 8,
    hp: 290, torque: 311, mpg: [23, 33, 27],
    sources: [
      'https://www.kiamedia.com/us/en/models/k5/2026/specifications',
      'https://www.fueleconomy.gov/feg/bymodel/2026_Kia_K5.shtml',
      'https://www.edmunds.com/kia/k5/2026/st-402073298/features-specs/',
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
  // 2024 Circuit Edition with GR-FOUR and a five-seat cabin.
  grcorolla: {
    body: 'hatchback', seats: 5, drive: 'AWD', fuel: 'gas',
    engine: '1.6 L turbo I3', transmission: 'manual', speeds: 6,
    hp: 300, torque: 273, mpg: [21, 28, 24],
    sources: [
      'https://www.toyota.com/content/dam/toyota/brochures/pdf/2024/grcorolla_ebrochure.pdf#page=16',
      'https://fueleconomy.gov/feg/noframes/47234.shtml',
      'https://www.cars.com/research/toyota-gr_corolla-2024/specs/448373/',
    ],
  },
}
