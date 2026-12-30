// Short functions of the selected assembly. Operation steps may share an
// assembly but retain their own meaning. Columns: English, Chinese, Hindi, Bengali.
const engine=['Burning fuel drives the pistons to turn the crankshaft.','燃料燃烧推动活塞，使曲轴转动。','ईंधन जलने से पिस्टन चलते हैं और क्रैंकशाफ्ट घूमता है।','জ্বালানি পুড়ে পিস্টন চলে ও ক্র্যাঙ্কশ্যাফ্ট ঘোরে।']
const battery=['The battery stores energy for the electric drive.','电池为电力驱动储存能量。','बैटरी इलेक्ट्रिक ड्राइव के लिए ऊर्जा जमा करती है।','ব্যাটারি বৈদ্যুতিক ড্রাইভের জন্য শক্তি সঞ্চয় করে।']
const motor=['The motor converts electrical power into shaft torque.','电机把电能转化为轴上的扭矩。','मोटर बिजली से शाफ्ट पर टॉर्क पैदा करती है।','মোটর বিদ্যুৎ থেকে শ্যাফ্টে টর্ক তৈরি করে।']
const inverter=['The inverter controls current to the motor to regulate torque.','逆变器控制电机电流来调节扭矩。','इन्वर्टर मोटर का करंट बदलकर टॉर्क नियंत्रित करता है।','ইনভার্টার মোটরের তড়িৎপ্রবাহ বদলে টর্ক নিয়ন্ত্রণ করে।']
const brake=['Friction slows the wheel by converting motion into heat.','摩擦将动能转化为热量，使车轮减速。','घर्षण गति को गर्मी में बदलकर पहिया धीमा करता है।','ঘর্ষণ গতিশক্তিকে তাপে বদলে চাকা ধীর করে।']
const pressure=['Brake fluid transmits pressure to the wheel brakes.','制动液将压力传递到车轮制动器。','ब्रेक फ़्लूइड दबाव को पहियों के ब्रेक तक पहुँचाता है।','ব্রেক তরল চাকার ব্রেকে চাপ পৌঁছে দেয়।']
const gears=['Gearing matches shaft speed and torque to the wheels.','齿轮调整传到车轮的转速和扭矩。','गियर पहियों तक जाने वाली गति और टॉर्क बदलते हैं।','গিয়ার চাকায় পৌঁছানো গতি ও টর্ক বদলায়।']
const drive=['Shafts carry torque to the driven wheels.','传动轴将扭矩传到驱动轮。','शाफ्ट टॉर्क को चालित पहियों तक पहुँचाते हैं।','শ্যাফ্ট চালিত চাকায় টর্ক পৌঁছে দেয়।']
const wheels=['The tires transmit driving, braking and steering forces to the road.','轮胎把驱动、制动和转向力传递到路面。','टायर सड़क तक गति, ब्रेक और मोड़ के बल पहुँचाते हैं।','টায়ার রাস্তায় চালনা, ব্রেক ও বাঁক নেওয়ার বল পৌঁছে দেয়।']
const cooling=['The cooling circuit carries heat away from hot components.','冷却回路带走部件的热量。','कूलिंग सर्किट गर्म पुर्ज़ों से गर्मी हटाता है।','কুলিং সার্কিট গরম যন্ত্রাংশ থেকে তাপ সরায়।']
const frame=['The structure supports the cabin and suspension loads.','车架承受座舱和悬架的载荷。','ढाँचा केबिन और सस्पेंशन का भार संभालता है।','কাঠামো কেবিন ও সাসপেনশনের ভার বহন করে।']
const cabin=['The cabin houses the occupants and driving controls.','座舱为乘员和驾驶设备提供空间。','केबिन में यात्री और ड्राइविंग नियंत्रण होते हैं।','কেবিনে যাত্রী ও চালনার নিয়ন্ত্রণ থাকে।']
const hybrid=['Electric machines convert energy between electricity and shaft rotation.','电机在电能和机械转动之间转换能量。','विद्युत मशीनें बिजली और घूर्णन के बीच ऊर्जा बदलती हैं।','বৈদ্যুতিক যন্ত্র বিদ্যুৎ ও ঘূর্ণনের মধ্যে শক্তি বদলায়।']
export const explanations={
  engine,battery,pack:battery,ipu:battery,hybrid,inverter,gearbox:gears,transaxle:gears,drive,
  brakes:brake,wheelBrake:brake,brakeSystem:brake,frontBrake:brake,drum:brake,brakeControls:pressure,
  rearUnit:motor,frontUnit:motor,rear:motor,front:motor,cut:drive,thermal:cooling,cooling,
  wheels,frontWheel:wheels,frame,structure:frame,cab:cabin,cabin,
  Inverter:inverter,Motor:motor,Hydraulics:pressure,
  Pedal:['The pedal communicates how much braking the driver wants.','踏板传达驾驶员的制动需求。','पैडल बताता है कि चालक कितना ब्रेक लगाना चाहता है।','প্যাডেল চালকের চাহিদামতো ব্রেকের সংকেত দেয়।'],
  'ABS valves':['The valves adjust brake pressure to help prevent wheel lock.','阀门调节制动压力，防止车轮抱死。','वाल्व दबाव बदलकर पहिए को लॉक होने से बचाते हैं।','ভালভ চাপ বদলে চাকা লক হওয়া ঠেকায়।'],
  Generator:['The generator converts shaft rotation into electrical energy.','发电机把转动转化为电能。','जनरेटर घूर्णन से बिजली बनाता है।','জেনারেটর ঘূর্ণন থেকে বিদ্যুৎ তৈরি করে।'],
  boost:['Exhaust spins a turbine that drives a compressor to push more air into the engine.','废气驱动涡轮，带动压气机将更多空气送入发动机。','निकास गैस टर्बाइन घुमाती है जिससे कंप्रेसर इंजन में अधिक हवा भेजता है।','নিষ্কাশন গ্যাস টারবাইন ঘোরায়, যা কম্প্রেসর চালিয়ে ইঞ্জিনে বেশি বাতাস পাঠায়।'],
  valves:['The valves time the flow of fresh air and exhaust gases.','气门控制进气和排气的时机。','वाल्व हवा के प्रवेश और गैस के निकास का समय तय करते हैं।','ভালভ বায়ু প্রবেশ ও গ্যাস নির্গমনের সময় নিয়ন্ত্রণ করে।'],
  intake:['The intake supplies filtered air for combustion.','进气系统为燃烧提供过滤后的空气。','इंटेक दहन के लिए साफ़ हवा देता है।','ইনটেক দহনের জন্য পরিশোধিত বাতাস দেয়।'],
  blower:['The engine drives a compressor to pack more air into each cylinder.','发动机带动压气机，向气缸输送更多空气。','इंजन कंप्रेसर चलाकर सिलेंडर में ज़्यादा हवा भेजता है।','ইঞ্জিন কম্প্রেসর চালিয়ে সিলিন্ডারে বেশি বাতাস পাঠায়।'],
  exhaust:['The exhaust routes burned gases away from the engine and reduces noise.','排气系统排出废气并降低噪音。','एग्ज़ॉस्ट गैस बाहर निकालता है और शोर कम करता है।','এক্সহস্ট পোড়া গ্যাস বের করে ও শব্দ কমায়।'],
  differential:['The differential lets the wheels turn at different speeds in a bend.','差速器让车轮在转弯时以不同速度转动。','डिफरेंशियल मोड़ पर पहियों को अलग गति से घूमने देता है।','ডিফারেনশিয়াল বাঁকে চাকা দুটিকে ভিন্ন গতিতে ঘুরতে দেয়।'],
  suspension:['The suspension absorbs bumps and keeps the tires in contact with the road.','悬架吸收颠簸，使轮胎贴合路面。','सस्पेंशन झटके सोखता है और टायरों को सड़क पर रखता है।','সাসপেনশন ধাক্কা সামলায় ও টায়ার রাস্তায় ধরে রাখে।'],
  charging:['The charge port connects an external power source to the charging circuit.','充电口将外部电源连接到充电电路。','चार्ज पोर्ट बाहरी बिजली को चार्जिंग सर्किट से जोड़ता है।','চার্জ পোর্ট বাইরের উৎসকে চার্জিং সার্কিটে যুক্ত করে।'],
  switchgear:['High-voltage switches connect or isolate the battery.','高压开关接通或隔离电池。','हाई वोल्टेज स्विच बैटरी जोड़ते या अलग करते हैं।','উচ্চ ভোল্টেজ সুইচ ব্যাটারি যুক্ত বা বিচ্ছিন্ন করে।'],
  sensors:['The cameras capture the surroundings for driver assistance.','摄像头采集周围环境信息，辅助驾驶。','कैमरे चालक की सहायता के लिए आसपास के दृश्य लेते हैं।','ক্যামেরা চালককে সহায়তার জন্য চারপাশের দৃশ্য ধারণ করে।'],
  headlights:['Headlights illuminate the road ahead.','前灯照亮前方道路。','हेडलाइट सामने की सड़क रोशन करती हैं।','হেডলাইট সামনের রাস্তা আলোকিত করে।'],
  taillights:['Rear lights make the vehicle visible to following drivers.','尾灯让后车驾驶员看到车辆。','पिछली लाइटें पीछे के चालक को गाड़ी दिखाती हैं।','পেছনের আলো অন্য চালককে গাড়িটি দেখতে সাহায্য করে।'],
  cockpit:['The instruments show vehicle status and speed.','仪表显示车况和车速。','मीटर गाड़ी की स्थिति और गति दिखाते हैं।','যন্ত্রগুলো গাড়ির অবস্থা ও গতি দেখায়।'],
  seats:['The seats support occupants and position them for the restraints.','座椅支撑乘员，让约束装置正常发挥作用。','सीट यात्रियों को सहारा और बेल्ट के लिए सही स्थिति देती है।','আসন যাত্রীদের সমর্থন দেয় ও বেল্টের জন্য সঠিক অবস্থানে রাখে।'],
  body:['The outer panels shape airflow and shield the cabin from weather.','外部面板引导气流，保护座舱免受风雨。','बाहरी पैनल हवा को दिशा देते हैं और केबिन की रक्षा करते हैं।','বাইরের প্যানেল বাতাস চালিত করে ও কেবিন রক্ষা করে।'],
}
