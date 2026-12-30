// Keep each market's original rating and test cycle. No EPA conversions.
export const international={
  captiva: {
    market:'Ecuador', body:'suv', seats:7, drive:'FWD', fuel:'gas',
    engine:'1.5 L turbo inline-4', transmission:'cvt', hp:149, wheelbaseMm:2750,
    sources:[
      'https://www.chevroletqatar.com/static/pdfs/24_chev_captiva_om_en_us_i_mem_2023sep06_hi.pdf#page=186',
      'https://www.chevrolet.com.ec/content/dam/chevrolet/south-america/ecuador/espanol/index/technical-sheets/pdfs-enero-2024/suvs/ficha-tecnica-captiva-ecuador.pdf#page=2',
    ],
  },
  u9:{
    body:'coupe',seats:2,drive:'AWD',fuel:'ev',engine:'Four independent motors',transmission:'single',
    market:'China · CLTC',powerKW:960,torqueNm:1680,batteryKWh:80,sprint:2.36,cycle:'CLTC',ratedKm:450,
    sources:[
      'https://www.yangwangauto.com/car-u9-detail?forcePlat=h5',
      'https://www.byd.com/us/news-list/YANGWANG-Launched-the-U9-Priced-at-1-68-Million-RMB',
    ]
  },
  seal:{
    body:'sedan',seats:5,drive:'AWD',fuel:'ev',engine:'Dual electric motors',transmission:'single',
    market:'Europe · WLTP',powerKW:390,torqueNm:670,batteryKWh:82.5,sprint:3.8,cycle:'WLTP',ratedKm:520,
    sources:[
      'https://press.bydauto.be/byd-seal-arrives-in-europe-setting-the-standard-in-breakthrough-technology-and-stunning-design',
      'https://www.byd.com/content/dam/byd-site/hr/pdfs/seal/BYD_SEAL-0224-BPS-EN-V4-web.pdf',
    ]
  },
  nx350h:{
    body:'suv',seats:5,drive:'AWD',fuel:'hybrid',engine:'2.5 L inline-4',transmission:'eCVT',
    market:'Australia · ADR',powerKW:179,combinedL:5,sprint:7.7,
    sources:[
      'https://www.lexus.com.au/news/2025/07/powerful-and-efficient-lexus-plug-in-hybrid-technology-extends-to-the-nx-luxury-grade',
      'https://pressroom.lexus.com.au/PressKit?pk-code=8aa1a0be-a10b-4989-8561-b0a938fe3b90',
    ]
  },
  everest:{
    body:'suv',seats:7,drive:'4WD',fuel:'diesel',engine:'3.0 L turbo diesel V6',transmission:'automatic',speeds:10,
    market:'Australia · ADR',powerKW:184,torqueNm:600,combinedL:8.5,
    sources:[
      'https://resource.digitaldealer.com.au/pdf/1159477458641274a5246e7248528841.pdf#page=13',
      'https://www.carexpert.com.au/car-reviews/2023-ford-everest-sport-review',
    ]
  },
  gryaris:{
    body:'hatchback',seats:4,drive:'AWD',fuel:'gas',engine:'1.6 L turbo I3',transmission:'manual',speeds:6,
    market:'Japan · WLTC',powerKW:200,torqueNm:370,combinedKmL:13.6,
    sources:[
      'https://global.toyota/en/newsroom/toyota/30976389.html',
      'https://autocatalogarchive.com/wp-content/uploads/2022/01/Toyota-Yaris-GR-2021-JPN.pdf#page=49',
    ]
  },
  g700:{
    body:'suv',seats:5,drive:'4WD',fuel:'gas',engine:'4.0 L twin-turbo V8',transmission:'automatic',speeds:9,
    market:'BRABUS 700',powerKW:515,torqueNm:950,sprint:4.3,
    sources:[
      'https://www.brabus.com/en-int/cars/tuning/based-on-mercedes/overview/article/p/g-klasse/w-463a/amg-g-63-463a/464-b40-700-99.html',
      'https://www.mercedes-amg.com/en/g-class-suv',
    ]
  },
  amggt3:{
    body:'coupe',seats:1,drive:'RWD',fuel:'gas',engine:'6.3 L V8',transmission:'sequential',speeds:6,
    market:'GT3 · Power varies by regulation',powerKW:404,wheelbaseMm:2625,
    sources:[
      'https://customerracing.mercedes-amg.com/dam/acr/dokumente/2020/2020_GT3-GT4_Brochure.pdf/_jcr_content/renditions/original.1596443534004./2020_GT3-GT4_Brochure.pdf',
      'https://presse.mercedes-benz.at/news-mercedes-amg-gt-familie?id=53608&l=deutsch&menueid=0',
    ]
  },
  rs7r:{
    body:'fastback',seats:5,drive:'AWD',fuel:'gas',engine:'4.0 L twin-turbo V8',transmission:'automatic',speeds:8,
    market:'Europe · ABT Power',powerKW:544,torqueNm:920,
    sources:[
      'https://www.abt-sportsline.com/fileadmin/user_upload/ABT_Flyer_RS7-R_en_aktuell_11_22_2.pdf',
      'https://www.abt-sportsline.com/tuning-news/detail/limited-special-edition-abt-rs7-r-puts-out-740-hp0',
    ]
  },
}
