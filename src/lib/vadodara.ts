export type Locality = {
  name: string;
  zone: "Office & IT Hubs" | "Central" | "North" | "South" | "East" | "West";
  lat: number;
  lng: number;
  landmark: string;
  landmarks: string[];
};

// Coordinates are used only for approximate carpool matching, never live tracking.
export const VADODARA_LOCALITIES: Locality[] = [
  // Major office complexes, IT parks & industrial employment hubs
  {
    name: "Sarabhai IT Park (Notus / Vadiwadi)",
    zone: "Office & IT Hubs",
    lat: 22.3194,
    lng: 73.1755,
    landmark: "Notus IT Park (Sarabhai Campus)",
    landmarks: [
      "Notus IT Park (Sarabhai Campus)",
      "Notus Pride / Block D & E",
      "Ocean Complex (Sarabhai Road)",
      "Alembic Business Park",
      "Genda Circle",
      "Dr. Vikram Sarabhai Marg",
    ],
  },
  {
    name: "L&T Knowledge City (NH-48)",
    zone: "Office & IT Hubs",
    lat: 22.3070,
    lng: 73.2557,
    landmark: "L&T Knowledge City Main Gate",
    landmarks: [
      "L&T Knowledge City Main Gate",
      "L&T West Block / IT Tower",
      "L&T East Block",
      "Ajwa–Waghodia NH-48 Service Road",
      "Sayaji Gate / NH-48 Crossing",
    ],
  },
  {
    name: "Alkapuri Corporate Hub (R.C. Dutt Rd)",
    zone: "Office & IT Hubs",
    lat: 22.3095,
    lng: 73.1748,
    landmark: "R.C. Dutt Road / Express Hotel",
    landmarks: [
      "R.C. Dutt Road / Express Hotel",
      "Ivory Terrace",
      "Alkapuri Arcade / Concord",
      "Welcomhotel / Windsor Plaza",
      "Productivity Road Junction",
      "Vadodara Hyper / Centre Square",
    ],
  },
  {
    name: "Race Course & Natubhai Circle",
    zone: "Office & IT Hubs",
    lat: 22.3125,
    lng: 73.1645,
    landmark: "Trivia Complex (Natubhai Circle)",
    landmarks: [
      "Trivia Complex (Natubhai Circle)",
      "Meghdhanush Complex",
      "Race Course Towers",
      "Inox / Race Course Circle",
      "Natubhai Circle",
    ],
  },
  {
    name: "Chakli Circle & Vadiwadi Offices",
    zone: "Office & IT Hubs",
    lat: 22.3118,
    lng: 73.1682,
    landmark: "Chakli Circle",
    landmarks: [
      "Chakli Circle",
      "Vadiwadi Main Road",
      "Haribhakti Colony Crossing",
      "Jetalpur–Race Course Link Rd",
      "Panchmukhi Hanuman / Vadiwadi",
    ],
  },
  {
    name: "Alembic & Gorwa Industrial Estate (BIDC)",
    zone: "Office & IT Hubs",
    lat: 22.3275,
    lng: 73.1655,
    landmark: "Alembic City Main Gate",
    landmarks: [
      "Alembic City Main Gate",
      "Alembic Art District / White Pavilion",
      "Gorwa BIDC Industrial Estate",
      "Gorwa–Subhanpura Road",
      "Bhailal Amin General Hospital",
    ],
  },
  {
    name: "Ellora Park & Subhanpura Offices",
    zone: "Office & IT Hubs",
    lat: 22.3238,
    lng: 73.1638,
    landmark: "Ellora Park Main Road",
    landmarks: [
      "Ellora Park Main Road",
      "Indraprastha Complex",
      "Urmi Crossing",
      "High Tension Road",
      "Inorbit / Subhanpura Link",
    ],
  },
  {
    name: "Makarpura GIDC Estate",
    zone: "Office & IT Hubs",
    lat: 22.2442,
    lng: 73.1965,
    landmark: "Makarpura GIDC Main Gate",
    landmarks: [
      "Makarpura GIDC Main Gate",
      "Makarpura GIDC Gate 2",
      "Makarpura Bus Depot",
      "ABB / Siemens Industrial Zone",
      "Jambuva / NH-48 Crossing",
    ],
  },
  {
    name: "GSFC & Fertilizernagar",
    zone: "Office & IT Hubs",
    lat: 22.3885,
    lng: 73.1365,
    landmark: "GSFC Main Gate, NH-48",
    landmarks: [
      "GSFC Main Gate, NH-48",
      "Fertilizernagar Township Gate",
      "GSFC University Gate",
      "Dashrath / NH-48 Junction",
    ],
  },
  {
    name: "IOCL Refinery & Koyali",
    zone: "Office & IT Hubs",
    lat: 22.3712,
    lng: 73.1068,
    landmark: "Gujarat Refinery Main Gate",
    landmarks: [
      "Gujarat Refinery Main Gate",
      "Jawaharnagar Township",
      "Koyali Crossing",
      "Refinery Road / Ranoli Turn",
    ],
  },
  {
    name: "Nandesari GIDC",
    zone: "Office & IT Hubs",
    lat: 22.4110,
    lng: 73.0950,
    landmark: "Nandesari GIDC Gate",
    landmarks: [
      "Nandesari GIDC Gate",
      "Nandesari Railway Crossing",
      "Nandesari Industrial Association",
      "Ranoli–Nandesari Link Road",
    ],
  },
  {
    name: "Savli / Manjusar GIDC",
    zone: "Office & IT Hubs",
    lat: 22.4520,
    lng: 73.2080,
    landmark: "Manjusar GIDC Main Gate",
    landmarks: [
      "Manjusar GIDC Main Gate",
      "Savli GIDC Phase 1",
      "Alstom / Bombardier Plant Gate",
      "Savli–Sama Road Crossing",
    ],
  },
  {
    name: "Waghodia GIDC",
    zone: "Office & IT Hubs",
    lat: 22.2995,
    lng: 73.3445,
    landmark: "Waghodia GIDC Main Gate",
    landmarks: [
      "Waghodia GIDC Main Gate",
      "Limda / Parul University Gate",
      "Waghodia Industrial Estate Rd",
      "Piparia / Waghodia Road",
    ],
  },
  {
    name: "Vadsar & Kalali Corporate Corridor",
    zone: "Office & IT Hubs",
    lat: 22.2652,
    lng: 73.1655,
    landmark: "Vadsar Bridge",
    landmarks: [
      "Vadsar Bridge",
      "Air Force Station Makarpura Rd",
      "Kalali Crossing",
      "Bill / Atladara Link Road",
    ],
  },

  // Residential & city localities
  {
    name: "Alkapuri",
    zone: "Central",
    lat: 22.3114,
    lng: 73.1712,
    landmark: "Alkapuri Circle",
    landmarks: [
      "Alkapuri Circle",
      "R.C. Dutt Road",
      "Jetalpur Road Junction",
      "Vadodara Central / Alkapuri",
      "Sampatrao Colony",
    ],
  },
  {
    name: "Akota",
    zone: "West",
    lat: 22.2965,
    lng: 73.1669,
    landmark: "Akota Stadium",
    landmarks: [
      "Akota Stadium",
      "Akota Bridge (Dandia Bazar side)",
      "Akota Garden",
      "Mujmahuda Circle",
      "Shetrunjay / Productivity Rd",
    ],
  },
  {
    name: "Fatehgunj",
    zone: "Central",
    lat: 22.3218,
    lng: 73.1872,
    landmark: "Fatehgunj Circle",
    landmarks: [
      "Fatehgunj Circle",
      "MS University Main Campus",
      "Seven Seas Mall",
      "Fatehgunj Post Office",
      "Saffron Tower / Kamati Baug Gate",
    ],
  },
  {
    name: "Sayajigunj",
    zone: "Central",
    lat: 22.3107,
    lng: 73.1927,
    landmark: "Vadodara Railway Station",
    landmarks: [
      "Vadodara Railway Station",
      "Central Bus Depot (GSRTC)",
      "Kala Ghoda Circle",
      "Dairy Den Circle",
      "Sayaji Garden Main Gate",
    ],
  },
  {
    name: "Karelibaug",
    zone: "North",
    lat: 22.3278,
    lng: 73.2045,
    landmark: "Karelibaug Water Tank",
    landmarks: [
      "Karelibaug Water Tank",
      "Sangam Char Rasta",
      "Amit Nagar Circle",
      "L&T Circle (Karelibaug)",
      "Muktanand Circle",
    ],
  },
  {
    name: "Manjalpur",
    zone: "South",
    lat: 22.2694,
    lng: 73.1907,
    landmark: "Manjalpur Crossing",
    landmarks: [
      "Manjalpur Crossing",
      "Eva The Mall",
      "Tulsidham Char Rasta",
      "Jupiter Crossing",
      "Deep Chambers / Vishwamitri",
      "Manjalpur Sports Complex",
    ],
  },
  {
    name: "Makarpura",
    zone: "South",
    lat: 22.2464,
    lng: 73.1997,
    landmark: "Makarpura GIDC Gate",
    landmarks: [
      "Makarpura GIDC Gate",
      "Makarpura Depot",
      "Susen–Tarsali Ring Road",
      "Novino Tarsali Crossing",
      "Makarpura Main Road",
    ],
  },
  {
    name: "Gotri",
    zone: "West",
    lat: 22.3097,
    lng: 73.1406,
    landmark: "Gotri Sevasi Road",
    landmarks: [
      "Gotri Circle",
      "Gotri Sevasi Road",
      "ISCON Heights / Gotri Road",
      "GMERS Gotri Medical College",
      "Gotri Lake & Garden",
      "Gokuldham Crossing",
    ],
  },
  {
    name: "Sevasi",
    zone: "West",
    lat: 22.3121,
    lng: 73.1194,
    landmark: "Sevasi Canal Road",
    landmarks: [
      "Sevasi Canal Road",
      "Priya Cinema / Sevasi",
      "Bhimnath / Priya Laxmi Rd",
      "Sevasi Ring Road",
      "Navrachana University Rd",
    ],
  },
  {
    name: "Vasna",
    zone: "South",
    lat: 22.2824,
    lng: 73.1577,
    landmark: "Vasna Crossing",
    landmarks: [
      "Vasna Crossing",
      "Vasna–Bhayli Main Road",
      "D-Mart Vasna",
      "Nilamber Circle",
      "Taksh Galaxy / Bhayli Rd",
    ],
  },
  {
    name: "Waghodia Road",
    zone: "East",
    lat: 22.3037,
    lng: 73.2308,
    landmark: "Waghodia Crossing",
    landmarks: [
      "Waghodia Crossing (NH-48)",
      "Uma Char Rasta",
      "Parivar Char Rasta",
      "Vrindavan Char Rasta",
      "D-Mart Waghodia Road",
    ],
  },
  {
    name: "Ajwa Road",
    zone: "East",
    lat: 22.3376,
    lng: 73.2453,
    landmark: "Ajwa Chowkdi",
    landmarks: [
      "Ajwa Chowkdi (NH-48)",
      "Mahavir Hall Crossing",
      "Sardar Estate",
      "Kamlanagar / Ajwa Road",
      "Bapod Jakat Naka",
    ],
  },
  {
    name: "Nizampura",
    zone: "North",
    lat: 22.3322,
    lng: 73.1778,
    landmark: "Nizampura Main Road",
    landmarks: [
      "Nizampura Main Road",
      "Nizampura Bus Depot",
      "Deluxe Crossing",
      "Swaminarayan Temple / Nizampura",
      "Panchvati / Mehsana Nagar",
    ],
  },
  {
    name: "Subhanpura",
    zone: "North",
    lat: 22.3258,
    lng: 73.1617,
    landmark: "Subhanpura Crossing",
    landmarks: [
      "Subhanpura Crossing",
      "Inorbit Mall / Gorwa Rd",
      "Samta Char Rasta",
      "Zydus / High Tension Rd",
      "Panchvati Circle",
    ],
  },
  {
    name: "Harni",
    zone: "East",
    lat: 22.3288,
    lng: 73.2208,
    landmark: "Harni Sangam Road",
    landmarks: [
      "Vadodara Airport Gate",
      "Harni Sangam Road",
      "Golden Chowkdi (NH-48)",
      "Harni Lake Zone",
      "Siddharth Bungalows / Harni",
    ],
  },
  {
    name: "Sama",
    zone: "East",
    lat: 22.3445,
    lng: 73.2147,
    landmark: "Sama Crossing",
    landmarks: [
      "Sama Crossing",
      "Sama–Savli Road",
      "Abhilasha Char Rasta",
      "D-Mart Sama",
      "Sama Talav / Sports Complex",
    ],
  },
  {
    name: "New VIP Road",
    zone: "North",
    lat: 22.3452,
    lng: 73.1779,
    landmark: "New VIP Road Circle",
    landmarks: [
      "New VIP Road Circle",
      "Khodiyaar Nagar Crossing",
      "Vemali / Golden Chowkdi Link",
      "Sardar Patel Ring Road",
    ],
  },
  {
    name: "Chhani",
    zone: "North",
    lat: 22.3641,
    lng: 73.1897,
    landmark: "Chhani Jakat Naka",
    landmarks: [
      "Chhani Jakat Naka",
      "Chhani Canal Road",
      "TP-13 / Chhani Main Road",
      "D-Mart Chhani",
      "Dumas / NH-48 Crossing",
    ],
  },
  {
    name: "Dabhoi Road",
    zone: "South",
    lat: 22.2752,
    lng: 73.1763,
    landmark: "Dabhoi Road Crossing",
    landmarks: [
      "Dabhoi Road Crossing",
      "Soma Talav Char Rasta",
      "Kapurai Chowkdi (NH-48)",
      "Pratapnagar–Dabhoi Link Rd",
    ],
  },
  {
    name: "Pratapnagar",
    zone: "South",
    lat: 22.2783,
    lng: 73.2186,
    landmark: "Pratapnagar Railway Station",
    landmarks: [
      "Pratapnagar Railway Station",
      "Pratapnagar Bridge",
      "Lal Baug Crossing",
      "ONGC / Makarpura Rd Junction",
    ],
  },
  {
    name: "Tarsali",
    zone: "South",
    lat: 22.2637,
    lng: 73.2221,
    landmark: "Tarsali Bypass",
    landmarks: [
      "Tarsali Bypass (NH-48)",
      "Tarsali Vegetable Market",
      "Sharad Nagar Crossing",
      "Bansal Mall / Tarsali",
    ],
  },
  {
    name: "Atladara",
    zone: "South",
    lat: 22.2891,
    lng: 73.2313,
    landmark: "Atladara Railway Station",
    landmarks: [
      "Atladara Railway Station",
      "BAPS Swaminarayan Mandir",
      "Atladara–Padra Main Road",
      "Narayanwadi / Atladara",
    ],
  },
  {
    name: "Padra Road",
    zone: "West",
    lat: 22.2825,
    lng: 73.1266,
    landmark: "Padra Road Junction",
    landmarks: [
      "Padra Road Junction",
      "Bhayli Crossing",
      "Samiyala / Padra Highway",
      "Priya–Bhayli Link Road",
    ],
  },
  {
    name: "Sun Pharma Road",
    zone: "West",
    lat: 22.2927,
    lng: 73.1455,
    landmark: "Sun Pharma Road Circle",
    landmarks: [
      "Sun Pharma Road Circle",
      "Sun Pharma Research Centre",
      "Tandalja Crossing",
      "Pramukh Swami / Atladara Rd",
    ],
  },
  {
    name: "Old Padra Road",
    zone: "West",
    lat: 22.3038,
    lng: 73.1574,
    landmark: "Old Padra Road Crossing",
    landmarks: [
      "Old Padra Road Crossing",
      "Reliance Mega Mall / OPR",
      "Akshar Chowk",
      "Malhar Point",
      "Diwalipura Court",
    ],
  },
  {
    name: "Gorwa",
    zone: "North",
    lat: 22.3417,
    lng: 73.1551,
    landmark: "Gorwa ITI Circle",
    landmarks: [
      "Gorwa ITI Circle",
      "Gorwa Refinery Road",
      "Sahyog / Panchvati",
      "Madhu Nagar / Gorwa",
    ],
  },
  {
    name: "Jetalpur",
    zone: "Central",
    lat: 22.3161,
    lng: 73.1735,
    landmark: "Jetalpur Bridge",
    landmarks: [
      "Jetalpur Bridge",
      "Jetalpur Main Road",
      "Alkapuri–Jetalpur Crossing",
      "Vishwas Colony",
    ],
  },
  {
    name: "Raopura",
    zone: "Central",
    lat: 22.3044,
    lng: 73.2027,
    landmark: "Khanderao Market",
    landmarks: [
      "Khanderao Market",
      "Raopura Main Road",
      "Jubilee Baug",
      "Kothi Char Rasta",
    ],
  },
  {
    name: "Mandvi",
    zone: "Central",
    lat: 22.3009,
    lng: 73.2079,
    landmark: "Mandvi Gate",
    landmarks: [
      "Mandvi Gate",
      "Nyay Mandir",
      "Leheripura Gate",
      "Panigate",
    ],
  },
  {
    name: "Warasia",
    zone: "East",
    lat: 22.2942,
    lng: 73.2243,
    landmark: "Warasia Ring Road",
    landmarks: [
      "Warasia Ring Road",
      "Dhobi Talav / Warasia",
      "RTO Office (Warasia)",
      "Sangam–Warasia Link Rd",
    ],
  },
  {
    name: "Por",
    zone: "North",
    lat: 22.3775,
    lng: 73.1698,
    landmark: "Por GIDC Circle",
    landmarks: [
      "Por GIDC Circle",
      "Por Ramangamdi NH-48",
      "Por Industrial Gate",
    ],
  },
  {
    name: "Undera",
    zone: "North",
    lat: 22.3819,
    lng: 73.2209,
    landmark: "Undera Crossing",
    landmarks: [
      "Undera Crossing",
      "Undera–Koyali Road",
      "IPCL / Refinery Link Rd",
    ],
  },
];

export const LOCALITY_NAMES = VADODARA_LOCALITIES.map((area) => area.name);

export function getLocality(name: string) {
  return VADODARA_LOCALITIES.find((area) => area.name.toLowerCase() === name.trim().toLowerCase());
}

export function getLandmarksForLocality(name: string) {
  return getLocality(name)?.landmarks ?? [];
}

export function isVadodaraLocality(name: string) {
  return Boolean(getLocality(name));
}

export function landmarkMatches(query: string, candidate: string) {
  const q = query.trim().toLowerCase();
  const c = candidate.trim().toLowerCase();
  if (!q || !c) return false;
  if (c.includes(q) || q.includes(c)) return true;
  const tokens = q.split(/[\s,/()-]+/).filter((t) => t.length >= 3);
  return tokens.length > 0 && tokens.every((token) => c.includes(token));
}

export function distanceKm(a: string, b: string) {
  const first = getLocality(a);
  const second = getLocality(b);
  if (!first || !second) return 99;
  if (first.name === second.name) return 0;
  const rad = Math.PI / 180;
  const dLat = (second.lat - first.lat) * rad;
  const dLng = (second.lng - first.lng) * rad;
  const lat1 = first.lat * rad;
  const lat2 = second.lat * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function directionCompatibility(originA: string, destinationA: string, originB: string, destinationB: string) {
  const a = getLocality(originA);
  const b = getLocality(destinationA);
  const c = getLocality(originB);
  const d = getLocality(destinationB);
  if (!a || !b || !c || !d) return 0;
  const v1 = { x: b.lng - a.lng, y: b.lat - a.lat };
  const v2 = { x: d.lng - c.lng, y: d.lat - c.lat };
  const length = Math.hypot(v1.x, v1.y) * Math.hypot(v2.x, v2.y);
  if (!length) return 1;
  return (v1.x * v2.x + v1.y * v2.y) / length;
}

export const POPULAR_ROUTES = [
  { from: "Gotri", to: "Sarabhai IT Park (Notus / Vadiwadi)", note: "Ring Road → Genda Circle IT hub", minutes: 20 },
  { from: "Manjalpur", to: "Makarpura GIDC Estate", note: "GIDC-bound morning shift", minutes: 22 },
  { from: "Waghodia Road", to: "L&T Knowledge City (NH-48)", note: "NH-48 tech & engineering campus", minutes: 18 },
  { from: "Karelibaug", to: "Alkapuri Corporate Hub (R.C. Dutt Rd)", note: "Station → R.C. Dutt Rd offices", minutes: 16 },
  { from: "Sevasi", to: "Race Course & Natubhai Circle", note: "Canal Road → Trivia & Race Course", minutes: 22 },
  { from: "Chhani", to: "GSFC & Fertilizernagar", note: "NH-48 industrial corridor", minutes: 15 },
];
