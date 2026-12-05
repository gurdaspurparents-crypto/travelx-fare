/**
 * Smart WhatsApp and Text Message Parser for Airline Special Fares
 */

// Common month mapping
const MONTH_MAP = {
  jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
  jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12',
  january: '01', february: '02', march: '03', april: '04', june: '06',
  july: '07', august: '08', september: '09', october: '10', november: '11', december: '12'
};

// Known popular IATA airline codes
const KNOWN_AIRLINES = [
  'AI', '6E', 'IX', 'SG', 'UK', 'QP', 'S5', 'IC', '9I',
  'EK', 'FZ', 'G9', 'EY', 'QR', 'WY', 'OV', 'SV', 'XY', 'F3', 'KU', 'J9', 'GF', 'MS', 'W5',
  'UL', 'BG', 'BS', 'RA', 'H9', 'KB', 'RQ',
  'SQ', 'MH', 'OD', 'AK', 'TG', 'SL', 'VJ', 'VN', 'CX', 'GA', 'NH', 'JL', 'KE',
  'KC', 'HY',
  'BA', 'VS', 'LH', 'AF', 'KL', 'LX', 'TK', 'AZ', 'LO', 'AY', 'OS', 'SK',
  'AC', 'UA', 'AA', 'DL', 'QF',
  'ET', 'KQ',
  'XJ', 'FD', 'D7', 'QZ', 'TR'
];

// Known airport codes for quick detection
const KNOWN_AIRPORTS = ['ATQ', 'DXB', 'SHJ', 'AIP', 'NDC', 'IXC', 'HDO', 'KQH', 'JAI', 'GOI', 'DOH', 'KWI', 'SIN', 'KUL', 'DEL', 'BOM', 'BLR', 'MAA', 'HYD', 'CCU', 'LHR', 'BKK', 'JED', 'MED', 'RUH', 'DMM', 'MCT', 'AUH', 'CMB', 'KTM', 'DAC'];

// City name to airport code mapping
const CITY_TO_IATA = {
  adampur: 'AIP',
  aip: 'AIP',
  nanded: 'NDC',
  ndc: 'NDC',
  chandigarh: 'IXC',
  ixc: 'IXC',
  hindon: 'HDO',
  hdo: 'HDO',
  kishangarh: 'KQH',
  kqh: 'KQH',
  jaipur: 'JAI',
  jai: 'JAI',
  goa: 'GOI',
  amritsar: 'ATQ',
  dubai: 'DXB',
  sharjah: 'SHJ',
  delhi: 'DEL',
  'new delhi': 'DEL',
  del: 'DEL',
  mumbai: 'BOM',
  bom: 'BOM',
  bangalore: 'BLR',
  bengaluru: 'BLR',
  chennai: 'MAA',
  hyderabad: 'HYD',
  kolkata: 'CCU',
  doha: 'DOH',
  kuwait: 'KWI',
  'kuwait city': 'KWI',
  kwi: 'KWI',
  singapore: 'SIN',
  kuala: 'KUL',
  bangkok: 'BKK',
  london: 'LHR',
  jeddah: 'JED',
  medina: 'MED',
  riyadh: 'RUH',
  dammam: 'DMM',
  muscat: 'MCT',
  abudhabi: 'AUH',
  'abu dhabi': 'AUH',
  auh: 'AUH',
  bahrain: 'BAH',
  bah: 'BAH',
  colombo: 'CMB',
  cmb: 'CMB',
  kathmandu: 'KTM',
  ktm: 'KTM',
  dhaka: 'DAC',
  dac: 'DAC',
  milan: 'MXP',
  millan: 'MXP',
  malpensa: 'MXP',
  mil: 'MXP',
  mxp: 'MXP',
  rome: 'ROM',
  fco: 'ROM',
  rom: 'ROM',
  toronto: 'YYZ',
  trto: 'YYZ',
  yyz: 'YYZ',
  'ras al khaimah': 'RKT',
  rkt: 'RKT',
  fujairah: 'FJR',
  fjr: 'FJR',
  vancouver: 'YVR',
  yvr: 'YVR',
  calgary: 'YYC',
  yyc: 'YYC',
  melbourne: 'MEL',
  mel: 'MEL',
  sydney: 'SYD',
  syd: 'SYD',
  london: 'LHR',
  lhr: 'LHR',
  birmingham: 'BHX',
  bhx: 'BHX',
  frankfurt: 'FRA',
  fra: 'FRA',
  paris: 'CDG',
  cdg: 'CDG',
  amsterdam: 'AMS',
  ams: 'AMS',
  tashkent: 'TAS',
  tas: 'TAS',
  almaty: 'ALA',
  ala: 'ALA',
  baku: 'GYD',
  gyd: 'GYD',
  tbilisi: 'TBS',
  tbs: 'TBS'
};

/**
 * Normalizes any raw airport string (city name, 3-letter IATA code, or alias)
 * into a canonical 3-letter uppercase IATA code (e.g. 'Amritsar' -> 'ATQ', 'Dubai' -> 'DXB', 'MIL' -> 'MXP')
 */
function extractCleanAirportCode(input) {
  if (!input) return '';
  const s = String(input).trim().toLowerCase();
  if (CITY_TO_IATA[s]) return CITY_TO_IATA[s];
  const upper = String(input).trim().toUpperCase();
  if (/^[A-Z]{3}$/.test(upper)) {
    if (upper === 'MIL') return 'MXP';
    if (upper === 'FCO') return 'ROM';
    if (upper === 'TRTO') return 'YYZ';
    return upper;
  }
  for (const [cityName, iata] of Object.entries(CITY_TO_IATA)) {
    if (cityName.length >= 3 && s.includes(cityName)) {
      return iata;
    }
  }
  return upper.slice(0, 3);
}

// Airline names to code mapping
const AIRLINE_NAME_MAP = [
  { name: 'air india express', code: 'IX' },
  { name: 'air india exp', code: 'IX' },
  { name: 'airindia express', code: 'IX' },
  { name: 'airindia exp', code: 'IX' },
  { name: 'arindia biprozs', code: 'IX' },
  { name: 'alina express', code: 'IX' },
  { name: 'air india', code: 'AI' },
  { name: 'airindia', code: 'AI' },
  { name: 'indigo', code: '6E' },
  { name: 'spicejet', code: 'SG' },
  { name: 'spicojot', code: 'SG' },
  { name: 'spico jet', code: 'SG' },
  { name: 'spice jet', code: 'SG' },
  { name: 'spice', code: 'SG' },
  { name: 'air arabia', code: 'G9' },
  { name: 'flydubai', code: 'FZ' },
  { name: 'fly dubai', code: 'FZ' },
  { name: 'emirates', code: 'EK' },
  { name: 'etihad', code: 'EY' },
  { name: 'qatar airways', code: 'QR' },
  { name: 'qatar', code: 'QR' },
  { name: 'oman air', code: 'WY' },
  { name: 'salamair', code: 'OV' },
  { name: 'saudia', code: 'SV' },
  { name: 'saudi arabian', code: 'SV' },
  { name: 'flynas', code: 'XY' },
  { name: 'flyadeal', code: 'F3' },
  { name: 'kuwait airways', code: 'KU' },
  { name: 'jazeera', code: 'J9' },
  { name: 'gulf air', code: 'GF' },
  { name: 'srilankan', code: 'UL' },
  { name: 'biman', code: 'BG' },
  { name: 'us-bangla', code: 'BS' },
  { name: 'nepal airlines', code: 'RA' },
  { name: 'himalaya', code: 'H9' },
  { name: 'singapore airlines', code: 'SQ' },
  { name: 'malaysia airlines', code: 'MH' },
  { name: 'batik air', code: 'OD' },
  { name: 'thai airasia x', code: 'XJ' },
  { name: 'airasia x', code: 'XJ' },
  { name: 'thai airasia', code: 'FD' },
  { name: 'airasia', code: 'AK' },
  { name: 'thai airways', code: 'TG' },
  { name: 'thai lion air', code: 'SL' },
  { name: 'thai lion', code: 'SL' },
  { name: 'vietjet', code: 'VJ' },
  { name: 'vietnam airlines', code: 'VN' },
  { name: 'cathay pacific', code: 'CX' },
  { name: 'british airways', code: 'BA' },
  { name: 'virgin atlantic', code: 'VS' },
  { name: 'lufthansa', code: 'LH' },
  { name: 'air france', code: 'AF' },
  { name: 'klm', code: 'KL' },
  { name: 'turkish airlines', code: 'TK' },
  { name: 'vistara', code: 'UK' },
  { name: 'akasa', code: 'QP' },
  { name: 'star air', code: 'S5' },
  { name: 'fly91', code: 'IC' },
  { name: 'scoot', code: 'TR' }
];

let dbAirlineCodesCache = null;
let lastDbCheckTime = 0;

function getDbAirlineCodes() {
  const now = Date.now();
  if (!dbAirlineCodesCache || (now - lastDbCheckTime > 30000)) {
    try {
      const db = require('../config/database');
      const rows = db.prepare('SELECT code FROM airlines').all();
      dbAirlineCodesCache = new Set(rows.map(r => String(r.code || '').trim().toUpperCase()));
      lastDbCheckTime = now;
    } catch (_) {
      dbAirlineCodesCache = new Set(KNOWN_AIRLINES);
    }
  }
  return dbAirlineCodesCache;
}

function isKnownOrDbAirline(code) {
  if (!code) return false;
  const upper = String(code).trim().toUpperCase();
  if (KNOWN_AIRLINES.includes(upper)) return true;
  return getDbAirlineCodes().has(upper);
}

/**
 * If a parsed date without an explicit 4-digit year lands >60 days in the past
 * (e.g. "05 JAN" scanned in December 2026), roll it forward to next year.
 */
function rollYearIfStaleNoExplicitYear(year, monthPadded, dayPadded, hasExplicitYear) {
  let y = Number(year);
  if (!hasExplicitYear) {
    const now = new Date();
    const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const cand = new Date(y, Number(monthPadded) - 1, Number(dayPadded));
    const diffDays = (todayMidnight - cand) / 86400000;
    if (diffDays > 60) {
      y += 1;
    }
  }
  return `${y}-${monthPadded}-${dayPadded}`;
}

/**
 * Standardize date string into YYYY-MM-DD format
 * Supports:
 * - "15 Sep", "15-Sep", "15SEP", "15 September"
 * - "15/09", "15-09", "15/09/2026", "15-09-2026"
 * - "2026-09-15"
 */
function parseDateString(rawDate, defaultYear = new Date().getFullYear()) {
  if (!rawDate) return null;
  let clean = String(rawDate).trim().replace(/\s+/g, ' ');

  // Remove weekday prefix if present (e.g. "Wednesday 18 Nov", "Wed 18 Nov", "WED 18 Nov 2026")
  clean = clean.replace(/^(?:mon(?:day)?|tue(?:sday)?|wed(?:nesday)?|thu(?:rsday)?|fri(?:day)?|sat(?:urday)?|sun(?:day)?)[,\s]+/i, '');

  // Remove ordinal suffixes like 1st, 2nd, 3rd, 8th, 15th
  clean = clean.replace(/(\d{1,2})(st|nd|rd|th)/gi, '$1');

  // Format 1: YYYY-MM-DD or YYYY/MM/DD or YYYY.MM.DD (1 or 2 digit month/day)
  let match = clean.match(/^(\d{4})[\/\-\.](\d{1,2})[\/\-\.](\d{1,2})$/);
  if (match) {
    let year = match[1];
    if (Number(year) < defaultYear) year = String(defaultYear);
    const mNum = Number(match[2]);
    const dNum = Number(match[3]);
    if (mNum >= 1 && mNum <= 12 && dNum >= 1 && dNum <= 31) {
      return `${year}-${String(mNum).padStart(2, '0')}-${String(dNum).padStart(2, '0')}`;
    }
    return null;
  }

  // Format 2: DD-MM-YYYY or DD/MM/YYYY or DD.MM.YYYY (or with 2-digit year)
  match = clean.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})$/);
  if (match) {
    const dNum = Number(match[1]);
    const mNum = Number(match[2]);
    if (mNum < 1 || mNum > 12 || dNum < 1 || dNum > 31) return null;
    const day = String(dNum).padStart(2, '0');
    const month = String(mNum).padStart(2, '0');
    let year = match[3];
    if (year.length === 2) year = `20${year}`;
    if (Number(year) < defaultYear) year = String(defaultYear);
    return `${year}-${month}-${day}`;
  }

  // Format 3: DD/MM or DD-MM or DD.MM (without year)
  match = clean.match(/^(\d{1,2})[\/\-\.](\d{1,2})$/);
  if (match) {
    const dNum = Number(match[1]);
    const mNum = Number(match[2]);
    if (mNum < 1 || mNum > 12 || dNum < 1 || dNum > 31) return null;
    const day = String(dNum).padStart(2, '0');
    const month = String(mNum).padStart(2, '0');
    return rollYearIfStaleNoExplicitYear(defaultYear, month, day, false);
  }

  // Format 4: 15 Sep 2026, 15-Sep-2026, 15SEP26, 15 SEP, 8 Oct
  match = clean.match(/^(\d{1,2})[\s\-\.]?([a-zA-Z]{3,9})[\s\-\.]?(\d{2,4})?$/);
  if (match) {
    const dNum = Number(match[1]);
    if (dNum < 1 || dNum > 31) return null;
    const day = String(dNum).padStart(2, '0');
    const monStr = match[2].toLowerCase().substring(0, 3);
    const month = MONTH_MAP[monStr];
    const hasExplicitYear = Boolean(match[3]);
    let year = match[3];
    if (year && year.length === 2) {
      year = `20${year}`;
    } else if (!year) {
      year = defaultYear;
    }
    if (Number(year) < defaultYear) year = String(defaultYear);
    if (month) {
      return rollYearIfStaleNoExplicitYear(year, month, day, hasExplicitYear);
    }
  }

  // Format 5: Sep 15 2026, October 15, Oct 8
  match = clean.match(/^([a-zA-Z]{3,9})[\s\-\.]+(\d{1,2})(?:[\s\-\,]+(\d{2,4}))?$/);
  if (match) {
    const monStr = match[1].toLowerCase().substring(0, 3);
    const month = MONTH_MAP[monStr];
    const dNum = Number(match[2]);
    if (dNum < 1 || dNum > 31) return null;
    const day = String(dNum).padStart(2, '0');
    const hasExplicitYear = Boolean(match[3]);
    let year = match[3];
    if (year && year.length === 2) {
      year = `20${year}`;
    } else if (!year) {
      year = defaultYear;
    }
    if (Number(year) < defaultYear) year = String(defaultYear);
    if (month) {
      return rollYearIfStaleNoExplicitYear(year, month, day, hasExplicitYear);
    }
  }

  return null;
}

/**
 * Parses raw text copied from WhatsApp or agent desks
 * @param {string} text 
 * @param {object} defaults - fallback airline, origin, destination, vendorId
 * @returns {{ records: Array, detectedHeader: object, rawCount: number }}
 */
function parseWhatsAppFareText(text, defaults = {}) {
  if (!text || typeof text !== 'string') {
    return { records: [], detectedHeader: {}, rawCount: 0 };
  }

  const fallbackAirline = defaults.airline || defaults.defaultAirline || '';
  const fallbackOrigin = defaults.origin || defaults.defaultOrigin || '';
  const fallbackDestination = defaults.destination || defaults.defaultDestination || '';
  const fallbackBaggage = defaults.baggage || defaults.defaultBaggage || '30kg';
  const fallbackRefundable = defaults.is_refundable || defaults.defaultRefundable || 'NON_REFUNDABLE';

  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
  const detectedHeader = {
    airline: '',
    origin: '',
    destination: '',
    baggage: fallbackBaggage,
    is_refundable: fallbackRefundable,
    flight_number: defaults.flight_number || ''
  };

  const records = [];
  const currentYear = new Date().getFullYear();

  // Dynamic context for multi-section flyers (e.g., AMRITSAR DUBAI then AMRITSAR SHARJAH)
  let activeAirline = fallbackAirline;
  let activeOrigin = fallbackOrigin;
  let activeDestination = fallbackDestination;
  let activeBaggage = fallbackBaggage;
  let activeRefundable = fallbackRefundable;
  let activeFlightNo = defaults.flight_number || '';

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const upperLine = line.toUpperCase();
    const lowerLine = line.toLowerCase();

    // 1. Check if line has global baggage info
    const bagMatch = line.match(/(\d{1,2}\s*(?:\+\s*\d{1,2}\s*)?(?:KG|KGS))/i);
    if (bagMatch) {
      activeBaggage = bagMatch[1].replace(/\s+/g, '').toUpperCase();
      if (!detectedHeader.baggage) detectedHeader.baggage = activeBaggage;
    }

    // 2. Check if line has refundability
    if (upperLine.includes('NON-REFUNDABLE') || upperLine.includes('NON REFUNDABLE') || upperLine.includes('NON REF') || upperLine.includes('NON-REF')) {
      activeRefundable = 'NON_REFUNDABLE';
      if (!detectedHeader.is_refundable) detectedHeader.is_refundable = 'NON_REFUNDABLE';
    } else if (upperLine.includes('REFUNDABLE') && !upperLine.includes('NON')) {
      activeRefundable = 'REFUNDABLE';
      if (!detectedHeader.is_refundable) detectedHeader.is_refundable = 'REFUNDABLE';
    }

    // 3. Detect Section Header (Airline and/or Sector names)
    let foundAirline = null;
    let foundOrig = null;
    let foundDest = null;

    // 3A. Combined Airline Code + Route Header e.g. "SG ATQ → DXB", "IX ATQ > SHJ", "6E ATQ -> DXB", "AI ATQ - DXB", "XJ DMK -> DEL"
    const directHeaderMatch = upperLine.match(/\b([A-Z0-9]{2})\s+([A-Z]{3})\s*(?:[-–—/]|TO|->|-->|–>|—>|>|→|➔|➜|\s+)\s*([A-Z]{3})\b/);
    if (directHeaderMatch && isKnownOrDbAirline(directHeaderMatch[1])) {
      foundAirline = directHeaderMatch[1];
      foundOrig = directHeaderMatch[2];
      foundDest = directHeaderMatch[3];
    } else {
      // 3B. Airline Word Name + Route Header e.g. "Spicejet ATQ → DXB", "Air India Express ATQ to DXB"
      const wordHeaderMatch = upperLine.match(/\b([A-Z\s]{3,25})\s+([A-Z]{3})\s*(?:[-–—/]|TO|->|-->|–>|—>|>|→|➔|➜|\s+)\s*([A-Z]{3})\b/);
      if (wordHeaderMatch) {
        const potentialAirName = wordHeaderMatch[1].trim().toLowerCase();
        for (const a of AIRLINE_NAME_MAP) {
          if (potentialAirName === a.name || potentialAirName.includes(a.name)) {
            foundAirline = a.code;
            foundOrig = wordHeaderMatch[2];
            foundDest = wordHeaderMatch[3];
            break;
          }
        }
      }
    }

    if (!foundAirline) {
      for (const a of AIRLINE_NAME_MAP) {
        if (lowerLine.includes(a.name)) {
          foundAirline = a.code;
          break;
        }
      }
    }
    if (!foundAirline) {
      for (const code of [...KNOWN_AIRLINES, ...getDbAirlineCodes()]) {
        if (new RegExp(`\\b${code}\\b`, 'i').test(line)) {
          foundAirline = code;
          break;
        }
      }
    }

    if (!foundOrig || !foundDest) {
      // Check IATA pair like ATQ-DXB, ATQ TO DXB, ATQ DXB, ATQ → DXB, ATQ > SHJ, ATQ -> DXB
      const iataRouteMatch = upperLine.match(/\b([A-Z]{3})\s*(?:[-–—/]|TO|->|-->|–>|—>|>|→|➔|➜|\s+)\s*([A-Z]{3})\b/);
      if (iataRouteMatch && (KNOWN_AIRPORTS.includes(iataRouteMatch[1]) || KNOWN_AIRPORTS.includes(iataRouteMatch[2]))) {
        foundOrig = iataRouteMatch[1];
        foundDest = iataRouteMatch[2];
      } else {
        // Check full city names
        const matchedCities = [];
        for (const [cityName, iata] of Object.entries(CITY_TO_IATA)) {
          const idx = lowerLine.indexOf(cityName);
          if (idx !== -1) {
            matchedCities.push({ name: cityName, iata, idx });
          }
        }
        matchedCities.sort((a, b) => a.idx - b.idx);
        if (matchedCities.length >= 2) {
          foundOrig = matchedCities[0].iata;
          foundDest = matchedCities[1].iata;
        }
      }
    }

    // Check Flight Number (e.g. AI 929, 6E 1451, IX 191, XJ 230, or standalone 191/137)
    const flightMatch = upperLine.match(/\b([A-Z0-9]{2})\s*[-]?\s*(\d{2,4})\b/);
    if (flightMatch && isKnownOrDbAirline(flightMatch[1])) {
      activeFlightNo = `${flightMatch[1]} ${flightMatch[2]}`;
      activeAirline = flightMatch[1].toUpperCase();
      if (['191', '192', '137', '138'].includes(flightMatch[2]) && flightMatch[1] === 'AI') {
        activeAirline = 'IX';
        activeFlightNo = `IX ${flightMatch[2]}`;
      }
    } else {
      const standaloneFltMatch = upperLine.match(/\b(?:FLIGHT|FLT|NO\.?|#)?\s*(191|192|137|138)\b/i);
      if (standaloneFltMatch) {
        activeFlightNo = `IX ${standaloneFltMatch[1]}`;
        if (!foundAirline && !activeAirline) {
          activeAirline = 'IX';
        }
      }
    }

    // If this line is a section header (contains airline and/or route, and no date/fare)
    const hasNumbersOnlyDateOrFare = /\b\d{4,5}\b/.test(line);
    if ((foundAirline || (foundOrig && foundDest)) && !hasNumbersOnlyDateOrFare) {
      if (foundAirline) {
        activeAirline = foundAirline;
        if (!detectedHeader.airline) detectedHeader.airline = foundAirline;
      }
      if (foundOrig && foundDest) {
        activeOrigin = foundOrig;
        activeDestination = foundDest;
        if (!detectedHeader.origin) detectedHeader.origin = foundOrig;
        if (!detectedHeader.destination) detectedHeader.destination = foundDest;
      }
      continue;
    }

    // Skip table column headers e.g. "DATES FARE TIMINGS"
    if (lowerLine.includes('dates') && (lowerLine.includes('fare') || lowerLine.includes('timings') || lowerLine.includes('sector'))) {
      continue;
    }

    // Skip purely promotional lines
    if (lowerLine.includes('special fare') || lowerLine.includes('limited seat') || lowerLine.includes('best rate') || lowerLine.includes('otb free')) {
      continue;
    }

    // 3.5 Check Structured CSV / Tab / Comma List Line (e.g., "2026-10-25, ATQ, SHJ, 6E, 17000")
    const delimiterParts = line.split(/[,\t|]+/).map(p => p.trim()).filter(Boolean);
    if (delimiterParts.length >= 2) {
      let d = null;
      let fare = null;
      let orig = null;
      let dest = null;
      let airline = null;
      let flightNo = '';

      for (const part of delimiterParts) {
        const cleanP = part.replace(/^['"]|['"]$/g, '').trim();
        const parsedD = parseDateString(cleanP, currentYear);
        if (parsedD && !d) {
          d = parsedD;
          continue;
        }

        const numVal = parseFloat(cleanP.replace(/[^0-9.]/g, ''));
        if (!isNaN(numVal) && numVal >= 1000 && !fare && (!d || !d.startsWith(String(Math.floor(numVal))))) {
          fare = numVal;
          continue;
        }

        const upperP = cleanP.toUpperCase();
        if (isKnownOrDbAirline(upperP) && !airline) {
          airline = upperP;
          continue;
        }

        if (KNOWN_AIRPORTS.includes(upperP)) {
          if (!orig) orig = upperP;
          else if (!dest) dest = upperP;
          continue;
        }

        if (/^[A-Z0-9]{2}\s*\d{3,4}$/i.test(upperP)) {
          flightNo = upperP;
          continue;
        }
      }

      if (d && fare) {
        records.push({
          airline_code: airline || activeAirline || defaults.airline || 'AI',
          origin: orig || activeOrigin || defaults.origin || 'ATQ',
          destination: dest || activeDestination || defaults.destination || 'DXB',
          travel_date: d,
          flight_number: flightNo || activeFlightNo,
          net_fare: fare,
          currency: 'INR',
          cabin: 'ECONOMY',
          baggage: activeBaggage,
          is_refundable: activeRefundable,
          remarks: 'Structured CSV parsed',
          original_text: line
        });
        continue;
      }
    }

    // 4. Parse Date + Fare Rows
    // Remove bracketed timings, clean currency suffixes like "/-" or "/=" and OCR noise prefixes like -X19,500
    const lineWithoutTiming = line
      .replace(/\(\s*\d{1,2}[\.:]\d{2}\s*(?:AM|PM)?\s*[-–]\s*\d{1,2}[\.:]\d{2}\s*(?:AM|PM)?\s*\)/gi, ' ')
      .replace(/\/\s*[-=]/g, ' ')
      .replace(/\/\s*$/g, ' ')
      .replace(/(^|[^a-zA-Z0-9])(?:INR|RS\.?|₹|[Xx¥$€])\s*(?=\d)/gi, '$1 ');

    // Extract Fare amount: looking for 4-5 digit number >= 1000
    // Make sure we do not match the year (e.g. 2025/2026) in a date!
    const fareMatches = [...lineWithoutTiming.matchAll(/(?:(?:INR|RS\.?|₹|[Xx¥$€])\s*)?\b([1-9]\d{0,2}[,.]?\d{3})\b/gi)];
    if (!fareMatches || fareMatches.length === 0) continue;

    let fareMatch = null;
    let fareAmount = null;

    // Pick from the end of the line backwards
    for (let m = fareMatches.length - 1; m >= 0; m--) {
      const match = fareMatches[m];
      const matchIdx = match.index;
      const charBefore = lineWithoutTiming[matchIdx - 1] || ' ';
      const charAfter = lineWithoutTiming[matchIdx + match[0].length] || ' ';

      // Don't treat as date separator if followed by end of word, currency, or whitespace
      if ((charBefore === '-' && /[0-9]/.test(lineWithoutTiming[matchIdx - 2] || '')) ||
          (charBefore === '/' && /[0-9]/.test(lineWithoutTiming[matchIdx - 2] || '')) ||
          (charAfter === '-' && /[0-9]/.test(lineWithoutTiming[matchIdx + match[0].length + 1] || '')) ||
          (charAfter === '/' && /[0-9]/.test(lineWithoutTiming[matchIdx + match[0].length + 1] || ''))) {
        continue;
      }

      const rawNum = match[1].replace(/[,.]/g, '');
      const parsedNum = parseFloat(rawNum);
      if (!isNaN(parsedNum) && parsedNum >= 1000) {
        fareMatch = match;
        fareAmount = parsedNum;
        break;
      }
    }

    if (!fareMatch || !fareAmount) continue;

    // Everything before the fare is our dates definition
    const farePos = lineWithoutTiming.indexOf(fareMatch[0]);
    const textBeforeFare = lineWithoutTiming.slice(0, farePos).trim();

    // CASE 0: Hyphenated discrete day list with trailing month (3+ numbers, e.g. "03-05-06-10-12-13 DEC" or "07-08-09-10 DEC")
    const hyphenListMatch = textBeforeFare.match(/\b(\d{1,2}(?:\s*-\s*\d{1,2}){2,})\s*([a-zA-Z]{3,9})(?:\s*(\d{2,4}))?/i);
    if (hyphenListMatch) {
      const days = hyphenListMatch[1].split(/\s*-\s*/).map(Number).filter(n => n >= 1 && n <= 31);
      const monStr = hyphenListMatch[2].toLowerCase().slice(0, 3);
      const yrSuffix = hyphenListMatch[3] ? ` ${hyphenListMatch[3]}` : '';
      if (MONTH_MAP[monStr] && days.length >= 2) {
        for (const dNum of days) {
          const pDate = parseDateString(`${dNum} ${monStr}${yrSuffix}`, currentYear);
          if (pDate) {
            records.push({
              airline_code: activeAirline || fallbackAirline || 'AI',
              origin: activeOrigin || fallbackOrigin || 'ATQ',
              destination: activeDestination || fallbackDestination || 'DXB',
              travel_date: pDate,
              flight_number: activeFlightNo,
              net_fare: fareAmount,
              currency: 'INR',
              cabin: 'ECONOMY',
              baggage: activeBaggage,
              is_refundable: activeRefundable,
              remarks: 'Flyer Date List',
              original_text: line
            });
          }
        }
        continue;
      }
    }

    // CASE A: Date Range with "TO" e.g. "23 SEP TO 02 OCT (ALL DATES)", "24 NOV TO 30 NOV", or "24 TO 30 NOV"
    const rangeRegex = /(\d{1,2}[\s\-\/](?:[a-zA-Z]{3,9}|\d{1,2}))\s*(?:TO|THRU|TILL|UNTIL|[-–—]|->|-->|–>|—>|>|→|➔|➜)\s*(\d{1,2}[\s\-\/](?:[a-zA-Z]{3,9}|\d{1,2})(?:[\s\-\/]\d{2,4})?)/i;
    const sameMonthRangeRegex = /(\d{1,2})\s*(?:TO|THRU|TILL|UNTIL)\s*(\d{1,2})\s+([a-zA-Z]{3,9})(?:\s+(\d{2,4}))?/i;
    const rangeMatch = textBeforeFare.match(rangeRegex);
    const sameMonthRangeMatch = !rangeMatch ? textBeforeFare.match(sameMonthRangeRegex) : null;

    if (rangeMatch || sameMonthRangeMatch) {
      const sRaw = rangeMatch ? rangeMatch[1] : `${sameMonthRangeMatch[1]} ${sameMonthRangeMatch[3]}${sameMonthRangeMatch[4] ? ' ' + sameMonthRangeMatch[4] : ''}`;
      const eRaw = rangeMatch ? rangeMatch[2] : `${sameMonthRangeMatch[2]} ${sameMonthRangeMatch[3]}${sameMonthRangeMatch[4] ? ' ' + sameMonthRangeMatch[4] : ''}`;
      const sDate = parseDateString(sRaw, currentYear);
      const eDate = parseDateString(eRaw, currentYear);
      if (sDate && eDate) {
        const sObj = new Date(sDate);
        const eObj = new Date(eDate);
        if (!isNaN(sObj.getTime()) && !isNaN(eObj.getTime()) && sObj <= eObj) {
          const curr = new Date(sObj);
          let guard = 0;
          while (curr <= eObj && guard < 120) {
            records.push({
              airline_code: activeAirline || fallbackAirline || 'AI',
              origin: activeOrigin || fallbackOrigin || 'ATQ',
              destination: activeDestination || fallbackDestination || 'DXB',
              travel_date: curr.toISOString().slice(0, 10),
              flight_number: activeFlightNo,
              net_fare: fareAmount,
              currency: 'INR',
              cabin: 'ECONOMY',
              baggage: activeBaggage,
              is_refundable: activeRefundable,
              remarks: `Flyer Range: ${(rangeMatch || sameMonthRangeMatch)[0]}`,
              original_text: line
            });
            curr.setUTCDate(curr.getUTCDate() + 1);
            guard++;
          }
          continue;
        }
      }
    }

    // CASE B: Multiple dates on one line separated by "&", ",", "+", or "and" (supports trailing month e.g. "21, 22, 23 NOV")
    const dateChunks = textBeforeFare.split(/\s*(?:&|,|\+|\band\b)\s*/i);
    let matchedInChunk = false;
    let trailingMonthYear = '';
    for (let cIdx = dateChunks.length - 1; cIdx >= 0; cIdx--) {
      const mMatch = dateChunks[cIdx].match(/\b([a-zA-Z]{3,9})(?:\s+(\d{2,4}))?\b/);
      if (mMatch && MONTH_MAP[mMatch[1].toLowerCase().slice(0, 3)]) {
        trailingMonthYear = `${mMatch[1]}${mMatch[2] ? ' ' + mMatch[2] : ''}`;
        break;
      }
    }

    for (const chunk of dateChunks) {
      let cleanChunk = chunk.replace(/[\(\)]/g, '').trim();
      if (/^\d{1,2}$/.test(cleanChunk) && trailingMonthYear) {
        cleanChunk = `${cleanChunk} ${trailingMonthYear}`;
      }
      const pDate = parseDateString(cleanChunk, currentYear);
      if (pDate) {
        matchedInChunk = true;
        records.push({
          airline_code: activeAirline || fallbackAirline || 'AI',
          origin: activeOrigin || fallbackOrigin || 'ATQ',
          destination: activeDestination || fallbackDestination || 'DXB',
          travel_date: pDate,
          flight_number: activeFlightNo,
          net_fare: fareAmount,
          currency: 'INR',
          cabin: 'ECONOMY',
          baggage: activeBaggage,
          is_refundable: activeRefundable,
          remarks: 'Flyer Date',
          original_text: line
        });
      }
    }

    if (matchedInChunk) continue;

    // CASE C: Fallback single date regex
    const fallbackMatch = textBeforeFare.match(/(\d{1,2}[\s\-\/](?:[a-zA-Z]{3,9}|\d{1,2})(?:[\s\-\/]\d{2,4})?)/);
    if (fallbackMatch) {
      const pDate = parseDateString(fallbackMatch[1], currentYear);
      if (pDate) {
        records.push({
          airline_code: activeAirline || fallbackAirline || 'AI',
          origin: activeOrigin || fallbackOrigin || 'ATQ',
          destination: activeDestination || fallbackDestination || 'DXB',
          travel_date: pDate,
          flight_number: activeFlightNo,
          net_fare: fareAmount,
          currency: 'INR',
          cabin: 'ECONOMY',
          baggage: activeBaggage,
          is_refundable: activeRefundable,
          remarks: 'Parsed date',
          original_text: line
        });
      }
    }
  }

  // 5. Fallback for Multi-line Website Card copy-pastes (e.g. from Ghai B2B, Akbar, TBO etc.)
  if (records.length === 0) {
    const webRecords = parseMultiLineWebBlocks(text, defaults);
    if (webRecords && webRecords.length > 0) {
      records.push(...webRecords);
      if (!detectedHeader.airline) detectedHeader.airline = records[0].airline_code;
      if (!detectedHeader.origin) detectedHeader.origin = records[0].origin;
      if (!detectedHeader.destination) detectedHeader.destination = records[0].destination;
      if (!detectedHeader.baggage) detectedHeader.baggage = records[0].baggage;
      if (!detectedHeader.is_refundable) detectedHeader.is_refundable = records[0].is_refundable;
    }
  }

  // Update detectedHeader defaults if empty
  if (!detectedHeader.airline) detectedHeader.airline = activeAirline || fallbackAirline || 'AI';
  if (!detectedHeader.origin) detectedHeader.origin = activeOrigin || fallbackOrigin || 'ATQ';
  if (!detectedHeader.destination) detectedHeader.destination = activeDestination || fallbackDestination || 'DXB';

  return {
    detectedHeader,
    records,
    rawCount: records.length
  };
}

/**
 * Parses multi-line flight blocks copied from modern web portals (e.g. Ghai B2B, Akbar Travels)
 */
function parseMultiLineWebBlocks(text, defaults = {}) {
  const MONTHS_MAP = {
    jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
    jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12'
  };
  const curYear = new Date().getFullYear();
  const curMonth = new Date().getMonth() + 1;

  let chunks = text.split(/Book\s*Now/i);
  if (chunks.length <= 1) {
    const dateSplitRegex = /(?=\b(?:MON|TUE|WED|THU|FRI|SAT|SUN)\s+\d{1,2}\s+(?:JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\b)/gi;
    chunks = text.split(dateSplitRegex);
  }

  const rawItems = [];

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    if (!chunk || chunk.length < 15) continue;

    // Date in chunk
    const dm = chunk.match(/\b(?:MON|TUE|WED|THU|FRI|SAT|SUN)?[\s,]*(\d{1,2})[\s,]+(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)\b/i);
    let isoDate = null;
    if (dm) {
      const day = dm[1].padStart(2, '0');
      const mon = MONTHS_MAP[dm[2].toLowerCase()] || '11';
      const yr = (parseInt(mon, 10) < curMonth - 2) ? curYear + 1 : curYear;
      isoDate = `${yr}-${mon}-${day}`;
    }

    // Fare in chunk
    const fms = Array.from(chunk.matchAll(/[₹]\s*([0-9]{1,2},[0-9]{3}|[0-9]{4,6})/g));
    if (!fms.length) continue;
    const lastFareMatch = fms[fms.length - 1];
    const net = parseInt(lastFareMatch[1].replace(/,/g, ''), 10);
    if (isNaN(net) || net < 2000 || net > 150000) continue;

    // Airline & Flight Number
    let airlineCode = defaults.airline || 'IX';
    let flightNumber = '';

    if (/spicejet/i.test(chunk)) {
      airlineCode = 'SG';
      const fn = chunk.match(/(\d{3,4})\s*\|\s*[A-Za-z0-9.]+/);
      flightNumber = fn ? `SG ${fn[1]}` : 'SG 5155';
    } else if (/air\s*india\s*express/i.test(chunk)) {
      airlineCode = 'IX';
      const fn = chunk.match(/(\d{3,4})\s*\|/);
      flightNumber = fn ? `IX ${fn[1]}` : 'IX 113';
    } else if (/indigo/i.test(chunk)) {
      airlineCode = '6E';
      const fn = chunk.match(/(\d{3,4})\s*\|/);
      flightNumber = fn ? `6E ${fn[1]}` : '6E 1427';
    } else if (/jazeera/i.test(chunk)) {
      airlineCode = 'J9';
      const fn = chunk.match(/(\d{3,4})\s*\|/);
      flightNumber = fn ? `J9 ${fn[1]}` : 'J9 401';
    } else if (/air\s*arabia/i.test(chunk)) {
      airlineCode = 'G9';
      const fn = chunk.match(/(\d{3,4})\s*\|/);
      flightNumber = fn ? `G9 ${fn[1]}` : 'G9 464';
    } else if (/air\s*india/i.test(chunk)) {
      airlineCode = 'AI';
      const fn = chunk.match(/(\d{3,4})\s*\|/);
      flightNumber = fn ? `AI ${fn[1]}` : 'AI 995';
    } else {
      const fn = chunk.match(/(\d{3,4})\s*\|/);
      flightNumber = fn ? `${airlineCode} ${fn[1]}` : '';
    }

    // Sector
    let origin = defaults.origin || 'ATQ';
    let dest = defaults.destination || 'DXB';
    const origMatch = chunk.match(/\b([A-Z]{3})\s*-\s*Terminal/i);
    if (origMatch) origin = origMatch[1].toUpperCase();
    const destMatch = chunk.match(/Dubai International Airport[\s\S]{0,30}?\b([A-Z]{3})\b/i);
    if (destMatch) dest = destMatch[1].toUpperCase();

    // Timings
    const cleanTimes = chunk.replace(/UTC[+-]\d{1,2}:\d{2}/gi, '').replace(/[+-]\d{2}:\d{2}/g, '');
    const tm = cleanTimes.match(/\b([01]?[0-9]|2[0-3]):[0-5][0-9]\b/g);
    const depTime = tm && tm[0] ? tm[0] : '';
    const arrTime = tm && tm[1] ? tm[1] : '';

    let baggage = '30+7 KG';
    if (chunk.includes('30 Pc, 1 Kg') || chunk.includes('1 Pc, 30 Kg') || chunk.includes('30 Kg')) {
      baggage = '30+7 KG';
    }
    const isRefundable = chunk.includes('Non-refundable') ? 'NON_REFUNDABLE' : 'REFUNDABLE';

    rawItems.push({
      airline_code: airlineCode,
      flight_number: flightNumber,
      origin,
      destination: dest,
      travel_date: isoDate,
      departure_time: depTime,
      arrival_time: arrTime,
      net_fare: net,
      currency: 'INR',
      cabin: 'ECONOMY',
      baggage,
      is_refundable: isRefundable,
      remarks: 'Pasted from Website Cards',
      original_text: chunk.slice(0, 100)
    });
  }

  // Backfill date for first item if user selection started below date badge
  for (let i = 0; i < rawItems.length; i++) {
    if (!rawItems[i].travel_date) {
      if (rawItems[i + 1] && rawItems[i + 1].travel_date) {
        const nextD = new Date(rawItems[i + 1].travel_date);
        nextD.setDate(nextD.getDate() - 1);
        rawItems[i].travel_date = nextD.toISOString().slice(0, 10);
      } else {
        rawItems[i].travel_date = new Date().toISOString().slice(0, 10);
      }
    }
  }

  return rawItems;
}

/**
 * Normalizes any airline input (code, name, flyer text, flight number) into canonical 2-letter IATA code
 */
function normalizeAirlineCode(rawAirline, flightNumber = '', defaultAirline = 'AI') {
  const fltStr = String(flightNumber || '').trim();
  const fltNumOnly = fltStr.replace(/[^0-9]/g, '');

  // Air India Express routes / flight numbers
  if (['191', '192', '137', '138'].includes(fltNumOnly) || /^(IX|AIX)[\s\-_]?(191|192|137|138)$/i.test(fltStr)) {
    return 'IX';
  }

  // Pre-check flight number prefix (e.g. "XJ 230", "XJ230", "6E 1401", "SG 23")
  let flightPrefixCode = null;
  if (fltStr) {
    const fltCodeMatch = fltStr.match(/^([A-Z0-9]{2})\s*[-]?\s*(\d{2,4})\b/i);
    if (fltCodeMatch) {
      const cand = fltCodeMatch[1].toUpperCase();
      if (isKnownOrDbAirline(cand)) {
        flightPrefixCode = cand;
      }
    }
  }

  const raw = String(rawAirline || '').trim();

  // If raw is empty or exactly equals the fallback defaultAirline, and flight number has a recognized airline prefix, use flight prefix!
  if ((!raw || raw.toUpperCase() === String(defaultAirline || '').trim().toUpperCase()) && flightPrefixCode) {
    return flightPrefixCode;
  }

  if (!raw && !fltStr) return defaultAirline || 'AI';
  if (!raw && flightPrefixCode) return flightPrefixCode;

  // 1. Direct 2-letter code check
  const upperRaw = raw.toUpperCase();
  if (isKnownOrDbAirline(upperRaw)) {
    return upperRaw;
  }

  // 2. Look for known 2-letter IATA code enclosed in brackets or word boundary
  const iataMatches = raw.match(/\b([A-Z0-9]{2})\b/gi);
  if (iataMatches) {
    for (const cand of iataMatches) {
      if (isKnownOrDbAirline(cand)) {
        return cand.toUpperCase();
      }
    }
  }

  // 3. Name to code map match
  const lower = raw.toLowerCase();
  for (const item of AIRLINE_NAME_MAP) {
    if (lower === item.name.toLowerCase() || lower.includes(item.name.toLowerCase())) {
      return item.code;
    }
  }

  // 4. Check specific common abbreviations / mistakes
  if (lower.includes('thai airasia x') || lower.includes('airasia x') || lower === 'xj' || lower.startsWith('xj ') || lower.startsWith('xj-')) return 'XJ';
  if (lower.includes('thai airasia') || lower === 'fd' || lower.startsWith('fd ') || lower.startsWith('fd-')) return 'FD';
  if (lower.includes('indigo') || lower.includes('6e') || lower === 'in') return '6E';
  if (lower.includes('spice') || lower.includes('sg') || lower === 'sp') return 'SG';
  if (lower.includes('air india express') || lower.includes('express') || lower.includes('ix')) return 'IX';
  if (lower.includes('air india') || lower.includes('airindia') || lower === 'ai') return 'AI';
  if (lower.includes('star air') || lower.includes('starair') || lower.includes('s5')) return 'S5';
  if (lower.includes('akasa') || lower.includes('qp')) return 'QP';
  if (lower.includes('vistara') || lower.includes('uk')) return 'UK';
  if (lower.includes('arabia') || lower.includes('g9')) return 'G9';
  if (lower.includes('flydubai') || lower.includes('fly dubai') || lower.includes('fz')) return 'FZ';
  if (lower.includes('emirates') || lower.includes('ek')) return 'EK';
  if (lower.includes('etihad') || lower.includes('ey')) return 'EY';
  if (lower.includes('qatar') || lower.includes('qr')) return 'QR';
  if (lower.includes('oman') || lower.includes('wy')) return 'WY';
  if (lower.includes('salam') || lower.includes('ov')) return 'OV';
  if (lower.includes('saudia') || lower.includes('saudi') || lower.includes('sv')) return 'SV';
  if (lower.includes('flynas') || lower.includes('nas') || lower.includes('xy')) return 'XY';
  if (lower.includes('flyadeal') || lower.includes('adeal') || lower.includes('f3')) return 'F3';
  if (lower.includes('kuwait') || lower.includes('ku')) return 'KU';
  if (lower.includes('jazeera') || lower.includes('j9')) return 'J9';
  if (lower.includes('gulf') || lower.includes('gf')) return 'GF';

  // 5. Fallback to flight number prefix if recognized
  if (flightPrefixCode) {
    return flightPrefixCode;
  }

  return defaultAirline || 'AI';
}

module.exports = {
  parseWhatsAppFareText,
  parseDateString,
  normalizeAirlineCode,
  extractCleanAirportCode,
  KNOWN_AIRLINES,
  CITY_TO_IATA
};
