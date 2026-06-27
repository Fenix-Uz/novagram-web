// Extracts the country calling code from a phone number using longest-prefix match.
// Ported from the iOS Fenixuz `ProForeignUserBlockHelper`.
//   "998901234567" -> "998"
//   "79001234567"  -> "7"
//   "14155551234"  -> "1"

const THREE_DIGIT_CODES = new Set([
  // CIS + Central Asia
  '998', '992', '993', '994', '995', '996', '374', '375', '380', '373', '371', '370', '372',
  // Middle East
  '971', '966', '965', '968', '974', '973', '964', '963', '962', '961', '967',
  // Asia
  '856', '855', '852', '853', '886', '880', '977', '960', '976', '975', '670', '673', '959',
  // Africa
  '234', '254', '255', '256', '251', '233', '237', '243', '221', '225', '227', '223', '226',
  '229', '228', '231', '232', '235', '236', '241', '242', '244', '249', '252', '253', '257',
  '258', '261', '263', '260', '264', '265', '266', '267', '268', '269',
  // Europe
  '351', '352', '353', '354', '355', '356', '357', '358', '359', '381', '382', '383', '385',
  '386', '387', '389', '420', '421',
  // Latin America
  '591', '592', '593', '594', '595', '596', '597', '598',
  // Other
  '212', '213', '216', '218', '220', '222', '238', '239', '240', '245', '246', '247', '248',
  '250', '262', '290', '291', '297', '298', '299',
]);

const TWO_DIGIT_CODES = new Set([
  '20', '27', '30', '31', '32', '33', '34', '36', '39', '40', '41', '43', '44', '45', '46',
  '47', '48', '49', '51', '52', '53', '54', '55', '56', '57', '58', '60', '61', '62', '63',
  '64', '65', '66', '81', '82', '84', '86', '90', '91', '92', '93', '94', '95', '98',
]);

const SINGLE_DIGIT_CODES = new Set(['1', '7']);

const NON_DIGIT_REGEX = /\D+/g;

function extractCountryCallingCode(phoneNumber: string): string | undefined {
  const digits = phoneNumber.replace(NON_DIGIT_REGEX, '');
  if (!digits) {
    return undefined;
  }

  if (digits.length >= 3) {
    const prefix3 = digits.slice(0, 3);
    if (THREE_DIGIT_CODES.has(prefix3)) {
      return prefix3;
    }
  }

  if (digits.length >= 2) {
    const prefix2 = digits.slice(0, 2);
    if (TWO_DIGIT_CODES.has(prefix2)) {
      return prefix2;
    }
  }

  const prefix1 = digits.slice(0, 1);
  if (SINGLE_DIGIT_CODES.has(prefix1)) {
    return prefix1;
  }

  return undefined;
}

// Returns `true` only when both country codes are known and differ.
// When either number is hidden or its country can't be resolved, returns `false`
// so the warning silently degrades (web counterpart of the iOS fail-safe behaviour).
export function arePhoneNumbersFromDifferentCountries(phone1?: string, phone2?: string): boolean {
  if (!phone1 || !phone2) {
    return false;
  }

  const code1 = extractCountryCallingCode(phone1);
  const code2 = extractCountryCallingCode(phone2);
  if (!code1 || !code2) {
    return false;
  }

  return code1 !== code2;
}
