// Operating MRT stations covering the app's towns, ported verbatim from the
// prototype's `stations()` / `nearestMrt()` / `mrtLabelFor()`. Used for the
// drawer's nearest-MRT walk estimates (map popups + sale rows) and, later,
// the shortlist commute matrix.

export type Station = [name: string, lat: number, lng: number];

// prettier-ignore
export const STATIONS: Station[] = [
  ['Clementi', 1.3151, 103.7652], ['Dover', 1.3113, 103.7786], ['Buona Vista', 1.3073, 103.7900],
  ['Commonwealth', 1.3025, 103.7982], ['Queenstown', 1.2945, 103.8060], ['Redhill', 1.2896, 103.8167],
  ['Tiong Bahru', 1.2862, 103.8270], ['Holland Village', 1.3110, 103.7961], ['one-north', 1.2996, 103.7873],
  ['Kent Ridge', 1.2936, 103.7845], ['Haw Par Villa', 1.2823, 103.7820],
  ['Jurong East', 1.3331, 103.7422], ['Chinese Garden', 1.3424, 103.7327], ['Lakeside', 1.3441, 103.7211],
  ['Boon Lay', 1.3387, 103.7060], ['Pioneer', 1.3375, 103.6973], ['Joo Koon', 1.3277, 103.6784],
  ['Bukit Batok', 1.3491, 103.7496], ['Bukit Gombak', 1.3587, 103.7518],
  ['Marsiling', 1.4326, 103.7743], ['Woodlands', 1.4370, 103.7865], ['Admiralty', 1.4406, 103.8009],
  ['Woodlands North', 1.4482, 103.7855], ['Woodlands South', 1.4270, 103.7930],
  ['Sembawang', 1.4491, 103.8201], ['Canberra', 1.4430, 103.8297],
  ['Yishun', 1.4294, 103.8350], ['Khatib', 1.4173, 103.8329],
  ['Yio Chu Kang', 1.3818, 103.8449], ['Ang Mo Kio', 1.3699, 103.8496], ['Mayflower', 1.3717, 103.8365],
  ['Bright Hill', 1.3629, 103.8332], ['Lentor', 1.3847, 103.8360],
  ['Bishan', 1.3513, 103.8492], ['Marymount', 1.3487, 103.8393], ['Braddell', 1.3404, 103.8468],
  ['Caldecott', 1.3376, 103.8395], ['Lorong Chuan', 1.3517, 103.8641],
  ['Toa Payoh', 1.3324, 103.8474], ['Novena', 1.3204, 103.8438], ['Potong Pasir', 1.3313, 103.8687],
  ['Woodleigh', 1.3392, 103.8709],
  ['Boon Keng', 1.3196, 103.8617], ['Bendemeer', 1.3138, 103.8631], ['Farrer Park', 1.3124, 103.8543],
  ['Geylang Bahru', 1.3213, 103.8713], ['Kallang', 1.3115, 103.8714], ['Lavender', 1.3072, 103.8629],
  ['Jalan Besar', 1.3055, 103.8555], ['Bugis', 1.3009, 103.8559], ['Nicoll Highway', 1.2999, 103.8636],
  ['Stadium', 1.3028, 103.8752], ['Mountbatten', 1.3062, 103.8825],
  ['Tampines', 1.3546, 103.9450], ['Tampines West', 1.3455, 103.9384], ['Tampines East', 1.3563, 103.9552],
  ['Simei', 1.3432, 103.9534], ['Tanah Merah', 1.3273, 103.9464],
  ['Bedok', 1.3240, 103.9300], ['Bedok North', 1.3349, 103.9180], ['Bedok Reservoir', 1.3364, 103.9328],
  ['Kembangan', 1.3210, 103.9129], ['Eunos', 1.3197, 103.9031], ['Paya Lebar', 1.3177, 103.8925],
  ['Aljunied', 1.3164, 103.8828], ['Dakota', 1.3083, 103.8886], ['MacPherson', 1.3266, 103.8899],
  ['Mattar', 1.3269, 103.8830], ['Tai Seng', 1.3357, 103.8880], ['Ubi', 1.3300, 103.9000], ['Kaki Bukit', 1.3349, 103.9086],
  ['Pasir Ris', 1.3732, 103.9494], ['Tampines North', 1.3690, 103.9385],
  ['Sengkang', 1.3916, 103.8953], ['Buangkok', 1.3829, 103.8930], ['Compassvale', 1.3945, 103.9004],
  ['Punggol', 1.4053, 103.9022], ['Punggol Coast', 1.4148, 103.9108],
  ['Hougang', 1.3712, 103.8925], ['Kovan', 1.3601, 103.8850],
  ['Serangoon', 1.3499, 103.8731], ['Bartley', 1.3424, 103.8797],
  ['Tiong Bahru', 1.2862, 103.8270], ['Outram Park', 1.2803, 103.8395], ['Havelock', 1.2889, 103.8336],
  ['Telok Blangah', 1.2707, 103.8097], ['HarbourFront', 1.2653, 103.8220], ['Labrador Park', 1.2723, 103.8027],
  ['Bukit Panjang', 1.3785, 103.7625], ['Cashew', 1.3691, 103.7645], ['Hillview', 1.3624, 103.7674],
  ['Beauty World', 1.3410, 103.7757], ['King Albert Park', 1.3355, 103.7838], ['Sixth Avenue', 1.3308, 103.7973],
  ['Tan Kah Kee', 1.3258, 103.8074], ['Botanic Gardens', 1.3224, 103.8154], ['Stevens', 1.3200, 103.8259],
  ['Choa Chu Kang', 1.3854, 103.7443], ['Yew Tee', 1.3973, 103.7475],
  ['Marine Parade', 1.3028, 103.9053], ['Marine Terrace', 1.3063, 103.9151], ['Tanjong Katong', 1.2993, 103.8965],
  ['Katong Park', 1.2976, 103.8857], ['Chinatown', 1.2846, 103.8438], ['Tanjong Pagar', 1.2765, 103.8459],
  ['Maxwell', 1.2806, 103.8441], ['Shenton Way', 1.2778, 103.8500],
];

export interface NearestMrt {
  name: string;
  mins: number;
  meters: number;
}

/** Closest station by equirectangular distance; walk mins at 80 m/min × 1.3 route factor. */
export function nearestMrt(lat: number, lng: number): NearestMrt {
  let best = '';
  let bestD = Infinity;
  for (const [name, sLat, sLng] of STATIONS) {
    const dLat = (sLat - lat) * 111320;
    const dLng = (sLng - lng) * 111320 * Math.cos((lat * Math.PI) / 180);
    const d = Math.sqrt(dLat * dLat + dLng * dLng);
    if (d < bestD) {
      bestD = d;
      best = name;
    }
  }
  return { name: best, mins: Math.max(1, Math.round((bestD * 1.3) / 80)), meters: bestD };
}

/** "~X min walk → Y MRT" label; '' when the nearest station is over 2 km away. */
export function mrtWalkLabel(lat: number, lng: number): string {
  const nm = nearestMrt(lat, lng);
  if (nm.meters > 2000) return '';
  return '~' + nm.mins + ' min walk → ' + nm.name + ' MRT';
}

// Representative MRT station per town for the shortlist commute matrix,
// ported from the prototype's `townStation()`.
const TOWN_STATION: Record<string, string> = {
  'Queenstown': 'Queenstown', 'Toa Payoh': 'Toa Payoh', 'Kallang–Whampoa': 'Boon Keng', 'Bishan': 'Bishan',
  'Ang Mo Kio': 'Ang Mo Kio', 'Clementi': 'Clementi', 'Bukit Batok': 'Bukit Batok', 'Jurong East': 'Jurong East',
  'Jurong West': 'Boon Lay', 'Woodlands': 'Woodlands', 'Yishun': 'Yishun', 'Sembawang': 'Sembawang',
  'Tampines': 'Tampines', 'Bedok': 'Bedok', 'Pasir Ris': 'Pasir Ris', 'Sengkang': 'Sengkang',
  'Punggol': 'Punggol', 'Hougang': 'Hougang', 'Serangoon': 'Serangoon', 'Bukit Merah': 'Redhill',
  'Bukit Panjang': 'Bukit Panjang', 'Choa Chu Kang': 'Choa Chu Kang', 'Geylang': 'Aljunied',
  'Marine Parade': 'Marine Parade', 'Central Area': 'Chinatown', 'Bukit Timah': 'Beauty World',
};

export function townStation(town: string): string {
  return TOWN_STATION[town] || 'Bugis';
}

/**
 * Estimated rail minutes between two stations: straight-line km × 1.4 route
 * factor at 32 km/h average + 6 min wait. 0 for same/unknown stations.
 */
export function trainMins(aName: string, bName: string): number {
  if (aName === bName) return 0;
  const a = STATIONS.find((s) => s[0] === aName);
  const b = STATIONS.find((s) => s[0] === bName);
  if (!a || !b) return 0;
  const dLat = (a[1] - b[1]) * 111.32;
  const dLng = (a[2] - b[2]) * 111.32 * Math.cos((a[1] * Math.PI) / 180);
  const km = Math.sqrt(dLat * dLat + dLng * dLng);
  return Math.round((km * 1.4) / 32 * 60 + 6);
}
