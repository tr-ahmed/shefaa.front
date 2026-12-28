import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

const ARABIC_DIGITS = '٠١٢٣٤٥٦٧٨٩';
const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';

/**
 * Converts Arabic-Indic / Persian digits to standard Western digits (0-9).
 */
export function normalizeArabicDigits(value: string | null | undefined): string {
  if (!value) return '';
  return value.replace(/[٠-٩۰-۹]/g, ch => {
    const arIdx = ARABIC_DIGITS.indexOf(ch);
    if (arIdx !== -1) return String(arIdx);
    const faIdx = PERSIAN_DIGITS.indexOf(ch);
    return faIdx !== -1 ? String(faIdx) : ch;
  });
}

/**
 * Strict email validator requiring a valid domain + TLD (e.g., name@domain.com).
 */
export function smartEmailValidator(): ValidatorFn {
  const regex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return (control: AbstractControl): ValidationErrors | null => {
    const raw = (control.value ?? '').toString().trim();
    if (!raw) return null;
    return regex.test(raw) ? null : { email: true };
  };
}

/**
 * Smart phone validator supporting Egyptian mobiles (010/011/012/015, +20...),
 * Egyptian landlines, and international numbers. Accepts Arabic digits seamlessly.
 */
export function smartPhoneValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const raw = normalizeArabicDigits((control.value ?? '').toString()).trim();
    if (!raw) return null;
    const compact = raw.replace(/[\s()-]/g, '');
    // Egyptian mobile: 010/011/012/015 + 8 digits (or +201... / 00201...)
    const egMobile = /^(\+?20|0020)?0?1[0125]\d{8}$/;
    // Egyptian landline: 02/03/04x/05x/06x/08x/09x + 7-8 digits
    const egLandline = /^(\+?20|0020)?0[2-9]\d{7,8}$/;
    // General international phone: 8 to 15 digits
    const intl = /^\+?\d{8,15}$/;
    if (egMobile.test(compact) || egLandline.test(compact) || intl.test(compact)) {
      return null;
    }
    return { phone: true };
  };
}

/**
 * Smart URL validator allowing optional https:// protocol.
 */
export function smartUrlValidator(): ValidatorFn {
  const regex = /^(https?:\/\/)?([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}(\/[^\s]*)?$/;
  return (control: AbstractControl): ValidationErrors | null => {
    const raw = (control.value ?? '').toString().trim();
    if (!raw) return null;
    return regex.test(raw) ? null : { url: true };
  };
}
