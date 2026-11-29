/**
 * Syntax & Module Verification Test
 */
'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { execSync } = require('child_process');

const root = path.resolve(__dirname, '..');
const dirs = ['js', 'scripts'];
let errors = 0;

dirs.forEach((dir) => {
  const fullDir = path.join(root, dir);
  if (!fs.existsSync(fullDir)) return;

  fs.readdirSync(fullDir)
    .filter((f) => f.endsWith('.js'))
    .forEach((file) => {
      const filePath = path.join(fullDir, file);
      try {
        execSync(`node -c "${filePath}"`);
        console.log(`  ✓ Syntax OK: ${path.join(dir, file)}`);
      } catch (e) {
        console.error(`  ✗ Syntax Error: ${path.join(dir, file)}`);
        errors += 1;
      }
    });
});

// Also test sw.js
try {
  execSync(`node -c "${path.join(root, 'sw.js')}"`);
  console.log(`  ✓ Syntax OK: sw.js`);
} catch (e) {
  errors += 1;
}

// Unit tests for JalaliDate & AgeCalculatorService
try {
  const jalali = require(path.join(root, 'js', 'jalali.js'));
  global.JalaliAlgorithm = jalali.JalaliAlgorithm;
  global.JalaliDate = jalali.JalaliDate;
  global.toPersianDigits = jalali.toPersianDigits;
  global.PERSIAN_MONTH_NAMES = jalali.PERSIAN_MONTH_NAMES;
  global.PERSIAN_WEEKDAY_NAMES = jalali.PERSIAN_WEEKDAY_NAMES;

  const { AgeCalculatorService } = require(path.join(root, 'js', 'age-calculator.js'));

  // 1. Digit normalization
  assert.strictEqual(AgeCalculatorService.toEnglishDigits('۰۷/۱۲/۱۳۷۶'), '07/12/1376');

  // 2. 2-digit & 4-digit Jalali year normalization relative to 1405
  assert.strictEqual(AgeCalculatorService.normalizeJalaliYear('76', 1405), 1376);
  assert.strictEqual(AgeCalculatorService.normalizeJalaliYear('1376', 1405), 1376);
  assert.strictEqual(AgeCalculatorService.normalizeJalaliYear('05', 1405), 1405);
  assert.strictEqual(AgeCalculatorService.normalizeJalaliYear('5', 1405), 1405);
  assert.strictEqual(AgeCalculatorService.normalizeJalaliYear('00', 1405), 1400);
  assert.strictEqual(AgeCalculatorService.normalizeJalaliYear('06', 1405), 1306);
  assert.strictEqual(AgeCalculatorService.normalizeJalaliYear('10', 1405, 45), 1410);
  assert.strictEqual(AgeCalculatorService.normalizeJalaliYear('137', 1405), null);

  // 3. Date validation (month limits & leap years)
  assert.strictEqual(AgeCalculatorService.validateJalaliDate(1376, 13, 1).valid, false);
  assert.strictEqual(AgeCalculatorService.validateJalaliDate(1376, 12, 30).valid, false);
  assert.strictEqual(AgeCalculatorService.validateJalaliDate(1375, 12, 30).valid, true);
  assert.strictEqual(AgeCalculatorService.validateJalaliDate(1376, 1, 7).valid, true);
  assert.strictEqual(AgeCalculatorService.validateJalaliDate(1376, 7, 31).valid, false);

  // 4. Exact age & future birth guard
  const birth = new jalali.JalaliDate(1376, 2, 7);
  const ref = new jalali.JalaliDate(1405, 9, 8);
  const age = AgeCalculatorService.calculate(birth, ref);
  assert.deepStrictEqual({ years: age.years, months: age.months, days: age.days }, { years: 29, months: 7, days: 1 });
  assert.throws(() => AgeCalculatorService.calculate(new jalali.JalaliDate(1406, 1, 1), ref), RangeError);

  // 5. Age difference
  const diffRes = AgeCalculatorService.ageDifference(new jalali.JalaliDate(1376, 1, 1), new jalali.JalaliDate(1380, 1, 1));
  assert.strictEqual(diffRes.older, 'first');
  assert.strictEqual(diffRes.diff.years, 4);
  assert.strictEqual(AgeCalculatorService.ageDifference(birth, birth).older, 'same');

  // 6. Date at target age & insights
  const at30 = AgeCalculatorService.dateAtAge(new jalali.JalaliDate(1375, 12, 30), 1, ref);
  assert.strictEqual(at30.date.toString(), '1376/12/29');
  const insights = AgeCalculatorService.getBirthInsights(birth, ref);
  assert.strictEqual(insights.season, 'بهار');
  assert.ok(insights.milestones.length >= 6);

  console.log('  ✓ Unit tests OK: AgeCalculatorService');
} catch (e) {
  console.error('  ✗ Unit test failure:', e);
  errors += 1;
}

if (errors > 0) {
  console.error(`\nTests failed with ${errors} error(s).`);
  process.exit(1);
} else {
  console.log('\nAll syntax tests passed successfully!');
}
