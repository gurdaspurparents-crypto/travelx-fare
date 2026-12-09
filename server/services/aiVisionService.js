/**
 * AI Vision Extraction Service using OpenAI ChatGPT (GPT-4o-mini Vision) & Google Gemini Vision
 */

const { parseDateString, normalizeAirlineCode, parseWhatsAppFareText } = require('./whatsappParser');

let db = null;
function getDb() {
  if (!db) {
    try {
      db = require('../config/database');
    } catch (_) {}
  }
  return db;
}

const AIRLINE_CODE_MAP = {
  'air india express': 'IX',
  'air india exp': 'IX',
  'airindia express': 'IX',
  'airindia exp': 'IX',
  'ix': 'IX',
  'air india': 'AI',
  'airindia': 'AI',
  'ai': 'AI',
  'indigo': '6E',
  '6e': '6E',
  'spicejet': 'SG',
  'spice jet': 'SG',
  'spice': 'SG',
  'sg': 'SG',
  'vistara': 'UK',
  'uk': 'UK',
  'akasa air': 'QP',
  'akasa': 'QP',
  'qp': 'QP',
  'air arabia': 'G9',
  'g9': 'G9',
  'flydubai': 'FZ',
  'fly dubai': 'FZ',
  'fz': 'FZ',
  'emirates': 'EK',
  'ek': 'EK',
  'etihad airways': 'EY',
  'etihad': 'EY',
  'ey': 'EY',
  'qatar airways': 'QR',
  'qatar': 'QR',
  'qr': 'QR',
  'oman air': 'WY',
  'wy': 'WY',
  'salamair': 'OV',
  'saudia': 'SV',
  'saudi arabian airlines': 'SV',
  'flynas': 'XY',
  'flyadeal': 'F3',
  'kuwait airways': 'KU',
  'jazeera airways': 'J9',
  'jazeera': 'J9',
  'gulf air': 'GF',
  'egyptair': 'MS',
  'mahan air': 'W5',
  'srilankan airlines': 'UL',
  'srilankan': 'UL',
  'biman bangladesh': 'BG',
  'biman': 'BG',
  'us-bangla airlines': 'BS',
  'us-bangla': 'BS',
  'nepal airlines': 'RA',
  'himalaya airlines': 'H9',
  'drukair': 'KB',
  'kam air': 'RQ',
  'singapore airlines': 'SQ',
  'malaysia airlines': 'MH',
  'batik air malaysia': 'OD',
  'batik air': 'OD',
  'thai airasia x': 'XJ',
  'airasia x': 'XJ',
  'thai airasia': 'FD',
  'airasia': 'AK',
  'xj': 'XJ',
  'fd': 'FD',
  'd7': 'D7',
  'qz': 'QZ',
  'thai airways': 'TG',
  'thai lion air': 'SL',
  'thai lion': 'SL',
  'vietjet air': 'VJ',
  'vietjet': 'VJ',
  'vietnam airlines': 'VN',
  'cathay pacific': 'CX',
  'garuda indonesia': 'GA',
  'all nippon airways': 'NH',
  'ana': 'NH',
  'japan airlines': 'JL',
  'korean air': 'KE',
  'air astana': 'KC',
  'uzbekistan airways': 'HY',
  'british airways': 'BA',
  'virgin atlantic': 'VS',
  'lufthansa': 'LH',
  'air france': 'AF',
  'klm': 'KL',
  'swiss international air lines': 'LX',
  'swiss': 'LX',
  'turkish airlines': 'TK',
  'ita airways': 'AZ',
  'lot polish airlines': 'LO',
  'finnair': 'AY',
  'austrian airlines': 'OS',
  'sas': 'SK',
  'air canada': 'AC',
  'united airlines': 'UA',
  'american airlines': 'AA',
  'delta air lines': 'DL',
  'qantas': 'QF',
  'ethiopian airlines': 'ET',
  'kenya airways': 'KQ',
  's5': 'S5',
  'star air': 'S5',
  'starair': 'S5',
  'star': 'S5',
  'fly91': 'IC',
  'ic': 'IC',
  'alliance air': '9I',
  '9i': '9I'
};

const CITY_IATA_MAP = {
  'don mueang': 'DMK',
  'dmk': 'DMK',
  'bangkok': 'BKK',
  'bkk': 'BKK',
  'adampur': 'AIP',
  'jalandhar': 'AIP',
  'aip': 'AIP',
  'nanded': 'NDC',
  'ndc': 'NDC',
  'chandigarh': 'IXC',
  'ixc': 'IXC',
  'hindon': 'HDO',
  'hdo': 'HDO',
  'kishangarh': 'KQH',
  'kqh': 'KQH',
  'jaipur': 'JAI',
  'jai': 'JAI',
  'goa': 'GOI',
  'goi': 'GOI',
  'mopa': 'GOX',
  'gox': 'GOX',
  'amritsar': 'ATQ',
  'atq': 'ATQ',
  'dubai': 'DXB',
  'dxb': 'DXB',
  'sharjah': 'SHJ',
  'shj': 'SHJ',
  'abu dhabi': 'AUH',
  'abudhabi': 'AUH',
  'auh': 'AUH',
  'delhi': 'DEL',
  'new delhi': 'DEL',
  'del': 'DEL',
  'mumbai': 'BOM',
  'bom': 'BOM',
  'bangalore': 'BLR',
  'bengaluru': 'BLR',
  'blr': 'BLR',
  'hyderabad': 'HYD',
  'hyd': 'HYD',
  'chennai': 'MAA',
  'maa': 'MAA',
  'kolkata': 'CCU',
  'ccu': 'CCU',
  'ahmedabad': 'AMD',
  'amd': 'AMD',
  'lucknow': 'LKO',
  'lko': 'LKO',
  'kochi': 'COK',
  'cochin': 'COK',
  'cok': 'COK',
  'kozhikode': 'CCJ',
  'calicut': 'CCJ',
  'ccj': 'CCJ',
  'thiruvananthapuram': 'TRV',
  'trivandrum': 'TRV',
  'trv': 'TRV',
  'pune': 'PNQ',
  'pnq': 'PNQ',
  'doha': 'DOH',
  'doh': 'DOH',
  'kuwait': 'KWI',
  'kuwait city': 'KWI',
  'kwi': 'KWI',
  'muscat': 'MCT',
  'mct': 'MCT',
  'bahrain': 'BAH',
  'bah': 'BAH',
  'dammam': 'DMM',
  'dmm': 'DMM',
  'jeddah': 'JED',
  'jed': 'JED',
  'riyadh': 'RUH',
  'ruh': 'RUH',
  'milan': 'MXP',
  'millan': 'MXP',
  'malpensa': 'MXP',
  'mxp': 'MXP',
  'rome': 'ROM',
  'fiumicino': 'ROM',
  'rom': 'ROM',
  'fco': 'ROM',
  'toronto': 'YYZ',
  'yyz': 'YYZ',
  'kuala lumpur': 'KUL',
  'kul': 'KUL',
  'singapore': 'SIN',
  'sin': 'SIN',
  'colombo': 'CMB',
  'cmb': 'CMB',
  'kathmandu': 'KTM',
  'ktm': 'KTM',
  'dhaka': 'DAC',
  'dac': 'DAC',
  'london': 'LHR',
  'lhr': 'LHR',
  'gatwick': 'LGW',
  'lgw': 'LGW'
};

const KNOWN_AIRPORTS = [
  'ATQ', 'DXB', 'SHJ', 'DEL', 'BOM', 'KWI', 'AUH', 'DOH', 'MCT', 'BAH', 'DMM',
  'JED', 'MED', 'RUH', 'IXC', 'AIP', 'NDC', 'HDO', 'KQH', 'JAI', 'GOI', 'GOX',
  'BLR', 'MAA', 'HYD', 'CCU', 'AMD', 'LKO', 'COK', 'CCJ', 'TRV', 'PNQ',
  'SIN', 'KUL', 'BKK', 'DMK', 'CMB', 'KTM', 'DAC', 'LHR', 'YYZ', 'MXP', 'ROM'
];

function extractCleanAirportCode(inputStr, defaultCode = 'ATQ') {
  if (!inputStr) return defaultCode;
  const raw = String(inputStr).trim();
  const lower = raw.toLowerCase();

  // 1. Direct match in CITY_IATA_MAP
  if (CITY_IATA_MAP[lower]) return CITY_IATA_MAP[lower];

  // 2. Bracketed 3-letter IATA code: e.g. "New Delhi (DEL)", "Kuwait City (KWI)"
  const bracketMatch = raw.match(/\(([A-Za-z]{3})\)/);
  if (bracketMatch) {
    const code = bracketMatch[1].toUpperCase();
    if (KNOWN_AIRPORTS.includes(code) || CITY_IATA_MAP[code.toLowerCase()]) return code;
  }

  // 3. Standalone 3-letter uppercase code in text
  const words = raw.toUpperCase().match(/\b([A-Z]{3})\b/g);
  if (words) {
    for (const w of words) {
      if (KNOWN_AIRPORTS.includes(w) || CITY_IATA_MAP[w.toLowerCase()]) return w;
    }
  }

  // 4. Substring check in CITY_IATA_MAP
  for (const [cityName, iata] of Object.entries(CITY_IATA_MAP)) {
    if (cityName.length >= 3 && lower.includes(cityName)) {
      return iata;
    }
  }

  return raw.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || defaultCode;
}

/**
 * Standardize flight records returned by AI model
 */
function expandTravelDates(raw, year) {
  const original = String(raw || '').trim();
  const hasAllDates = /\ball\s+dates?\b/i.test(original);
  const text = original
    .replace(/\(all\s*dates?\)/ig, '')
    .replace(/\ball\s*dates?\b/ig, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (!text) return [];

  const months = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };

  // 1. Hyphenated discrete day list (3+ days) e.g. "03-05-06-10-12-13 DEC" or "07-08-09-10 DEC 2026"
  const hyphenList = text.match(/^(\d{1,2}(?:\s*-\s*\d{1,2}){2,})\s*([a-z]{3,9})(?:\s+(\d{2,4}))?$/i);
  if (hyphenList) {
    const mStr = hyphenList[2].toLowerCase().slice(0, 3);
    const yrPart = hyphenList[3] ? ` ${hyphenList[3]}` : '';
    if (months[mStr] !== undefined) {
      const out = [];
      for (const dPart of hyphenList[1].split(/\s*-\s*/)) {
        const dNum = Number(dPart);
        if (dNum >= 1 && dNum <= 31) {
          const parsed = parseDateString(`${dNum} ${mStr}${yrPart}`, year);
          if (parsed) out.push(parsed);
        }
      }
      if (out.length) return out;
    }
  }

  // 2. Date range with explicit "to/till/thru/until/-" and two months, e.g. "24 NOV TO 30 NOV" or "23 SEP TO 02 OCT"
  const range = text.match(/(\d{1,2})\s*([a-z]{3,9})(?:\s+(\d{2,4}))?\s+(?:to|till|thru|until|–|—|-|->|→)\s+(\d{1,2})\s*([a-z]{3,9})?(?:\s+(\d{2,4}))?/i);
  if (range && Number(range[1]) <= 31 && Number(range[4]) <= 31) {
    const m1Str = range[2].toLowerCase().slice(0, 3);
    const m2Str = (range[5] || range[2]).toLowerCase().slice(0, 3);
    const yr1 = range[3] ? ` ${range[3]}` : (range[6] ? ` ${range[6]}` : '');
    const yr2 = range[6] ? ` ${range[6]}` : (range[3] ? ` ${range[3]}` : '');
    if (months[m1Str] !== undefined && months[m2Str] !== undefined) {
      const startIso = parseDateString(`${range[1]} ${m1Str}${yr1}`, year);
      const endIso = parseDateString(`${range[4]} ${m2Str}${yr2}`, year);
      if (startIso && endIso) {
        const start = new Date(startIso);
        let end = new Date(endIso);
        if (end < start) {
          end = new Date(Date.UTC(start.getUTCFullYear() + 1, months[m2Str], Number(range[4])));
        }
        const out = [];
        for (let d = new Date(start); d <= end && out.length < 90; d.setUTCDate(d.getUTCDate() + 1)) {
          out.push(d.toISOString().slice(0, 10));
        }
        if (out.length) return out;
      }
    }
  }

  // 3. Same-month range without first month, e.g. "24 TO 30 NOV" or "24-30 NOV"
  const sameMonthRange = text.match(/^(\d{1,2})\s*(?:to|till|thru|until|–|—|-)\s*(\d{1,2})\s+([a-z]{3,9})(?:\s+(\d{2,4}))?$/i);
  if (sameMonthRange && Number(sameMonthRange[1]) <= 31 && Number(sameMonthRange[2]) <= 31) {
    const mStr = sameMonthRange[3].toLowerCase().slice(0, 3);
    const yrPart = sameMonthRange[4] ? ` ${sameMonthRange[4]}` : '';
    if (months[mStr] !== undefined) {
      const startIso = parseDateString(`${sameMonthRange[1]} ${mStr}${yrPart}`, year);
      const endIso = parseDateString(`${sameMonthRange[2]} ${mStr}${yrPart}`, year);
      if (startIso && endIso) {
        const start = new Date(startIso);
        const end = new Date(endIso);
        if (start <= end && (hasAllDates || /to|till|thru|until/i.test(text) || (end - start) / 86400000 >= 1)) {
          const out = [];
          for (let d = new Date(start); d <= end && out.length < 90; d.setUTCDate(d.getUTCDate() + 1)) {
            out.push(d.toISOString().slice(0, 10));
          }
          if (out.length) return out;
        }
      }
    }
  }

  // 4. Multiple dates separated by &, comma, +, or "and" — propagate trailing month backwards (e.g. "21, 22, 23 NOV")
  const parts = text.split(/\s*(?:&|,|\+|\band\b)\s*/i).map(p => p.trim()).filter(Boolean);
  const datesReversed = [];
  let activeMonthYear = '';

  for (let i = parts.length - 1; i >= 0; i--) {
    let part = parts[i];
    // Handle nested hyphenated chunk inside comma/ampersand list e.g. "28 NOV, 03-05-06 DEC"
    const subHyphen = part.match(/^(\d{1,2}(?:\s*-\s*\d{1,2})+)\s*([a-z]{3,9})(?:\s+(\d{2,4}))?$/i);
    if (subHyphen && months[subHyphen[2].toLowerCase().slice(0, 3)] !== undefined) {
      activeMonthYear = `${subHyphen[2]}${subHyphen[3] ? ' ' + subHyphen[3] : ''}`;
      const subDays = subHyphen[1].split(/\s*-\s*/).map(Number).filter(n => n >= 1 && n <= 31);
      const subDates = [];
      for (const dn of subDays) {
        const pd = parseDateString(`${dn} ${activeMonthYear}`, year);
        if (pd) subDates.push(pd);
      }
      for (let k = subDates.length - 1; k >= 0; k--) {
        datesReversed.push(subDates[k]);
      }
      continue;
    }

    const monMatch = part.match(/\b([a-z]{3,9})(?:\s+(\d{2,4}))?\b/i);
    if (monMatch && months[monMatch[1].toLowerCase().slice(0, 3)] !== undefined) {
      activeMonthYear = `${monMatch[1]}${monMatch[2] ? ' ' + monMatch[2] : ''}`;
    } else if (/^\d{1,2}$/.test(part) && activeMonthYear) {
      part = `${part} ${activeMonthYear}`;
    }

    const parsed = parseDateString(part, year);
    if (parsed) datesReversed.push(parsed);
  }

  if (datesReversed.length) {
    return datesReversed.reverse();
  }

  // 5. Fallback single date parse
  const single = parseDateString(text, year);
  return single ? [single] : [];
}

function parseModelPayload(rawText) {
  let text = String(rawText || '').trim();
  text = text.replace(/^```(?:json)?/i, '').replace(/```$/i, '').trim();

  let parsed = null;
  try {
    const start = text.indexOf('{');
    const arrStart = text.indexOf('[');
    let candidate = text;
    if (start === -1 || (arrStart !== -1 && arrStart < start)) {
      const a0 = text.indexOf('[');
      const a1 = text.lastIndexOf(']');
      if (a0 !== -1 && a1 > a0) candidate = text.slice(a0, a1 + 1);
    } else {
      const end = text.lastIndexOf('}');
      if (end > start) candidate = text.slice(start, end + 1);
    }
    parsed = JSON.parse(candidate);
  } catch (e1) {
    // If truncated at token limit, attempt closing array / object
    try {
      const lastBrace = text.lastIndexOf('}');
      if (lastBrace !== -1) {
        const candidate = text.slice(0, lastBrace + 1) + ']}';
        parsed = JSON.parse(candidate);
      }
    } catch (_) {}

    // If still failing, extract individual JSON objects with regex
    if (!parsed) {
      const regex = /\{[^{}]*?(?:"travel_date"|"date_text"|"date")[^{}]*?\}/g;
      const matches = text.match(regex);
      if (matches && matches.length > 0) {
        const recovered = [];
        for (const m of matches) {
          try {
            const obj = JSON.parse(m);
            if ((obj.travel_date || obj.date_text || obj.date) && (obj.net_fare || obj.fare || obj.price)) {
              recovered.push(obj);
            }
          } catch (_) {}
        }
        if (recovered.length > 0) {
          parsed = { records: recovered };
        }
      }
    }
  }

  if (!parsed) {
    throw new Error('Unable to parse JSON payload');
  }

  if (Array.isArray(parsed)) return { records: parsed, flyerText: '' };
  const records = parsed.records || parsed.fares || parsed.rows || parsed.data || [];
  const flyerText = String(parsed.flyer_text || parsed.transcript || parsed.text || parsed.raw_text || '').trim();
  return {
    records: Array.isArray(records) ? records : [],
    flyerText,
    baggage: parsed.baggage || '',
    is_refundable: parsed.is_refundable || parsed.refundable || ''
  };
}

function parseNumericPrice(rawVal) {
  let s = String(rawVal ?? '').trim();
  if (!s) return NaN;
  // Handle European/OCR dot thousands separator like "21.500" (no comma, exactly 3 trailing digits)
  s = s.replace(/[^0-9.,]/g, '');
  if (/^\d{1,3}\.\d{3}$/.test(s)) {
    s = s.replace('.', '');
  } else {
    s = s.replace(/,/g, '');
  }
  return parseFloat(s);
}

function pickNumericFare(item) {
  const candidates = [item.net_fare, item.fare, item.rate, item.price, item.amount, item.fare_amount];
  for (const c of candidates) {
    if (c && typeof c === 'object') {
      const nested = parseNumericPrice(c.amount || c.value || c.net || '');
      if (!isNaN(nested) && nested > 500) return nested;
    }
    const n = parseNumericPrice(c);
    if (!isNaN(n) && n > 500) return n;
  }
  return NaN;
}

function dateSourceFromItem(item) {
  const direct = item.date_text || item.travel_date || item.date || item.dates || item.date_label || item.date_range || item.travel_dates || item.period || '';
  if (Array.isArray(direct)) return direct.join(', ');
  if (direct && typeof direct === 'object') return String(direct.text || direct.label || direct.value || '');
  return String(direct || '');
}

function standardizeAIRecords(rawRecords = [], defaults = {}) {
  const currentYear = new Date().getFullYear();
  const cleaned = [];

  for (const item of rawRecords) {
    let routeOrigin = '';
    let routeDest = '';
    const routeBlob = String(item.route || item.sector || '');
    const routePair = routeBlob.toUpperCase().match(/\b([A-Z]{3})\b[\s\-\/→>]+(?:TO[\s]+)?\b([A-Z]{3})\b/);
    if (routePair) {
      routeOrigin = routePair[1];
      routeDest = routePair[2];
    }
    let origin = extractCleanAirportCode(item.origin || routeOrigin || defaults.origin || defaults.defaultOrigin || 'ATQ', 'ATQ');
    let destination = extractCleanAirportCode(item.destination || routeDest || defaults.destination || defaults.defaultDestination || 'DXB', 'DXB');
    
    // Clean airline code using normalizeAirlineCode (never slices raw string into invalid code like "IN")
    const rawAirline = item.airline_code || item.airline || '';
    const cleanAirline = normalizeAirlineCode(rawAirline, item.flight_number, defaults.airline || defaults.defaultAirline || 'AI');

    // Unify airport aliases to canonical codes
    if (origin === 'MIL') origin = 'MXP';
    if (destination === 'MIL') destination = 'MXP';
    if (origin === 'FCO') origin = 'ROM';
    if (destination === 'FCO') destination = 'ROM';

    const dateSource = dateSourceFromItem(item);
    const fare = pickNumericFare(item);
    const dates = expandTravelDates(dateSource, currentYear);

    if (dates.length && !isNaN(fare) && fare > 500) {
      for (const dateStr of dates) {
        cleaned.push({
          origin: origin.slice(0, 3),
          destination: destination.slice(0, 3),
          airline_code: cleanAirline,
          flight_number: item.flight_number || '',
          departure_time: item.departure_time || '',
          arrival_time: item.arrival_time || '',
          travel_date: dateStr,
          net_fare: fare,
          currency: 'INR',
          cabin: item.cabin || 'ECONOMY',
          baggage: item.baggage || defaults.baggage || defaults.defaultBaggage || '30kg',
          is_refundable: item.is_refundable || defaults.is_refundable || defaults.defaultRefundable || 'NON_REFUNDABLE',
          remarks: item.remarks || 'AI Vision Extracted'
        });
      }
    }
  }

  // Sort Route-wise, then Airline-wise, then Date-wise ascending
  cleaned.sort((a, b) => {
    const routeA = `${a.origin}-${a.destination}`;
    const routeB = `${b.origin}-${b.destination}`;
    if (routeA !== routeB) {
      return routeA.localeCompare(routeB);
    }
    const airA = a.airline_code || '';
    const airB = b.airline_code || '';
    if (airA !== airB) {
      return airA.localeCompare(airB);
    }
    return (a.travel_date || '').localeCompare(b.travel_date || '');
  });
  return cleaned;
}

function asVisionRecord(row) {
  return {
    origin: String(row.origin || 'ATQ').toUpperCase().slice(0, 3),
    destination: String(row.destination || 'DXB').toUpperCase().slice(0, 3),
    airline_code: normalizeAirlineCode(row.airline_code, row.flight_number, row.airline_code || 'AI'),
    flight_number: row.flight_number || '',
    departure_time: row.departure_time || '',
    arrival_time: row.arrival_time || '',
    travel_date: row.travel_date,
    net_fare: Number(row.net_fare),
    currency: 'INR',
    cabin: row.cabin || 'ECONOMY',
    baggage: row.baggage || '30kg',
    is_refundable: row.is_refundable || 'NON_REFUNDABLE',
    remarks: row.remarks || 'AI Vision Extracted'
  };
}

function unionVisionRecords(lists) {
  const map = new Map();
  for (const row of lists.flat()) {
    if (!row || !row.travel_date || !(Number(row.net_fare) > 500)) continue;
    const norm = asVisionRecord(row);
    const key = `${norm.airline_code}|${norm.origin}|${norm.destination}|${norm.travel_date}`;
    if (!map.has(key)) map.set(key, norm);
  }
  return Array.from(map.values()).sort((a, b) => {
    const routeA = `${a.origin}-${a.destination}`;
    const routeB = `${b.origin}-${b.destination}`;
    if (routeA !== routeB) return routeA.localeCompare(routeB);
    if (a.airline_code !== b.airline_code) return a.airline_code.localeCompare(b.airline_code);
    return a.travel_date.localeCompare(b.travel_date);
  });
}

function buildRecordsFromModelText(rawText, defaults = {}) {
  let flyerText = '';
  let rawRecords = [];
  let detectedBaggage = defaults.baggage || defaults.defaultBaggage || '30kg';
  let detectedRefundable = defaults.is_refundable || defaults.defaultRefundable || 'NON_REFUNDABLE';

  try {
    const parsed = parseModelPayload(rawText);
    if (Array.isArray(parsed)) {
      rawRecords = parsed;
    } else if (parsed && typeof parsed === 'object') {
      flyerText = parsed.flyerText || parsed.flyer_text || '';
      rawRecords = Array.isArray(parsed.records) ? parsed.records : (Array.isArray(parsed.fares) ? parsed.fares : []);
      if (parsed.baggage) detectedBaggage = parsed.baggage;
      if (parsed.is_refundable) detectedRefundable = parsed.is_refundable;
    }
  } catch (_) {
    flyerText = String(rawText || '');
  }

  const effectiveDefaults = {
    ...defaults,
    baggage: detectedBaggage,
    is_refundable: detectedRefundable
  };

  const fromJson = standardizeAIRecords(rawRecords, effectiveDefaults);
  const textForParser = flyerText || (!fromJson.length ? String(rawText || '') : '');
  let fromText = [];
  if (textForParser && /\d/.test(textForParser) && /[a-z]/i.test(textForParser)) {
    try {
      fromText = parseWhatsAppFareText(textForParser, effectiveDefaults).records || [];
    } catch (_) {}
  }
  return unionVisionRecords([fromJson, fromText]);
}

function buildVisionSystemPrompt() {
  const now = new Date();
  const todayISO = now.toISOString().slice(0, 10);
  const currentYear = now.getFullYear();
  const nextYear = currentYear + 1;
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const currentMonthName = monthNames[now.getMonth()];

  return `You are a precision AI flight fare data extractor for Indian B2B travel agents.
TODAY'S DATE: ${todayISO} (${currentMonthName} ${currentYear}).

CRITICAL ACCURACY & SPEED RULES:

0. YEAR ROLLOVER RULE:
   - Current date is ${todayISO}. If a printed date has NO year (e.g. "05 JAN", "12 FEB", "28 DEC"):
     * Months >= ${currentMonthName} use ${currentYear} (unless clearly late in the cycle).
     * Future winter/new-year months earlier in the calendar than ${currentMonthName} (e.g. JAN, FEB, MAR when today is December ${currentYear}) MUST use ${nextYear}!

1. MULTI-SECTOR & MULTI-TABLE ISOLATION (ZERO MIX-UPS):
   - Flyers often have MULTIPLE stacked tables with different headers (e.g. "AIR INDIA EXPRESS AMRITSAR DUBAI", then "AIR INDIA EXPRESS AMRITSAR SHARJAH", then "INDIGO AMRITSAR SHARJAH", then "AIR INDIA EXPRESS AMRITSAR ABUDHABI").
   - Before reading rows of any table/section, lock onto THAT section's exact Airline and Origin/Destination header.
   - NEVER bleed the previous table's airline or route into the next table!
   - Extract EVERY table, EVERY row, EVERY card, and EVERY calendar cell visible in the image — top-to-bottom, left-to-right.

2. EXACT NET FARE & NOISE FILTERING:
   - Read every fare digit carefully (do NOT round or alter digits: 20500 != 20000, 24300 != 24000, 19900 != 19000).
   - Strip currency symbols/commas (e.g. "₹17,600" -> 17600, "Rs 21,500/-" -> 21500).
   - NEVER mistake flight timings like "(05.25 AM - 08.30 AM)" or "(11.55 - 14.50)", flight numbers like "(IX 115)" or "SG 5155", phone numbers like "0181-4150999", baggage "30+07 KG", or seat counts for fares or dates!
   - Optionally extract flight_number (e.g. "IX 115"), departure_time (e.g. "05:25"), arrival_time (e.g. "08:30") if cleanly visible.

3. FAST + EXACT DATE REPRESENTATION (USE "date_text" FOR GROUPED LINES!):
   - For tabular flyer rows that show a range or multi-date string (e.g. "24 NOV TO 30 NOV (ALL DATES)", "07-08-09-10-11-12-14-15-16-17-18 DEC", "21 NOV & 22 NOV & 23 NOV"):
     * Put the EXACT printed date string in "date_text" (and omit "travel_date") in ONE row object — our server expands ranges and lists deterministically with 100% accuracy and faster speed!
   - For single-date rows, flight cards, or 2-month calendar cells:
     * Output "travel_date": "YYYY-MM-DD".

4. ONLINE BOOKING PORTAL & CALENDAR POPUP SCREENSHOTS (GhaiTravels, TravelX, Akbar, TBO, Jazeera):
   - SECTOR / ROUTE: Look at the top search bar ("DEPARTURE FROM" / "FROM" and "GOING TO" / "TO") or URL slug (e.g. "/special-fares/ATQ-DXB") -> convert to 3-letter IATA codes.
   - 2-MONTH CALENDAR POPUPS: Match left calendar days to the left Month/Year header and right calendar days to the right Month/Year header. Extract EVERY day cell that displays a fare!
   - PORTAL AIRLINE: Look at airline logo/text on flight cards (e.g. "Jazeera Airways" -> "J9", "Spicejet" -> "SG", "Air India Express" -> "IX", "IndiGo" -> "6E", "Air Arabia" -> "G9", "Flydubai" -> "FZ").
   - B2B FLIGHT CARDS: Extract each card's green date pill, airline, flight number, timings, and bold right-hand fare.

5. GRID OF RATE CARDS / BOXES:
   - Scan every box row-by-row and column-by-column; do not stop early.

6. AIRLINE IATA CODES (ALWAYS 2-LETTER UPPERCASE CODE):
   - Air India Express = IX | IndiGo = 6E | Air India = AI | SpiceJet = SG | Vistara = UK | Akasa Air = QP
   - Air Arabia = G9 | Flydubai = FZ | Emirates = EK | Etihad = EY | Qatar = QR | Oman Air = WY | SalamAir = OV
   - Jazeera Airways = J9 | Kuwait Airways = KU | Gulf Air = GF | Saudia = SV | Flynas = XY | Flyadeal = F3
   - Thai AirAsia X = XJ | Thai AirAsia = FD | AirAsia = AK | Thai Airways = TG | Thai Lion Air = SL | Star Air = S5 | Fly91 = IC
   - NEVER output full airline names in airline_code; NEVER default J9, XJ, FD, S5, SG, IX, 6E to AI when printed on flyer.

7. AIRPORT IATA CODES:
   - Delhi / New Delhi = DEL | Amritsar = ATQ | Chandigarh = IXC | Adampur / Jalandhar = AIP | Nanded = NDC
   - Mumbai = BOM | Bengaluru = BLR | Chennai = MAA | Hyderabad = HYD | Kolkata = CCU | Jaipur = JAI | Goa = GOI | Hindon = HDO | Kishangarh = KQH
   - Dubai = DXB | Sharjah = SHJ | Abu Dhabi = AUH | Ras Al Khaimah = RKT | Doha = DOH | Kuwait = KWI | Muscat = MCT | Bahrain = BAH
   - Dammam = DMM | Jeddah = JED | Riyadh = RUH | Medina = MED | Milan = MXP | Rome = ROM | Toronto = YYZ | London = LHR
   - Bangkok = BKK | Don Mueang = DMK | Kuala Lumpur = KUL | Singapore = SIN
   - NEVER force ATQ - DXB if the flyer clearly specifies another route.

8. BAGGAGE & REFUNDABILITY:
   - Extract baggage (e.g. "30+07 KG", "30kg", "20kg") and "NON_REFUNDABLE" or "REFUNDABLE".

Return ONLY a clean valid JSON object (no markdown or commentary):
{
  "baggage": "30+07 KG",
  "is_refundable": "NON_REFUNDABLE",
  "records": [
    {
      "origin": "ATQ",
      "destination": "SHJ",
      "airline_code": "6E",
      "flight_number": "",
      "departure_time": "11:55",
      "arrival_time": "14:50",
      "date_text": "07-08-09-10 DEC",
      "net_fare": 24000
    },
    {
      "origin": "DEL",
      "destination": "KWI",
      "airline_code": "J9",
      "flight_number": "J9 406",
      "travel_date": "${currentYear}-12-18",
      "net_fare": 17600
    }
  ]
}`;
}

const VISION_SYSTEM_PROMPT = buildVisionSystemPrompt();

/**
 * Parse Image using OpenAI ChatGPT (GPT-4o-mini Vision)
 */
async function parseImageWithOpenAI(imageBase64, apiKey, defaults = {}) {
  if (!apiKey) {
    throw new Error('OpenAI API Key is required. Please enter your ChatGPT API Key in the settings.');
  }

  const cleanBase64 = imageBase64.includes(',') ? imageBase64 : `data:image/jpeg;base64,${imageBase64}`;
  const systemPrompt = buildVisionSystemPrompt();

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey.trim()}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: systemPrompt
        },
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: 'Extract all flight rate records from this flyer image across all sectors, airlines, cards, and dates. Return valid JSON only.'
            },
            {
              type: 'image_url',
              image_url: {
                url: cleanBase64,
                detail: 'high'
              }
            }
          ]
        }
      ],
      response_format: { type: 'json_object' },
      max_tokens: 8192,
      temperature: 0
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    let errJson;
    try { errJson = JSON.parse(errText); } catch (_) {}
    throw new Error(errJson?.error?.message || `OpenAI API Error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const rawContent = data.choices?.[0]?.message?.content;
  if (!rawContent) {
    throw new Error('No content received from ChatGPT.');
  }

  const records = buildRecordsFromModelText(rawContent, defaults);
  if (!records.length) {
    throw new Error('Image padh li gayi lekin date/fare match nahi hua. Flyer clear karke dubara scan karein.');
  }

  return {
    success: true,
    provider: 'openai',
    model: 'gpt-4o-mini',
    records,
    count: records.length,
    rawText: rawContent
  };
}

// Database persistent helpers for working Gemini models across server restarts
function getPersistedWorkingModel() {
  try {
    const database = getDb();
    if (!database) return null;
    const row = database.prepare("SELECT value FROM app_settings WHERE key = 'last_working_gemini_model_v2'").get();
    if (row && row.value && typeof row.value === 'string' && row.value.trim()) {
      const val = row.value.trim();
      // Never lock onto low-accuracy -lite or slow -pro models across sessions
      if (val.startsWith('gemini-') && !val.includes('lite') && !val.includes('pro')) {
        return val;
      }
    }
  } catch (_) {}
  return null;
}

function setPersistedWorkingModel(model) {
  if (!model) return;
  try {
    const clean = String(model).replace(/#plain$/, '').trim();
    // Only persist high-accuracy, fast Flash models as preferred topPriority
    if (clean.includes('lite') || clean.includes('pro')) return;
    const database = getDb();
    if (!database) return;
    database.prepare(`
      INSERT INTO app_settings (key, value, updated_at) 
      VALUES ('last_working_gemini_model_v2', ?, datetime('now', 'localtime'))
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
    `).run(clean);
  } catch (_) {}
}

// In-memory cache for discovered Gemini models and last working model
let cachedGeminiModels = null;
let cachedGeminiModelsKey = '';
let cachedGeminiModelsTime = 0;
let lastWorkingGeminiModel = null;

const DEFAULT_GEMINI_MODELS = [
  'gemini-2.0-flash',
  'gemini-2.5-flash',
  'gemini-2.0-flash-001',
  'gemini-2.5-flash-lite',
  'gemini-2.0-flash-lite',
  'gemini-1.5-flash',
  'gemini-2.5-pro'
];

/**
 * Dynamically find the best active Gemini model for the user's API Key.
 * Prioritizes full gemini-2.0-flash (fast ~1.5-2.5s + high accuracy) and gemini-2.5-flash,
 * keeping -lite and -pro as fallbacks so scans stay both accurate and fast.
 */
async function getGeminiCandidateModels(apiKey) {
  if (!apiKey) return DEFAULT_GEMINI_MODELS;

  const trimmedKey = apiKey.trim();
  // Return cached models if available (cache valid for 1 hour to prevent redundant API calls per flyer)
  if (cachedGeminiModels && cachedGeminiModelsKey === trimmedKey && (Date.now() - cachedGeminiModelsTime < 3600000)) {
    return cachedGeminiModels;
  }

  try {
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 3500);
    const listRes = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${trimmedKey}`, {
      signal: abort.signal
    });
    clearTimeout(timer);

    if (listRes.ok) {
      const data = await listRes.json();
      if (Array.isArray(data.models)) {
        const available = data.models
          .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
          .map(m => m.name.replace(/^models\//, ''))
          .filter(m =>
            m.startsWith('gemini-') &&
            !m.includes('embedding') &&
            !m.includes('aqa') &&
            !m.includes('imagen') &&
            !m.includes('bison') &&
            !m.includes('tts') &&
            !m.includes('audio') &&
            !m.includes('speech') &&
            !m.includes('realtime') &&
            !m.includes('live') &&
            !m.includes('robotics') &&
            !m.includes('computer-use') &&
            !m.includes('deep-research') &&
            !m.includes('nano')
          );

        // Rank vision-capable models: fastest high-accuracy Flash first (2.0-flash, 2.5-flash), Lite before slow Pro
        const score = (name) => {
          if (name === 'gemini-2.0-flash') return 440;
          if (name === 'gemini-2.5-flash') return 420;
          if (name === 'gemini-2.0-flash-001') return 405;
          if (name.includes('2.0-flash') && !name.includes('lite') && !name.includes('preview')) return 395;
          if (name.includes('2.5-flash') && !name.includes('lite') && !name.includes('preview')) return 385;
          if (name.includes('3.') && name.includes('flash') && !name.includes('lite') && !name.includes('preview')) return 365;
          if (name.includes('flash') && !name.includes('lite') && !name.includes('preview')) return 350;
          if (name.includes('flash') && !name.includes('lite')) return 310;
          if (name.includes('2.5-flash-lite')) return 220;
          if (name.includes('2.0-flash-lite')) return 190;
          if (name.includes('flash-lite')) return 170;
          if (name === 'gemini-2.5-pro') return 140;
          if (name.includes('pro') && !name.includes('preview')) return 120;
          return 50;
        };

        const ranked = available.sort((a, b) => score(b) - score(a));

        if (ranked.length > 0) {
          console.log(`📡 Dynamically discovered ${ranked.length} Gemini models for user key:`, ranked.slice(0, 6).join(', '));
          cachedGeminiModels = ranked;
          cachedGeminiModelsKey = trimmedKey;
          cachedGeminiModelsTime = Date.now();
          return ranked;
        }
      }
    }
  } catch (e) {
    console.warn('Could not auto-fetch Gemini models list:', e.message);
  }

  // Cache fallback models so next flyers do not block on network retry
  cachedGeminiModels = DEFAULT_GEMINI_MODELS;
  cachedGeminiModelsKey = trimmedKey;
  cachedGeminiModelsTime = Date.now();
  return DEFAULT_GEMINI_MODELS;
}

function isGeminiCapacityError(status, message) {
  return status === 429 || status === 503 || /high demand|try again later|unavailable|overloaded|resource exhausted|currently experiencing|quota/i.test(String(message || ''));
}

function extractCandidateText(data) {
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const visible = parts.filter((p) => p && p.text && p.thought !== true).map((p) => p.text);
  if (visible.length) return visible.join('\n');
  return parts.map((p) => p && p.text).filter(Boolean).join('\n');
}

function queueSuggestedModel(models, current, message) {
  const match = String(message || '').match(/models\/(gemini-[a-z0-9.\-]+)/i);
  if (!match) return;
  const next = match[1];
  if (models.includes(next)) return;
  const at = models.indexOf(current);
  models.splice(at + 1, 0, next);
}

/**
 * Parse Image using Google Gemini Vision (Auto-discovers active models and falls back seamlessly)
 */
async function parseImageWithGemini(imageBase64, apiKey, defaults = {}, preferredModel = null) {
  if (!apiKey) {
    throw new Error('Google Gemini API Key is required. Please enter your Gemini API Key in the settings.');
  }

  const trimmedKey = apiKey.trim();
  const pureBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;
  const mimeType = imageBase64.includes('data:') 
    ? imageBase64.slice(5, imageBase64.indexOf(';'))
    : 'image/jpeg';

  const dbModel = getPersistedWorkingModel();
  const safePreferred = preferredModel && !String(preferredModel).includes('lite') && !String(preferredModel).includes('pro') ? preferredModel : null;
  const safeLastWorking = lastWorkingGeminiModel && !String(lastWorkingGeminiModel).includes('lite') && !String(lastWorkingGeminiModel).includes('pro') ? lastWorkingGeminiModel : null;
  const topPriority = safePreferred || safeLastWorking || dbModel;

  // Use cached live models immediately (0ms) or warm up cache in background without blocking first scan!
  const cacheFresh = cachedGeminiModels && cachedGeminiModelsKey === trimmedKey && (Date.now() - cachedGeminiModelsTime < 3600000);
  const bgDiscoveryPromise = cacheFresh ? null : getGeminiCandidateModels(trimmedKey);
  let models = cacheFresh ? [...cachedGeminiModels] : [...DEFAULT_GEMINI_MODELS];

  if (topPriority) {
    const cleanPriority = String(topPriority).replace(/#plain$/, '');
    if (models.includes(cleanPriority)) {
      models = [cleanPriority, ...models.filter(m => m !== cleanPriority)];
    }
  }

  const systemPrompt = buildVisionSystemPrompt();
  let lastError = null;
  const startedAt = Date.now();
  let mergedDiscovery = cacheFresh;

  for (let idx = 0; idx < models.length; idx++) {
    const model = models[idx];
    if (Date.now() - startedAt > 45000) break;
    const plain = String(model).endsWith('#plain');
    const modelId = plain ? String(model).slice(0, -6) : model;
    const isLite = modelId.includes('lite');
    const isPro = modelId.includes('pro');
    const abort = new AbortController();
    // Fast fail-over: 14s max for Flash models, 22s for Pro
    const abortTimer = setTimeout(() => abort.abort(), isPro ? 22000 : 14000);
    try {
      console.log(`🚀 Scanning flyer with Gemini model: ${modelId}...`);
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelId}:generateContent?key=${trimmedKey}`;

      const genConfig = {
        responseMimeType: 'application/json',
        temperature: 0,
        maxOutputTokens: 8192
      };

      // Minimal thinking (128) on 2.5-flash gives fast ~2-3.5s speed with table verification; 2.0-flash runs natively in ~1.5-2.5s
      if (!plain) {
        if (modelId.includes('2.5')) {
          genConfig.thinkingConfig = { thinkingBudget: isLite ? 0 : 128 };
        } else if (modelId.includes('3.') || modelId.includes('thinking')) {
          genConfig.thinkingConfig = { thinkingLevel: 'MINIMAL' };
        }
      }

      const response = await fetch(url, {
        method: 'POST',
        signal: abort.signal,
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: systemPrompt },
                { text: 'Extract all flight rates from this airline flyer image across ALL sectors, airlines, and dates. Return structured JSON matching the schema.' },
                {
                  inlineData: {
                    mimeType: mimeType,
                    data: pureBase64
                  }
                }
              ]
            }
          ],
          generationConfig: genConfig
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        let errJson;
        try { errJson = JSON.parse(errText); } catch (_) {}
        const msg = errJson?.error?.message || `Gemini API Error (${response.status}): ${errText}`;
        lastError = new Error(msg);
        if (isGeminiCapacityError(response.status, msg)) {
          console.warn(`⚠️ Model ${modelId} experiencing high demand, switching fast...`);
          await new Promise(r => setTimeout(r, 150));
        }
        queueSuggestedModel(models, model, msg);
        const queuePlain = /thinking/i.test(msg) && !plain && !models.includes(`${modelId}#plain`);
        if (queuePlain) {
          models.splice(models.indexOf(model) + 1, 0, `${modelId}#plain`);
        }
        if (!mergedDiscovery && bgDiscoveryPromise) {
          mergedDiscovery = true;
          try {
            const live = await bgDiscoveryPromise;
            for (const lm of live) {
              if (!models.includes(lm)) models.push(lm);
            }
          } catch (_) {}
        }
        console.warn(`❌ Model ${modelId} returned (${response.status}): ${msg}`);
        continue;
      }

      const data = await response.json();
      const rawText = extractCandidateText(data);
      if (!rawText) {
        const block = data?.promptFeedback?.blockReason || data?.candidates?.[0]?.finishReason || 'empty';
        lastError = new Error(`Gemini ne koi fare text nahi bheja (${block}).`);
        console.warn(`⚠️ No candidate text returned for ${model}: ${block}`);
        continue;
      }

      const records = buildRecordsFromModelText(rawText, defaults);
      if (!records.length) {
        lastError = new Error('Gemini ne image padhi lekin date/fare match nahi hua.');
        console.warn(`⚠️ No records parsed from ${model} output, trying next model...`);
        continue;
      }

      const durationMs = Date.now() - startedAt;
      console.log(`✅ Successfully extracted ${records.length} records using Gemini model: ${model} in ${durationMs}ms`);
      if (!isLite && !isPro) {
        lastWorkingGeminiModel = model; // In-memory cache (fast high-accuracy Flash models only)
        setPersistedWorkingModel(model); // SQLite persistent storage across server restarts
      }

      return {
        success: true,
        provider: 'gemini',
        model,
        durationMs,
        records,
        count: records.length,
        rawText
      };
    } catch (err) {
      const timedOut = err && (err.name === 'AbortError' || String(err.message || '').includes('aborted'));
      lastError = timedOut
        ? new Error('Gemini response timeout: Is flyer mein cards/dates zyada hain aur response aane mein time laga. Kripya dobara scan button dabayein.')
        : err;
      console.warn(`❌ Exception with model ${model}:`, err.message);
      continue;
    } finally {
      clearTimeout(abortTimer);
    }
  }

  throw lastError || new Error('Failed to query Gemini models.');
}

module.exports = {
  parseImageWithOpenAI,
  parseImageWithGemini,
  buildRecordsFromModelText,
  expandTravelDates
};
