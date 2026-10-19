/**
 * International Country Codes Dataset (ISO 3166-1 alpha-2 & Calling Codes)
 * Supports global users with ISO two-letter codes, dial codes, flags, and names.
 */

export interface Country {
  iso: string; // ISO 3166-1 alpha-2, e.g. 'US', 'IL', 'GB'
  name: string; // Country name in English
  dialCode: string; // International calling code with '+'
  flag: string; // Unicode flag emoji
}

export const COUNTRIES: Country[] = [
  // Frequently selected / primary countries
  { iso: 'US', name: 'United States', dialCode: '+1', flag: '🇺🇸' },
  { iso: 'IL', name: 'Israel', dialCode: '+972', flag: '🇮🇱' },
  { iso: 'GB', name: 'United Kingdom', dialCode: '+44', flag: '🇬🇧' },
  { iso: 'CA', name: 'Canada', dialCode: '+1', flag: '🇨🇦' },
  { iso: 'AU', name: 'Australia', dialCode: '+61', flag: '🇦🇺' },
  { iso: 'DE', name: 'Germany', dialCode: '+49', flag: '🇩🇪' },
  { iso: 'FR', name: 'France', dialCode: '+33', flag: '🇫🇷' },
  { iso: 'ES', name: 'Spain', dialCode: '+34', flag: '🇪🇸' },
  { iso: 'IT', name: 'Italy', dialCode: '+39', flag: '🇮🇹' },
  { iso: 'BR', name: 'Brazil', dialCode: '+55', flag: '🇧🇷' },
  { iso: 'IN', name: 'India', dialCode: '+91', flag: '🇮🇳' },

  // Comprehensive international countries (alphabetical)
  { iso: 'AR', name: 'Argentina', dialCode: '+54', flag: '🇦🇷' },
  { iso: 'AT', name: 'Austria', dialCode: '+43', flag: '🇦🇹' },
  { iso: 'BE', name: 'Belgium', dialCode: '+32', flag: '🇧🇪' },
  { iso: 'BG', name: 'Bulgaria', dialCode: '+359', flag: '🇧🇬' },
  { iso: 'CH', name: 'Switzerland', dialCode: '+41', flag: '🇨🇭' },
  { iso: 'CL', name: 'Chile', dialCode: '+56', flag: '🇨🇱' },
  { iso: 'CN', name: 'China', dialCode: '+86', flag: '🇨🇳' },
  { iso: 'CO', name: 'Colombia', dialCode: '+57', flag: '🇨🇴' },
  { iso: 'CR', name: 'Costa Rica', dialCode: '+506', flag: '🇨🇷' },
  { iso: 'CY', name: 'Cyprus', dialCode: '+357', flag: '🇨🇾' },
  { iso: 'CZ', name: 'Czech Republic', dialCode: '+420', flag: '🇨🇿' },
  { iso: 'DK', name: 'Denmark', dialCode: '+45', flag: '🇩🇰' },
  { iso: 'DO', name: 'Dominican Republic', dialCode: '+1809', flag: '🇩🇴' },
  { iso: 'EE', name: 'Estonia', dialCode: '+372', flag: '🇪🇪' },
  { iso: 'EG', name: 'Egypt', dialCode: '+20', flag: '🇪🇬' },
  { iso: 'FI', name: 'Finland', dialCode: '+358', flag: '🇫🇮' },
  { iso: 'GR', name: 'Greece', dialCode: '+30', flag: '🇬🇷' },
  { iso: 'HK', name: 'Hong Kong', dialCode: '+852', flag: '🇭🇰' },
  { iso: 'HR', name: 'Croatia', dialCode: '+385', flag: '🇭🇷' },
  { iso: 'HU', name: 'Hungary', dialCode: '+36', flag: '🇭🇺' },
  { iso: 'ID', name: 'Indonesia', dialCode: '+62', flag: '🇮🇩' },
  { iso: 'IE', name: 'Ireland', dialCode: '+353', flag: '🇮🇪' },
  { iso: 'IS', name: 'Iceland', dialCode: '+354', flag: '🇮🇸' },
  { iso: 'JP', name: 'Japan', dialCode: '+81', flag: '🇯🇵' },
  { iso: 'JO', name: 'Jordan', dialCode: '+962', flag: '🇯🇴' },
  { iso: 'KR', name: 'South Korea', dialCode: '+82', flag: '🇰🇷' },
  { iso: 'LT', name: 'Lithuania', dialCode: '+370', flag: '🇱🇹' },
  { iso: 'LU', name: 'Luxembourg', dialCode: '+352', flag: '🇱🇺' },
  { iso: 'LV', name: 'Latvia', dialCode: '+371', flag: '🇱🇻' },
  { iso: 'MA', name: 'Morocco', dialCode: '+212', flag: '🇲🇦' },
  { iso: 'MX', name: 'Mexico', dialCode: '+52', flag: '🇲🇽' },
  { iso: 'MY', name: 'Malaysia', dialCode: '+60', flag: '🇲🇾' },
  { iso: 'NG', name: 'Nigeria', dialCode: '+234', flag: '🇳🇬' },
  { iso: 'NL', name: 'Netherlands', dialCode: '+31', flag: '🇳🇱' },
  { iso: 'NO', name: 'Norway', dialCode: '+47', flag: '🇳🇴' },
  { iso: 'NZ', name: 'New Zealand', dialCode: '+64', flag: '🇳🇿' },
  { iso: 'PA', name: 'Panama', dialCode: '+507', flag: '🇵🇦' },
  { iso: 'PE', name: 'Peru', dialCode: '+51', flag: '🇵🇪' },
  { iso: 'PH', name: 'Philippines', dialCode: '+63', flag: '🇵🇭' },
  { iso: 'PK', name: 'Pakistan', dialCode: '+92', flag: '🇵🇰' },
  { iso: 'PL', name: 'Poland', dialCode: '+48', flag: '🇵🇱' },
  { iso: 'PT', name: 'Portugal', dialCode: '+351', flag: '🇵🇹' },
  { iso: 'RO', name: 'Romania', dialCode: '+40', flag: '🇷🇴' },
  { iso: 'RS', name: 'Serbia', dialCode: '+381', flag: '🇷🇸' },
  { iso: 'SA', name: 'Saudi Arabia', dialCode: '+966', flag: '🇸🇦' },
  { iso: 'SE', name: 'Sweden', dialCode: '+46', flag: '🇸🇪' },
  { iso: 'SG', name: 'Singapore', dialCode: '+65', flag: '🇸🇬' },
  { iso: 'SI', name: 'Slovenia', dialCode: '+386', flag: '🇸🇮' },
  { iso: 'SK', name: 'Slovakia', dialCode: '+421', flag: '🇸🇰' },
  { iso: 'TH', name: 'Thailand', dialCode: '+66', flag: '🇹🇭' },
  { iso: 'TR', name: 'Turkey', dialCode: '+90', flag: '🇹🇷' },
  { iso: 'TW', name: 'Taiwan', dialCode: '+886', flag: '🇹🇼' },
  { iso: 'UA', name: 'Ukraine', dialCode: '+380', flag: '🇺🇦' },
  { iso: 'AE', name: 'United Arab Emirates', dialCode: '+971', flag: '🇦🇪' },
  { iso: 'UY', name: 'Uruguay', dialCode: '+598', flag: '🇺🇾' },
  { iso: 'VN', name: 'Vietnam', dialCode: '+84', flag: '🇻🇳' },
  { iso: 'ZA', name: 'South Africa', dialCode: '+27', flag: '🇿🇦' },
];

export const DEFAULT_COUNTRY = COUNTRIES[0]; // US

/**
 * Finds a country by its ISO two-letter code (case-insensitive).
 */
export function findCountryByIso(iso?: string): Country {
  if (!iso) return DEFAULT_COUNTRY;
  const upper = iso.trim().toUpperCase();
  const found = COUNTRIES.find((c) => c.iso === upper);
  return found || DEFAULT_COUNTRY;
}

/**
 * Finds a country by calling code prefix (e.g. '+972' or '972').
 */
export function findCountryByDialCode(dialCode?: string): Country | undefined {
  if (!dialCode) return undefined;
  const normalized = dialCode.startsWith('+') ? dialCode : `+${dialCode}`;
  return COUNTRIES.find((c) => c.dialCode === normalized);
}

/**
 * Sorts countries by dial code length descending so that e.g. +972 is checked before +9, +1809 before +1
 */
const COUNTRIES_BY_DIAL_DESC = [...COUNTRIES].sort(
  (a, b) => b.dialCode.length - a.dialCode.length
);

/**
 * Detects if a phone string begins with a known international calling code.
 */
export function detectCountryFromInternationalPhone(
  phone: string
): { country: Country; nationalNumber: string } | null {
  const trimmed = phone.trim();
  if (!trimmed.startsWith('+')) return null;

  const digitsAfterPlus = trimmed.substring(1).replace(/\D/g, '');
  for (const c of COUNTRIES_BY_DIAL_DESC) {
    const codeDigits = c.dialCode.replace('+', '');
    if (digitsAfterPlus.startsWith(codeDigits)) {
      return {
        country: c,
        nationalNumber: digitsAfterPlus.substring(codeDigits.length),
      };
    }
  }

  return null;
}

export interface FormattedPhoneResult {
  fullPhone: string; // The formatted phone to submit to /api/auth
  nationalPhone: string; // Clean national digits
  countryIso: string; // ISO 2-letter code to send with auth request
  isInternational: boolean; // Whether the user entered an explicit + number
  isValid: boolean;
}

/**
 * Formats user input into reliable international or national representation
 * for authentication requests.
 *
 * Rules:
 * 1. If user input begins with '+', preserve and submit the full international number.
 *    Detect the matching country code when possible.
 * 2. If user enters national format, strip trunk leading zeros (e.g. 050 -> 50) and
 *    construct the full E.164 number with the selected calling code, while also
 *    providing the 2-letter ISO country code.
 */
export function formatAuthPhoneNumber(
  rawInput: string,
  selectedCountryIso: string = 'US'
): FormattedPhoneResult {
  const trimmed = (rawInput || '').trim();
  const selectedCountry = findCountryByIso(selectedCountryIso);

  // Case 1: User explicitly typed or pasted a number beginning with '+'
  if (trimmed.startsWith('+')) {
    const digitsOnly = trimmed.replace(/\D/g, '');
    const cleanFull = `+${digitsOnly}`;
    const detected = detectCountryFromInternationalPhone(cleanFull);
    const resolvedCountryIso = detected ? detected.country.iso : selectedCountry.iso;
    const isValid = digitsOnly.length >= 7 && digitsOnly.length <= 15;

    return {
      fullPhone: cleanFull,
      nationalPhone: detected ? detected.nationalNumber : digitsOnly,
      countryIso: resolvedCountryIso,
      isInternational: true,
      isValid,
    };
  }

  // Case 2: National format entered with country selector
  const cleanDigits = trimmed.replace(/\D/g, '');

  // Strip national trunk 0 (e.g. in Israel 050... -> 50..., UK 079... -> 79...)
  // But not for North American numbering (+1) where area codes never start with 0 anyway
  let nationalDigits = cleanDigits;
  if (selectedCountry.dialCode !== '+1' && nationalDigits.startsWith('0')) {
    nationalDigits = nationalDigits.replace(/^0+/, '');
  }

  // Strip calling code if user typed it into national input without '+' (e.g. 1555... for US, 97250... for IL)
  const dialDigits = selectedCountry.dialCode.replace('+', '');
  if (nationalDigits.startsWith(dialDigits) && nationalDigits.length > dialDigits.length + 5) {
    nationalDigits = nationalDigits.substring(dialDigits.length);
  }

  const fullPhone = `${selectedCountry.dialCode}${nationalDigits}`;
  const isValid = cleanDigits.length >= 5 && cleanDigits.length <= 15;

  return {
    fullPhone,
    nationalPhone: nationalDigits,
    countryIso: selectedCountry.iso,
    isInternational: false,
    isValid,
  };
}
