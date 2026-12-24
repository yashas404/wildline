export const TUMAKURU_CENTER = [13.3409, 77.101];

// Approximate 50km x 50km bounding box centered on Tumakuru South (13.3409, 77.1010)
// 1 deg latitude ≈ 111 km => ±25 km ≈ ±0.2252°
// 1 deg longitude at 13.34°N ≈ 108 km => ±25 km ≈ ±0.2315°
export const TUMAKURU_BOUNDS = [
  [13.3409 - 0.2252, 77.101 - 0.2315],
  [13.3409 + 0.2252, 77.101 + 0.2315],
];

export const DEMO_ACCOUNTS = {
  citizen: {
    role: 'citizen',
    email: 'user@wildline.demo',
    password: 'wild123',
    label: 'Citizen / Reporter',
    org: 'Tumakuru South Resident',
  },
  rescuer: {
    role: 'rescuer',
    email: 'rescuer@wildline.demo',
    password: 'rescue123',
    label: 'Rescuer / Responder',
    org: 'WARCO Tumakuru',
  },
};

export const LOCALITIES = [
  { name: 'Tumakuru City', lat: 13.3409, lng: 77.101 },
  { name: 'Kyathasandra', lat: 13.3204, lng: 77.1528 },
  { name: 'Devarayanadurga Road', lat: 13.3742, lng: 77.2135 },
  { name: 'SS Puram', lat: 13.3324, lng: 77.1157 },
  { name: 'Gubbi Gate', lat: 13.3372, lng: 77.0815 },
  { name: 'Siddaganga Extension', lat: 13.3268, lng: 77.1312 },
  { name: 'Batawadi', lat: 13.3249, lng: 77.1204 },
  { name: 'Urdigere', lat: 13.2856, lng: 77.2291 },
  { name: 'Kora', lat: 13.4384, lng: 77.0432 },
  { name: 'Hirehalli', lat: 13.2981, lng: 77.1765 },
];

export const CONDITIONS = [
  { id: 'Injured', label: 'Injured', boost: 15, desc: 'Visible wound, wing/limb droop, or stunned' },
  { id: 'Trapped', label: 'Trapped', boost: 15, desc: 'Stuck in net, drain, well, fence, or attic' },
  { id: 'Inside Home', label: 'Inside Home', boost: 10, desc: 'In room, roof, compound, or vehicle' },
  { id: 'Roadside', label: 'Roadside', boost: 5, desc: 'Traffic risk, divider, or open drain' },
  { id: 'Human Conflict', label: 'Human Conflict', boost: 20, desc: 'Crowd gathering, pet/livestock threat' },
];

export const VISUAL_CLUES = [
  'Bands',
  'Hood',
  'Solid Green',
  'Large Raptor',
  'Owl',
  'Injured',
];

export const UNIDENTIFIED_BASE_SCORES = {
  Snakes: 88,
  Birds: 60,
  Mammals: 72,
};

export const RESCUE_ORGS = {
  Snakes: {
    name: 'Wildlife Awareness & Reptiles Conservation Org',
    shortName: 'WARCO Tumakuru',
    phone: '8217236108',
  },
  Birds: {
    name: 'Avishkar NGO',
    shortName: 'Avishkar NGO',
    phone: '9731329762',
  },
  Mammals: {
    name: 'Forest Dept / Emergency (112)',
    shortName: 'Forest Dept',
    phone: '112 / 1962',
  },
};
