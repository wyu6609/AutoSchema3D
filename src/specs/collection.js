// Source ratings stay in their original markets. For trims without EPA
// values use wheelbase and power. The GR GT is a development prototype.
export const collectionSpecs={
  chiron:{
    body:'coupe',seats:2,drive:'AWD',fuel:'gas',market:'Europe',
    engine:'8.0 L quad-turbo W16',transmission:'dct',speeds:7,
    powerKW:1103, torqueNm:1600, wheelbaseMm:2711,
    sources:[
      'https://bugatti-newsroom.imgix.net/66703700d9bf8f4b7ce9211c/211122_BU_Chiron%20ENG.pdf#page=1',
      'https://newsroom.bugatti.com/press-releases/geneva-international-motor-show-2016',
    ],
  },
  divo:{
    body:'coupe',seats:2,drive:'AWD',fuel:'gas',market:'Europe',
    engine:'8.0 L quad-turbo W16',transmission:'dct',speeds:7,
    powerKW:1103, torqueNm:1600, wheelbaseMm:2711,
    sources:[
      'https://bugatti-newsroom.imgix.net/6673ecfcbde16a1e54953019/211122_BU_Divo_ENG.pdf#page=1',
      'https://newsroom.bugatti.com/en/press-releases/bugatti-divo-in-the-starting-blocks',
    ],
  },
  durango:{
    body:'suv',seats:6,drive:'AWD',fuel:'gas',market:'US',
    engine:'6.2 L supercharged V8',transmission:'automatic',speeds:8,
    hp:710, torque:645, wheelbaseMm:3042,
    sources:[
      'https://iimediaevents.com/2021dodgeperformance/2021dodgedurango/_data/press-releases/PDFs/2021_DG_Durango_DurangoSRT_Fact-Sheet.pdf#page=1',
      'https://www.edmunds.com/dodge/durango/2021/srt-hellcat/features-specs/',
    ],
  },
  ioniq5n:{
    body:'suv',seats:5,drive:'AWD',fuel:'ev',market:'US',
    engine:'Dual permanent-magnet motors',transmission:'single',
    hp:601, boostHp:641, batteryKWh:84, wheelbaseMm:3000,
    sources:[
      'https://www.hyundainews.com/releases/4182',
      'https://www.prnewswire.com/news-releases/hyundai-releases-pricing-for-ioniq-5-n--the-new-benchmark-for-high-performance-all-electric-driver-engagement-302086766.html',
    ],
  },
  velostern:{
    body:'hatchback',seats:4,drive:'FWD',fuel:'gas',market:'US',
    engine:'2.0 L turbo I4',transmission:'manual',speeds:6,
    hp:275, torque:260, wheelbaseMm:2650,
    sources:[
      'https://www.prnewswire.com/news-releases/hyundai-announces-veloster-n-pricing-performance-package-model-starts-under-30-000--300749624.html',
      'https://www.hyundai-n.com/en/brand/press/hyundai-introduces-2019-veloster-n-first-u.s.-market-n-brand-high-performance-model-20191024',
    ],
  },
  sto:{
    body:'coupe',seats:2,drive:'RWD',fuel:'gas',market:'Europe',
    engine:'5.2 L naturally aspirated V10',transmission:'dct',speeds:7,
    powerKW:470, torqueNm:565, wheelbaseMm:2620,
    sources:[
      'https://www.lamborghini.com/en-en/history/huracan-sto',
      'https://preview.thenewsmarket.com/Previews/lamb/DocumentAssets/572481_v2.pdf#page=7',
    ],
  },
  gt63:{
    body:'fastback',seats:4,drive:'AWD',fuel:'gas',market:'US',
    engine:'4.0 L twin-turbo V8',transmission:'automatic',speeds:9,
    hp:630, torque:664, wheelbaseMm:2951,
    sources:[
      'https://media.mbusa.com/news/2019-mercedes-amg-gt-63-gt-63-s-4-door-coupe-specifications',
      'https://www.mbusa.com/content/dam/mb-nafta/us/brochures/pdf/MY19_AMG_GT_4Door_Coupe_WebPDF_041619.pdf#page=14',
    ],
  },
  grgt:{
    body:'coupe',seats:2,drive:'RWD',fuel:'hybrid',market:'Prototype targets',
    engine:'4.0 L twin-turbo V8 hybrid',transmission:'automatic',speeds:8,
    targetPS:650, targetNm:850, wheelbaseMm:2725,
    sources:[
      'https://global.toyota/en/newsroom/toyota/43622107.html',
      'https://toyota-racing-newsroom.com/blog/customer-racing/artikel/gr-gt-and-gr-gt3-revealed/text',
    ],
  },
  gt86:{
    body:'coupe',seats:4,drive:'RWD',fuel:'gas',market:'UK',
    engine:'2.0 L flat-four',transmission:'manual',speeds:6,
    powerKW:147, torqueNm:205, wheelbaseMm:2570,
    sources:[
      'https://media.toyota.co.uk/toyota-gt-86-passion-from-just-24995/',
      'https://media.toyota.co.uk/vehicles/gt86-archive-2012/',
    ],
  },
}
