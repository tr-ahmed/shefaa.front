import { Injectable, signal } from '@angular/core';

export interface AreaOption {
  key: string;
  ar: string;
  en: string;
}

export interface GovernorateOption {
  key: string;
  ar: string;
  en: string;
  lat: number;
  lng: number;
  areas: AreaOption[];
}

export const EGYPT_GOVERNORATES: GovernorateOption[] = [
  {
    key: 'cairo', ar: 'القاهرة', en: 'Cairo', lat: 30.0444, lng: 31.2357,
    areas: [
      { key: 'nasr_city', ar: 'مدينة نصر', en: 'Nasr City' },
      { key: 'heliopolis', ar: 'مصر الجديدة', en: 'Heliopolis' },
      { key: 'maadi', ar: 'المعادي', en: 'Maadi' },
      { key: 'new_cairo', ar: 'القاهرة الجديدة / التجمع', en: 'New Cairo' },
      { key: 'madinaty', ar: 'مدينتي', en: 'Madinaty' },
      { key: 'rehab', ar: 'الرحاب', en: 'El Rehab' },
      { key: 'shorouk', ar: 'الشروق', en: 'El Shorouk' },
      { key: 'badr', ar: 'بدر', en: 'Badr City' },
      { key: 'new_capital', ar: 'العاصمة الإدارية', en: 'New Administrative Capital' },
      { key: 'shubra', ar: 'شبرا', en: 'Shubra' },
      { key: 'zamalek', ar: 'الزمالك', en: 'Zamalek' },
      { key: 'downtown', ar: 'وسط البلد', en: 'Downtown' },
      { key: 'abbasia', ar: 'العباسية', en: 'Abbasia' },
      { key: 'mokattam', ar: 'المقطم', en: 'Mokattam' },
      { key: 'hadayek_el_kobba', ar: 'حدائق القبة', en: 'Hadayek El Kobba' },
      { key: 'zeitoun', ar: 'الزيتون', en: 'El Zeitoun' },
      { key: 'matariya', ar: 'المطرية', en: 'El Matariya' },
      { key: 'ain_shams', ar: 'عين شمس', en: 'Ain Shams' },
      { key: 'marg', ar: 'المرج', en: 'El Marg' },
      { key: 'salam', ar: 'مدينة السلام', en: 'El Salam' },
      { key: 'nozha', ar: 'النزهة', en: 'El Nozha' },
      { key: 'helwan', ar: 'حلوان', en: 'Helwan' },
      { key: 'masr_el_kadima', ar: 'مصر القديمة', en: 'Old Cairo' },
      { key: 'sayeda_zeinab', ar: 'السيدة زينب', en: 'Sayeda Zeinab' },
      { key: 'basatin', ar: 'البساتين', en: 'El Basatin' },
      { key: 'dar_el_salam', ar: 'دار السلام', en: 'Dar El Salam' },
      { key: 'khalifa', ar: 'الخليفة', en: 'El Khalifa' },
      { key: 'manial', ar: 'المنيل', en: 'El Manial' },
    ]
  },
  {
    key: 'giza', ar: 'الجيزة', en: 'Giza', lat: 30.0131, lng: 31.2089,
    areas: [
      { key: 'dokki', ar: 'الدقي', en: 'Dokki' },
      { key: 'mohandessin', ar: 'المهندسين', en: 'Mohandessin' },
      { key: 'agouza', ar: 'العجوزة', en: 'Agouza' },
      { key: 'october', ar: '6 أكتوبر', en: '6th of October' },
      { key: 'sheikh_zayed', ar: 'الشيخ زايد', en: 'Sheikh Zayed' },
      { key: 'hadayek_october', ar: 'حدائق أكتوبر', en: 'Hadayek October' },
      { key: 'hadayek_el_ahram', ar: 'حدائق الأهرام', en: 'Hadayek El Ahram' },
      { key: 'haram', ar: 'الهرم', en: 'Haram' },
      { key: 'faisal', ar: 'فيصل', en: 'Faisal' },
      { key: 'omrania', ar: 'العمرانية', en: 'El Omrania' },
      { key: 'bulaq_el_dakrour', ar: 'بولاق الدكرور', en: 'Bulaq El Dakrour' },
      { key: 'imbaba', ar: 'إمبابة', en: 'Imbaba' },
      { key: 'warraq', ar: 'الوراق', en: 'El Warraq' },
      { key: 'kirdasa', ar: 'كرداسة', en: 'Kirdasa' },
      { key: 'ausim', ar: 'أوسيم', en: 'Ausim' },
      { key: 'abu_el_nomros', ar: 'أبو النمرس', en: 'Abu El Nomros' },
      { key: 'hawamdiya', ar: 'الحوامدية', en: 'El Hawamdiya' },
      { key: 'badrashin', ar: 'البدرشين', en: 'El Badrashin' },
      { key: 'ayat', ar: 'العياط', en: 'El Ayat' },
      { key: 'saff', ar: 'الصف', en: 'El Saff' },
      { key: 'atfih', ar: 'أطفيح', en: 'Atfih' },
      { key: 'manshiyat_el_qanater', ar: 'منشأة القناطر', en: 'Manshiyat El Qanater' },
      { key: 'bahariya', ar: 'الواحات البحرية', en: 'Bahariya Oasis' },
    ]
  },
  {
    key: 'alexandria', ar: 'الإسكندرية', en: 'Alexandria', lat: 31.2001, lng: 29.9187,
    areas: [
      { key: 'smouha', ar: 'سموحة', en: 'Smouha' },
      { key: 'sidi_gaber', ar: 'سيدي جابر', en: 'Sidi Gaber' },
      { key: 'sidi_bishr', ar: 'سيدي بشر', en: 'Sidi Bishr' },
      { key: 'raml', ar: 'محطة الرمل', en: 'Mahattet El Raml' },
      { key: 'miami', ar: 'ميامي', en: 'Miami' },
      { key: 'louran', ar: 'لوران', en: 'Louran' },
      { key: 'glim', ar: 'جليم', en: 'Glim' },
      { key: 'stanley', ar: 'ستانلي', en: 'Stanley' },
      { key: 'roushdy', ar: 'رشدي', en: 'Roushdy' },
      { key: 'sporting', ar: 'سبورتنج', en: 'Sporting' },
      { key: 'ibrahimia', ar: 'الإبراهيمية', en: 'Ibrahimia' },
      { key: 'mandara', ar: 'المندرة', en: 'El Mandara' },
      { key: 'montaza', ar: 'المنتزه', en: 'El Montaza' },
      { key: 'asafra', ar: 'العصافرة', en: 'El Asafra' },
      { key: 'moharam_bek', ar: 'محرم بك', en: 'Moharam Bek' },
      { key: 'agami', ar: 'العجمي', en: 'El Agami' },
      { key: 'amreya', ar: 'العامرية', en: 'El Amreya' },
      { key: 'borg_el_arab', ar: 'برج العرب', en: 'Borg El Arab' },
      { key: 'dekheila', ar: 'الدخيلة', en: 'El Dekheila' },
    ]
  },
  {
    key: 'dakahlia', ar: 'الدقهلية', en: 'Dakahlia', lat: 31.0409, lng: 31.3785,
    areas: [
      { key: 'mansoura', ar: 'المنصورة', en: 'Mansoura' },
      { key: 'talkha', ar: 'طلخا', en: 'Talkha' },
      { key: 'mit_ghamr', ar: 'ميت غمر', en: 'Mit Ghamr' },
      { key: 'aga', ar: 'أجا', en: 'Aga' },
      { key: 'sinbillawin', ar: 'السنبلاوين', en: 'El Senbellawein' },
      { key: 'dekernes', ar: 'دكرنس', en: 'Dekernes' },
      { key: 'belqas', ar: 'بلقاس', en: 'Belqas' },
      { key: 'shirbin', ar: 'شربين', en: 'Shirbin' },
      { key: 'manzala', ar: 'المنزلة', en: 'El Manzala' },
      { key: 'matariya_dak', ar: 'المطرية', en: 'El Matariya' },
      { key: 'minyat_el_nasr', ar: 'منية النصر', en: 'Minyat El Nasr' },
      { key: 'bani_ubeid', ar: 'بني عبيد', en: 'Bani Ubeid' },
      { key: 'nabaroh', ar: 'نبروه', en: 'Nabaroh' },
      { key: 'gamasa', ar: 'جمصة', en: 'Gamasa' },
      { key: 'tamay_el_amdeed', ar: 'تمي الأمديد', en: 'Tamay El Amdeed' },
      { key: 'gamaliya', ar: 'الجمالية', en: 'El Gamaliya' },
      { key: 'mit_salsil', ar: 'ميت سلسيل', en: 'Mit Salsil' },
      { key: 'mahalet_damana', ar: 'محلة دمنة', en: 'Mahalet Damana' },
    ]
  },
  {
    key: 'sharqia', ar: 'الشرقية', en: 'Sharqia', lat: 30.5877, lng: 31.5020,
    areas: [
      { key: 'zagazig', ar: 'الزقازيق', en: 'Zagazig' },
      { key: '10th_ramadan', ar: 'العاشر من رمضان', en: '10th of Ramadan' },
      { key: 'belbeis', ar: 'بلبيس', en: 'Belbeis' },
      { key: 'minya_el_qamh', ar: 'منيا القمح', en: 'Minya El Qamh' },
      { key: 'faqous', ar: 'فاقوس', en: 'Faqous' },
      { key: 'abu_hammad', ar: 'أبو حماد', en: 'Abu Hammad' },
      { key: 'abu_kabir', ar: 'أبو كبير', en: 'Abu Kabir' },
      { key: 'hehia', ar: 'ههيا', en: 'Hehia' },
      { key: 'kafr_saqr', ar: 'كفر صقر', en: 'Kafr Saqr' },
      { key: 'deirb_negm', ar: 'ديرب نجم', en: 'Deirb Negm' },
      { key: 'husseiniya', ar: 'الحسينية', en: 'El Husseiniya' },
      { key: 'ibrahimiya', ar: 'الإبراهيمية', en: 'El Ibrahimiya' },
      { key: 'mashtool_el_souk', ar: 'مشتول السوق', en: 'Mashtool El Souk' },
      { key: 'qenayat', ar: 'القنايات', en: 'El Qenayat' },
      { key: 'qareen', ar: 'القرين', en: 'El Qareen' },
      { key: 'salhia', ar: 'الصالحية الجديدة', en: 'New Salhia' },
      { key: 'awlad_saqr', ar: 'أولاد صقر', en: 'Awlad Saqr' },
    ]
  },
  {
    key: 'qalyubia', ar: 'القليوبية', en: 'Qalyubia', lat: 30.4660, lng: 31.1848,
    areas: [
      { key: 'banha', ar: 'بنها', en: 'Banha' },
      { key: 'shubra_el_kheima', ar: 'شبرا الخيمة', en: 'Shubra El Kheima' },
      { key: 'obour', ar: 'العبور', en: 'Obour City' },
      { key: 'qalyub', ar: 'قليوب', en: 'Qalyub' },
      { key: 'qanatir', ar: 'القناطر الخيرية', en: 'El Qanatir El Khayriya' },
      { key: 'toukh', ar: 'طوخ', en: 'Toukh' },
      { key: 'shibin_el_qanatir', ar: 'شبين القناطر', en: 'Shibin El Qanatir' },
      { key: 'khanka', ar: 'الخانكة', en: 'El Khanka' },
      { key: 'khusus', ar: 'الخصوص', en: 'El Khusus' },
      { key: 'kafr_shukr', ar: 'كفر شكر', en: 'Kafr Shukr' },
      { key: 'qaha', ar: 'قها', en: 'Qaha' },
    ]
  },
  {
    key: 'gharbia', ar: 'الغربية', en: 'Gharbia', lat: 30.7865, lng: 31.0004,
    areas: [
      { key: 'tanta', ar: 'طنطا', en: 'Tanta' },
      { key: 'mahalla', ar: 'المحلة الكبرى', en: 'El Mahalla El Kubra' },
      { key: 'kafr_el_zayat', ar: 'كفر الزيات', en: 'Kafr El Zayat' },
      { key: 'zefta', ar: 'زفتى', en: 'Zefta' },
      { key: 'samanoud', ar: 'سمنود', en: 'Samanoud' },
      { key: 'santa', ar: 'السنطة', en: 'El Santa' },
      { key: 'basyoun', ar: 'بسيون', en: 'Basyoun' },
      { key: 'qutour', ar: 'قطور', en: 'Qutour' },
    ]
  },
  {
    key: 'monufia', ar: 'المنوفية', en: 'Monufia', lat: 30.5972, lng: 30.9876,
    areas: [
      { key: 'shibin', ar: 'شبين الكوم', en: 'Shibin El Kom' },
      { key: 'sadat', ar: 'مدينة السادات', en: 'Sadat City' },
      { key: 'menouf', ar: 'منوف', en: 'Menouf' },
      { key: 'ashmoun', ar: 'أشمون', en: 'Ashmoun' },
      { key: 'quesna', ar: 'قويسنا', en: 'Quesna' },
      { key: 'bagour', ar: 'الباجور', en: 'El Bagour' },
      { key: 'berket_el_sabaa', ar: 'بركة السبع', en: 'Berket El Sabaa' },
      { key: 'tala', ar: 'تلا', en: 'Tala' },
      { key: 'shohada', ar: 'الشهداء', en: 'El Shohada' },
      { key: 'sers_el_lyan', ar: 'سرس الليان', en: 'Sers El Lyan' },
    ]
  },
  {
    key: 'beheira', ar: 'البحيرة', en: 'Beheira', lat: 31.0379, lng: 30.4726,
    areas: [
      { key: 'damanhour', ar: 'دمنهور', en: 'Damanhour' },
      { key: 'kafr_el_dawar', ar: 'كفر الدوار', en: 'Kafr El Dawar' },
      { key: 'rashid', ar: 'رشيد', en: 'Rashid' },
      { key: 'edko', ar: 'إدكو', en: 'Edko' },
      { key: 'abu_el_matamir', ar: 'أبو المطامير', en: 'Abu El Matamir' },
      { key: 'abu_hommos', ar: 'أبو حمص', en: 'Abu Hommos' },
      { key: 'delengat', ar: 'الدلنجات', en: 'El Delengat' },
      { key: 'mahmoudiya', ar: 'المحمودية', en: 'El Mahmoudiya' },
      { key: 'rahmaniya', ar: 'الرحمانية', en: 'El Rahmaniya' },
      { key: 'itay_el_barud', ar: 'إيتاي البارود', en: 'Itay El Barud' },
      { key: 'hosh_eissa', ar: 'حوش عيسى', en: 'Hosh Eissa' },
      { key: 'shubrakhit', ar: 'شبراخيت', en: 'Shubrakhit' },
      { key: 'kom_hamada', ar: 'كوم حمادة', en: 'Kom Hamada' },
      { key: 'badr_beheira', ar: 'بدر', en: 'Badr' },
      { key: 'wadi_el_natrun', ar: 'وادي النطرون', en: 'Wadi El Natrun' },
      { key: 'nubaria', ar: 'النوبارية الجديدة', en: 'New Nubaria' },
    ]
  },
  {
    key: 'kafr_el_sheikh', ar: 'كفر الشيخ', en: 'Kafr El Sheikh', lat: 31.1107, lng: 30.9388,
    areas: [
      { key: 'kafr_el_sheikh_city', ar: 'كفر الشيخ', en: 'Kafr El Sheikh City' },
      { key: 'desouk', ar: 'دسوق', en: 'Desouk' },
      { key: 'fuwah', ar: 'فوه', en: 'Fuwah' },
      { key: 'metoubes', ar: 'مطوبس', en: 'Metoubes' },
      { key: 'baltim', ar: 'بلطيم / البرلس', en: 'Baltim / El Burullus' },
      { key: 'hamoul', ar: 'الحامول', en: 'El Hamoul' },
      { key: 'biyala', ar: 'بيلا', en: 'Biyala' },
      { key: 'riyad', ar: 'الرياض', en: 'El Riyad' },
      { key: 'sidi_salem', ar: 'سيدي سالم', en: 'Sidi Salem' },
      { key: 'qallin', ar: 'قلين', en: 'Qallin' },
    ]
  },
  {
    key: 'damietta', ar: 'دمياط', en: 'Damietta', lat: 31.4175, lng: 31.8144,
    areas: [
      { key: 'damietta_city', ar: 'دمياط', en: 'Damietta City' },
      { key: 'new_damietta', ar: 'دمياط الجديدة', en: 'New Damietta' },
      { key: 'ras_el_bar', ar: 'رأس البر', en: 'Ras El Bar' },
      { key: 'faraskour', ar: 'فارسكور', en: 'Faraskour' },
      { key: 'zarqa', ar: 'الزرقا', en: 'El Zarqa' },
      { key: 'kafr_saad', ar: 'كفر سعد', en: 'Kafr Saad' },
      { key: 'kafr_el_battikh', ar: 'كفر البطيخ', en: 'Kafr El Battikh' },
      { key: 'ezbet_el_borg', ar: 'عزبة البرج', en: 'Ezbet El Borg' },
      { key: 'mit_abu_ghaleb', ar: 'ميت أبو غالب', en: 'Mit Abu Ghaleb' },
    ]
  },
  {
    key: 'portsaid', ar: 'بورسعيد', en: 'Port Said', lat: 31.2653, lng: 32.3019,
    areas: [
      { key: 'sharq', ar: 'حي الشرق', en: 'El Sharq' },
      { key: 'arab', ar: 'حي العرب', en: 'El Arab' },
      { key: 'manakh', ar: 'حي المناخ', en: 'El Manakh' },
      { key: 'dawahy', ar: 'حي الضواحي', en: 'El Dawahy' },
      { key: 'zohour', ar: 'حي الزهور', en: 'El Zohour' },
      { key: 'ganoub', ar: 'حي الجنوب', en: 'El Ganoub' },
      { key: 'port_fouad', ar: 'بورفؤاد', en: 'Port Fouad' },
    ]
  },
  {
    key: 'ismailia', ar: 'الإسماعيلية', en: 'Ismailia', lat: 30.5965, lng: 32.2715,
    areas: [
      { key: 'ismailia_city', ar: 'الإسماعيلية', en: 'Ismailia City' },
      { key: 'fayed', ar: 'فايد', en: 'Fayed' },
      { key: 'qantara_sharq', ar: 'القنطرة شرق', en: 'Qantara East' },
      { key: 'qantara_gharb', ar: 'القنطرة غرب', en: 'Qantara West' },
      { key: 'tal_el_kebir', ar: 'التل الكبير', en: 'El Tal El Kebir' },
      { key: 'abu_suweir', ar: 'أبو صوير', en: 'Abu Suweir' },
      { key: 'qassasin', ar: 'القصاصين', en: 'El Qassasin' },
    ]
  },
  {
    key: 'suez', ar: 'السويس', en: 'Suez', lat: 29.9668, lng: 32.5498,
    areas: [
      { key: 'suez_city', ar: 'حي السويس', en: 'Suez District' },
      { key: 'arbaeen', ar: 'حي الأربعين', en: 'El Arbaeen' },
      { key: 'faisal_suez', ar: 'حي فيصل', en: 'Faisal' },
      { key: 'ganayen', ar: 'حي الجناين', en: 'El Ganayen' },
      { key: 'ataqa', ar: 'حي عتاقة', en: 'Ataqa' },
      { key: 'ain_sokhna', ar: 'العين السخنة', en: 'Ain Sokhna' },
    ]
  },
  {
    key: 'fayoum', ar: 'الفيوم', en: 'Fayoum', lat: 29.3084, lng: 30.8428,
    areas: [
      { key: 'fayoum_city', ar: 'الفيوم', en: 'Fayoum City' },
      { key: 'sinnuris', ar: 'سنورس', en: 'Sinnuris' },
      { key: 'tamiya', ar: 'طامية', en: 'Tamiya' },
      { key: 'etsa', ar: 'إطسا', en: 'Etsa' },
      { key: 'ibshaway', ar: 'إبشواي', en: 'Ibshaway' },
      { key: 'youssef_el_seddik', ar: 'يوسف الصديق', en: 'Youssef El Seddik' },
      { key: 'new_fayoum', ar: 'الفيوم الجديدة', en: 'New Fayoum' },
    ]
  },
  {
    key: 'beni_suef', ar: 'بني سويف', en: 'Beni Suef', lat: 29.0661, lng: 31.0994,
    areas: [
      { key: 'beni_suef_city', ar: 'بني سويف', en: 'Beni Suef City' },
      { key: 'new_beni_suef', ar: 'بني سويف الجديدة', en: 'New Beni Suef' },
      { key: 'wasta', ar: 'الواسطى', en: 'El Wasta' },
      { key: 'nasser', ar: 'ناصر', en: 'Nasser' },
      { key: 'ehnasia', ar: 'إهناسيا', en: 'Ehnasia' },
      { key: 'beba', ar: 'ببا', en: 'Beba' },
      { key: 'samasta', ar: 'سمسطا', en: 'Samasta' },
      { key: 'fashn', ar: 'الفشن', en: 'El Fashn' },
    ]
  },
  {
    key: 'minya', ar: 'المنيا', en: 'Minya', lat: 28.1099, lng: 30.7503,
    areas: [
      { key: 'minya_city', ar: 'المنيا', en: 'Minya City' },
      { key: 'new_minya', ar: 'المنيا الجديدة', en: 'New Minya' },
      { key: 'edwa', ar: 'العدوة', en: 'El Edwa' },
      { key: 'maghagha', ar: 'مغاغة', en: 'Maghagha' },
      { key: 'beni_mazar', ar: 'بني مزار', en: 'Beni Mazar' },
      { key: 'matay', ar: 'مطاي', en: 'Matay' },
      { key: 'samalut', ar: 'سمالوط', en: 'Samalut' },
      { key: 'abu_qurqas', ar: 'أبو قرقاص', en: 'Abu Qurqas' },
      { key: 'mallawi', ar: 'ملوي', en: 'Mallawi' },
      { key: 'deir_mawas', ar: 'دير مواس', en: 'Deir Mawas' },
    ]
  },
  {
    key: 'assiut', ar: 'أسيوط', en: 'Assiut', lat: 27.1809, lng: 31.1837,
    areas: [
      { key: 'assiut_city', ar: 'أسيوط', en: 'Assiut City' },
      { key: 'new_assiut', ar: 'أسيوط الجديدة', en: 'New Assiut' },
      { key: 'dairut', ar: 'ديروط', en: 'Dairut' },
      { key: 'qusiya', ar: 'القوصية', en: 'El Qusiya' },
      { key: 'manfalut', ar: 'منفلوط', en: 'Manfalut' },
      { key: 'abnoub', ar: 'أبنوب', en: 'Abnoub' },
      { key: 'fath', ar: 'الفتح', en: 'El Fath' },
      { key: 'abu_tig', ar: 'أبو تيج', en: 'Abu Tig' },
      { key: 'ghanayem', ar: 'الغنايم', en: 'El Ghanayem' },
      { key: 'sahel_selim', ar: 'ساحل سليم', en: 'Sahel Selim' },
      { key: 'badari', ar: 'البداري', en: 'El Badari' },
      { key: 'sedfa', ar: 'صدفا', en: 'Sedfa' },
    ]
  },
  {
    key: 'sohag', ar: 'سوهاج', en: 'Sohag', lat: 26.5569, lng: 31.6948,
    areas: [
      { key: 'sohag_city', ar: 'سوهاج', en: 'Sohag City' },
      { key: 'new_sohag', ar: 'سوهاج الجديدة', en: 'New Sohag' },
      { key: 'akhmim', ar: 'أخميم', en: 'Akhmim' },
      { key: 'girga', ar: 'جرجا', en: 'Girga' },
      { key: 'tahta', ar: 'طهطا', en: 'Tahta' },
      { key: 'tema', ar: 'طما', en: 'Tema' },
      { key: 'maragha', ar: 'المراغة', en: 'El Maragha' },
      { key: 'geheina', ar: 'جهينة', en: 'Geheina' },
      { key: 'balyana', ar: 'البلينا', en: 'El Balyana' },
      { key: 'monshaa', ar: 'المنشأة', en: 'El Monshaa' },
      { key: 'dar_el_salam_sohag', ar: 'دار السلام', en: 'Dar El Salam' },
      { key: 'saqulta', ar: 'ساقلتة', en: 'Saqulta' },
      { key: 'usayrat', ar: 'العسيرات', en: 'El Usayrat' },
    ]
  },
  {
    key: 'qena', ar: 'قنا', en: 'Qena', lat: 26.1551, lng: 32.7160,
    areas: [
      { key: 'qena_city', ar: 'قنا', en: 'Qena City' },
      { key: 'new_qena', ar: 'قنا الجديدة', en: 'New Qena' },
      { key: 'nag_hammadi', ar: 'نجع حمادي', en: 'Nag Hammadi' },
      { key: 'qous', ar: 'قوص', en: 'Qous' },
      { key: 'deshna', ar: 'دشنا', en: 'Deshna' },
      { key: 'abu_tesht', ar: 'أبو تشت', en: 'Abu Tesht' },
      { key: 'farshout', ar: 'فرشوط', en: 'Farshout' },
      { key: 'waqf', ar: 'الوقف', en: 'El Waqf' },
      { key: 'qift', ar: 'قفط', en: 'Qift' },
      { key: 'naqada', ar: 'نقادة', en: 'Naqada' },
    ]
  },
  {
    key: 'luxor', ar: 'الأقصر', en: 'Luxor', lat: 25.6872, lng: 32.6396,
    areas: [
      { key: 'luxor_city', ar: 'الأقصر', en: 'Luxor City' },
      { key: 'new_thebes', ar: 'طيبة الجديدة', en: 'New Thebes' },
      { key: 'esna', ar: 'إسنا', en: 'Esna' },
      { key: 'armant', ar: 'أرمنت', en: 'Armant' },
      { key: 'qurna', ar: 'القرنة', en: 'El Qurna' },
      { key: 'bayadiya', ar: 'البياضية', en: 'El Bayadiya' },
      { key: 'tod', ar: 'الطود', en: 'El Tod' },
      { key: 'zeiniya', ar: 'الزينية', en: 'El Zeiniya' },
    ]
  },
  {
    key: 'aswan', ar: 'أسوان', en: 'Aswan', lat: 24.0889, lng: 32.8998,
    areas: [
      { key: 'aswan_city', ar: 'أسوان', en: 'Aswan City' },
      { key: 'new_aswan', ar: 'أسوان الجديدة', en: 'New Aswan' },
      { key: 'kom_ombo', ar: 'كوم أمبو', en: 'Kom Ombo' },
      { key: 'edfu', ar: 'إدفو', en: 'Edfu' },
      { key: 'daraw', ar: 'دراو', en: 'Daraw' },
      { key: 'nasr_el_nuba', ar: 'نصر النوبة', en: 'Nasr El Nuba' },
      { key: 'abu_simbel', ar: 'أبو سمبل', en: 'Abu Simbel' },
    ]
  },
  {
    key: 'red_sea', ar: 'البحر الأحمر', en: 'Red Sea', lat: 27.2579, lng: 33.8116,
    areas: [
      { key: 'hurghada', ar: 'الغردقة', en: 'Hurghada' },
      { key: 'el_gouna', ar: 'الجونة', en: 'El Gouna' },
      { key: 'ras_ghareb', ar: 'رأس غارب', en: 'Ras Ghareb' },
      { key: 'safaga', ar: 'سفاجا', en: 'Safaga' },
      { key: 'quseir', ar: 'القصير', en: 'El Quseir' },
      { key: 'marsa_alam', ar: 'مرسى علم', en: 'Marsa Alam' },
      { key: 'shalateen', ar: 'شلاتين', en: 'Shalateen' },
      { key: 'halayeb', ar: 'حلايب', en: 'Halayeb' },
    ]
  },
  {
    key: 'matrouh', ar: 'مطروح', en: 'Matrouh', lat: 31.3543, lng: 27.2373,
    areas: [
      { key: 'marsa_matrouh', ar: 'مرسى مطروح', en: 'Marsa Matrouh' },
      { key: 'alamein', ar: 'العلمين الجديدة', en: 'New Alamein' },
      { key: 'hammam', ar: 'الحمام', en: 'El Hammam' },
      { key: 'dabaa', ar: 'الضبعة', en: 'El Dabaa' },
      { key: 'negaila', ar: 'النجيلة', en: 'El Negaila' },
      { key: 'sidi_barrani', ar: 'سيدي براني', en: 'Sidi Barrani' },
      { key: 'salloum', ar: 'السلوم', en: 'El Salloum' },
      { key: 'siwa', ar: 'سيوة', en: 'Siwa Oasis' },
    ]
  },
  {
    key: 'new_valley', ar: 'الوادي الجديد', en: 'New Valley', lat: 25.4390, lng: 30.5586,
    areas: [
      { key: 'kharga', ar: 'الخارجة', en: 'El Kharga' },
      { key: 'dakhla', ar: 'الداخلة', en: 'El Dakhla' },
      { key: 'farafra', ar: 'الفرافرة', en: 'El Farafra' },
      { key: 'baris', ar: 'باريس', en: 'Baris' },
      { key: 'balat', ar: 'بلاط', en: 'Balat' },
    ]
  },
  {
    key: 'north_sinai', ar: 'شمال سيناء', en: 'North Sinai', lat: 31.1321, lng: 33.8033,
    areas: [
      { key: 'arish', ar: 'العريش', en: 'El Arish' },
      { key: 'bir_el_abd', ar: 'بئر العبد', en: 'Bir El Abd' },
      { key: 'sheikh_zuweid', ar: 'الشيخ زويد', en: 'Sheikh Zuweid' },
      { key: 'rafah', ar: 'رفح', en: 'Rafah' },
      { key: 'hasana', ar: 'الحسنة', en: 'El Hasana' },
      { key: 'nakhl', ar: 'نخل', en: 'Nakhl' },
    ]
  },
  {
    key: 'south_sinai', ar: 'جنوب سيناء', en: 'South Sinai', lat: 28.2364, lng: 33.6254,
    areas: [
      { key: 'sharm_el_sheikh', ar: 'شرم الشيخ', en: 'Sharm El Sheikh' },
      { key: 'el_tor', ar: 'طور سيناء', en: 'El Tor' },
      { key: 'dahab', ar: 'دهب', en: 'Dahab' },
      { key: 'nuweiba', ar: 'نويبع', en: 'Nuweiba' },
      { key: 'taba', ar: 'طابا', en: 'Taba' },
      { key: 'ras_sedr', ar: 'رأس سدر', en: 'Ras Sedr' },
      { key: 'abu_zenima', ar: 'أبو زنيمة', en: 'Abu Zenima' },
      { key: 'abu_rudeis', ar: 'أبو رديس', en: 'Abu Rudeis' },
      { key: 'saint_catherine', ar: 'سانت كاترين', en: 'Saint Catherine' },
    ]
  },
];

export interface UserCoords {
  lat: number;
  lng: number;
}

@Injectable({ providedIn: 'root' })
export class LocationService {
  readonly governorates = EGYPT_GOVERNORATES;

  coords = signal<UserCoords | null>(null);
  locating = signal(false);
  locationError = signal<string | null>(null);

  areasForGovernorate(govKey: string | null | undefined): AreaOption[] {
    if (!govKey) return [];
    return this.governorates.find(g => g.key === govKey)?.areas ?? [];
  }

  detectMyLocation(): Promise<UserCoords | null> {
    if (this.coords()) {
      return Promise.resolve(this.coords());
    }
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      this.locationError.set('LOCATION.NOT_SUPPORTED');
      return Promise.resolve(null);
    }

    this.locating.set(true);
    this.locationError.set(null);

    return new Promise(resolve => {
      navigator.geolocation.getCurrentPosition(
        pos => {
          const c: UserCoords = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude
          };
          this.coords.set(c);
          this.locating.set(false);
          resolve(c);
        },
        () => {
          this.locating.set(false);
          this.locationError.set('LOCATION.PERMISSION_DENIED');
          resolve(null);
        },
        { enableHighAccuracy: false, timeout: 8000, maximumAge: 300000 }
      );
    });
  }

  clearLocation() {
    this.coords.set(null);
    this.locationError.set(null);
  }

  distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
    const R = 6371;
    const dLat = this.toRad(lat2 - lat1);
    const dLng = this.toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) * Math.cos(this.toRad(lat2)) *
      Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  resolveFacilityCoords(item: {
    latitude?: number | null;
    longitude?: number | null;
    city?: string | null;
    governorate?: string | null;
    address?: string | null;
  }): UserCoords | null {
    if (item.latitude != null && item.longitude != null && (item.latitude !== 0 || item.longitude !== 0)) {
      return { lat: item.latitude, lng: item.longitude };
    }
    const text = `${item.governorate || ''} ${item.city || ''} ${item.address || ''}`.toLowerCase();
    const match = this.governorates.find(g =>
      text.includes(g.ar) || text.includes(g.en.toLowerCase()) || text.includes(g.key) ||
      g.areas.some(a => text.includes(a.ar) || text.includes(a.en.toLowerCase()))
    );
    return match ? { lat: match.lat, lng: match.lng } : null;
  }

  matchesGovernorate(
    item: { city?: string | null; governorate?: string | null; address?: string | null },
    govKey: string | null
  ): boolean {
    if (!govKey) return true;
    const g = this.governorates.find(x => x.key === govKey);
    if (!g) return true;
    const text = `${item.governorate || ''} ${item.city || ''} ${item.address || ''}`.toLowerCase();
    return (
      text.includes(g.ar) ||
      text.includes(g.en.toLowerCase()) ||
      text.includes(g.key) ||
      g.areas.some(a => text.includes(a.ar) || text.includes(a.en.toLowerCase()))
    );
  }

  matchesArea(
    item: { city?: string | null; governorate?: string | null; address?: string | null },
    govKey: string | null,
    areaKey: string | null
  ): boolean {
    if (!areaKey) return true;
    const areas = this.areasForGovernorate(govKey);
    const a = areas.find(x => x.key === areaKey);
    if (!a) return true;
    const text = `${item.city || ''} ${item.address || ''} ${item.governorate || ''}`.toLowerCase();
    return text.includes(a.ar) || text.includes(a.en.toLowerCase()) || text.includes(a.key);
  }

  mapsUrl(item: {
    name?: string | null;
    latitude?: number | null;
    longitude?: number | null;
    address?: string | null;
    city?: string | null;
  }): string {
    if (item.latitude != null && item.longitude != null && (item.latitude !== 0 || item.longitude !== 0)) {
      return `https://www.google.com/maps/search/?api=1&query=${item.latitude},${item.longitude}`;
    }
    const q = encodeURIComponent([item.name, item.address, item.city].filter(Boolean).join(' '));
    return `https://www.google.com/maps/search/?api=1&query=${q}`;
  }

  private toRad(deg: number): number {
    return (deg * Math.PI) / 180;
  }
}
