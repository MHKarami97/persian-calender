/**
 * Age Calculator Module — computes calendar-aware age between two
 * Jalali dates, date normalization/validation, age difference, and milestones.
 * Design pattern: Pure static Service (Single Responsibility)
 */
'use strict';

class AgeCalculatorService {
  static PERSIAN_SEASONS = ['بهار', 'بهار', 'بهار', 'تابستان', 'تابستان', 'تابستان', 'پاییز', 'پاییز', 'پاییز', 'زمستان', 'زمستان', 'زمستان'];
  static PERSIAN_ZODIAC = [
    'حمل (بره)', 'ثور (گاو)', 'جوزا (دوقلو)',
    'سرطان (خرچنگ)', 'اسد (شیر)', 'سنبله (خوشه)',
    'میزان (ترازو)', 'عقرب (کژدم)', 'قوس (کمان)',
    'جدی (بز)', 'دلو (آبریز)', 'حوت (ماهی)'
  ];

  static toEnglishDigits(input) {
    if (input === null || input === undefined) return '';
    return String(input)
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632));
  }

  /**
   * Normalizes 1-2 digit Jalali shorthand years (e.g. "76" -> 1376, "05" -> 1405)
   * relative to the reference year. Leaves 4-digit years untouched.
   */
  static normalizeJalaliYear(rawYear, referenceYear = JalaliDate.today().year, allowFutureOffset = 0) {
    const cleaned = AgeCalculatorService.toEnglishDigits(rawYear).replace(/\D/g, '');
    if (!cleaned) return null;

    const num = parseInt(cleaned, 10);
    if (Number.isNaN(num)) return null;

    if (cleaned.length <= 2) {
      const maxAllowed = referenceYear + allowFutureOffset;
      const maxCentury = Math.floor(maxAllowed / 100) * 100;
      const maxTwoDigit = maxAllowed % 100;
      return num <= maxTwoDigit ? maxCentury + num : (maxCentury - 100) + num;
    }

    if (cleaned.length === 4) {
      return num;
    }

    return null;
  }

  static validateJalaliDate(year, month, day) {
    if (!Number.isInteger(year) || year < 1000 || year > 2000) {
      return { valid: false, error: 'سال شمسی وارد شده معتبر نیست (مثلاً ۱۳۷۶ یا ۷۶)' };
    }
    if (!Number.isInteger(month) || month < 1 || month > 12) {
      return { valid: false, error: 'ماه باید بین ۱ تا ۱۲ باشد' };
    }
    if (!Number.isInteger(day) || day < 1) {
      return { valid: false, error: 'روز باید بین ۱ تا ۳۱ باشد' };
    }
    const maxDays = new JalaliDate(year, month, 1).daysInMonth();
    if (day > maxDays) {
      const monthName = PERSIAN_MONTH_NAMES[month - 1];
      return {
        valid: false,
        error: `${monthName} سال ${toPersianDigits(year)} دارای ${toPersianDigits(maxDays)} روز است`,
      };
    }
    return { valid: true, date: new JalaliDate(year, month, day) };
  }

  static calculate(birth, reference = JalaliDate.today()) {
    const totalDays = AgeCalculatorService.diffInDays(birth, reference);
    if (totalDays < 0) {
      throw new RangeError('Birth date cannot be after reference date');
    }

    let years = reference.year - birth.year;
    let months = reference.month - birth.month;
    let days = reference.day - birth.day;

    if (days < 0) {
      months -= 1;
      const prevMonth = reference.month === 1 ? 12 : reference.month - 1;
      const prevMonthYear = reference.month === 1 ? reference.year - 1 : reference.year;
      const prevMonthObj = new JalaliDate(prevMonthYear, prevMonth, 1);
      days += prevMonthObj.daysInMonth();
    }
    if (months < 0) { months += 12; years -= 1; }

    const totalMonths = years * 12 + months;

    return {
      years,
      months,
      days,
      totalDays,
      totalMonths,
      totalWeeks: Math.floor(totalDays / 7),
      totalHours: totalDays * 24,
    };
  }

  static diffInDays(a, b) {
    const jdnA = JalaliAlgorithm.j2d(a.year, a.month, a.day);
    const jdnB = JalaliAlgorithm.j2d(b.year, b.month, b.day);
    return jdnB - jdnA;
  }

  static nextBirthday(birth, reference = JalaliDate.today()) {
    let next = new JalaliDate(
      reference.year, birth.month,
      Math.min(birth.day, new JalaliDate(reference.year, birth.month, 1).daysInMonth())
    );
    const refJdn = JalaliAlgorithm.j2d(reference.year, reference.month, reference.day);
    const nextJdn = JalaliAlgorithm.j2d(next.year, next.month, next.day);
    if (nextJdn < refJdn) {
      next = new JalaliDate(
        reference.year + 1, birth.month,
        Math.min(birth.day, new JalaliDate(reference.year + 1, birth.month, 1).daysInMonth())
      );
    }
    const daysLeft = AgeCalculatorService.diffInDays(reference, next);
    const weekdayName = PERSIAN_WEEKDAY_NAMES[(next.weekDay + 1) % 7];
    return { date: next, daysLeft, weekdayName };
  }

  static ageDifference(firstDate, secondDate) {
    const diffDays = AgeCalculatorService.diffInDays(firstDate, secondDate);
    if (diffDays === 0) {
      return {
        older: 'same',
        diff: { years: 0, months: 0, days: 0, totalDays: 0, totalMonths: 0, totalWeeks: 0, totalHours: 0 },
      };
    }
    if (diffDays > 0) {
      return {
        older: 'first',
        diff: AgeCalculatorService.calculate(firstDate, secondDate),
      };
    }
    return {
      older: 'second',
      diff: AgeCalculatorService.calculate(secondDate, firstDate),
    };
  }

  static dateAtAge(birth, targetYears, reference = JalaliDate.today()) {
    const targetYear = birth.year + targetYears;
    const maxDay = new JalaliDate(targetYear, birth.month, 1).daysInMonth();
    const targetDate = new JalaliDate(targetYear, birth.month, Math.min(birth.day, maxDay));
    const weekdayName = PERSIAN_WEEKDAY_NAMES[(targetDate.weekDay + 1) % 7];
    const daysUntil = AgeCalculatorService.diffInDays(reference, targetDate);
    return { date: targetDate, weekdayName, daysUntil };
  }

  static getBirthInsights(birth, reference = JalaliDate.today()) {
    const weekdayName = PERSIAN_WEEKDAY_NAMES[(birth.weekDay + 1) % 7];
    const season = AgeCalculatorService.PERSIAN_SEASONS[birth.month - 1];
    const zodiac = AgeCalculatorService.PERSIAN_ZODIAC[birth.month - 1];
    const gregorian = birth.toGregorian();
    const hijri = typeof HijriDate !== 'undefined' ? HijriDate.fromGregorian(gregorian) : null;

    const milestoneDays = [
      { days: 1000, label: '۱٬۰۰۰ روزگی' },
      { days: 5000, label: '۵٬۰۰۰ روزگی' },
      { days: 10000, label: '۱۰٬۰۰۰ روزگی' },
      { days: 11574, label: '۱ میلیارد ثانیه (۱۱٬۵۷۴ روز)' },
      { days: 15000, label: '۱۵٬۰۰۰ روزگی' },
      { days: 20000, label: '۲۰٬۰۰۰ روزگی' },
      { days: 25000, label: '۲۵٬۰۰۰ روزگی' },
      { days: 30000, label: '۳۰٬۰۰۰ روزگی' },
    ];

    const milestones = milestoneDays.map((item) => {
      const date = birth.addDays(item.days);
      const daysUntil = AgeCalculatorService.diffInDays(reference, date);
      return {
        days: item.days,
        label: item.label,
        date,
        weekdayName: PERSIAN_WEEKDAY_NAMES[(date.weekDay + 1) % 7],
        daysUntil,
        passed: daysUntil < 0,
      };
    });

    const nextMilestone = milestones.find((m) => m.daysUntil >= 0) || null;

    return {
      weekdayName,
      season,
      zodiac,
      gregorian,
      hijri,
      isLeapBirthYear: birth.isLeapYear,
      milestones,
      nextMilestone,
    };
  }
}

if (typeof window !== 'undefined') {
  window.AgeCalculatorService = AgeCalculatorService;
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { AgeCalculatorService };
}
