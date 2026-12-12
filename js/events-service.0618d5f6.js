"use strict";

const GREGORIAN_MONTHS_EN = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const OCCASION_HIJRI_MONTHS = [
  "محرم",
  "صفر",
  "ربیع‌الاول",
  "ربیع‌الثانی",
  "جمادی‌الاول",
  "جمادی‌الثانی",
  "رجب",
  "شعبان",
  "رمضان",
  "شوال",
  "ذیقعده",
  "ذیحجه",
];

/** @deprecated kept for backward compatibility only — no longer used internally */
function detectOccasionTag(text) {
  if (GREGORIAN_MONTHS_EN.some((m) => text.includes(m))) return "میلادی";
  if (
    /ع\)|ره\)|عج\)/.test(text) ||
    OCCASION_HIJRI_MONTHS.some((m) => text.includes(m))
  )
    return "قمری";
  return "شمسی";
}

/* ------------------------------------------------------------------ *
 * Datasets: month -> day -> [titles]. Holidays are kept in separate
 * Sets ("month-day") so the tables stay compact and readable.
 * Source of truth for 1405 data: https://www.bahesab.ir/time/calendar/
 * Only fixed-date occasions live here; moving ones are computed rules.
 * ------------------------------------------------------------------ */

const SOLAR_OCCASIONS = {
  1: {
    1: ["جشن نوروز", "جشن سال نو"],
    2: ["عید نوروز", "آغاز عملیات فتح‌المبین"],
    3: ["عید نوروز"],
    4: ["عید نوروز"],
    6: ["روز امید", "روز شادباش‌نویسی", "زادروز زرتشت"],
    7: ["روز هنرهای نمایشی"],
    12: ["روز جمهوری اسلامی"],
    13: ["جشن سیزده‌به‌در", "روز طبیعت"],
    15: ["روز ذخایر ژنتیکی و زیستی"],
    17: ["سروش روز", "جشن سروشگان", "روز فرهنگ پهلوانی و ورزش زورخانه‌ای"],
    18: ["روز سلامتی"],
    19: ["فروردین روز", "جشن فروردینگان"],
    20: [
      "روز ملی فناوری هسته‌ای",
      "روز هنر انقلاب اسلامی",
      "شهادت سید مرتضی آوینی",
    ],
    21: ["شهادت امیر سپهبد علی صیاد شیرازی", "تأسیس بنیاد مسکن انقلاب اسلامی"],
    23: ["روز دندان‌پزشک"],
    25: ["روز بزرگداشت عطار نیشابوری", "روز ملی منابع انسانی"],
    29: ["روز ارتش جمهوری اسلامی ایران و نیروی زمینی"],
    30: ["روز علوم آزمایشگاهی", "زادروز حکیم سید اسماعیل جرجانی"],
    31: ["روز گندم و نان"],
  },
  2: {
    1: ["روز بزرگداشت سعدی", "روز نثر فارسی", "روز شهدای ورزشکار"],
    2: ["جشن گیاه‌آوری", "تأسیس سپاه پاسداران انقلاب اسلامی"],
    3: ["روز بزرگداشت شیخ بهایی", "روز معماری", "شهادت امیر سپهبد قرنی"],
    5: ["شکست حمله نظامی آمریکا به ایران در طبس"],
    7: ["روز ایمنی حمل و نقل"],
    9: ["روز شوراها"],
    10: ["جشن چهلم نوروز", "روز ملی خلیج فارس"],
    12: ["شهادت استاد مرتضی مطهری", "روز معلم"],
    15: [
      "جشن میانه بهار",
      "جشن بهاربد",
      "روز شیراز",
      "بزرگداشت شیخ صدوق",
      "روز صنعت بتن آماده",
    ],
    18: ["روز بیماری‌های خاص و صعب‌العلاج"],
    19: ["روز اسناد ملی و میراث مکتوب", "روز بزرگداشت شیخ کلینی"],
    20: ["روز گل محمدی و گلاب"],
    22: ["روز مشاغل خانگی و تولید خانواده‌محور"],
    25: ["روز بزرگداشت فردوسی", "روز پاسداشت زبان فارسی"],
    27: ["روز ارتباطات و روابط عمومی"],
    28: ["روز بزرگداشت حکیم عمر خیام"],
    30: ["روز ملی جمعیت", "روز شهدای خدمت"],
    31: ["روز اهدای عضو، اهدای زندگی", "روز بوم‌گردی"],
  },
  3: {
    1: ["روز بهره‌وری و بهینه‌سازی مصرف", "روز بزرگداشت ملاصدرا"],
    3: ["فتح خرمشهر در عملیات بیت‌المقدس", "روز مقاومت، ایثار و پیروزی"],
    4: ["روز دزفول", "روز مقاومت و پایداری"],
    6: ["جشن خردادگان"],
    7: ["افتتاح اولین دوره مجلس شورای اسلامی", "روز نقشه‌برداری"],
    8: ["روز مشاور املاک"],
    14: ["رحلت امام خمینی (ره)", "انتخاب آیت‌الله خامنه‌ای به رهبری"],
    15: ["قیام ۱۵ خرداد"],
    20: ["روز ملی فرش"],
    21: ["روز خانواده و تکریم بازنشستگان"],
    23: ["روز شهدای اقتدار و اتحاد ملی"],
    25: ["روز ملی گل و گیاه"],
    26: ["شهادت بخارایی، امانی، صفار هرندی و نیک‌نژاد"],
    27: [
      "روز جهاد کشاورزی",
      "تشکیل جهاد سازندگی",
      "روز امر به معروف و نهی از منکر",
    ],
    29: ["درگذشت دکتر علی شریعتی"],
    30: ["شهادت زائران حرم رضوی", "روز صنعت موتورسیکلت"],
    31: ["شهادت دکتر مصطفی چمران", "روز بسیج استادان"],
  },
  4: {
    1: [
      "جشن آب‌پاشونک",
      "جشن آغاز تابستان",
      "روز اصناف",
      "روز تبلیغ و اطلاع‌رسانی دینی",
      "تأسیس سازمان تبلیغات اسلامی",
    ],
    5: ["تجلیل از اسرا و مفقودان", "روز صنعت ابزارآلات"],
    6: ["روز عینک‌سازی و بینایی‌سنجی"],
    7: [
      "انفجار دفتر حزب جمهوری اسلامی و شهادت دکتر بهشتی و ۷۲ تن از یارانش",
      "روز قوه قضاییه",
      "بمباران شیمیایی شهر سردشت",
    ],
    8: ["روز مبارزه با سلاح‌های شیمیایی و میکروبی"],
    10: [
      "روز صنعت و معدن",
      "روز دیپلماسی فرهنگی و تعامل با جهان",
      "آزادسازی شهر مهران",
      "بزرگداشت صائب تبریزی",
    ],
    12: [
      "حمله ناوگان آمریکا به هواپیمای مسافربری جمهوری اسلامی ایران",
      "روز افشای حقوق بشر آمریکایی",
      "بزرگداشت علامه امینی",
      "حمایت از تولید ملی و مبارزه با قاچاق کالا",
      "روز خیاط، صنعت نساجی و پوشاک",
    ],
    13: ["تیر روز", "جشن تیرگان"],
    14: ["روز قلم", "روز شهرداری و دهیاری"],
    15: ["جشن خام‌خواری"],
    16: ["روز مالیات"],
    18: ["روز ادبیات کودکان و نوجوانان", "روز صنعت قیر و آسفالت"],
    21: ["روز عفاف و حجاب"],
    22: ["بزرگداشت خوارزمی", "روز فناوری اطلاعات"],
    23: ["روز گفتگو و تعامل سازنده با جهان"],
    25: ["روز بهزیستی و تأمین اجتماعی"],
    26: ["تأسیس نهاد شورای نگهبان"],
    27: ["اعلام پذیرش قطعنامه ۵۹۸ شورای امنیت از سوی ایران"],
    30: ["روز خلبان"],
    31: ["بزرگداشت سلمان فارسی"],
  },
  5: {
    4: ["بزرگداشت شیخ صفی‌الدین اردبیلی"],
    5: ["سالروز عملیات افتخارآفرین مرصاد"],
    6: ["روز کارآفرینی و آموزش‌های فنی و حرفه‌ای"],
    7: ["مرداد روز", "جشن مردادگان"],
    8: ["روز بزرگداشت شیخ شهاب‌الدین سهروردی", "روز زنجان"],
    9: ["روز اهدای خون"],
    10: ["جشن چله تابستان"],
    14: ["صدور فرمان مشروطیت", "روز حقوق بشر اسلامی و کرامت انسانی"],
    15: ["شهادت امیر سرلشکر خلبان عباس بابایی"],
    16: ["تشکیل جهاد دانشگاهی"],
    17: ["روز خبرنگار", "سالروز شهادت محمود صارمی"],
    18: ["بزرگداشت شهدای مدافع حرم"],
    20: ["روز وقف"],
    21: ["روز حمایت از صنایع کوچک"],
    22: ["روز تشکل‌ها و مشارکت‌های اجتماعی"],
    23: ["روز مقاومت اسلامی"],
    26: ["آغاز بازگشت آزادگان به میهن اسلامی"],
    28: [
      "کودتای آمریکا برای بازگرداندن شاه",
      "سالروز فاجعه آتش‌زدن سینما رکس آبادان",
      "گشایش مجلس خبرگان",
    ],
    30: ["بزرگداشت علامه مجلسی"],
    31: ["روز صنعت دفاعی", "روز عسل"],
  },
  6: {
    1: ["روز بزرگداشت ابوعلی سینا", "روز پزشک", "روز همدان"],
    2: ["آغاز هفته دولت"],
    3: ["اشغال ایران توسط متفقین"],
    4: ["زادروز داراب", "شهریور روز", "جشن شهریورگان", "روز کارمند"],
    5: [
      "روز بزرگداشت محمد بن زکریای رازی",
      "روز داروساز",
      "روز سیستان و بلوچستان",
      "روز کشتی",
    ],
    8: ["شهادت شهیدان رجایی و باهنر", "روز مبارزه با تروریسم"],
    10: ["روز بانکداری اسلامی", "تشکیل قرارگاه پدافند هوایی خاتم‌الانبیا"],
    11: ["روز صنعت چاپ"],
    12: ["روز مبارزه با استعمار انگلیس", "شهادت رئیسعلی دلواری", "روز بهورز"],
    13: [
      "روز بزرگداشت ابوریحان بیرونی",
      "روز تعاون",
      "روز مردم‌شناسی",
      "روز علوم پایه",
      "سالروز زلزله فردوس در سال ۱۳۴۷",
      "روز حرکت‌های جهادی و امداد مردمی",
    ],
    14: ["روز قم"],
    17: ["واقعه ۱۷ شهریور"],
    19: ["وفات آیت‌الله سید محمود طالقانی"],
    21: ["روز سینما"],
    25: ["روز کفاش، صنعت کفش و چرم", "روز خرما"],
    26: ["روز فوریت‌های پزشکی (اورژانس)"],
    27: ["روز شعر و ادب پارسی", "روز بزرگداشت شهریار"],
    30: ["روز گفتگوی تمدن‌ها"],
    31: ["آغاز هفته دفاع مقدس", "آغاز جنگ تحمیلی"],
  },
  7: {
    1: ["روز پرچم", "آغاز حمله مغول به ایران در پاییز ۵۹۸ خورشیدی"],
    2: ["بزرگداشت شهدای منا"],
    4: ["روز سرباز"],
    5: ["روز گردشگری", "شکست حصر آبادان"],
    7: [
      "روز آتش‌نشانی و ایمنی",
      "سقوط هواپیمای حامل جمعی از فرماندهان جنگ در سال ۱۳۶۰",
      "بزرگداشت فرماندهان شهید دفاع مقدس",
      "شهادت سرداران فلاحی، فکوری، نامجو، کلاهدوز و جهان‌آرا",
      "بزرگداشت شمس",
    ],
    8: ["روز بزرگداشت مولوی"],
    10: ["روز نخبگان"],
    13: ["روز نیروی انتظامی"],
    14: ["روز دامپزشکی"],
    15: ["روز روستا و عشایر"],
    16: ["مهر روز", "جشن مهرگان", "روز ملی کودک"],
    20: ["روز بزرگداشت حافظ"],
    21: ["جشن پیروزی کاوه و فریدون"],
    24: [
      "روز ملی پارالمپیک",
      "روز پیوند اولیا و مربیان",
      "روز صنعت آسانسور و پله برقی",
    ],
    26: ["روز تربیت بدنی و ورزش"],
    29: ["روز صادرات"],
  },
  8: {
    1: [
      "روز آمار و برنامه‌ریزی",
      "بزرگداشت ابوالفضل بیهقی",
      "روز صنعت ساختمان",
    ],
    5: ["روز زعفران"],
    7: ["سالروز ورود کوروش بزرگ به بابل در سال ۵۳۹ پیش از میلاد", "روز انار"],
    8: [
      "روز نوجوان و بسیج دانش‌آموزی",
      "شهادت محمدحسین فهمیده",
      "روز پدافند غیرعامل",
      "روز محیط‌بان",
    ],
    10: ["آبان روز", "جشن آبانگان"],
    13: [
      "روز دانش‌آموز",
      "تسخیر سفارت آمریکا",
      "روز ملی مبارزه با استکبار جهانی",
    ],
    14: ["روز فرهنگ عمومی", "روز مازندران"],
    15: ["جشن میانه پاییز"],
    18: ["روز ملی کیفیت"],
    21: ["روز هوافضا"],
    24: [
      "روز کتاب، کتابخوانی و کتابدار",
      "بزرگداشت آیت‌الله سید محمدحسین طباطبایی",
    ],
    25: ["روز صنعت نوشت‌افزار", "روز اصفهان"],
    26: ["سالروز آزادسازی سوسنگرد"],
    30: ["روز حکمت و فلسفه", "بزرگداشت ابونصر فارابی", "روز قهرمان ملی"],
  },
  9: {
    1: ["آذر جشن", "روز صنعت سرب و روی"],
    4: ["روز زیتون"],
    5: ["روز بسیج مستضعفان", "سالروز قیام مردم گرگان"],
    7: ["روز نیروی دریایی", "روز نوآوری و فناوری ایران‌ساخت"],
    9: [
      "جشن آذرگان",
      "آذر روز",
      "روز جزایر سه‌گانه خلیج فارس (بوموسی، تنب بزرگ و تنب کوچک)",
    ],
    10: ["روز مجلس", "شهادت آیت‌الله سید حسن مدرس"],
    11: ["شهادت میرزا کوچک‌خان جنگلی"],
    12: ["روز قانون اساسی جمهوری اسلامی ایران"],
    13: ["روز بیمه"],
    15: ["روز حسابدار"],
    16: ["روز دانشجو"],
    18: [
      "روز سد و نیروگاه برق‌آبی",
      "معرفی عراق به عنوان مسئول و آغازگر جنگ از سوی سازمان ملل",
    ],
    19: ["تشکیل شورای عالی انقلاب فرهنگی"],
    20: ["شهادت آیت‌الله دستغیب"],
    22: ["روز صنعت مس"],
    25: ["روز پژوهش"],
    26: ["روز حمل و نقل و رانندگان"],
    27: [
      "شهادت آیت‌الله دکتر محمد مفتح",
      "روز وحدت حوزه و دانشگاه",
      "روز جهان عاری از خشونت و افراطی‌گری",
    ],
    29: ["تجلیل از شهید تندگویان"],
    30: ["جشن شب یلدا", "روز ترویج فرهنگ میهمانی و پیوند با خویشان"],
  },
  10: {
    1: ["روز میلاد خورشید", "جشن خرم‌روز", "نخستین جشن دیگان", "روز آرایشگر"],
    3: ["روز ثبت احوال"],
    4: ["بزرگداشت رودکی"],
    5: [
      "سالروز زمین‌لرزه بم در سال ۱۳۸۲",
      "سالروز درگذشت زرتشت",
      "روز ایمنی در برابر زلزله و کاهش اثرات بلایای طبیعی",
    ],
    6: ["روز دفاتر اسناد رسمی"],
    7: ["تشکیل نهضت سوادآموزی"],
    8: [
      "دی به آذر روز",
      "دومین جشن دیگان",
      "روز صنعت پتروشیمی",
      "روز صنعت سیمان",
    ],
    9: ["روز بصیرت"],
    12: ["روز علوم انسانی اسلامی"],
    13: ["روز جهانی مقاومت", "شهادت سردار سپهبد قاسم سلیمانی"],
    15: ["دی به مهر روز", "سومین جشن دیگان"],
    16: ["روز شهدای دانشجو"],
    17: ["بزرگداشت خواجوی کرمانی", "روز کرمان"],
    19: ["قیام خونین مردم قم"],
    20: ["شهادت میرزا تقی‌خان امیرکبیر", "روز قناد، صنعت شیرینی و شکلات"],
    22: ["تشکیل شورای انقلاب"],
    23: ["دی به دین روز", "چهارمین جشن دیگان"],
    27: ["شهادت نواب صفوی، طهماسبی، برادران واحدی و ذوالقدر"],
    29: ["روز ملی هوای پاک", "روز غزه", "روز معاینه فنی خودرو"],
  },
  11: {
    1: ["بزرگداشت خاقانی شروانی"],
    2: ["بهمن روز", "جشن بهمنگان"],
    5: ["جشن نوسره", "روز پدر و مرد"],
    6: [
      "سالروز حماسه مردم آمل",
      "روز آواها و نواهای ایرانی",
      "بزرگداشت صفی‌الدین ارموی",
    ],
    10: ["جشن سده"],
    11: ["روز ویراستار"],
    12: ["بازگشت امام خمینی (ره) به ایران", "آغاز دهه فجر انقلاب اسلامی"],
    14: ["روز فناوری فضایی"],
    15: ["جشن میانه زمستان"],
    19: ["روز نیروی هوایی"],
    20: ["روز چهارمحال و بختیاری"],
    21: ["شکسته شدن حکومت نظامی به فرمان امام خمینی (ره)"],
    22: ["پیروزی انقلاب اسلامی"],
    29: [
      "جشن سپندارمذگان",
      "روز عشق",
      "قیام مردم تبریز",
      "روز اقتصاد مقاومتی و کارآفرینی",
    ],
  },
  12: {
    5: [
      "روز بزرگداشت خواجه نصیرالدین طوسی",
      "روز مهندسی",
      "روز بزرگداشت زمین و بانوان",
    ],
    7: [
      "سالروز استقلال کانون وکلای دادگستری",
      "روز وکیل مدافع",
      "سالروز درگذشت علی‌اکبر دهخدا",
    ],
    8: [
      "روز حمایت از بیماران نادر",
      "روز امور تربیتی و تربیت اسلامی",
      "بزرگداشت حکیم هادی سبزواری",
    ],
    9: [
      "شهادت حضرت آیت‌الله العظمی سید علی خامنه‌ای به همراه خانواده، جمعی از فرماندهان ارشد نظامی و مسئولان کشور، شهدای مدارس میناب و سالن ورزشی لامرد در تجاوز آمریکایی - صهیونی",
      "روز حماسه دفاع از ایران",
      "روز حمایت از حقوق مصرف‌کنندگان",
    ],
    10: ["روز بازاریاب و مدیر فروش"],
    13: ["روز شهدای ناوشکن دنا"],
    14: ["روز احسان و نیکوکاری", "روز ترویج فرهنگ قرض‌الحسنه"],
    15: ["روز درختکاری", "روز آموزش همگانی حفظ محیط زیست"],
    16: ["روز کارشناس و متخصص تغذیه"],
    18: [
      "بزرگداشت سید جمال‌الدین اسدآبادی",
      "تأسیس کانون‌های فرهنگی هنری مساجد کشور",
      "روز بوشهر",
    ],
    20: ["روز راهیان نور"],
    21: ["بزرگداشت نظامی گنجوی", "روز خادمان آرامستان"],
    22: ["روز بزرگداشت شهدا", "تأسیس بنیاد شهید انقلاب اسلامی"],
    23: ["روز صنعت طلا، جواهر، نقره و گوهرسنگ‌ها"],
    25: [
      "پایان سرایش شاهنامه",
      "بزرگداشت پروین اعتصامی",
      "بمباران شیمیایی حلبچه به دست ارتش بعث عراق",
      "روز تکریم همسایگان",
    ],
    29: ["روز ملی شدن صنعت نفت ایران"],
  },
};

const SOLAR_HOLIDAYS = new Set([
  "1-1",
  "1-2",
  "1-3",
  "1-4",
  "1-12",
  "1-13",
  "3-14",
  "3-15",
  "11-22",
  "12-29",
]);

/** Hijri-date occasions: hijri month -> hijri day -> [titles]. Dates follow the hijri calendar, so they move across the solar year automatically. */
const LUNAR_OCCASIONS = {
  1: {
    1: [
      "آغاز سال قمری جدید",
      "بزرگداشت محتشم کاشانی",
      "روز شعر و ادبیات آیینی",
    ],
    9: ["تاسوعای حسینی"],
    10: ["عاشورای حسینی"],
    12: ["شهادت امام زین‌العابدین (ع)"],
    25: ["شهادت امام زین‌العابدین (ع) به روایتی"],
  },
  2: {
    3: ["ولادت امام محمدباقر (ع) به روایتی"],
    7: ["شهادت امام حسن مجتبی (ع) به روایتی"],
    20: ["اربعین حسینی"],
    28: ["رحلت پیامبر اکرم (ص)", "شهادت امام حسن مجتبی (ع)"],
  },
  3: {
    1: ["هجرت حضرت رسول اکرم (ص) از مکه به مدینه"],
    8: ["شهادت امام حسن عسکری (ع)", "آغاز امامت حضرت ولیعصر (عج)"],
    12: ["ولادت حضرت رسول اکرم (ص) به روایت اهل سنت", "آغاز هفته وحدت"],
    17: [
      "میلاد پیامبر اکرم (ص)",
      "میلاد امام جعفر صادق (ع)",
      "روز اخلاق و مهرورزی",
    ],
  },
  4: {
    4: ["ولادت حضرت عبدالعظیم حسنی (ع)"],
    8: ["ولادت امام حسن عسکری (ع)"],
    10: ["وفات حضرت معصومه (س)"],
  },
  5: {
    5: ["ولادت حضرت زینب (س)", "روز پرستار"],
    13: ["شهادت حضرت فاطمه زهرا (س) به روایتی"],
  },
  6: {
    3: ["شهادت حضرت فاطمه زهرا (س)"],
    13: ["سالروز وفات حضرت امالبنین (س)", "روز تکریم مادران و همسران شهدا"],
    20: ["ولادت حضرت فاطمه زهرا (س)", "روز زن"],
  },
  7: {
    1: ["ولادت امام محمدباقر (ع)"],
    3: ["شهادت امام هادی (ع)"],
    10: ["ولادت امام محمدتقی (ع)"],
    13: ["ولادت امام علی (ع)", "روز پدر", "آغاز ایام‌البیض (اعتکاف)"],
    15: ["وفات حضرت زینب (س)"],
    25: ["شهادت امام موسی کاظم (ع)"],
    27: ["مبعث پیامبر اکرم (ص)"],
  },
  8: {
    3: ["ولادت امام حسین (ع)", "روز پاسدار"],
    4: ["ولادت حضرت ابوالفضل العباس (ع)", "روز جانباز"],
    5: ["ولادت امام زین‌العابدین (ع)", "روز صحیفه سجادیه"],
    11: ["ولادت حضرت علی‌اکبر (ع)", "روز جوان"],
    15: [
      "ولادت امام زمان (عج)",
      "جشن نیمه شعبان",
      "روز جهانی مستضعفان",
      "روز سربازان گمنام امام زمان",
    ],
  },
  9: {
    10: ["وفات حضرت خدیجه (س)"],
    15: ["ولادت امام حسن مجتبی (ع)", "روز اکرام"],
    18: ["شب قدر"],
    19: ["ضربت خوردن حضرت علی (ع)", "روز نهج‌البلاغه"],
    20: ["شب قدر"],
    21: ["شهادت امام علی (ع)"],
    22: ["شب قدر"],
  },
  10: {
    1: ["عید سعید فطر"],
    2: ["تعطیل به مناسبت عید فطر"],
    25: ["شهادت امام جعفر صادق (ع)"],
  },
  11: {
    1: ["ولادت حضرت معصومه (س)", "روز دختران"],
    5: [
      "تجلیل از امامزادگان و بقاع متبرکه",
      "بزرگداشت حضرت صالح بن موسی کاظم (ع)",
    ],
    6: ["بزرگداشت حضرت احمد بن موسی شاهچراغ (ع)"],
    11: ["ولادت امام رضا (ع)"],
  },
  12: {
    1: ["سالروز ازدواج حضرت علی (ع) و حضرت فاطمه (س)", "روز ازدواج"],
    6: ["شهادت زائران خانه خدا به دست مأموران آل سعود"],
    7: ["شهادت امام محمد باقر (ع)"],
    9: ["روز عرفه", "روز نسیم مهر (حمایت از خانواده زندانیان)"],
    10: ["عید سعید قربان", "آغاز دهه امامت و ولایت"],
    15: ["ولادت امام هادی (ع)"],
    18: ["عید سعید غدیر خم"],
    20: ["ولادت امام موسی کاظم (ع)"],
    24: ["مباهله پیامبر اسلام (ص)"],
  },
};

const LUNAR_HOLIDAYS = new Set([
  "1-9",
  "1-10",
  "2-20",
  "2-28",
  "3-8",
  "3-17",
  "6-3",
  "7-13",
  "7-27",
  "8-15",
  "9-21",
  "10-1",
  "10-2",
  "10-25",
  "12-10",
  "12-18",
]);

/** Occasions pinned to the LAST day of a hijri month (month length is 29 or 30). */
const LUNAR_LAST_DAY_OCCASIONS = {
  2: { titles: ["شهادت امام رضا (ع)"], holiday: true },
  11: { titles: ["شهادت امام جواد (ع)"], holiday: false },
};

/** Gregorian-date observances: month -> day -> [titles]. Fixed dates only. */
const INTL_OCCASIONS = {
  1: {
    1: ["آغاز سال نو میلادی"],
    4: ["روز جهانی خط بریل"],
    11: ["درگذشت کارل دیوید اندرسون، برنده نوبل فیزیک ۱۹۳۶", "روز جهانی خنده"],
    14: ["روز جهانی جوک"],
    26: ["روز جهانی گمرک"],
    27: ["روز جهانی کمک به جذامیان"],
  },
  2: {
    1: ["روز جهانی حجاب"],
    2: ["روز جهانی تالاب‌ها"],
    4: ["روز جهانی سرطان"],
    6: ["روز جهانی مقابله با ناقص‌سازی زنان"],
    11: ["حمله به سفارت روسیه و قتل گریبایدوف"],
    12: ["زادروز چارلز داروین"],
    14: ["روز ولنتاین"],
    18: ["سالروز درگذشت میکل‌آنژ", "روز جهانی مجسمه‌سازی"],
    20: ["روز جهانی عدالت اجتماعی"],
    21: ["روز جهانی زبان مادری"],
    22: ["روز جهانی راهنمایان گردشگری"],
  },
  3: {
    1: ["روز جهانی اختراعات و اکتشافات"],
    6: ["روز جهانی گلوکوم"],
    8: ["روز جهانی زن"],
    12: ["روز جهانی کلیه"],
    21: [
      "روز جهانی جنگل",
      "روز جهانی رفع تبعیض نژادی",
      "روز جهانی شعر",
      "روز جهانی سندرم داون",
    ],
    22: ["روز جهانی آب"],
    23: ["روز جهانی هواشناسی"],
    24: ["روز جهانی مبارزه با سل"],
    27: ["روز جهانی تئاتر"],
  },
  4: {
    2: ["روز جهانی کتاب کودک"],
    7: ["روز جهانی بهداشت", "روز جهانی کاریکاتور و کاریکاتوریست‌ها"],
    17: ["روز جهانی هموفیلی"],
    22: ["روز جهانی زمین پاک"],
    23: ["روز جهانی کتاب و حق مولف"],
    25: ["روز جهانی مالاریا"],
    27: ["روز جهانی گرافیک"],
    28: ["روز جهانی بهداشت حرفه‌ای"],
    29: ["روز جهانی رقص", "روز جهانی روان‌شناس و مشاور"],
  },
  5: {
    1: ["روز جهانی کارگر"],
    3: ["روز جهانی آزادی مطبوعات"],
    5: ["روز جهانی ماما", "روز جهانی آسم"],
    7: ["روز جهانی یتیمان مبتلا به ویروس ایدز"],
    8: ["روز جهانی صلیب سرخ و هلال احمر", "روز جهانی تالاسمی"],
    15: ["روز جهانی خانواده"],
    17: ["روز جهانی ارتباطات"],
    18: ["روز جهانی موزه و میراث فرهنگی"],
    21: ["روز جهانی توسعه فرهنگی"],
    22: ["روز جهانی تنوع زیستی", "روز جهانی مو فرفری‌ها"],
    27: ["روز جهانی ام‌اس"],
    29: ["روز جهانی حافظان صلح ملل متحد"],
    31: ["روز جهانی بدون دخانیات"],
  },
  6: {
    5: ["روز جهانی محیط زیست"],
    8: ["روز جهانی اقیانوس‌ها"],
    10: ["روز جهانی صنایع دستی"],
    12: ["روز جهانی مبارزه با کار کودکان"],
    14: ["روز جهانی اهدای خون"],
    15: ["روز جهانی گل"],
    17: ["روز جهانی بیابان‌زدایی"],
    20: ["روز جهانی پناهندگان"],
    26: ["روز جهانی مبارزه با مواد مخدر", "روز جهانی قربانیان خشونت"],
  },
  7: {
    11: ["روز جهانی جمعیت"],
  },
  8: {
    1: ["آغاز هفته جهانی شیردهی", "روز جهانی دوست دختر"],
    6: ["انفجار بمب اتمی آمریکا در هیروشیما"],
    9: ["روز جهانی مردم بومی"],
    12: ["روز جهانی جوانان"],
    13: ["روز جهانی چپ‌دستان"],
    19: ["روز جهانی انسان‌دوستی", "روز جهانی عکاسی"],
    21: ["روز جهانی مسجد"],
  },
  9: {
    8: ["روز جهانی سوادآموزی"],
    10: ["روز جهانی پیشگیری از خودکشی"],
    11: ["حمله به برج‌های دوقلوی مرکز تجارت جهانی"],
    16: ["روز جهانی حفظ لایه ازن"],
    21: ["روز جهانی صلح", "روز جهانی آلزایمر"],
    27: ["روز جهانی جهانگردی"],
    30: [
      "روز جهانی دریانوردی",
      "روز جهانی ناشنوایان",
      "روز جهانی ترجمه و مترجم",
    ],
  },
  10: {
    1: ["روز جهانی سالمندان"],
    2: ["روز جهانی اقدامات همدلانه", "روز جهانی بدون خشونت"],
    5: ["روز جهانی معلم"],
    7: ["روز جهانی حماسه فلسطین"],
    8: ["روز جهانی کودک"],
    9: ["روز جهانی پست"],
    10: ["روز جهانی بهداشت روان", "روز جهانی مبارزه با حکم اعدام"],
    11: ["روز جهانی دختر"],
    12: ["روز اسکان معلولان و سالمندان"],
    14: ["روز جهانی استاندارد"],
    15: ["روز جهانی نابینایان (عصای سفید)"],
    16: ["روز جهانی غذا"],
    17: ["روز جهانی ریشه‌کنی فقر"],
    20: ["روز جهانی پوکی استخوان"],
    24: ["روز ملل متحد", "روز جهانی توسعه اطلاعات"],
    27: ["روز جهانی میراث سمعی و بصری"],
    29: ["روز جهانی پسوریازیس"],
  },
  11: {
    6: [
      "روز جهانی پیشگیری از سوءاستفاده از محیط زیست در جنگ و مناقشات مسلحانه",
    ],
    10: ["روز جهانی علم در خدمت صلح و توسعه"],
    14: ["روز جهانی دیابت"],
    15: ["روز نان و پنیر"],
    16: ["روز جهانی بردباری"],
    17: ["روز جهانی دانشجو"],
    20: ["روز جهانی کودک", "روز صنعتی‌سازی آفریقا"],
    21: ["روز جهانی تلویزیون"],
    25: ["روز جهانی مبارزه با خشونت علیه زنان"],
    29: ["روز جهانی همبستگی با مردم فلسطین"],
  },
  12: {
    1: ["روز جهانی مبارزه با ایدز"],
    2: ["روز جهانی لغو برده‌داری"],
    3: ["روز جهانی معلولان"],
    5: ["روز جهانی داوطلبان برای توسعه اقتصادی و اجتماعی"],
    7: ["روز جهانی هوانوردی غیرنظامی"],
    10: ["روز جهانی حقوق بشر", "روز جهانی مبارزه با فساد"],
    11: ["روز جهانی کوهستان"],
    12: ["روز جهانی حمایت از بیماران کلیوی"],
    18: ["روز بین‌المللی مهاجران"],
    20: ["روز بین‌المللی همبستگی بشر"],
    25: ["جشن کریسمس", "ولادت حضرت عیسی مسیح (ع)"],
    29: ["روز بین‌المللی تنوع زیستی"],
  },
};

/* ------------------------------------------------------------------ *
 * Computed rules (dates that move relative to the fixed tables)
 * JalaliDate.weekDay mirrors Date#getDay(): Sunday = 0 ... Saturday = 6.
 * ------------------------------------------------------------------ */

const WEDNESDAY = 3;
const THURSDAY = 4;
const FRIDAY = 5;
const ESFAND = 12;
const RAMADAN = 9;
const PROGRAMMER_DAY_OF_YEAR = 256;
const MS_PER_DAY = 86400000;

class OccasionRules {
  static addDays(date, days) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  }

  static #isLastWeekdayOfEsfand(jm, jalaliDate, daysInMonth, weekday) {
    return (
      jm === ESFAND &&
      jalaliDate.weekDay === weekday &&
      jalaliDate.day > daysInMonth - 7
    );
  }

  /** Last Wednesday of Esfand. */
  static isChaharshanbeSuri(jm, jalaliDate, daysInMonth) {
    return OccasionRules.#isLastWeekdayOfEsfand(
      jm,
      jalaliDate,
      daysInMonth,
      WEDNESDAY,
    );
  }

  /** Last Thursday of Esfand. */
  static isLastThursdayOfYear(jm, jalaliDate, daysInMonth) {
    return OccasionRules.#isLastWeekdayOfEsfand(
      jm,
      jalaliDate,
      daysInMonth,
      THURSDAY,
    );
  }

  /** Quds Day: the last Friday of Ramadan, derived from the hijri calendar. */
  static isQudsDay(jalaliDate, gregorian, hijri) {
    return (
      jalaliDate.weekDay === FRIDAY &&
      hijri.month === RAMADAN &&
      HijriDate.fromGregorian(OccasionRules.addDays(gregorian, 7)).month !==
        RAMADAN
    );
  }

  /** 256th day of the Gregorian year (13 Sep, or 12 Sep in leap years). */
  static isProgrammerDay(gregorian) {
    const dayOfYear = Math.round(
      (Date.UTC(
        gregorian.getFullYear(),
        gregorian.getMonth(),
        gregorian.getDate(),
      ) -
        Date.UTC(gregorian.getFullYear(), 0, 0)) /
        MS_PER_DAY,
    );
    return dayOfYear === PROGRAMMER_DAY_OF_YEAR;
  }

  /** True when the next Gregorian day already belongs to another hijri month. */
  static isLastDayOfHijriMonth(gregorian, hijri) {
    return (
      HijriDate.fromGregorian(OccasionRules.addDays(gregorian, 1)).month !==
      hijri.month
    );
  }
}

/**
 * LocalOccasionsRepository — builds
 * `{ [day]: { holiday, event: [{ title, holiday, tag }] } }` from the local
 * datasets. `tag` is set at the source (شمسی / قمری / میلادی).
 */
const monthCache = new Map();

class LocalOccasionsRepository {
  static #collect(events, titles, tag, holiday) {
    for (const title of titles) {
      events.push({ title, holiday, tag });
    }
    return holiday;
  }

  static #collectRules(events, jm, jalaliDate, gregorian, hijri, daysInMonth) {
    if (OccasionRules.isChaharshanbeSuri(jm, jalaliDate, daysInMonth)) {
      events.push({ title: "چهارشنبه‌سوری", holiday: false, tag: "شمسی" });
    }
    if (OccasionRules.isLastThursdayOfYear(jm, jalaliDate, daysInMonth)) {
      events.push({ title: "آخرین پنجشنبه سال", holiday: false, tag: "شمسی" });
    }
    if (OccasionRules.isQudsDay(jalaliDate, gregorian, hijri)) {
      events.push({ title: "روز جهانی قدس", holiday: false, tag: "قمری" });
    }
    if (OccasionRules.isProgrammerDay(gregorian)) {
      events.push({
        title: "روز گرامیداشت برنامه‌نویسان",
        holiday: false,
        tag: "میلادی",
      });
    }
  }

  static getMonthData(jy, jm, daysInMonth) {
    const cacheKey = `${jy}-${jm}`;
    const cached = monthCache.get(cacheKey);
    if (cached) return cached;

    const data = {};
    for (let d = 1; d <= daysInMonth; d += 1) {
      const jalaliDate = new JalaliDate(jy, jm, d);
      const gregorian = jalaliDate.toGregorian();
      const hijri = HijriDate.fromGregorian(gregorian);
      const events = [];
      let isHoliday = false;

      const solarTitles = SOLAR_OCCASIONS[jm]?.[d];
      if (solarTitles) {
        isHoliday =
          LocalOccasionsRepository.#collect(
            events,
            solarTitles,
            "شمسی",
            SOLAR_HOLIDAYS.has(`${jm}-${d}`),
          ) || isHoliday;
      }

      const lunarTitles = LUNAR_OCCASIONS[hijri.month]?.[hijri.day];
      if (lunarTitles) {
        isHoliday =
          LocalOccasionsRepository.#collect(
            events,
            lunarTitles,
            "قمری",
            LUNAR_HOLIDAYS.has(`${hijri.month}-${hijri.day}`),
          ) || isHoliday;
      }

      const lastDayRule = LUNAR_LAST_DAY_OCCASIONS[hijri.month];
      if (
        lastDayRule &&
        hijri.day >= 29 &&
        OccasionRules.isLastDayOfHijriMonth(gregorian, hijri)
      ) {
        isHoliday =
          LocalOccasionsRepository.#collect(
            events,
            lastDayRule.titles,
            "قمری",
            lastDayRule.holiday,
          ) || isHoliday;
      }

      const intlTitles =
        INTL_OCCASIONS[gregorian.getMonth() + 1]?.[gregorian.getDate()];
      if (intlTitles) {
        LocalOccasionsRepository.#collect(events, intlTitles, "میلادی", false);
      }

      LocalOccasionsRepository.#collectRules(
        events,
        jm,
        jalaliDate,
        gregorian,
        hijri,
        daysInMonth,
      );

      if (events.length) {
        data[String(d)] = { holiday: isHoliday, event: events };
      }
    }

    monthCache.set(cacheKey, data);
    return data;
  }

  static getDayData(jy, jm, jd) {
    const daysInMonth = new JalaliDate(jy, jm, jd).daysInMonth();
    const monthData = LocalOccasionsRepository.getMonthData(
      jy,
      jm,
      daysInMonth,
    );
    return monthData[String(jd)] || null;
  }
}

class EventsService {
  /**
   * Returns { solarEvents, gregorianEvents, hijriEvents, isHoliday }.
   * All three arrays come from LocalOccasionsRepository, split by `tag`.
   */
  static async getEventsForDay(jalaliDate) {
    const result = {
      solarEvents: [],
      gregorianEvents: [],
      hijriEvents: [],
      isHoliday: jalaliDate.weekDay === FRIDAY,
    };

    const dayData = LocalOccasionsRepository.getDayData(
      jalaliDate.year,
      jalaliDate.month,
      jalaliDate.day,
    );
    if (!dayData) return result;

    result.isHoliday = result.isHoliday || !!dayData.holiday;

    for (const e of dayData.event) {
      const item = { title: e.title, holiday: !!e.holiday };
      if (e.tag === "شمسی") result.solarEvents.push(item);
      else if (e.tag === "قمری") result.hijriEvents.push(item);
      else if (e.tag === "میلادی") result.gregorianEvents.push(item);
    }

    return result;
  }

  static async getMonthHolidayMap(jy, jm) {
    const daysInMonth = new JalaliDate(jy, jm, 1).daysInMonth();
    const monthData = LocalOccasionsRepository.getMonthData(
      jy,
      jm,
      daysInMonth,
    );
    const map = {};

    for (const day of Object.keys(monthData)) {
      map[day] = !!monthData[day].holiday;
    }
    return map;
  }

  static async getMonthEventsList(jy, jm, daysInMonth) {
    const monthData = LocalOccasionsRepository.getMonthData(
      jy,
      jm,
      daysInMonth,
    );
    const results = [];

    // First pass: collect all official holidays for this month
    const officialHolidays = [];
    for (let d = 1; d <= daysInMonth; d += 1) {
      const dayData = monthData[String(d)];
      if (!dayData || !dayData.holiday) continue;

      const date = new JalaliDate(jy, jm, d);
      const items = (dayData.event || [])
        .filter((e) => e.holiday)
        .map((e) => ({
          text: e.title,
          holiday: true,
          tag: e.tag,
        }));

      if (!items.length) continue;

      officialHolidays.push({
        year: jy,
        month: jm,
        day: d,
        weekDay: date.weekDay,
        items,
        isConsecutive: false,
        isNearWeekend: false,
        stretchDays: 1,
      });
    }

    // Calculate consecutive and stretch days for official holidays (same logic as year holidays)
    const toTs = (item) =>
      new JalaliDate(item.year, item.month, item.day).toGregorian().getTime();

    const isOffDay = (weekDay) =>
      weekDay === THURSDAY || weekDay === FRIDAY;

    for (let i = 0; i < officialHolidays.length; i += 1) {
      const curr = officialHolidays[i];
      const prev = officialHolidays[i - 1];
      const next = officialHolidays[i + 1];
      const currTs = toTs(curr);
      curr.isConsecutive = Boolean(
        (prev && toTs(prev) === currTs - MS_PER_DAY) ||
          (next && toTs(next) === currTs + MS_PER_DAY),
      );

      const wd = curr.weekDay;
      curr.isNearWeekend =
        wd === WEDNESDAY ||
        wd === THURSDAY ||
        wd === FRIDAY ||
        wd === 6; /* Saturday */

      // Count continuous off block: official holidays + adjacent Thu/Fri.
      let startTs = currTs;
      let endTs = currTs;
      let j = i;
      while (
        j > 0 &&
        toTs(officialHolidays[j - 1]) === toTs(officialHolidays[j]) - MS_PER_DAY
      ) {
        j -= 1;
        startTs = toTs(officialHolidays[j]);
      }
      j = i;
      while (
        j < officialHolidays.length - 1 &&
        toTs(officialHolidays[j + 1]) === toTs(officialHolidays[j]) + MS_PER_DAY
      ) {
        j += 1;
        endTs = toTs(officialHolidays[j]);
      }

      // Expand left/right while neighboring calendar day is Thu (not Fri, since Fri is already weekend).
      // If the holiday itself is on Friday, don't expand to Thursday (Friday is already a holiday).
      const isFridayHoliday = curr.weekDay === FRIDAY;
      while (!isFridayHoliday && isOffDay(new Date(startTs - MS_PER_DAY).getDay())) {
        startTs -= MS_PER_DAY;
      }
      while (!isFridayHoliday && isOffDay(new Date(endTs + MS_PER_DAY).getDay())) {
        endTs += MS_PER_DAY;
      }

      curr.stretchDays = Math.round((endTs - startTs) / MS_PER_DAY) + 1;
    }

    // Second pass: build results for all days with events
    for (let d = 1; d <= daysInMonth; d += 1) {
      const dayData = monthData[String(d)];
      if (!dayData || !Array.isArray(dayData.event)) continue;

      const items = dayData.event.map((e) => ({
        text: e.title,
        holiday: !!e.holiday,
        tag: e.tag,
      }));

      // Official holiday = marked occasion itself, not "falls on Friday".
      const isOfficialHoliday =
        !!dayData.holiday || items.some((it) => it.holiday);
      const isHoliday =
        new JalaliDate(jy, jm, d).weekDay === FRIDAY || isOfficialHoliday;

      // Find stretchDays for this day if it's an official holiday
      let stretchDays = 1;
      const matchingHoliday = officialHolidays.find((h) => h.day === d);
      if (matchingHoliday) {
        stretchDays = matchingHoliday.stretchDays;
      }

      results.push({ day: d, isHoliday, isOfficialHoliday, items, stretchDays });
    }

    return results;
  }

  /**
   * Official holidays only for a Jalali year (not Friday-as-weekend).
   * Adds consecutive / near-weekend flags for filtering.
   */
  static async getYearOfficialHolidays(jy) {
    const results = [];

    for (let m = 1; m <= 12; m += 1) {
      const daysInMonth = new JalaliDate(jy, m, 1).daysInMonth();
      const monthData = LocalOccasionsRepository.getMonthData(
        jy,
        m,
        daysInMonth,
      );

      for (let d = 1; d <= daysInMonth; d += 1) {
        const dayData = monthData[String(d)];
        if (!dayData || !dayData.holiday) continue;

        const date = new JalaliDate(jy, m, d);
        const items = (dayData.event || [])
          .filter((e) => e.holiday)
          .map((e) => ({
            text: e.title,
            holiday: true,
            tag: e.tag,
          }));

        if (!items.length) continue;

        results.push({
          year: jy,
          month: m,
          day: d,
          weekDay: date.weekDay,
          items,
          isConsecutive: false,
          isNearWeekend: false,
          stretchDays: 1,
        });
      }
    }

    const toTs = (item) =>
      new JalaliDate(item.year, item.month, item.day).toGregorian().getTime();

    const isOffDay = (weekDay) =>
      weekDay === THURSDAY || weekDay === FRIDAY;

    for (let i = 0; i < results.length; i += 1) {
      const curr = results[i];
      const prev = results[i - 1];
      const next = results[i + 1];
      const currTs = toTs(curr);
      curr.isConsecutive = Boolean(
        (prev && toTs(prev) === currTs - MS_PER_DAY) ||
          (next && toTs(next) === currTs + MS_PER_DAY),
      );

      // Day before or after is Thu/Fri → Wed, Thu, Fri, Sat.
      const wd = curr.weekDay;
      curr.isNearWeekend =
        wd === WEDNESDAY ||
        wd === THURSDAY ||
        wd === FRIDAY ||
        wd === 6; /* Saturday */

      // Count continuous off block: official holidays + adjacent Thu/Fri.
      let startTs = currTs;
      let endTs = currTs;
      let j = i;
      while (
        j > 0 &&
        toTs(results[j - 1]) === toTs(results[j]) - MS_PER_DAY
      ) {
        j -= 1;
        startTs = toTs(results[j]);
      }
      j = i;
      while (
        j < results.length - 1 &&
        toTs(results[j + 1]) === toTs(results[j]) + MS_PER_DAY
      ) {
        j += 1;
        endTs = toTs(results[j]);
      }

      // Expand left/right while neighboring calendar day is Thu (not Fri, since Fri is already weekend).
      // If the holiday itself is on Friday, don't expand to Thursday (Friday is already a holiday).
      const isFridayHoliday = curr.weekDay === FRIDAY;
      while (!isFridayHoliday && isOffDay(new Date(startTs - MS_PER_DAY).getDay())) {
        startTs -= MS_PER_DAY;
      }
      while (!isFridayHoliday && isOffDay(new Date(endTs + MS_PER_DAY).getDay())) {
        endTs += MS_PER_DAY;
      }

      curr.stretchDays = Math.round((endTs - startTs) / MS_PER_DAY) + 1;
    }

    return results;
  }

  static searchOccasions(year, keyword) {
    if (!keyword || !keyword.trim()) return [];
    const query = keyword.trim().toLowerCase();
    const results = [];

    for (let m = 1; m <= 12; m++) {
      const daysInMonth = new JalaliDate(year, m, 1).daysInMonth();
      const monthData = LocalOccasionsRepository.getMonthData(
        year,
        m,
        daysInMonth,
      );
      for (let d = 1; d <= daysInMonth; d++) {
        const dayData = monthData[String(d)];
        if (!dayData || !Array.isArray(dayData.event)) continue;
        for (const ev of dayData.event) {
          if (ev.title.toLowerCase().includes(query)) {
            results.push({
              year,
              month: m,
              day: d,
              title: ev.title,
              holiday: !!ev.holiday,
              tag: ev.tag,
            });
          }
        }
      }
    }
    return results;
  }
}

if (typeof window !== "undefined") {
  window.EventsService = EventsService;
  window.detectOccasionTag = detectOccasionTag;
  window.LocalOccasionsRepository = LocalOccasionsRepository;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    EventsService,
    detectOccasionTag,
    LocalOccasionsRepository,
  };
}
