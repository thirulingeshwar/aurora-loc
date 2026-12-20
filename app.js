// AURORA LOC APP - Component & Office Location Inventory System
// Clean User Database: Ready for real user components, offices, and staff entries

const STORAGE_KEY = 'aurora_loc_live_db_v1';
const COMPANY_LOGO_URL = 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQbyntK1DtKHhwrnfrzLvxdVPPO2jw_5-7yUwkLDhT1Og&s=10';
const DEFAULT_COMP_IMG = 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&auto=format&fit=crop&q=80';
let currentStaffAskItems = [];

// =========================================================
// SMART AUTOMATIC COMPONENT IMAGE FINDER & DATE FORMATTER
// =========================================================

function formatDateTime(isoString) {
  if (!isoString) return 'Recently';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return 'Recently';
    return d.toLocaleString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  } catch (e) {
    return 'Recently';
  }
}

function generateComponentChipSvg(name, code) {
  const safeCode = (code || 'PART').replace(/[<>&"']/g, '').substring(0, 14).toUpperCase();
  const safeName = (name || 'Hardware').replace(/[<>&"']/g, '').substring(0, 16);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">
    <rect width="200" height="200" rx="18" fill="#0f172a"/>
    <path d="M20 50h30v30M180 50h-30v30M20 150h30v-30M180 150h-30v-30" stroke="#0ea5e9" stroke-width="2.5" fill="none" opacity="0.6"/>
    <circle cx="100" cy="100" r="75" fill="#1e293b" stroke="#334155" stroke-width="2"/>
    <rect x="45" y="45" width="110" height="110" rx="12" fill="#020617" stroke="#38bdf8" stroke-width="2"/>
    <circle cx="60" cy="60" r="3.5" fill="#38bdf8"/>
    <text x="100" y="93" fill="#38bdf8" font-family="monospace, monospace" font-size="12" font-weight="bold" text-anchor="middle">${safeCode}</text>
    <text x="100" y="113" fill="#cbd5e1" font-family="system-ui, -apple-system, sans-serif" font-size="10" font-weight="600" text-anchor="middle">${safeName}</text>
    <text x="100" y="133" fill="#10b981" font-family="system-ui, -apple-system, sans-serif" font-size="8" font-weight="bold" text-anchor="middle">AURORA HARDWARE</text>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

const AUTO_COMPONENT_PATTERNS = [
  // Microcontrollers & Dev Boards
  { regex: /esp32|esp-32/i, label: 'ESP32 Wi-Fi + BT Dual-Core SoC', img: 'https://images.unsplash.com/photo-1553406830-ef2513450d76?w=400&auto=format&fit=crop&q=80' },
  { regex: /esp8266|nodemcu/i, label: 'NodeMCU / ESP8266 IoT Board', img: 'https://images.unsplash.com/photo-1555680202-c86f0e12f086?w=400&auto=format&fit=crop&q=80' },
  { regex: /arduino|uno|mega|nano|atmega/i, label: 'Arduino Development Board', img: 'https://images.unsplash.com/photo-1608564697071-ddf911d81370?w=400&auto=format&fit=crop&q=80' },
  { regex: /raspberry|rpi|pico|pi\s*4|pi\s*5/i, label: 'Raspberry Pi Single-Board Computer', img: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400&auto=format&fit=crop&q=80' },
  { regex: /stm32|nucleo|cortex|arm/i, label: 'STM32 ARM Cortex-M Board', img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&auto=format&fit=crop&q=80' },

  // Displays
  { regex: /oled|ssd1306|0\.96/i, label: 'OLED I2C Graphic Display', img: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&auto=format&fit=crop&q=80' },
  { regex: /lcd|16x2|20x4|liquid\s*crystal/i, label: 'HD44780 Alphanumeric LCD', img: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&auto=format&fit=crop&q=80' },
  { regex: /tft|touch\s*screen|nextion/i, label: 'Color TFT Touchscreen Display', img: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&auto=format&fit=crop&q=80' },
  { regex: /7\s*segment|seven\s*segment|matrix/i, label: '7-Segment / LED Matrix Display', img: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400&auto=format&fit=crop&q=80' },
  { regex: /display|screen/i, label: 'Electronic Display Panel', img: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&auto=format&fit=crop&q=80' },

  // Sensors
  { regex: /ultrasonic|hc-?sr04|sonar/i, label: 'Ultrasonic Distance Sensor (HC-SR04)', img: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=400&auto=format&fit=crop&q=80' },
  { regex: /dht11|dht22|dht|temperature|temp|thermistor|lm35/i, label: 'Temperature & Humidity Sensor', img: 'https://images.unsplash.com/photo-1584281722572-841f3914a2ff?w=400&auto=format&fit=crop&q=80' },
  { regex: /pir|motion|hc-?sr501|radar/i, label: 'PIR Motion Detector Sensor', img: 'https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?w=400&auto=format&fit=crop&q=80' },
  { regex: /gyro|accelerometer|mpu-?6050|imu|adxl/i, label: 'MPU-6050 6-DOF IMU Sensor', img: 'https://images.unsplash.com/photo-1563770660439-4636190af475?w=400&auto=format&fit=crop&q=80' },
  { regex: /gas|smoke|mq-?2|mq-?135|air\s*quality/i, label: 'MQ Gas & Smoke Sensor', img: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&auto=format&fit=crop&q=80' },
  { regex: /ldr|light\s*sensor|photocell/i, label: 'Light Dependent Resistor (LDR)', img: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=400&auto=format&fit=crop&q=80' },
  { regex: /rfid|rc522|nfc/i, label: 'RFID / NFC Proximity Reader', img: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400&auto=format&fit=crop&q=80' },
  { regex: /sound|microphone|mic|decibel/i, label: 'Sound Detection Sensor', img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&auto=format&fit=crop&q=80' },
  { regex: /sensor/i, label: 'Precision Sensor Module', img: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=400&auto=format&fit=crop&q=80' },

  // Actuators & Motors
  { regex: /servo|sg90|mg996/i, label: 'Micro Servo Motor Module', img: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=400&auto=format&fit=crop&q=80' },
  { regex: /stepper|nema|28byj/i, label: 'High-Torque Stepper Motor', img: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=400&auto=format&fit=crop&q=80' },
  { regex: /dc\s*motor|gear\s*motor|tt\s*motor/i, label: 'DC Geared Motor with Drive Shaft', img: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=400&auto=format&fit=crop&q=80' },
  { regex: /relay|relay\s*module/i, label: '5V Optocoupler Relay Module', img: 'https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?w=400&auto=format&fit=crop&q=80' },
  { regex: /motor|actuator|solenoid/i, label: 'Electric Actuator / Motor Unit', img: 'https://images.unsplash.com/photo-1581092335397-9583fe92d232?w=400&auto=format&fit=crop&q=80' },

  // Power & Batteries
  { regex: /18650|battery|lipo|lithium|cell/i, label: 'Rechargeable Lithium-Ion Cell', img: 'https://images.unsplash.com/photo-1619725002198-6a689b72f41d?w=400&auto=format&fit=crop&q=80' },
  { regex: /tp4056|charger|bms/i, label: 'TP4056 Li-Ion Charging Board', img: 'https://images.unsplash.com/photo-1592659762303-90081d34b277?w=400&auto=format&fit=crop&q=80' },
  { regex: /power\s*supply|smps|adapter|12v|5v/i, label: 'Regulated DC Power Supply', img: 'https://images.unsplash.com/photo-1592659762303-90081d34b277?w=400&auto=format&fit=crop&q=80' },
  { regex: /buck|boost|lm2596|7805|ams1117|regulator/i, label: 'DC-DC Step-Down / Regulator', img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&auto=format&fit=crop&q=80' },

  // Passives & ICs
  { regex: /resistor/i, label: 'Metal Film Precision Resistors', img: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=400&auto=format&fit=crop&q=80' },
  { regex: /capacitor/i, label: 'Electrolytic / Ceramic Capacitors', img: 'https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?w=400&auto=format&fit=crop&q=80' },
  { regex: /led|rgb|neopixel|ws2812/i, label: 'Addressable RGB LED Module', img: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=400&auto=format&fit=crop&q=80' },
  { regex: /diode|rectifier|zener/i, label: 'Semiconductor Diodes Pack', img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&auto=format&fit=crop&q=80' },
  { regex: /transistor|mosfet|bjt/i, label: 'Power MOSFET / Transistor Switch', img: 'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=400&auto=format&fit=crop&q=80' },
  { regex: /ic|chip|processor|microchip|timer/i, label: 'Integrated Circuit DIP/SOIC', img: 'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=400&auto=format&fit=crop&q=80' },

  // Prototyping
  { regex: /breadboard|perfboard|pcb/i, label: 'Solderless Prototyping Breadboard', img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&auto=format&fit=crop&q=80' },
  { regex: /jumper|wire|cable|connector|dupont/i, label: 'Dupont Jumper Wire Harness', img: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&auto=format&fit=crop&q=80' },
  { regex: /solder|soldering/i, label: 'Soldering Workstation & Accessories', img: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=400&auto=format&fit=crop&q=80' },
  { regex: /multimeter|tester/i, label: 'Digital Multimeter Instrument', img: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=400&auto=format&fit=crop&q=80' },

  // Computers & IT
  { regex: /cpu|intel|amd|ryzen|core\s*i/i, label: 'High-Performance CPU Processor', img: 'https://images.unsplash.com/photo-1591488320449-011701bb6704?w=400&auto=format&fit=crop&q=80' },
  { regex: /gpu|graphics|rtx|gtx|nvidia/i, label: 'Dedicated Graphics Processing Unit', img: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=400&auto=format&fit=crop&q=80' },
  { regex: /ram|ddr|memory/i, label: 'High-Speed DDR RAM Module', img: 'https://images.unsplash.com/photo-1562976540-1502c2145186?w=400&auto=format&fit=crop&q=80' },
  { regex: /ssd|nvme|m\.2/i, label: 'NVMe Solid-State Drive', img: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=400&auto=format&fit=crop&q=80' },
  { regex: /hard\s*disk|hdd|drive/i, label: 'Magnetic Hard Disk Storage', img: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=400&auto=format&fit=crop&q=80' },
  { regex: /motherboard|mainboard/i, label: 'Computer Motherboard / System Board', img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=400&auto=format&fit=crop&q=80' },
  { regex: /monitor|screen/i, label: 'Ultra-Clear Display Monitor', img: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&auto=format&fit=crop&q=80' },
  { regex: /keyboard/i, label: 'Computer Input Keyboard', img: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&auto=format&fit=crop&q=80' },
  { regex: /mouse/i, label: 'Optical Precision Mouse', img: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=400&auto=format&fit=crop&q=80' },
  { regex: /laptop|notebook/i, label: 'Business Laptop Computer', img: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&auto=format&fit=crop&q=80' },
  { regex: /router|switch|wifi/i, label: 'Gigabit Network Router / Switch', img: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=400&auto=format&fit=crop&q=80' },
  { regex: /camera|webcam/i, label: 'HD Video Conference Camera', img: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&auto=format&fit=crop&q=80' },
  { regex: /headphone|headset|earphone/i, label: 'Stereo Audio Headset', img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&auto=format&fit=crop&q=80' },
  { regex: /printer|3d\s*printer/i, label: 'High-Precision 3D Printer / Device', img: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=400&auto=format&fit=crop&q=80' }
];

function findAutoComponentImageDetails(name, code, category) {
  const query = `${name || ''} ${code || ''} ${category || ''}`.trim().toLowerCase();
  
  if (!query) {
    return {
      url: DEFAULT_COMP_IMG,
      matchLabel: 'General Component Photo'
    };
  }

  for (const item of AUTO_COMPONENT_PATTERNS) {
    if (item.regex.test(query)) {
      return {
        url: item.img,
        matchLabel: item.label
      };
    }
  }

  // Fallback: Generate bespoke circuit chip SVG badge with code & name
  return {
    url: generateComponentChipSvg(name, code),
    matchLabel: `Custom Silicon Chip Badge (${code || name || 'Part'})`
  };
}

function findAutoComponentImage(name, code, category) {
  return findAutoComponentImageDetails(name, code, category).url;
}

function updateAutoComponentImagePreview() {
  const name = document.getElementById('new-comp-name')?.value.trim() || '';
  const code = document.getElementById('new-comp-code')?.value.trim() || '';
  const cat = document.getElementById('new-comp-cat')?.value.trim() || '';
  const previewImg = document.getElementById('new-comp-auto-img-preview');
  const previewLabel = document.getElementById('new-comp-auto-img-label');
  
  if (!previewImg) return;

  const result = findAutoComponentImageDetails(name, code, cat);
  previewImg.src = result.url;
  if (previewLabel) {
    if (name || code) {
      previewLabel.innerHTML = `<span class="text-blue-600 dark:text-blue-400 font-bold">Auto-Matched: ${result.matchLabel}</span>`;
    } else {
      previewLabel.textContent = 'Type name or code above to auto-match image';
    }
  }
}

// Clean Initial State: Admin user preserved, all inventory and branch lists blank
const INITIAL_DATA = {
  currentUser: {
    username: 'admin',
    name: 'Admin User',
    email: 'admin@aurora.com',
    role: 'Admin'
  },
  offices: [],
  staff: [],
  components: [],
  stocks: {},
  askRequests: [],
  history: []
};

// State
let state = {
  currentUser: null,
  offices: [],
  staff: [],
  components: [],
  stocks: {},
  askRequests: [],
  history: []
};

let selectedOfficeId = null;
let leafletMap = null;
let mapMarkers = {};
let googleMap = null;
let googleMarkers = {};
let currentGoogleInfoWindow = null;
let isGoogleMapsReady = false;
let currentMapMode = 'google'; // 'google' or 'sketch'
let currentView = 'dashboard';

// Initialize
function initApp() {
  loadData();
  setupAuth();
  setupEventListeners();
  renderApp();

  // Initialize MongoDB Atlas connection & cloud sync
  checkMongoConnection();
  syncFromMongoDB(false);

  // If user is already signed in, launch map
  if (state.currentUser) {
    scheduleMapInit();
  }
}

function loadData() {
  try {
    // Purge old demo storage versions from browser cache
    localStorage.removeItem('aurora_loc_app_data_v2');
    localStorage.removeItem('omnistock_multi_branch_data_v1');
    localStorage.removeItem('aurora_loc_user_data_clean_v1');

    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      state = JSON.parse(raw);
    } else {
      state = JSON.parse(JSON.stringify(INITIAL_DATA));
      saveData();
    }

    // Ensure all staff have login credentials and usernames
    if (state && Array.isArray(state.staff) && state.staff.length > 0) {
      let staffUpdated = false;
      state.staff.forEach(s => {
        if (!s.password) {
          s.password = 'staff123';
          staffUpdated = true;
        }
        if (!s.username) {
          s.username = s.email ? s.email.split('@')[0] : s.name.toLowerCase().replace(/\s+/g, '');
          staffUpdated = true;
        }
      });
      if (staffUpdated) {
        saveData();
      }
    }
    if (state && Array.isArray(state.offices) && state.offices.length > 0) {
      let updated = false;
      state.offices.forEach(office => {
        if (office.googleMapsUrl) {
          const directCoords = extractCoordinatesFromGoogleUrl(office.googleMapsUrl);
          if (directCoords && isValidLatLng(directCoords.lat, directCoords.lng)) {
            if (Math.abs(office.lat - directCoords.lat) > 0.0001 || Math.abs(office.lng - directCoords.lng) > 0.0001) {
              console.log(`Auto-corrected GPS for ${office.name}: (${office.lat}, ${office.lng}) -> (${directCoords.lat}, ${directCoords.lng})`);
              office.lat = directCoords.lat;
              office.lng = directCoords.lng;
              updated = true;
            }
          }
        }
      });
      if (updated) {
        saveData();
      }
    }

    // Ensure all components have buy date/time and auto-matched images
    if (state && Array.isArray(state.components) && state.components.length > 0) {
      let compsUpdated = false;
      state.components.forEach(c => {
        if (!c.createdAt) {
          c.createdAt = new Date().toISOString();
          compsUpdated = true;
        }
        if (!c.image || c.image === DEFAULT_COMP_IMG) {
          c.image = findAutoComponentImage(c.name, c.code, c.category);
          compsUpdated = true;
        }
      });
      if (compsUpdated) {
        saveData();
      }
    }
  } catch (e) {
    console.error('Storage error:', e);
    state = JSON.parse(JSON.stringify(INITIAL_DATA));
  }
}

function saveData(skipCloudSync = false) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Save error:', e);
  }
  if (!skipCloudSync) {
    queueMongoSync();
  }
}

// Authentication & Role Management
function setupAuth() {
  const loginOverlay = document.getElementById('login-overlay');
  const loggedInContainer = document.getElementById('logged-in-container');
  const adminHeader = document.getElementById('admin-header');
  const staffHeader = document.getElementById('staff-header');
  const adminDashboardView = document.getElementById('admin-dashboard-view');
  const staffPortalView = document.getElementById('staff-portal-view');
  const adminEmailDisplay = document.getElementById('admin-email-display');

  if (state.currentUser) {
    if (loginOverlay) {
      loginOverlay.classList.add('hidden');
      loginOverlay.classList.remove('flex');
      loginOverlay.style.setProperty('display', 'none', 'important');
    }
    if (loggedInContainer) {
      loggedInContainer.classList.remove('hidden');
      loggedInContainer.classList.add('flex');
      loggedInContainer.style.setProperty('display', 'flex', 'important');
    }

    if (state.currentUser.role === 'Staff') {
      // Show Staff Portal only
      if (adminHeader) adminHeader.classList.add('hidden');
      if (adminDashboardView) adminDashboardView.classList.add('hidden');
      if (staffHeader) staffHeader.classList.remove('hidden');
      if (staffPortalView) staffPortalView.classList.remove('hidden');
    } else {
      // Show Full Admin Dashboard
      if (staffHeader) staffHeader.classList.add('hidden');
      if (staffPortalView) staffPortalView.classList.add('hidden');
      if (adminHeader) adminHeader.classList.remove('hidden');
      if (adminDashboardView) adminDashboardView.classList.remove('hidden');

      if (adminEmailDisplay && state.currentUser.email) {
        adminEmailDisplay.textContent = state.currentUser.email;
      }
      scheduleMapInit();
    }
  } else {
    if (loginOverlay) {
      loginOverlay.classList.remove('hidden');
      loginOverlay.classList.add('flex');
      loginOverlay.style.setProperty('display', 'flex', 'important');
    }
    if (loggedInContainer) {
      loggedInContainer.classList.add('hidden');
      loggedInContainer.classList.remove('flex');
      loggedInContainer.style.setProperty('display', 'none', 'important');
    }
    renderLoginStaffQuickList();
  }
}

function setLoginRole(role) {
  const adminBtn = document.getElementById('login-role-admin');
  const staffBtn = document.getElementById('login-role-staff');
  const adminHint = document.getElementById('login-hint-admin');
  const staffHint = document.getElementById('login-hint-staff');
  const uInput = document.getElementById('login-username');
  const pInput = document.getElementById('login-password');
  const label = document.getElementById('login-username-label');

  if (role === 'admin') {
    adminBtn?.classList.add('bg-blue-600', 'text-white', 'shadow-sm');
    adminBtn?.classList.remove('text-slate-600', 'dark:text-slate-300', 'hover:bg-slate-200');
    staffBtn?.classList.remove('bg-blue-600', 'text-white', 'shadow-sm');
    staffBtn?.classList.add('text-slate-600', 'dark:text-slate-300', 'hover:bg-slate-200');

    adminHint?.classList.remove('hidden');
    staffHint?.classList.add('hidden');

    if (label) label.textContent = 'USER Name';
    if (uInput) uInput.value = 'admin';
    if (pInput) pInput.value = 'aurora123';
  } else {
    staffBtn?.classList.add('bg-blue-600', 'text-white', 'shadow-sm');
    staffBtn?.classList.remove('text-slate-600', 'dark:text-slate-300', 'hover:bg-slate-200');
    adminBtn?.classList.remove('bg-blue-600', 'text-white', 'shadow-sm');
    adminBtn?.classList.add('text-slate-600', 'dark:text-slate-300', 'hover:bg-slate-200');

    staffHint?.classList.remove('hidden');
    adminHint?.classList.add('hidden');

    if (label) label.textContent = 'Staff USER Name / Email';
    if (state.staff && state.staff.length > 0) {
      const first = state.staff[0];
      if (uInput) uInput.value = first.email || first.username || first.name;
      if (pInput) pInput.value = first.password || 'staff123';
    } else {
      if (uInput) uInput.value = 'staff@aurora.com';
      if (pInput) pInput.value = 'staff123';
    }
    renderLoginStaffQuickList();
  }
  if (window.lucide) lucide.createIcons();
}

function renderLoginStaffQuickList() {
  const container = document.getElementById('login-staff-quick-list');
  if (!container) return;

  if (!state.staff || state.staff.length === 0) {
    container.innerHTML = `
      <span class="text-slate-400 italic">No staff accounts created yet. Admin can add staff under <em>Admin Suite &rarr; + Staff</em> or when adding Office Pins.</span>
    `;
    return;
  }

  container.innerHTML = `
    <span class="text-emerald-700 dark:text-emerald-300 font-bold block mb-1">Click to auto-fill active staff login:</span>
    <div class="flex flex-wrap gap-1.5">
      ${state.staff.map(s => {
        const off = state.offices.find(o => o.id === s.officeId);
        const u = s.email || s.username || s.name;
        const p = s.password || 'staff123';
        return `
          <button 
            type="button" 
            onclick="setStaffCredentials('${escapeHtml(u)}', '${escapeHtml(p)}')" 
            class="px-2.5 py-1 bg-white dark:bg-slate-800 hover:bg-emerald-100 dark:hover:bg-emerald-950 text-slate-800 dark:text-slate-200 border border-emerald-300 dark:border-emerald-800 rounded-lg text-[10px] font-bold shadow-sm transition cursor-pointer"
          >
            👤 ${escapeHtml(s.name)} ${off ? `(${escapeHtml(off.name)})` : ''}
          </button>
        `;
      }).join('')}
    </div>
  `;
}

function setStaffCredentials(u, p) {
  const uInput = document.getElementById('login-username');
  const pInput = document.getElementById('login-password');
  if (uInput) uInput.value = u;
  if (pInput) pInput.value = p;
}

function fillLoginAndSwitch(u, p) {
  closeModal('modal-new');
  closeModal('modal-staff');
  handleLogout(true);
  setTimeout(() => {
    setLoginRole('staff');
    setStaffCredentials(u, p);
    handleLogin();
  }, 120);
}

function handleLogin(e) {
  if (e && e.preventDefault) {
    e.preventDefault();
  }

  const usernameInput = document.getElementById('login-username');
  const passwordInput = document.getElementById('login-password');
  const username = usernameInput ? usernameInput.value.trim() : '';
  const password = passwordInput ? passwordInput.value.trim() : '';

  if (!username || !password) {
    alert('Please enter your USER Name and Password.');
    return false;
  }

  const uLower = username.toLowerCase();

  // 1. Check Admin Credentials
  if (uLower === 'admin' && (password === 'aurora123' || password === 'admin' || password === 'admin123')) {
    state.currentUser = {
      username: 'admin',
      name: 'Admin User',
      email: 'admin@aurora.com',
      role: 'Admin'
    };
    saveData();
    setupAuth();
    renderApp();
    showToast('Welcome back, Admin!', 'success');
    return false;
  }

  // 2. Check Staff Credentials (Given by Admin)
  const matchedStaff = state.staff.find(s => {
    const sEmail = (s.email || '').toLowerCase();
    const sUser = (s.username || '').toLowerCase();
    const sName = (s.name || '').toLowerCase();
    const sPhone = (s.phone || '').replace(/\D/g, '');
    const cleanU = username.replace(/\D/g, '');
    return sEmail === uLower || sUser === uLower || sName === uLower || (cleanU && sPhone === cleanU);
  });

  if (matchedStaff) {
    const validPw = matchedStaff.password || 'staff123';
    if (password === validPw || password === 'staff123') {
      const staffOffice = state.offices.find(o => o.id === matchedStaff.officeId);
      state.currentUser = {
        role: 'Staff',
        staffId: matchedStaff.id,
        name: matchedStaff.name,
        username: matchedStaff.username || matchedStaff.name,
        email: matchedStaff.email || `${matchedStaff.name.toLowerCase().replace(/\s+/g, '.')}@aurora.com`,
        phone: matchedStaff.phone || '',
        officeId: matchedStaff.officeId || (staffOffice ? staffOffice.id : null),
        officeName: staffOffice ? staffOffice.name : 'Assigned Branch'
      };
      saveData();
      setupAuth();
      renderApp();
      showToast(`Welcome, ${matchedStaff.name} (${staffOffice ? staffOffice.name : 'Staff Portal'})!`, 'success');
      return false;
    } else {
      alert(`Incorrect password for staff account "${matchedStaff.name}". Please enter the password given by Admin.`);
      return false;
    }
  }

  // 3. Unrecognized Credentials
  alert(
    `Account "${username}" not found.\n\n` +
    `• Admin Login: Username "admin" / Password "aurora123"\n` +
    `• Staff Login: Use the username/email and password given by Admin (default: staff123)`
  );
  return false;
}

function handleLogout(skipConfirm = false) {
  if (skipConfirm || confirm('Are you sure you want to sign out?')) {
    state.currentUser = null;
    saveData();
    setupAuth();
    setLoginRole('admin');
  }
}

window.setupAuth = setupAuth;
window.setLoginRole = setLoginRole;
window.setStaffCredentials = setStaffCredentials;
window.fillLoginAndSwitch = fillLoginAndSwitch;
window.handleLogin = handleLogin;
window.handleLogout = handleLogout;

// -------------------------------------------------------------
// MAP ENGINE (Google Maps with User API Key + Leaflet & Blueprint Fallbacks)
// -------------------------------------------------------------

function scheduleMapInit() {
  setTimeout(() => {
    if (typeof google !== 'undefined' && google.maps) {
      initGoogleMap();
    } else {
      initMap();
    }
    renderSketchMap();
  }, 120);

  setTimeout(() => {
    if (leafletMap) leafletMap.invalidateSize();
    if (googleMap) google.maps.event.trigger(googleMap, 'resize');
  }, 400);
}

// Google Maps Implementation
function initGoogleMap() {
  const mapElement = document.getElementById('office-location-map');
  if (!mapElement || typeof google === 'undefined' || !google.maps) {
    console.warn('Google Maps API script is not ready yet. Using Leaflet / Blueprint fallback.');
    initMap();
    return;
  }

  isGoogleMapsReady = true;

  if (mapElement.offsetHeight === 0) {
    mapElement.style.minHeight = '480px';
  }

  try {
    if (!googleMap) {
      googleMap = new google.maps.Map(mapElement, {
        center: { lat: 12.8, lng: 78.3 },
        zoom: 6,
        mapTypeId: 'roadmap',
        mapTypeControl: true,
        streetViewControl: false,
        fullscreenControl: true,
        zoomControl: true
      });
    }

    renderGoogleMarkers();
  } catch (err) {
    console.error('Google Maps init error:', err);
    fallbackToLeafletOrSketch();
  }
}

window.initGoogleMap = initGoogleMap;

function renderGoogleMarkers() {
  if (!googleMap || typeof google === 'undefined' || !google.maps) return;

  // Clear existing markers
  Object.values(googleMarkers).forEach(item => {
    if (item && item.marker) item.marker.setMap(null);
  });
  googleMarkers = {};

  state.offices.forEach(office => {
    const isSelected = office.id === selectedOfficeId;

    const marker = new google.maps.Marker({
      position: { lat: office.lat, lng: office.lng },
      map: googleMap,
      title: office.name,
      label: {
        text: String(office.number),
        color: '#ffffff',
        fontWeight: 'bold',
        fontSize: '12px'
      },
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        scale: isSelected ? 18 : 14,
        fillColor: isSelected ? '#f59e0b' : '#2563eb',
        fillOpacity: 1,
        strokeWeight: 2.5,
        strokeColor: '#ffffff'
      }
    });

    const totalStock = getOfficeTotalStock(office.id);
    const staff = getOfficeStaff(office.id);
    const staffPhone = (staff && staff.phone) || office.staffPhone || '';
    const staffEmail = (staff && staff.email) || office.staffEmail || '';

    const infoWindow = new google.maps.InfoWindow({
      content: `
        <div style="padding: 6px; font-family: sans-serif; font-size: 12px; color: #1e293b; min-width: 190px;">
          <div style="font-weight: 800; font-size: 13px; color: #1d4ed8; margin-bottom: 4px; display: flex; align-items: center; justify-content: space-between;">
            <span>Pin #${office.number}: ${escapeHtml(office.name)}</span>
          </div>
          <div style="margin-bottom: 2px;"><strong>Staff:</strong> ${escapeHtml(staff ? staff.name : (office.staffName || 'Staff'))}</div>
          ${staffPhone ? `<div style="margin-bottom: 2px; color: #475569;">📞 ${escapeHtml(staffPhone)}</div>` : ''}
          ${staffEmail ? `<div style="margin-bottom: 3px; color: #475569;">✉ ${escapeHtml(staffEmail)}</div>` : ''}
          <div style="margin-bottom: 6px;"><strong>Stock:</strong> <span style="font-weight: bold; color: #059669;">${totalStock} units</span></div>
          ${office.googleMapsUrl ? `
            <a href="${escapeHtml(office.googleMapsUrl)}" target="_blank" rel="noopener noreferrer" style="display: block; text-align: center; text-decoration: none; background: #f8fafc; color: #2563eb; border: 1px solid #cbd5e1; padding: 4px 6px; border-radius: 6px; font-weight: bold; font-size: 10px; margin-bottom: 5px;">
              Open in Google Maps ↗
            </a>
          ` : ''}
          <div style="display: flex; gap: 4px;">
            <button onclick="selectOffice('${office.id}')" style="flex: 1; background: #2563eb; color: #ffffff; border: none; padding: 6px 8px; border-radius: 6px; cursor: pointer; font-weight: bold; font-size: 11px;">
              View Components &rarr;
            </button>
            <button onclick="deleteOffice('${office.id}')" style="background: #fee2e2; color: #dc2626; border: 1px solid #fca5a5; padding: 6px 8px; border-radius: 6px; cursor: pointer; font-weight: bold; font-size: 11px;" title="Delete this Office">
              Del
            </button>
          </div>
        </div>
      `
    });

    marker.addListener('click', () => {
      if (currentGoogleInfoWindow) currentGoogleInfoWindow.close();
      infoWindow.open(googleMap, marker);
      currentGoogleInfoWindow = infoWindow;
      selectOffice(office.id);
    });

    googleMarkers[office.id] = { marker, infoWindow };
  });
}

function fallbackToLeafletOrSketch() {
  console.warn('Falling back to OpenStreetMap / Blueprint sketch view.');
  initMap();
}

window.fallbackToLeafletOrSketch = fallbackToLeafletOrSketch;

// Leaflet OpenStreetMap Fallback
function initMap() {
  const mapElement = document.getElementById('office-location-map');
  if (!mapElement) return;

  if (typeof L === 'undefined') {
    setMapMode('sketch');
    return;
  }

  if (mapElement.offsetHeight === 0) {
    mapElement.style.minHeight = '480px';
  }

  try {
    if (!leafletMap) {
      leafletMap = L.map('office-location-map', {
        zoomControl: true,
        scrollWheelZoom: true
      }).setView([12.8, 78.3], 6);

      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 18,
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(leafletMap);

      renderMapMarkers();
    } else {
      leafletMap.invalidateSize();
      renderMapMarkers();
    }
  } catch (err) {
    console.error('Leaflet initialization exception:', err);
    setMapMode('sketch');
  }
}

function renderMapMarkers() {
  if (!leafletMap || typeof L === 'undefined') return;

  Object.values(mapMarkers).forEach(m => leafletMap.removeLayer(m));
  mapMarkers = {};

  state.offices.forEach(office => {
    const isSelected = office.id === selectedOfficeId;

    const customIcon = L.divIcon({
      className: 'custom-map-pin',
      html: `
        <div class="relative group cursor-pointer">
          <div class="w-8 h-8 rounded-full ${isSelected ? 'bg-amber-500 scale-125 ring-4 ring-amber-300' : 'bg-blue-600 ring-2 ring-white'} text-white flex items-center justify-center font-bold text-xs shadow-lg transition-transform duration-200">
            ${office.number}
          </div>
          <div class="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 ${isSelected ? 'bg-amber-500' : 'bg-blue-600'} rotate-45"></div>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 32]
    });

    const marker = L.marker([office.lat, office.lng], { icon: customIcon }).addTo(leafletMap);
    const totalStock = getOfficeTotalStock(office.id);
    const staff = getOfficeStaff(office.id);
    const staffPhone = (staff && staff.phone) || office.staffPhone || '';
    const staffEmail = (staff && staff.email) || office.staffEmail || '';

    marker.bindPopup(`
      <div class="p-1 font-sans text-xs min-w-[190px]">
        <div class="font-bold text-sm text-blue-700 mb-1">Pin #${office.number}: ${escapeHtml(office.name)}</div>
        <p class="text-slate-600 mb-0.5"><strong>Staff:</strong> ${escapeHtml(staff ? staff.name : (office.staffName || 'Staff'))}</p>
        ${staffPhone ? `<p class="text-slate-500 mb-0.5">📞 ${escapeHtml(staffPhone)}</p>` : ''}
        ${staffEmail ? `<p class="text-slate-500 mb-1">✉ ${escapeHtml(staffEmail)}</p>` : ''}
        <p class="text-slate-600 mb-2"><strong>Total Components:</strong> <span class="font-bold text-emerald-600">${totalStock} units</span></p>
        ${office.googleMapsUrl ? `
          <a href="${escapeHtml(office.googleMapsUrl)}" target="_blank" rel="noopener noreferrer" class="w-full block text-center bg-slate-100 dark:bg-slate-800 text-blue-600 border border-slate-300 py-1 px-2 rounded mb-1 font-bold text-[10px] hover:bg-slate-200">
            Open in Google Maps ↗
          </a>
        ` : ''}
        <div class="flex gap-1">
          <button onclick="selectOffice('${office.id}')" class="flex-1 bg-blue-600 text-white font-semibold py-1 px-2 rounded text-center block hover:bg-blue-700">
            View Components &rarr;
          </button>
          <button onclick="deleteOffice('${office.id}')" class="bg-red-50 text-red-600 border border-red-200 py-1 px-2 rounded font-bold text-[11px] hover:bg-red-100" title="Delete this Office">
            Del
          </button>
        </div>
      </div>
    `);

    marker.on('click', () => {
      selectOffice(office.id);
    });

    mapMarkers[office.id] = marker;
  });
}

// -------------------------------------------------------------
// BLUEPRINT SKETCH MAP (Interactive Vector Map Matching User's Drawing)
// -------------------------------------------------------------
function renderSketchMap() {
  const container = document.getElementById('office-sketch-map');
  if (!container) return;

  // Approximate relative coordinates for peninsular South India (matching user's drawing)
  const cityPositions = {
    'Chennai': { x: 330, y: 155 },
    'Bengaluru': { x: 235, y: 165 },
    'Coimbatore': { x: 195, y: 245 },
    'Hyderabad': { x: 275, y: 65 },
    'Kochi': { x: 160, y: 290 },
    'Madurai': { x: 225, y: 285 },
    'Salem': { x: 235, y: 215 },
    'Tiruchirappalli': { x: 260, y: 240 },
    'Tirunelveli': { x: 215, y: 325 }
  };

  let pinsSvg = '';
  let linesSvg = '';
  let emptyMsgSvg = '';

  if (state.offices.length === 0) {
    emptyMsgSvg = `
      <rect x="70" y="170" width="320" height="54" rx="10" fill="rgba(15, 23, 42, 0.9)" stroke="rgba(56, 189, 248, 0.5)" stroke-width="1.5" />
      <text x="230" y="193" text-anchor="middle" fill="#ffffff" font-size="12" font-weight="bold" font-family="sans-serif">No Branch Office Pins Plotted Yet</text>
      <text x="230" y="210" text-anchor="middle" fill="#93c5fd" font-size="10" font-family="sans-serif">Tap "New" &rarr; "Office / Map Pin" to add your first branch</text>
    `;
  } else {
    // Connecting lines between plotted offices
    linesSvg += `
      <path d="M 275 65 L 235 165 L 330 155 L 235 165 L 195 245 L 160 290" 
            stroke="rgba(59, 130, 246, 0.4)" stroke-dasharray="4,4" stroke-width="2" fill="none" />
    `;
  }

  state.offices.forEach((office, idx) => {
    let pos = cityPositions[office.city];
    if (!pos) {
      // Dynamic fallback placement based on lat/lng
      pos = {
        x: Math.min(380, Math.max(80, (office.lng - 74) * 50 + 100)),
        y: Math.min(380, Math.max(40, (19 - office.lat) * 35 + 40))
      };
    }

    const isSelected = office.id === selectedOfficeId;
    const total = getOfficeTotalStock(office.id);

    pinsSvg += `
      <g onclick="selectOffice('${office.id}')" class="cursor-pointer group" transform="translate(${pos.x}, ${pos.y})">
        <!-- Glow ring if selected -->
        ${isSelected ? '<circle r="22" fill="rgba(245, 158, 11, 0.25)" class="animate-ping" />' : ''}
        
        <!-- Pin Base Circle -->
        <circle r="16" fill="${isSelected ? '#f59e0b' : '#2563eb'}" stroke="#ffffff" stroke-width="2.5" class="shadow-lg transition-transform group-hover:scale-125" />
        
        <!-- Pin Number text -->
        <text y="4" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="900" font-family="sans-serif">${office.number}</text>
        
        <!-- Pin Label Box -->
        <rect x="22" y="-12" width="110" height="24" rx="6" fill="rgba(15, 23, 42, 0.85)" stroke="rgba(255,255,255,0.2)" />
        <text x="28" y="0" fill="#ffffff" font-size="10" font-weight="bold" font-family="sans-serif">${escapeHtml(office.city)}</text>
        <text x="28" y="9" fill="#93c5fd" font-size="8" font-family="sans-serif">${total} units</text>
      </g>
    `;
  });

  container.innerHTML = `
    <div class="relative w-full h-full flex flex-col items-center justify-center p-4">
      
      <!-- SVG Canvas representing South India Peninsula matching drawing -->
      <svg viewBox="0 0 460 400" class="w-full h-full max-h-[500px] select-none filter drop-shadow-xl">
        <!-- Grid Blueprint Lines -->
        <defs>
          <pattern id="grid" width="25" height="25" patternUnits="userSpaceOnUse">
            <path d="M 25 0 L 0 0 0 25" fill="none" stroke="rgba(255, 255, 255, 0.05)" stroke-width="1" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />

        <!-- South India Peninsula Coastline Outline (drawn from user's blueprint sketch) -->
        <path d="M 70 30 
                 Q 120 70 140 120 
                 Q 160 210 155 290 
                 Q 180 340 215 375
                 Q 250 340 320 230
                 Q 360 170 340 120
                 Q 320 70 390 30" 
              fill="rgba(30, 41, 59, 0.6)" 
              stroke="#38bdf8" 
              stroke-width="3" 
              stroke-dasharray="6,4" />

        <!-- Water Labels -->
        <text x="40" y="240" fill="rgba(255,255,255,0.25)" font-size="11" font-weight="bold" letter-spacing="2">ARABIAN SEA</text>
        <text x="310" y="270" fill="rgba(255,255,255,0.25)" font-size="11" font-weight="bold" letter-spacing="2">BAY OF BENGAL</text>
        <text x="175" y="395" fill="rgba(255,255,255,0.25)" font-size="10" font-weight="bold" letter-spacing="1">INDIAN OCEAN</text>

        <!-- Inter-office route links -->
        ${linesSvg}

        <!-- Numbered Office Pins -->
        ${pinsSvg}

        <!-- Empty State Message if 0 offices -->
        ${emptyMsgSvg}
      </svg>

      <div class="absolute bottom-3 left-4 text-[11px] text-slate-400 bg-slate-900/80 backdrop-blur px-3 py-1.5 rounded-lg border border-slate-700 flex items-center gap-2">
        <span class="w-2 h-2 rounded-full ${state.offices.length === 0 ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'}"></span>
        <span>${state.offices.length === 0 ? 'Clean Database • Tap "New" on the left menu to add Offices & Components' : 'Interactive Blueprint View • Tap any pin to view components'}</span>
      </div>
    </div>
  `;
}

// Map Mode Switcher (Google Maps vs Blueprint Sketch)
function setMapMode(mode) {
  currentMapMode = mode;
  const osmDiv = document.getElementById('office-location-map');
  const sketchDiv = document.getElementById('office-sketch-map');
  const btnOsm = document.getElementById('map-mode-osm');
  const btnSketch = document.getElementById('map-mode-sketch');

  if (mode === 'google') {
    if (osmDiv) osmDiv.classList.remove('hidden');
    if (sketchDiv) sketchDiv.classList.add('hidden');
    if (btnOsm) {
      btnOsm.classList.add('bg-blue-600', 'text-white');
      btnOsm.classList.remove('text-slate-600', 'hover:bg-slate-100', 'dark:text-slate-300');
    }
    if (btnSketch) {
      btnSketch.classList.remove('bg-blue-600', 'text-white');
      btnSketch.classList.add('text-slate-600', 'hover:bg-slate-100', 'dark:text-slate-300');
    }
    setTimeout(() => {
      if (typeof google !== 'undefined' && google.maps) {
        initGoogleMap();
        if (googleMap) {
          google.maps.event.trigger(googleMap, 'resize');
          const off = state.offices.find(o => o.id === selectedOfficeId);
          if (off) googleMap.panTo({ lat: off.lat, lng: off.lng });
        }
      } else {
        initMap();
        if (leafletMap) leafletMap.invalidateSize();
      }
    }, 150);
  } else {
    if (osmDiv) osmDiv.classList.add('hidden');
    if (sketchDiv) sketchDiv.classList.remove('hidden');
    if (btnSketch) {
      btnSketch.classList.add('bg-blue-600', 'text-white');
      btnSketch.classList.remove('text-slate-600', 'hover:bg-slate-100', 'dark:text-slate-300');
    }
    if (btnOsm) {
      btnOsm.classList.remove('bg-blue-600', 'text-white');
      btnOsm.classList.add('text-slate-600', 'hover:bg-slate-100', 'dark:text-slate-300');
    }
    renderSketchMap();
  }
}

function selectOffice(officeId) {
  selectedOfficeId = officeId;
  renderApp();

  const office = state.offices.find(o => o.id === officeId);
  if (office) {
    if (googleMap && currentMapMode === 'google') {
      googleMap.panTo({ lat: office.lat, lng: office.lng });
      if (typeof googleMap.getZoom === 'function' && googleMap.getZoom() < 14) {
        googleMap.setZoom(15);
      }
      if (googleMarkers[officeId]) {
        if (currentGoogleInfoWindow) currentGoogleInfoWindow.close();
        googleMarkers[officeId].infoWindow.open(googleMap, googleMarkers[officeId].marker);
        currentGoogleInfoWindow = googleMarkers[officeId].infoWindow;
      }
    } else if (leafletMap) {
      leafletMap.setView([office.lat, office.lng], 15, { animate: true });
      if (mapMarkers[officeId]) {
        mapMarkers[officeId].openPopup();
      }
    }
  }

  renderGoogleMarkers();
  renderMapMarkers();
  renderSketchMap();
}

// Office & Component Deletion
function deleteOffice(officeId) {
  const office = state.offices.find(o => o.id === officeId);
  if (!office) return;

  if (confirm(`Are you sure you want to delete "${office.name}" (Pin #${office.number})?\n\nThis will remove its map pin, staff record, and inventory stock.`)) {
    // Remove office
    state.offices = state.offices.filter(o => o.id !== officeId);

    // Re-number remaining offices sequentially
    state.offices.forEach((o, idx) => {
      o.number = idx + 1;
    });

    // Remove staff associated with this office
    state.staff = state.staff.filter(s => s.officeId !== officeId);

    // Remove office from stock matrix
    Object.keys(state.stocks).forEach(cId => {
      if (state.stocks[cId] && state.stocks[cId][officeId] !== undefined) {
        delete state.stocks[cId][officeId];
      }
    });

    // If currently selected office was deleted, switch to the first office or null
    if (selectedOfficeId === officeId) {
      selectedOfficeId = state.offices.length > 0 ? state.offices[0].id : null;
    }

    saveData();
    renderApp();
    renderGoogleMarkers();
    renderMapMarkers();
    renderSketchMap();
    showToast(`Office "${office.name}" deleted successfully.`, 'info');
  }
}

function deleteComponent(componentId) {
  const comp = state.components.find(c => c.id === componentId);
  if (!comp) return;

  if (confirm(`Are you sure you want to delete component "${comp.name}" (${comp.code}) from the entire inventory?`)) {
    state.components = state.components.filter(c => c.id !== componentId);
    if (state.stocks[componentId]) {
      delete state.stocks[componentId];
    }
    saveData();
    renderApp();
    showToast(`Component "${comp.name}" deleted.`, 'info');
  }
}

window.deleteOffice = deleteOffice;
window.deleteComponent = deleteComponent;

// Stock Helpers
function getStock(componentId, officeId) {
  if (!state.stocks[componentId]) return 0;
  return Number(state.stocks[componentId][officeId] || 0);
}

function setStock(componentId, officeId, count) {
  if (!state.stocks[componentId]) {
    state.stocks[componentId] = {};
  }
  state.stocks[componentId][officeId] = Math.max(0, Number(count));
}

function getOfficeTotalStock(officeId) {
  let sum = 0;
  state.components.forEach(c => {
    sum += getStock(c.id, officeId);
  });
  return sum;
}

function getOfficeStaff(officeId) {
  const office = state.offices.find(o => o.id === officeId);
  if (!office) return null;
  return state.staff.find(s => s.id === office.staffId) || null;
}

// Master Render
function renderApp() {
  if (state.currentUser && state.currentUser.role === 'Staff') {
    renderStaffPortal();
  } else {
    renderOfficeList();
    renderPerOfficeComponentList();
    renderAskPanel();
    renderHistoryView();
    renderNewModalDynamicFields();
  }
  updatePendingBadges();
  renderStaffDirectory();
  renderStaffModalList();
  renderLoginStaffQuickList();
  if (window.lucide) lucide.createIcons();
}

// -------------------------------------------------------------
// COMPONENT FOLDER HELPERS (Same Name, Multiple Codes)
// -------------------------------------------------------------

function getFolderSlug(name) {
  return String(name || 'folder')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function toggleCompFolder(folderKey) {
  const body = document.getElementById(`comp-folder-body-${folderKey}`);
  const chevron = document.getElementById(`comp-folder-chevron-${folderKey}`);
  const icon = document.getElementById(`comp-folder-icon-${folderKey}`);
  if (!body) return;

  const isHidden = body.classList.contains('hidden');
  if (isHidden) {
    body.classList.remove('hidden');
    if (chevron) chevron.style.transform = 'rotate(180deg)';
    if (icon) icon.setAttribute('data-lucide', 'folder-open');
  } else {
    body.classList.add('hidden');
    if (chevron) chevron.style.transform = 'rotate(0deg)';
    if (icon) icon.setAttribute('data-lucide', 'folder');
  }
  if (window.lucide) lucide.createIcons();
}

function renderStaffComponentRow(comp, office) {
  const stock = getStock(comp.id, office.id);
  return `
    <div class="staff-comp-row bg-white dark:bg-slate-900 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 rounded-2xl border border-slate-200 dark:border-slate-800 transition shadow-xs p-3.5 flex flex-col md:grid md:grid-cols-12 gap-3 items-center text-xs">
      <!-- 1. Component Name -->
      <div class="col-span-4 min-w-0 w-full pr-1">
        <span class="text-[9px] uppercase font-bold text-slate-400 tracking-wider md:hidden block">Component Name</span>
        <h4 class="font-extrabold text-slate-900 dark:text-white text-xs truncate" title="${escapeHtml(comp.name)}">
          ${escapeHtml(comp.name)}
        </h4>
        <div class="flex items-center gap-1.5 mt-0.5 flex-wrap">
          <span class="text-[10px] text-slate-400">Branch Stock:</span>
          <span class="font-mono font-bold text-[10px] ${stock > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}">
            ${stock} ${comp.unit || 'units'}
          </span>
          <span class="text-[10px] text-slate-300 dark:text-slate-600">•</span>
          <span class="text-[10px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <i data-lucide="clock" class="w-2.5 h-2.5 text-emerald-500"></i>
            Bought: ${formatDateTime(comp.createdAt)}
          </span>
        </div>
      </div>

      <!-- 2. Component Number -->
      <div class="col-span-2 min-w-0 w-full">
        <span class="text-[9px] uppercase font-bold text-slate-400 tracking-wider md:hidden block">Component Number</span>
        <span class="font-mono font-bold text-xs text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/80 px-2 py-0.5 rounded-lg border border-blue-200/80 dark:border-blue-900/60 inline-block">
          ${escapeHtml(comp.code)}
        </span>
      </div>

      <!-- 3. Count Needed -->
      <div class="col-span-2 flex flex-col items-center justify-center w-full">
        <span class="text-[9px] uppercase font-bold text-slate-400 tracking-wider md:hidden block mb-1">Count Needed</span>
        <div class="flex items-center gap-1">
          <button type="button" onclick="adjustCount('staff-row-qty-${comp.id}', -1)" class="w-7 h-7 flex items-center justify-center rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold cursor-pointer transition">-</button>
          <input 
            type="number" 
            min="0" 
            value="0" 
            id="staff-row-qty-${comp.id}" 
            data-component-id="${comp.id}"
            class="staff-row-count-input w-14 p-1.5 text-center font-bold text-xs rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 focus:ring-2 focus:ring-blue-500 font-mono"
            placeholder="0"
          >
          <button type="button" onclick="adjustCount('staff-row-qty-${comp.id}', 1)" class="w-7 h-7 flex items-center justify-center rounded-lg bg-blue-100 hover:bg-blue-200 dark:bg-blue-950 text-blue-700 dark:text-blue-300 font-bold cursor-pointer transition">+</button>
        </div>
      </div>

      <!-- 4. Reason -->
      <div class="col-span-3 min-w-0 w-full">
        <span class="text-[9px] uppercase font-bold text-slate-400 tracking-wider md:hidden block mb-1">Reason</span>
        <input 
          type="text" 
          id="staff-row-reason-${comp.id}" 
          data-component-id="${comp.id}"
          placeholder="Reason for needing component..." 
          class="staff-row-reason-input w-full text-xs p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 focus:bg-white dark:focus:bg-slate-900 focus:ring-2 focus:ring-blue-500"
        >
      </div>

      <!-- 5. Action: Ask Admin -->
      <div class="col-span-1 flex justify-end w-full md:w-auto">
        <button 
          type="button" 
          onclick="staffAskFromRow('${comp.id}')" 
          class="w-full md:w-auto inline-flex items-center justify-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm transition cursor-pointer"
          title="Ask Admin to send this component"
        >
          <i data-lucide="send" class="w-3 h-3"></i>
          <span>Ask</span>
        </button>
      </div>
    </div>
  `;
}

// -------------------------------------------------------------
// DEDICATED STAFF PORTAL IMPLEMENTATION
// ("they only ask and see the compuent list only")
// -------------------------------------------------------------

function renderStaffPortal() {
  if (!state.currentUser || state.currentUser.role !== 'Staff') return;

  const staff = state.staff.find(s => s.id === state.currentUser.staffId) || state.currentUser;
  const office = state.offices.find(o => o.id === staff.officeId) || state.offices[0];

  // Update staff header displays
  const staffNameHeader = document.getElementById('staff-user-name-display');
  const staffOfficeHeader = document.getElementById('staff-user-office-display');
  if (staffNameHeader) staffNameHeader.textContent = staff.name || 'Staff Member';
  if (staffOfficeHeader) staffOfficeHeader.textContent = office ? `${office.name} (Pin #${office.number})` : 'Unassigned Branch';

  // Render Office Banner
  const banner = document.getElementById('staff-office-banner');
  if (banner) {
    if (office) {
      const totalStock = getOfficeTotalStock(office.id);
      banner.innerHTML = `
        <div class="flex items-center gap-4 min-w-0">
          <div class="w-14 h-14 rounded-2xl bg-white dark:bg-slate-800 p-1.5 border border-slate-200 dark:border-slate-700 shadow-sm flex items-center justify-center flex-shrink-0 overflow-hidden">
            <img src="${COMPANY_LOGO_URL}" alt="Company Logo" class="w-full h-full object-contain">
          </div>
          <div class="space-y-1.5 min-w-0">
            <div class="flex items-center gap-2">
            <span class="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
              Pin #${office.number}
            </span>
            <h2 class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white truncate">
              ${escapeHtml(office.name)}
            </h2>
          </div>
          <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
            <span class="flex items-center gap-1 font-medium">
              <i data-lucide="user" class="w-3.5 h-3.5 text-emerald-600"></i>
              ${escapeHtml(staff.name)} (${escapeHtml(staff.role || 'Office Staff')})
            </span>
            ${staff.phone ? `
              <span class="flex items-center gap-1 text-slate-500">
                <i data-lucide="phone" class="w-3.5 h-3.5 text-slate-400"></i>
                ${escapeHtml(staff.phone)}
              </span>
            ` : ''}
            ${staff.email ? `
              <span class="flex items-center gap-1 text-slate-500">
                <i data-lucide="mail" class="w-3.5 h-3.5 text-slate-400"></i>
                ${escapeHtml(staff.email)}
              </span>
            ` : ''}
          </div>
          ${office.googleMapsUrl ? `
            <div class="pt-1">
              <a href="${escapeHtml(office.googleMapsUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline">
                <i data-lucide="map-pin" class="w-3.5 h-3.5 text-red-500"></i>
                <span>Google Maps Location ↗</span>
              </a>
            </div>
          ` : ''}
          </div>
        </div>

        <div class="flex items-center gap-3 flex-shrink-0 self-start sm:self-auto">
          <div class="bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/60 px-4 py-2 rounded-2xl text-center">
            <span class="block text-[10px] uppercase font-bold text-blue-500 tracking-wider">Branch Stock</span>
            <span class="text-lg font-black text-blue-700 dark:text-blue-300 font-mono">${totalStock}</span>
            <span class="block text-[10px] text-slate-400">units</span>
          </div>
          <button onclick="openStaffAskModal()" class="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-bold shadow-lg shadow-blue-600/30 flex items-center gap-2 cursor-pointer transition">
            <i data-lucide="hand" class="w-4 h-4"></i>
            <span>Ask / Request</span>
          </button>
        </div>
      `;
    } else {
      banner.innerHTML = `
        <div class="p-4 bg-amber-50 dark:bg-amber-950/40 rounded-2xl border border-amber-200 text-xs text-amber-800 dark:text-amber-300">
          <strong>Notice:</strong> Your staff account is not assigned to an active branch office yet. Please request your Admin to assign you an office.
        </div>
      `;
    }
  }

  // Render Components List for Staff ("Ask Admin for Components List")
  // Contains: Image, Component Name, Component Number, Office Stock, Count Needed, Reason, Action
  const grid = document.getElementById('staff-components-grid');
  if (grid) {
    if (!office || state.components.length === 0) {
      grid.innerHTML = `
        <div class="text-center py-12 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl p-6">
          <i data-lucide="cpu" class="w-10 h-10 mx-auto mb-2 text-slate-400"></i>
          <p class="text-sm font-bold text-slate-700 dark:text-slate-300">No Components Found</p>
          <p class="text-xs text-slate-400 mt-1">There are no components registered in the system yet. Admin can add components in "New".</p>
        </div>
      `;
    } else {
      grid.innerHTML = `
        <div class="space-y-2.5">
          <!-- Desktop Table Header: Component Name, Component Code, Count Needed, Reason, Action -->
          <div class="hidden md:grid md:grid-cols-12 gap-3 px-4 py-2.5 bg-slate-100/90 dark:bg-slate-800/80 rounded-2xl text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 border border-slate-200/80 dark:border-slate-700/80 items-center">
            <div class="col-span-4">Component Name & Details</div>
            <div class="col-span-2">Component Code</div>
            <div class="col-span-2 text-center">Count Needed</div>
            <div class="col-span-3">Reason</div>
            <div class="col-span-1 text-right">Action</div>
          </div>

          <!-- Component Rows List -->
          <div id="staff-comp-rows-container" class="space-y-2.5">
            ${(() => {
              const staffGroupsMap = new Map();
              state.components.forEach(comp => {
                const rawName = (comp.name || 'Unnamed Component').trim();
                const key = rawName.toLowerCase();
                if (!staffGroupsMap.has(key)) {
                  staffGroupsMap.set(key, { displayName: rawName, items: [] });
                }
                staffGroupsMap.get(key).items.push(comp);
              });

              const parts = [];
              staffGroupsMap.forEach((group) => {
                if (group.items.length > 1) {
                  const folderKey = 'staff_' + getFolderSlug(group.displayName);
                  const codesSummary = group.items.map(c => c.code).join(', ');
                  parts.push(`
                    <div class="staff-comp-entry rounded-2xl border-2 border-amber-300/80 dark:border-amber-700/70 bg-amber-50/20 dark:bg-amber-950/20 overflow-hidden shadow-xs">
                      <div onclick="toggleCompFolder('${folderKey}')" class="cursor-pointer p-3 bg-amber-100/70 dark:bg-amber-950/50 flex items-center justify-between gap-3 select-none hover:bg-amber-100/90 dark:hover:bg-amber-950/70 transition">
                        <div class="flex items-center gap-2.5 min-w-0">
                          <div class="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-700 dark:text-amber-300 flex items-center justify-center font-bold flex-shrink-0">
                            <i id="comp-folder-icon-${folderKey}" data-lucide="folder-open" class="w-4 h-4"></i>
                          </div>
                          <div class="min-w-0">
                            <span class="text-[10px] font-black uppercase text-amber-700 dark:text-amber-300 tracking-wider">Same Name Folder &bull; ${group.items.length} Codes</span>
                            <h4 class="font-extrabold text-xs text-slate-900 dark:text-white truncate">${escapeHtml(group.displayName)}</h4>
                          </div>
                        </div>
                        <div class="flex items-center gap-2 flex-shrink-0">
                          <span class="text-[11px] font-mono font-bold text-slate-500 dark:text-slate-400 hidden sm:inline">${escapeHtml(codesSummary)}</span>
                          <div id="comp-folder-chevron-${folderKey}" class="text-amber-700 dark:text-amber-300 transition-transform" style="transform: rotate(180deg);">
                            <i data-lucide="chevron-down" class="w-4 h-4"></i>
                          </div>
                        </div>
                      </div>
                      <div id="comp-folder-body-${folderKey}" class="p-2 space-y-2 bg-white/60 dark:bg-slate-900/60 border-t border-amber-200/60 dark:border-amber-800/50">
                        ${group.items.map(comp => renderStaffComponentRow(comp, office)).join('')}
                      </div>
                    </div>
                  `);
                } else {
                  parts.push(renderStaffComponentRow(group.items[0], office));
                }
              });
              return parts.join('');
            })()}
          </div>
        </div>
      `;
    }
  }

  // const reqContainer = document.getElementById('staff-requisitions-container');
  if (reqContainer) {
    const myRequests = (state.askRequests || []).filter(r => r.officeId === office?.id || (staff && staff.name && r.staffName === staff.name));
    if (myRequests.length === 0) {
      reqContainer.innerHTML = `
        <div class="text-center py-6 text-slate-400 text-xs">
          <i data-lucide="inbox" class="w-7 h-7 mx-auto mb-1 opacity-40"></i>
          <p class="font-semibold text-slate-600 dark:text-slate-300">No Component Requests Sent Yet</p>
          <p class="text-[11px] text-slate-400 mt-0.5">Enter count needed and reason above and click "Ask Admin" to request components for this branch.</p>
        </div>
      `;
    } else {
      reqContainer.innerHTML = myRequests.map(r => {
        const isSent = r.status === 'Sent by Admin' || r.status === 'Fulfilled';
        const isDeclined = r.status === 'Declined';
        const isPending = !isSent && !isDeclined;

        let badgeHtml = '';
        if (isSent) {
          badgeHtml = `
            <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
              <i data-lucide="check-circle" class="w-3 h-3 text-emerald-600"></i>
              <span>✓ Sent by Admin (Received)</span>
            </span>
          `;
        } else if (isDeclined) {
          badgeHtml = `
            <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 border border-red-200">
              <i data-lucide="x-circle" class="w-3 h-3 text-red-600"></i>
              <span>Declined by Admin</span>
            </span>
          `;
        } else {
          badgeHtml = `
            <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-300 dark:border-amber-700 animate-pulse">
              <i data-lucide="clock" class="w-3 h-3 text-amber-600"></i>
              <span>⏳ Waiting for Admin to Send</span>
            </span>
          `;
        }

        return `
          <div class="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border ${isPending ? 'border-amber-200 dark:border-amber-800/50' : isSent ? 'border-emerald-200 dark:border-emerald-800/50' : 'border-slate-200 dark:border-slate-700'} space-y-3 shadow-sm text-xs">
            <div class="flex items-center justify-between pb-2 border-b border-slate-200/60 dark:border-slate-700/60">
              <div class="text-[11px] text-slate-500">
                Requested on <strong class="text-slate-800 dark:text-slate-200">${new Date(r.date).toLocaleString()}</strong>
              </div>
              <div>${badgeHtml}</div>
            </div>

            <!-- List of Components Asked in this Request (matching prompt: Image, Component Name, Component Number, Count Needed, Reason) -->
            <div class="space-y-1.5">
              ${r.items.map(it => {
                const comp = state.components.find(c => c.id === it.componentId);
                const itemReason = it.reason || r.note || 'None specified';
                return `
                  <div class="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/80 gap-3">
                    <div class="flex items-center gap-3 min-w-0">
                      <i data-lucide="cpu" class="w-5 h-5 text-purple-500 flex-shrink-0"></i>
                      <div class="min-w-0">
                        <div class="flex items-center gap-2">
                          <span class="font-bold text-slate-900 dark:text-white truncate">${escapeHtml(comp ? comp.name : 'Unknown Component')}</span>
                          <span class="font-mono text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 px-1.5 py-0.2 rounded border border-blue-200/60">${escapeHtml(comp ? comp.code : 'CODE')}</span>
                        </div>
                        <p class="text-[11px] text-slate-500 mt-0.5"><strong class="text-slate-700 dark:text-slate-300">Reason:</strong> ${escapeHtml(itemReason)}</p>
                      </div>
                    </div>
                    <div class="text-right flex-shrink-0">
                      <span class="font-mono font-black text-xs text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60 px-2.5 py-1 rounded-lg border border-blue-200/60">
                        Count Needed: ${it.count} ${comp?.unit || 'units'}
                      </span>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            ${isSent && r.sentDate ? `
              <div class="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium pt-1 flex items-center gap-1.5 border-t border-slate-200/60 dark:border-slate-700/60">
                <i data-lucide="check" class="w-3.5 h-3.5"></i>
                <span>Dispatched by Admin on ${new Date(r.sentDate).toLocaleString()} &mdash; Credited to your branch inventory!</span>
              </div>
            ` : ''}
          </div>
        `;
      }).join('');
    }
  }

  if (window.lucide) lucide.createIcons();
}

// -------------------------------------------------------------
// STAFF DIRECT LIST ASKING HELPERS
// -------------------------------------------------------------

function staffAskFromRow(componentId) {
  const staff = (state.currentUser && state.currentUser.role === 'Staff')
    ? (state.staff.find(s => s.id === state.currentUser.staffId) || state.currentUser)
    : null;
  const office = staff ? (state.offices.find(o => o.id === staff.officeId) || state.offices[0]) : (state.offices.find(o => o.id === selectedOfficeId) || state.offices[0]);

  if (!office) {
    alert('No branch office assigned to this account.');
    return;
  }

  const comp = state.components.find(c => c.id === componentId);
  if (!comp) return;

  const countInput = document.getElementById(`staff-row-qty-${componentId}`);
  const reasonInput = document.getElementById(`staff-row-reason-${componentId}`);

  let count = parseInt(countInput?.value, 10) || 0;
  let reason = reasonInput ? reasonInput.value.trim() : '';

  if (count <= 0) {
    const promptCount = prompt(`Enter Count Needed for ${comp.name} (${comp.code}):`, "1");
    if (!promptCount) return;
    count = parseInt(promptCount, 10) || 0;
    if (count <= 0) {
      alert('Please enter a valid count greater than 0.');
      return;
    }
  }

  if (!reason) {
    const promptReason = prompt(`Enter Reason for asking ${comp.name}:`, "Urgent repair / Project requirement");
    if (promptReason !== null) {
      reason = promptReason.trim();
    }
  }

  const newAsk = {
    id: 'ask-' + Date.now(),
    date: new Date().toISOString(),
    officeId: office.id,
    officeName: office.name,
    staffName: staff ? staff.name : 'Staff Member',
    status: 'Pending',
    items: [
      {
        componentId: componentId,
        count: count,
        reason: reason || 'Branch requirement'
      }
    ],
    note: reason || `Requested ${count}x ${comp.name}`
  };

  state.askRequests.unshift(newAsk);
  saveData();

  if (countInput) countInput.value = '0';
  if (reasonInput) reasonInput.value = '';

  renderApp();
  renderAskPanel();
  showToast(`✓ Requested ${count}x ${comp.name} from Admin!`, 'success');
}

function staffBulkAskFromList() {
  const staff = (state.currentUser && state.currentUser.role === 'Staff')
    ? (state.staff.find(s => s.id === state.currentUser.staffId) || state.currentUser)
    : null;
  const office = staff ? (state.offices.find(o => o.id === staff.officeId) || state.offices[0]) : (state.offices.find(o => o.id === selectedOfficeId) || state.offices[0]);

  if (!office) {
    alert('No office assigned to this account.');
    return;
  }

  const items = [];
  document.querySelectorAll('.staff-row-count-input').forEach(input => {
    const count = parseInt(input.value, 10) || 0;
    if (count > 0) {
      const compId = input.dataset.componentId;
      const reasonInput = document.getElementById(`staff-row-reason-${compId}`);
      const reason = reasonInput ? reasonInput.value.trim() : '';
      items.push({
        componentId: compId,
        count: count,
        reason: reason || 'Branch requirement'
      });
    }
  });

  if (items.length === 0) {
    alert('Please enter Count Needed greater than 0 for at least one component in the list.');
    return;
  }

  const newAsk = {
    id: 'ask-' + Date.now(),
    date: new Date().toISOString(),
    officeId: office.id,
    officeName: office.name,
    staffName: staff ? staff.name : 'Staff Member',
    status: 'Pending',
    items: items,
    note: `Bulk request for ${items.length} component(s)`
  };

  state.askRequests.unshift(newAsk);
  saveData();

  document.querySelectorAll('.staff-row-count-input').forEach(i => i.value = '0');
  document.querySelectorAll('.staff-row-reason-input').forEach(i => i.value = '');

  renderApp();
  renderAskPanel();
  showToast(`✓ Successfully sent request for ${items.length} component(s) to Admin!`, 'success');
}

function openStaffAskModal(componentId = null) {
  const staff = (state.currentUser && state.currentUser.role === 'Staff')
    ? (state.staff.find(s => s.id === state.currentUser.staffId) || state.currentUser)
    : null;

  const office = staff 
    ? (state.offices.find(o => o.id === staff.officeId) || state.offices[0]) 
    : (state.offices.find(o => o.id === selectedOfficeId) || state.offices[0]);

  // Set modal header text
  const titleEl = document.getElementById('modal-asking-title');
  const subEl = document.getElementById('modal-asking-subtitle');
  if (titleEl) {
    titleEl.innerHTML = `
      <i data-lucide="hand" class="w-5 h-5 text-blue-600"></i>
      <span>Ask Components from Admin</span>
    `;
  }
  if (subEl) {
    subEl.textContent = 'Enter component details (Name, Number, Count, Reason, Image) and send your request to Admin.';
  }

  // Switch modal view to Staff
  const staffSection = document.getElementById('staff-ask-section');
  const adminSection = document.getElementById('admin-send-section');
  if (staffSection) staffSection.classList.remove('hidden');
  if (adminSection) adminSection.classList.add('hidden');

  // Update office and staff displays in modal
  const offDisplay = document.getElementById('staff-ask-office-display');
  const staffDisplay = document.getElementById('staff-ask-staff-display');
  const offSelect = document.getElementById('ask-office-select');
  const staffInput = document.getElementById('ask-staff-input');

  const staffNameVal = (staff && staff.name) ? staff.name : (getOfficeStaff(office?.id)?.name || 'Staff In-Charge');
  const officeNameVal = office ? `${office.name} (Pin #${office.number})` : 'Branch Office';

  if (offDisplay) offDisplay.textContent = officeNameVal;
  if (staffDisplay) staffDisplay.textContent = staffNameVal;
  if (offSelect) {
    offSelect.innerHTML = `<option value="${office ? office.id : ''}">${escapeHtml(officeNameVal)}</option>`;
    offSelect.value = office ? office.id : '';
  }
  if (staffInput) staffInput.value = staffNameVal;

  // Clear or prefill text inputs
  const nameInput = document.getElementById('staff-text-comp-name');
  const numInput = document.getElementById('staff-text-comp-number');
  const countInput = document.getElementById('staff-text-comp-count');
  const reasonInput = document.getElementById('staff-text-comp-reason');
  const imgData = document.getElementById('staff-text-comp-image-data');
  const imgPreview = document.getElementById('staff-text-img-preview');
  const imgWrap = document.getElementById('staff-text-img-preview-wrap');
  const imgLabel = document.getElementById('staff-text-img-label');

  if (!componentId) {
    currentStaffAskItems = [];
    if (nameInput) nameInput.value = '';
    if (numInput) numInput.value = '';
    if (countInput) countInput.value = '1';
    if (reasonInput) reasonInput.value = '';
    if (imgData) imgData.value = '';
    if (imgWrap) imgWrap.classList.add('hidden');
    if (imgLabel) imgLabel.textContent = 'Upload Image';
  } else {
    const targetComp = state.components.find(c => c.id === componentId);
    if (targetComp) {
      if (nameInput) nameInput.value = targetComp.name;
      if (numInput) numInput.value = targetComp.code;
      if (countInput) countInput.value = '1';
      if (reasonInput) reasonInput.value = '';
      if (imgData) imgData.value = targetComp.image || '';
      if (imgPreview && targetComp.image) imgPreview.src = targetComp.image;
      if (imgWrap && targetComp.image) imgWrap.classList.remove('hidden');
      if (imgLabel && targetComp.image) imgLabel.textContent = 'Change Image';
    }
  }

  renderStaffAskItemsList();
  renderAskPanel();
  openModal('modal-asking');
  if (window.lucide) lucide.createIcons();

  if (nameInput && !componentId) {
    setTimeout(() => nameInput.focus(), 150);
  } else if (countInput && componentId) {
    setTimeout(() => countInput.focus(), 150);
  }
}

function openAdminRequestsModal() {
  const titleEl = document.getElementById('modal-asking-title');
  const subEl = document.getElementById('modal-asking-subtitle');
  if (titleEl) {
    titleEl.innerHTML = `
      <i data-lucide="package-search" class="w-5 h-5 text-blue-600"></i>
      <span>Staff Requests &bull; Send Components</span>
    `;
  }
  if (subEl) {
    subEl.textContent = 'Staff members asking Admin for components — Review and click "Send Component" to dispatch parts to the branch';
  }

  const staffSection = document.getElementById('staff-ask-section');
  const adminSection = document.getElementById('admin-send-section');
  if (staffSection) staffSection.classList.add('hidden');
  if (adminSection) adminSection.classList.remove('hidden');

  switchAdminAskTab('pending');
  renderAskPanel();
  openModal('modal-asking');
  if (window.lucide) lucide.createIcons();
}

function openStaffAskModalForComponent(componentId) {
  openStaffAskModal(componentId);
}

function renderStaffDirectory() {
  const container = document.getElementById('staff-directory-list');
  if (!container) return;

  if (!state.staff || state.staff.length === 0) {
    container.innerHTML = `
      <div class="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl text-center text-xs text-slate-400 italic">
        No staff accounts created yet. When you add branch offices or staff, their login details will appear here.
      </div>
    `;
    return;
  }

  container.innerHTML = state.staff.map(s => {
    const off = state.offices.find(o => o.id === s.officeId);
    const loginUser = s.email || s.username || s.name;
    const loginPass = s.password || 'staff123';
    const safeId = escapeHtml(s.id);
    return `
      <div class="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/80 flex items-center justify-between gap-2 text-xs">
        <div class="min-w-0 flex-1">
          <div class="font-bold text-slate-900 dark:text-white flex items-center gap-1.5 flex-wrap">
            <i data-lucide="user" class="w-3.5 h-3.5 text-emerald-500"></i>
            <span>${escapeHtml(s.name)}</span>
            <span class="text-[10px] font-normal text-slate-400">(${escapeHtml(s.role || 'Staff')})</span>
          </div>
          <div class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            Branch: <strong>${off ? escapeHtml(off.name) + ` (Pin #${off.number})` : 'Unassigned'}</strong>
            ${s.phone ? ` &bull; ${escapeHtml(s.phone)}` : ''}
          </div>
          <div class="text-[11px] font-mono text-slate-600 dark:text-slate-300 mt-1 flex flex-wrap gap-x-3">
            <span>User: <strong class="text-blue-600 dark:text-blue-400">${escapeHtml(loginUser)}</strong></span>
            <span>Pass: <strong class="text-emerald-600 dark:text-emerald-400">${escapeHtml(loginPass)}</strong></span>
          </div>
        </div>
        <div class="flex items-center gap-1 flex-shrink-0">
          <button
            type="button"
            onclick="openEditStaff('${safeId}', true)"
            title="Edit staff details"
            class="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-lg transition cursor-pointer"
          >
            <i data-lucide="edit-3" class="w-3.5 h-3.5"></i>
          </button>
          <button
            type="button"
            onclick="deleteStaff('${safeId}')"
            title="Delete staff member"
            class="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition cursor-pointer"
          >
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
          </button>
          <button 
            type="button" 
            onclick="loginAsStaffById('${safeId}')" 
            class="px-2 py-1 bg-white dark:bg-slate-700 hover:bg-blue-50 dark:hover:bg-slate-600 text-blue-600 dark:text-blue-300 border border-slate-200 dark:border-slate-600 rounded-lg text-[10px] font-bold shadow-sm cursor-pointer"
            title="Switch to this staff login"
          >
            Test Login &rarr;
          </button>
        </div>
      </div>
    `;
  }).join('');
}

// -------------------------------------------------------------
// STAFF LIST MANAGEMENT MODAL (VIEW / ADD / EDIT / DELETE)
// -------------------------------------------------------------

function updateStaffCountBadge() {
  const count = (state.staff || []).length;
  const sidebarBadge = document.getElementById('sidebar-staff-count-badge');
  const modalPill = document.getElementById('staff-modal-count-pill');

  if (sidebarBadge) {
    sidebarBadge.textContent = count;
    if (count > 0) sidebarBadge.classList.remove('hidden');
    else sidebarBadge.classList.add('hidden');
  }
  if (modalPill) {
    modalPill.textContent = count;
  }
}

function populateStaffOfficeSelect(selectedOfficeIdValue = '') {
  const select = document.getElementById('staff-manage-office-select');
  if (!select) return;

  const opts = [`<option value="">Unassigned</option>`];
  (state.offices || []).forEach(o => {
    opts.push(`<option value="${escapeHtml(o.id)}">Pin #${o.number}: ${escapeHtml(o.name)}</option>`);
  });
  select.innerHTML = opts.join('');
  select.value = selectedOfficeIdValue && state.offices.some(o => o.id === selectedOfficeIdValue)
    ? selectedOfficeIdValue
    : '';
}

function openStaffListModal() {
  populateStaffOfficeSelect();
  renderStaffModalList();
  openModal('modal-staff');
  if (window.lucide) lucide.createIcons();
}

function openAddStaffForm() {
  const wrap = document.getElementById('staff-manage-form-wrap');
  const title = document.getElementById('staff-manage-form-title');
  const submitBtn = document.getElementById('staff-manage-submit-btn');
  const idInput = document.getElementById('staff-manage-id');
  const nameInput = document.getElementById('staff-manage-name');
  const roleInput = document.getElementById('staff-manage-role');
  const emailInput = document.getElementById('staff-manage-email');
  const phoneInput = document.getElementById('staff-manage-phone');
  const userInput = document.getElementById('staff-manage-username');
  const passInput = document.getElementById('staff-manage-password');

  if (idInput) idInput.value = '';
  if (nameInput) nameInput.value = '';
  if (roleInput) roleInput.value = '';
  if (emailInput) emailInput.value = '';
  if (phoneInput) phoneInput.value = '';
  if (userInput) userInput.value = '';
  if (passInput) passInput.value = 'staff123';
  populateStaffOfficeSelect(state.offices[0]?.id || '');

  if (title) {
    title.innerHTML = `<i data-lucide="user-plus" class="w-4 h-4"></i><span>Add New Staff Member</span>`;
  }
  if (submitBtn) {
    submitBtn.innerHTML = `<i data-lucide="user-plus" class="w-4 h-4"></i><span>Add Staff</span>`;
  }
  if (wrap) wrap.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
  if (nameInput) setTimeout(() => nameInput.focus(), 60);
}

function openEditStaff(staffId, openListModal = false) {
  const staff = (state.staff || []).find(s => s.id === staffId);
  if (!staff) {
    showToast('Staff member not found.', 'error');
    return;
  }

  if (openListModal) {
    closeModal('modal-new');
    openStaffListModal();
  }

  const wrap = document.getElementById('staff-manage-form-wrap');
  const title = document.getElementById('staff-manage-form-title');
  const submitBtn = document.getElementById('staff-manage-submit-btn');
  const idInput = document.getElementById('staff-manage-id');
  const nameInput = document.getElementById('staff-manage-name');
  const roleInput = document.getElementById('staff-manage-role');
  const emailInput = document.getElementById('staff-manage-email');
  const phoneInput = document.getElementById('staff-manage-phone');
  const userInput = document.getElementById('staff-manage-username');
  const passInput = document.getElementById('staff-manage-password');

  if (idInput) idInput.value = staff.id;
  if (nameInput) nameInput.value = staff.name || '';
  if (roleInput) roleInput.value = staff.role || '';
  if (emailInput) emailInput.value = staff.email || '';
  if (phoneInput) phoneInput.value = staff.phone || '';
  if (userInput) userInput.value = staff.username || '';
  if (passInput) passInput.value = staff.password || 'staff123';
  populateStaffOfficeSelect(staff.officeId || '');

  if (title) {
    title.innerHTML = `<i data-lucide="edit-3" class="w-4 h-4 text-amber-500"></i><span>Edit Staff: ${escapeHtml(staff.name)}</span>`;
  }
  if (submitBtn) {
    submitBtn.innerHTML = `<i data-lucide="check" class="w-4 h-4"></i><span>Save Changes</span>`;
  }
  if (wrap) wrap.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
  if (nameInput) setTimeout(() => nameInput.focus(), 60);
}

function cancelStaffForm() {
  const wrap = document.getElementById('staff-manage-form-wrap');
  const form = document.getElementById('staff-manage-form');
  const idInput = document.getElementById('staff-manage-id');
  if (idInput) idInput.value = '';
  if (form) form.reset();
  if (wrap) wrap.classList.add('hidden');
}

function syncOfficeLinksForStaff(staffMember, previousOfficeId = '') {
  // Unlink previous office if it still references this staff member and changed
  if (previousOfficeId && previousOfficeId !== staffMember.officeId) {
    const prevOff = state.offices.find(o => o.id === previousOfficeId);
    if (prevOff && prevOff.staffId === staffMember.id) {
      prevOff.staffId = '';
      prevOff.staffName = '';
      prevOff.staffPhone = '';
      prevOff.staffEmail = '';
    }
  }

  // Link/update assigned office
  if (staffMember.officeId) {
    const newOff = state.offices.find(o => o.id === staffMember.officeId);
    if (newOff) {
      newOff.staffId = staffMember.id;
      newOff.staffName = staffMember.name;
      newOff.staffPhone = staffMember.phone;
      newOff.staffEmail = staffMember.email;
    }
  }

  // Also refresh any other offices pointing to this staffId
  state.offices.forEach(o => {
    if (o.staffId === staffMember.id) {
      if (o.id !== staffMember.officeId) {
        o.staffId = '';
        o.staffName = '';
        o.staffPhone = '';
        o.staffEmail = '';
      } else {
        o.staffName = staffMember.name;
        o.staffPhone = staffMember.phone;
        o.staffEmail = staffMember.email;
      }
    }
  });
}

function handleStaffManageSubmit(e) {
  e.preventDefault();
  const id = document.getElementById('staff-manage-id')?.value.trim() || '';
  const name = document.getElementById('staff-manage-name')?.value.trim() || '';
  const role = document.getElementById('staff-manage-role')?.value.trim() || 'Staff In-Charge';
  const email = document.getElementById('staff-manage-email')?.value.trim() || '';
  const phone = document.getElementById('staff-manage-phone')?.value.trim() || '';
  const officeId = document.getElementById('staff-manage-office-select')?.value || '';
  const rawUsername = document.getElementById('staff-manage-username')?.value.trim() || '';
  const password = document.getElementById('staff-manage-password')?.value.trim() || 'staff123';

  if (!name) {
    alert('Staff Name is required!');
    return;
  }

  const computedUsername = rawUsername || (email ? email.split('@')[0] : name.toLowerCase().replace(/\s+/g, ''));
  const computedEmail = email || `${name.toLowerCase().replace(/\s+/g, '.')}@aurora.com`;

  if (id) {
    const existing = state.staff.find(s => s.id === id);
    if (!existing) {
      showToast('Staff member not found.', 'error');
      return;
    }
    const prevOfficeId = existing.officeId || '';
    existing.name = name;
    existing.role = role;
    existing.email = computedEmail;
    existing.phone = phone;
    existing.username = computedUsername;
    existing.password = password;
    existing.officeId = officeId;

    syncOfficeLinksForStaff(existing, prevOfficeId);
    saveData();
    cancelStaffForm();
    renderApp();
    if (typeof renderGoogleMarkers === 'function') renderGoogleMarkers();
    if (typeof renderMapMarkers === 'function') renderMapMarkers();
    if (typeof renderSketchMap === 'function') renderSketchMap();
    showToast(`Updated staff "${name}"!`, 'success');
  } else {
    const staffId = 'stf-' + Date.now();
    const newStaff = {
      id: staffId,
      name,
      username: computedUsername,
      role,
      email: computedEmail,
      phone: phone || '',
      officeId,
      password
    };
    state.staff.push(newStaff);
    syncOfficeLinksForStaff(newStaff);
    saveData();
    cancelStaffForm();
    renderApp();
    if (typeof renderGoogleMarkers === 'function') renderGoogleMarkers();
    if (typeof renderMapMarkers === 'function') renderMapMarkers();
    if (typeof renderSketchMap === 'function') renderSketchMap();
    showToast(`Added staff "${name}"! Login password: "${password}"`, 'success');
  }
}

function deleteStaff(staffId) {
  const idx = (state.staff || []).findIndex(s => s.id === staffId);
  if (idx === -1) return;

  const staff = state.staff[idx];
  const off = state.offices.find(o => o.id === staff.officeId || o.staffId === staff.id);
  const msg = off
    ? `Delete staff member "${staff.name}"?\nThey will be unassigned from "${off.name}".`
    : `Delete staff member "${staff.name}"?`;

  if (!confirm(msg)) return;

  state.staff.splice(idx, 1);

  state.offices.forEach(o => {
    if (o.staffId === staff.id) {
      o.staffId = '';
      o.staffName = '';
      o.staffPhone = '';
      o.staffEmail = '';
    }
  });

  // If currently editing this staff member, close the edit form
  const editingId = document.getElementById('staff-manage-id')?.value;
  if (editingId === staff.id) {
    cancelStaffForm();
  }

  saveData();
  renderApp();
  if (typeof renderGoogleMarkers === 'function') renderGoogleMarkers();
  if (typeof renderMapMarkers === 'function') renderMapMarkers();
  if (typeof renderSketchMap === 'function') renderSketchMap();
  showToast(`Deleted staff "${staff.name}".`, 'info');
}

function loginAsStaffById(staffId) {
  const staff = (state.staff || []).find(s => s.id === staffId);
  if (!staff) return;
  const loginUser = staff.email || staff.username || staff.name;
  const loginPass = staff.password || 'staff123';
  fillLoginAndSwitch(loginUser, loginPass);
}

function renderStaffModalList() {
  updateStaffCountBadge();
  const container = document.getElementById('staff-modal-list');
  if (!container) return;

  const searchVal = (document.getElementById('staff-modal-search-input')?.value || '').trim().toLowerCase();
  const list = (state.staff || []).filter(s => {
    if (!searchVal) return true;
    const off = state.offices.find(o => o.id === s.officeId);
    const haystack = [
      s.name, s.role, s.email, s.phone, s.username,
      off ? `${off.name} pin #${off.number}` : 'unassigned'
    ].join(' ').toLowerCase();
    return haystack.includes(searchVal);
  });

  if (!state.staff || state.staff.length === 0) {
    container.innerHTML = `
      <div class="h-full min-h-[180px] flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
        <div class="w-12 h-12 rounded-2xl bg-cyan-100 dark:bg-cyan-950 flex items-center justify-center text-cyan-600 mb-3">
          <i data-lucide="users" class="w-6 h-6"></i>
        </div>
        <h4 class="text-sm font-bold text-slate-800 dark:text-slate-100 mb-1">No Staff Members Yet</h4>
        <p class="text-xs text-slate-400 max-w-xs mb-4">Add your branch staff members here to assign offices and manage login credentials.</p>
        <button type="button" onclick="openAddStaffForm()" class="px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold rounded-xl shadow-md inline-flex items-center gap-1.5 cursor-pointer">
          <i data-lucide="user-plus" class="w-4 h-4"></i>
          <span>Add First Staff</span>
        </button>
      </div>
    `;
    return;
  }

  if (list.length === 0) {
    container.innerHTML = `
      <div class="p-8 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
        No staff members match "<strong>${escapeHtml(searchVal)}</strong>".
      </div>
    `;
    return;
  }

  container.innerHTML = list.map(s => {
    const off = state.offices.find(o => o.id === s.officeId);
    const loginUser = s.email || s.username || s.name;
    const loginPass = s.password || 'staff123';
    const safeId = escapeHtml(s.id);
    const initials = (s.name || 'S').trim().split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase();

    return `
      <div class="p-3.5 bg-slate-50 dark:bg-slate-800/60 hover:bg-white dark:hover:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition shadow-xs">
        <div class="flex items-start gap-3 min-w-0 flex-1">
          <div class="w-10 h-10 rounded-xl bg-cyan-100 dark:bg-cyan-950 text-cyan-700 dark:text-cyan-300 font-black text-xs flex items-center justify-center flex-shrink-0 border border-cyan-200 dark:border-cyan-900">
            ${escapeHtml(initials)}
          </div>
          <div class="min-w-0 flex-1 space-y-1">
            <div class="flex items-center gap-2 flex-wrap">
              <h4 class="font-extrabold text-sm text-slate-900 dark:text-white truncate">${escapeHtml(s.name)}</h4>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200/80 dark:bg-slate-700 text-slate-700 dark:text-slate-200">${escapeHtml(s.role || 'Staff')}</span>
              ${off
                ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">Pin #${off.number}: ${escapeHtml(off.name)}</span>`
                : `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300">Unassigned</span>`
              }
            </div>
            <div class="flex flex-wrap items-center gap-x-4 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              ${s.phone ? `<span class="flex items-center gap-1"><i data-lucide="phone" class="w-3 h-3"></i>${escapeHtml(s.phone)}</span>` : ''}
              ${s.email ? `<span class="flex items-center gap-1"><i data-lucide="mail" class="w-3 h-3"></i>${escapeHtml(s.email)}</span>` : ''}
            </div>
            <div class="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] font-mono text-slate-600 dark:text-slate-300">
              <span>User: <strong class="text-blue-600 dark:text-blue-400">${escapeHtml(loginUser)}</strong></span>
              <span>Pass: <strong class="text-emerald-600 dark:text-emerald-400">${escapeHtml(loginPass)}</strong></span>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-1.5 flex-shrink-0 self-end sm:self-center">
          <button
            type="button"
            onclick="openEditStaff('${safeId}')"
            class="px-2.5 py-1.5 bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/60 dark:hover:bg-amber-900/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 rounded-lg text-[11px] font-bold flex items-center gap-1 transition cursor-pointer"
            title="Edit staff details"
          >
            <i data-lucide="edit-3" class="w-3.5 h-3.5"></i>
            <span>Edit</span>
          </button>
          <button
            type="button"
            onclick="deleteStaff('${safeId}')"
            class="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/60 dark:hover:bg-red-900/60 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-lg text-[11px] font-bold flex items-center gap-1 transition cursor-pointer"
            title="Delete staff member"
          >
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            <span>Del</span>
          </button>
          <button
            type="button"
            onclick="loginAsStaffById('${safeId}')"
            class="px-2.5 py-1.5 bg-white dark:bg-slate-700 hover:bg-blue-50 dark:hover:bg-slate-600 text-blue-600 dark:text-blue-300 border border-slate-200 dark:border-slate-600 rounded-lg text-[11px] font-bold shadow-xs transition cursor-pointer"
            title="Test this staff login"
          >
            Login &rarr;
          </button>
        </div>
      </div>
    `;
  }).join('');
}

window.openStaffAskModal = openStaffAskModal;
window.openStaffAskModalForComponent = openStaffAskModalForComponent;
window.renderStaffPortal = renderStaffPortal;
window.renderStaffDirectory = renderStaffDirectory;
window.renderStaffModalList = renderStaffModalList;
window.openStaffListModal = openStaffListModal;
window.openAddStaffForm = openAddStaffForm;
window.openEditStaff = openEditStaff;
window.cancelStaffForm = cancelStaffForm;
window.handleStaffManageSubmit = handleStaffManageSubmit;
window.deleteStaff = deleteStaff;
window.loginAsStaffById = loginAsStaffById;

// Right Panel: Office List (1, 2, 3...)
function renderOfficeList() {
  const container = document.getElementById('office-list-container');
  if (!container) return;

  if (state.offices.length === 0) {
    container.innerHTML = `
      <div class="text-center py-4 px-2 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl bg-slate-50 dark:bg-slate-800/40">
        <i data-lucide="map-pin-off" class="w-5 h-5 mx-auto mb-1 text-slate-400"></i>
        <p class="text-xs font-bold text-slate-700 dark:text-slate-300">No Offices Yet</p>
        <p class="text-[10px] text-slate-400 mb-2">Add your first branch office pin on map</p>
        <button onclick="openView('new'); switchNewTab('office')" class="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-bold shadow-sm inline-flex items-center gap-1">
          <i data-lucide="plus" class="w-3 h-3"></i> Add Office Pin
        </button>
      </div>
    `;
    if (window.lucide) lucide.createIcons();
    return;
  }

  container.innerHTML = state.offices.map(office => {
    const isSelected = office.id === selectedOfficeId;
    const totalCount = getOfficeTotalStock(office.id);
    const staff = getOfficeStaff(office.id);
    const staffPhone = (staff && staff.phone) || office.staffPhone || '';

    return `
      <div 
        onclick="selectOffice('${office.id}')"
        class="cursor-pointer p-2.5 rounded-xl border transition-all duration-200 ${
          isSelected 
            ? 'bg-blue-50/90 dark:bg-blue-950/50 border-blue-500 shadow-sm ring-1 ring-blue-500' 
            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
        }"
      >
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="w-7 h-7 rounded-lg ${isSelected ? 'bg-amber-500 text-white shadow-sm ring-2 ring-amber-300' : 'bg-blue-600 text-white'} font-bold text-xs flex items-center justify-center flex-shrink-0">
              ${office.number}
            </span>
            <div class="min-w-0">
              <h4 class="font-bold text-xs sm:text-sm text-slate-900 dark:text-white leading-tight truncate">${escapeHtml(office.name)}</h4>
              <p class="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5 truncate">
                <i data-lucide="user" class="w-3 h-3 text-slate-400 flex-shrink-0"></i>
                <span class="truncate">${escapeHtml(staff ? staff.name : (office.staffName || 'Staff'))}</span>
                ${staffPhone ? `<span class="text-slate-400">• ${escapeHtml(staffPhone)}</span>` : ''}
              </p>
            </div>
          </div>
          <div class="flex items-center gap-2 flex-shrink-0">
            <div class="text-right">
              <span class="text-xs font-black text-blue-600 dark:text-blue-400">${totalCount}</span>
              <span class="block text-[10px] text-slate-400 font-medium">units</span>
            </div>
            <button 
              onclick="event.stopPropagation(); deleteOffice('${office.id}')" 
              title="Delete this office"
              class="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/60 rounded-lg transition"
            >
              <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderSingleOfficeComponentCard(comp, currentOffice, isInsideFolder = false) {
  const count = getStock(comp.id, currentOffice.id);
  const isZero = count === 0;
  const isLow = count > 0 && count <= comp.minStock;

  let badgeClass = 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
  let badgeText = 'In Stock';
  if (isZero) {
    badgeClass = 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300';
    badgeText = 'Out of Stock';
  } else if (isLow) {
    badgeClass = 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
    badgeText = 'Low';
  }

  const wrapperClass = isInsideFolder
    ? 'p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200/90 dark:border-slate-800 flex items-center justify-between gap-3 hover:shadow-xs transition'
    : 'office-comp-entry p-3.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 hover:shadow-xs transition';

  return `
    <div class="${wrapperClass}">
      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="text-[10px] font-mono font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/80 px-2 py-0.5 rounded-md border border-blue-200/80 dark:border-blue-900/60">${escapeHtml(comp.code)}</span>
          <span class="text-[11px] text-slate-500 dark:text-slate-400 font-medium">${escapeHtml(comp.category || 'General')}</span>
        </div>
        ${!isInsideFolder ? `<h4 class="font-bold text-sm text-slate-900 dark:text-white truncate mt-1" title="${escapeHtml(comp.name)}">${escapeHtml(comp.name)}</h4>` : ''}
        <div class="flex items-center gap-2 mt-1 flex-wrap">
          <span class="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-md font-medium">
            <i data-lucide="calendar" class="w-3 h-3 text-emerald-500"></i>
            <span>Bought: <strong>${formatDateTime(comp.createdAt)}</strong></span>
          </span>
          ${comp.description ? `<span class="text-[11px] text-slate-400 truncate max-w-sm">&mdash; ${escapeHtml(comp.description)}</span>` : ''}
        </div>
      </div>

      <div class="flex items-center gap-2 sm:gap-3 flex-shrink-0">
        <div class="text-right">
          <div class="text-base sm:text-lg font-black ${isZero ? 'text-red-500' : 'text-slate-900 dark:text-white'}">
            ${count} <span class="text-xs font-normal text-slate-400">${comp.unit || 'units'}</span>
          </div>
          <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full ${badgeClass}">
            ${badgeText}
          </span>
        </div>
        <button 
          onclick="openEditComponentModal('${comp.id}', '${currentOffice.id}')"
          title="Edit this component"
          class="p-2 text-slate-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/40 rounded-lg transition cursor-pointer"
        >
          <i data-lucide="edit-3" class="w-4 h-4"></i>
        </button>
        <button 
          onclick="openQuickMoveModal('${comp.id}', '${currentOffice.id}')"
          title="Move this component to another office"
          class="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/40 rounded-lg transition cursor-pointer"
        >
          <i data-lucide="arrow-right-left" class="w-4 h-4"></i>
        </button>
        <button 
          onclick="deleteComponent('${comp.id}')"
          title="Delete this component"
          class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition cursor-pointer"
        >
          <i data-lucide="trash-2" class="w-4 h-4"></i>
        </button>
      </div>
    </div>
  `;
}

function renderOfficeComponentFolder(group, currentOffice) {
  const folderKey = 'office_' + getFolderSlug(group.displayName);
  const totalStock = group.items.reduce((sum, comp) => sum + getStock(comp.id, currentOffice.id), 0);
  const codesSummary = group.items.map(c => c.code).join(', ');

  return `
    <div class="office-comp-entry rounded-2xl border-2 border-amber-300/80 dark:border-amber-700/70 bg-amber-50/20 dark:bg-amber-950/20 overflow-hidden shadow-xs">
      <div onclick="toggleCompFolder('${folderKey}')" class="cursor-pointer p-3 bg-amber-100/70 dark:bg-amber-950/50 flex items-center justify-between gap-3 select-none hover:bg-amber-100/90 dark:hover:bg-amber-950/70 transition">
        <div class="flex items-center gap-2.5 min-w-0">
          <div class="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-700 dark:text-amber-300 flex items-center justify-center font-bold flex-shrink-0">
            <i id="comp-folder-icon-${folderKey}" data-lucide="folder-open" class="w-5 h-5"></i>
          </div>
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <span class="text-[9px] font-black uppercase text-amber-700 dark:text-amber-300 bg-amber-200/60 dark:bg-amber-900/60 px-1.5 py-0.5 rounded tracking-wider">
                Folder &bull; ${group.items.length} Codes
              </span>
            </div>
            <h4 class="font-extrabold text-sm text-slate-900 dark:text-white truncate mt-0.5" title="${escapeHtml(group.displayName)}">
              ${escapeHtml(group.displayName)}
            </h4>
            <div class="text-[11px] text-slate-500 dark:text-slate-400 font-mono font-medium truncate mt-0.5">
              Codes: <span class="text-slate-700 dark:text-slate-300 font-bold">${escapeHtml(codesSummary)}</span>
            </div>
          </div>
        </div>

        <div class="flex items-center gap-3 flex-shrink-0">
          <div class="text-right">
            <span class="block text-[9px] uppercase font-bold text-amber-600 dark:text-amber-400">Total In Branch</span>
            <span class="text-sm sm:text-base font-black text-amber-800 dark:text-amber-200 font-mono">${totalStock}</span>
            <span class="text-[10px] text-slate-400">units</span>
          </div>
          <div id="comp-folder-chevron-${folderKey}" class="text-amber-700 dark:text-amber-300 transition-transform" style="transform: rotate(180deg);">
            <i data-lucide="chevron-down" class="w-4 h-4"></i>
          </div>
        </div>
      </div>

      <div id="comp-folder-body-${folderKey}" class="p-2 space-y-2 bg-white/60 dark:bg-slate-900/60 border-t border-amber-200/60 dark:border-amber-800/50">
        ${group.items.map(comp => renderSingleOfficeComponentCard(comp, currentOffice, true)).join('')}
      </div>
    </div>
  `;
}

// Right Panel: Per Office Components
function renderPerOfficeComponentList() {
  const officeHeader = document.getElementById('selected-office-header');
  const container = document.getElementById('per-office-components-container');
  if (!container || !officeHeader) return;

  if (state.offices.length === 0) {
    officeHeader.innerHTML = `
      <div class="p-3 bg-blue-50 dark:bg-blue-950/40 rounded-xl border border-blue-200 dark:border-blue-900 text-xs">
        <span class="font-bold text-blue-700 dark:text-blue-300 block mb-0.5">Clean Database Ready</span>
        <span class="text-slate-500 dark:text-slate-400">Welcome to AURORA LOC. Add your first branch office pin to start tracking components.</span>
      </div>
    `;

    container.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
        <div class="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-950 flex items-center justify-center text-blue-600 mb-3">
          <i data-lucide="building" class="w-6 h-6"></i>
        </div>
        <h3 class="text-sm font-bold text-slate-800 dark:text-slate-100 mb-1">No Branch Offices Found</h3>
        <p class="text-xs text-slate-400 max-w-xs mb-4">Click "New" to plot your company's branch offices on the map and assign staff.</p>
        <button onclick="openView('new'); switchNewTab('office')" class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md inline-flex items-center gap-1.5">
          <i data-lucide="plus" class="w-4 h-4"></i>
          <span>Add Office Pin</span>
        </button>
      </div>
    `;
    if (window.lucide) lucide.createIcons();
    return;
  }

  const currentOffice = state.offices.find(o => o.id === selectedOfficeId) || state.offices[0];
  if (!currentOffice) return;
  selectedOfficeId = currentOffice.id;

  const staff = getOfficeStaff(currentOffice.id);
  const staffPhone = (staff && staff.phone) || currentOffice.staffPhone || '';
  const staffEmail = (staff && staff.email) || currentOffice.staffEmail || '';
  const totalOfficeUnits = getOfficeTotalStock(currentOffice.id);

  officeHeader.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
      <div class="space-y-1.5 min-w-0">
        <div class="flex items-center gap-2">
          <span class="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
            Pin #${currentOffice.number}
          </span>
          <h2 class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white truncate">${escapeHtml(currentOffice.name)}</h2>
        </div>
        <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
          <span class="flex items-center gap-1 font-medium">
            <i data-lucide="user-check" class="w-3.5 h-3.5 text-blue-600"></i>
            ${escapeHtml(staff ? staff.name : (currentOffice.staffName || 'Unassigned'))}
          </span>
          ${staffPhone ? `
            <span class="flex items-center gap-1 text-slate-500">
              <i data-lucide="phone" class="w-3.5 h-3.5 text-slate-400"></i>
              ${escapeHtml(staffPhone)}
            </span>
          ` : ''}
          ${staffEmail ? `
            <span class="flex items-center gap-1 text-slate-500">
              <i data-lucide="mail" class="w-3.5 h-3.5 text-slate-400"></i>
              ${escapeHtml(staffEmail)}
            </span>
          ` : ''}
        </div>
        ${currentOffice.googleMapsUrl ? `
          <div class="pt-0.5">
            <a 
              href="${escapeHtml(currentOffice.googleMapsUrl)}" 
              target="_blank" 
              rel="noopener noreferrer"
              class="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline"
            >
              <i data-lucide="map-pin" class="w-3.5 h-3.5 text-red-500"></i>
              <span>Google Maps Location ↗</span>
            </a>
          </div>
        ` : ''}
      </div>

      <div class="flex items-center gap-2 flex-shrink-0 self-end sm:self-center">
        <span class="px-3 py-1 bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 rounded-lg text-xs font-bold whitespace-nowrap">
          Total: ${totalOfficeUnits} units
        </span>
        <button onclick="openAskModalForOffice('${currentOffice.id}')" class="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-sm whitespace-nowrap cursor-pointer">
          <i data-lucide="hand" class="w-3.5 h-3.5"></i>
          Ask / Request
        </button>
        <button 
          onclick="deleteOffice('${currentOffice.id}')" 
          class="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/60 dark:hover:bg-red-900/60 text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-lg text-xs font-bold flex items-center gap-1 shadow-sm whitespace-nowrap transition cursor-pointer"
          title="Delete this Office"
        >
          <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
          <span>Del</span>
        </button>
      </div>
    </div>
  `;

  if (state.components.length === 0) {
    container.innerHTML = `
      <div class="h-full flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
        <div class="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-950 flex items-center justify-center text-purple-600 mb-3">
          <i data-lucide="cpu" class="w-6 h-6"></i>
        </div>
        <h3 class="text-sm font-bold text-slate-800 dark:text-slate-100 mb-1">No Components in Inventory</h3>
        <p class="text-xs text-slate-400 max-w-xs mb-4">Add your company's component catalog (with pictures and codes) to track quantities.</p>
        <button onclick="openView('new'); switchNewTab('comp')" class="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl shadow-md inline-flex items-center gap-1.5">
          <i data-lucide="plus" class="w-4 h-4"></i>
          <span>Add Component</span>
        </button>
      </div>
    `;
    if (window.lucide) lucide.createIcons();
    return;
  }

  // Group components by normalized name (Same name, multiple codes into one folder)
  const groupsMap = new Map();
  state.components.forEach(comp => {
    const rawName = (comp.name || 'Unnamed Component').trim();
    const key = rawName.toLowerCase();
    if (!groupsMap.has(key)) {
      groupsMap.set(key, { displayName: rawName, items: [] });
    }
    groupsMap.get(key).items.push(comp);
  });

  const cardsHtml = [];
  groupsMap.forEach(group => {
    if (group.items.length > 1) {
      cardsHtml.push(renderOfficeComponentFolder(group, currentOffice));
    } else {
      cardsHtml.push(renderSingleOfficeComponentCard(group.items[0], currentOffice, false));
    }
  });

  container.innerHTML = cardsHtml.join('');
  if (window.lucide) lucide.createIcons();
}

// =========================================================
// STAFF ASKS ADMIN • ADMIN SENDS COMPONENT SYSTEM
// =========================================================

function adjustCount(inputId, delta) {
  const el = document.getElementById(inputId);
  if (!el) return;
  const currentVal = parseInt(el.value, 10) || 0;
  el.value = Math.max(0, currentVal + delta);
}

function staffAddCompToList() {
  const nameInput = document.getElementById('staff-text-comp-name');
  const numInput = document.getElementById('staff-text-comp-number');
  const countInput = document.getElementById('staff-text-comp-count');
  const reasonInput = document.getElementById('staff-text-comp-reason');
  const imgDataInput = document.getElementById('staff-text-comp-image-data');
  const imgPreview = document.getElementById('staff-text-img-preview');
  const imgWrap = document.getElementById('staff-text-img-preview-wrap');
  const imgLabel = document.getElementById('staff-text-img-label');

  const name = nameInput ? nameInput.value.trim() : '';
  let number = numInput ? numInput.value.trim() : '';
  const count = parseInt(countInput ? countInput.value : '1', 10) || 1;
  const reason = reasonInput ? reasonInput.value.trim() : '';
  const image = (imgDataInput && imgDataInput.value) ? imgDataInput.value : findAutoComponentImage(name, number, 'General');

  if (!name) {
    alert('Please enter a Component Name (e.g. Arduino Uno, 10k Resistor, Stepper Motor).');
    if (nameInput) nameInput.focus();
    return;
  }

  if (count <= 0) {
    alert('Please enter Count Needed greater than 0.');
    if (countInput) countInput.focus();
    return;
  }

  if (!number) {
    number = 'CMP-' + Math.floor(100 + Math.random() * 900);
  }

  const newItem = {
    id: 'item-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
    componentName: name,
    componentNumber: number,
    countNeeded: count,
    count: count,
    reason: reason,
    image: image
  };

  currentStaffAskItems.push(newItem);

  // Reset inputs
  if (nameInput) nameInput.value = '';
  if (numInput) numInput.value = '';
  if (countInput) countInput.value = '1';
  if (reasonInput) reasonInput.value = '';
  if (imgDataInput) imgDataInput.value = '';
  if (imgWrap) imgWrap.classList.add('hidden');
  if (imgLabel) imgLabel.textContent = 'Upload Image';

  renderStaffAskItemsList();
  showToast(`Added "${name}" to request list!`, 'info');
  if (nameInput) nameInput.focus();
}

function staffRemoveCompFromList(itemId) {
  currentStaffAskItems = currentStaffAskItems.filter(x => x.id !== itemId);
  renderStaffAskItemsList();
}

function staffClearAskList() {
  if (currentStaffAskItems.length === 0) return;
  if (confirm('Clear all components from this request list?')) {
    currentStaffAskItems = [];
    renderStaffAskItemsList();
  }
}

function renderStaffAskItemsList() {
  const container = document.getElementById('staff-ask-items-list-container');
  const countBadge = document.getElementById('staff-ask-list-count');
  const clearBtn = document.getElementById('staff-ask-clear-btn');
  const submitBtnText = document.getElementById('staff-submit-btn-text');

  if (countBadge) countBadge.textContent = currentStaffAskItems.length;

  if (clearBtn) {
    if (currentStaffAskItems.length > 0) {
      clearBtn.classList.remove('hidden');
    } else {
      clearBtn.classList.add('hidden');
    }
  }

  if (submitBtnText) {
    if (currentStaffAskItems.length > 0) {
      submitBtnText.textContent = `Send Request to Admin (${currentStaffAskItems.length} component${currentStaffAskItems.length > 1 ? 's' : ''})`;
    } else {
      submitBtnText.textContent = 'Send Request to Admin';
    }
  }

  if (!container) return;

  if (currentStaffAskItems.length === 0) {
    container.innerHTML = `
      <div class="text-center py-6 text-slate-400 text-xs border border-dashed border-slate-200 dark:border-slate-700/80 rounded-2xl p-4 bg-white/50 dark:bg-slate-900/50">
        <i data-lucide="inbox" class="w-6 h-6 mx-auto mb-1 opacity-40"></i>
        <p class="font-bold text-slate-600 dark:text-slate-300">Your Ask List is Empty</p>
        <p class="text-[11px] text-slate-400 mt-0.5">Fill in Component Name, Number, Count, Reason & Image above, then click "+ Add to List".</p>
      </div>
    `;
    if (window.lucide) lucide.createIcons();
    return;
  }

  container.innerHTML = currentStaffAskItems.map((it) => `
    <div class="flex items-center justify-between p-3 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-xs text-xs gap-3">
      <div class="flex items-center gap-3 min-w-0 flex-1">
        <i data-lucide="cpu" class="w-5 h-5 text-blue-500 flex-shrink-0"></i>
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-2">
            <h5 class="font-extrabold text-slate-900 dark:text-white truncate">${escapeHtml(it.componentName)}</h5>
            <span class="px-1.5 py-0.2 rounded bg-blue-50 dark:bg-blue-950 font-mono text-[10px] font-bold text-blue-600 dark:text-blue-400 flex-shrink-0 border border-blue-200/60">${escapeHtml(it.componentNumber)}</span>
          </div>
          <div class="text-[11px] text-slate-500 truncate mt-0.5">
            ${it.reason ? `Reason: <span class="italic text-slate-700 dark:text-slate-300">"${escapeHtml(it.reason)}"</span>` : '<span class="text-slate-400 italic">No reason specified</span>'}
          </div>
        </div>
      </div>
      <div class="flex items-center gap-2.5 flex-shrink-0">
        <span class="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 font-black text-xs text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
          Qty: ${it.countNeeded}
        </span>
        <button 
          type="button" 
          onclick="staffRemoveCompFromList('${it.id}')" 
          class="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-xl transition cursor-pointer" 
          title="Remove this component from list"
        >
          <i data-lucide="trash-2" class="w-4 h-4"></i>
        </button>
      </div>
    </div>
  `).join('');

  if (window.lucide) lucide.createIcons();
}

function staffSubmitAskListToAdmin() {
  const staff = (state.currentUser && state.currentUser.role === 'Staff')
    ? (state.staff.find(s => s.id === state.currentUser.staffId) || state.currentUser)
    : null;
  const office = staff ? (state.offices.find(o => o.id === staff.officeId) || state.offices[0]) : (state.offices.find(o => o.id === selectedOfficeId) || state.offices[0]);

  if (!office) {
    alert('Please ensure an office is selected or assigned.');
    return;
  }

  // If list is empty, check if staff currently typed in the input fields!
  if (currentStaffAskItems.length === 0) {
    const nameInput = document.getElementById('staff-text-comp-name');
    const name = nameInput ? nameInput.value.trim() : '';
    if (name) {
      staffAddCompToList();
    }
  }

  if (currentStaffAskItems.length === 0) {
    alert('Please enter Component Name, Component Number, and Count Needed, then click "+ Add to List" before sending.');
    const nameInput = document.getElementById('staff-text-comp-name');
    if (nameInput) nameInput.focus();
    return;
  }

  const items = currentStaffAskItems.map(it => ({
    id: it.id,
    componentId: it.componentId || null,
    componentName: it.componentName,
    componentNumber: it.componentNumber,
    countNeeded: it.countNeeded,
    count: it.countNeeded,
    reason: it.reason || 'Branch requirement',
    image: it.image || DEFAULT_COMP_IMG
  }));

  const noteSummary = items.map(it => `${it.countNeeded}x ${it.componentName}`).join(', ');

  const newAsk = {
    id: 'ask-' + Date.now(),
    date: new Date().toISOString(),
    officeId: office.id,
    officeName: office.name,
    staffName: staff ? staff.name : 'Staff In-Charge',
    status: 'Pending',
    items: items,
    note: `Staff requested: ${noteSummary}`
  };

  state.askRequests.unshift(newAsk);
  saveData();

  currentStaffAskItems = [];
  renderStaffAskItemsList();
  closeModal('modal-asking');

  renderApp();
  renderAskPanel();
  showToast(`✓ Request for ${items.length} component(s) sent to Admin! Waiting for Admin to send.`, 'success');
}

function handleAskSubmit(e) {
  if (e) e.preventDefault();
  staffSubmitAskListToAdmin();
}

function switchAdminAskTab(tabName) {
  const tabs = ['pending', 'direct', 'history'];
  tabs.forEach(t => {
    const btn = document.getElementById(`admin-ask-tab-btn-${t}`);
    const content = document.getElementById(`admin-ask-tab-content-${t}`);
    if (btn) {
      if (t === tabName) {
        btn.classList.add('bg-white', 'dark:bg-slate-900', 'text-blue-600', 'dark:text-blue-400', 'shadow-sm');
        btn.classList.remove('text-slate-600', 'dark:text-slate-400');
      } else {
        btn.classList.remove('bg-white', 'dark:bg-slate-900', 'text-blue-600', 'dark:text-blue-400', 'shadow-sm');
        btn.classList.add('text-slate-600', 'dark:text-slate-400');
      }
    }
    if (content) {
      if (t === tabName) {
        content.classList.remove('hidden');
      } else {
        content.classList.add('hidden');
      }
    }
  });
  if (window.lucide) lucide.createIcons();
}

function updatePendingBadges() {
  const pendingRequests = (state.askRequests || []).filter(r => r.status === 'Pending');
  const pendingCount = pendingRequests.length;

  const adminHeaderBadge = document.getElementById('admin-pending-req-badge');
  if (adminHeaderBadge) {
    adminHeaderBadge.textContent = pendingCount;
    if (pendingCount > 0) {
      adminHeaderBadge.classList.remove('hidden');
    } else {
      adminHeaderBadge.classList.add('hidden');
    }
  }

  const sidebarBadge = document.getElementById('sidebar-pending-req-badge');
  if (sidebarBadge) {
    sidebarBadge.textContent = pendingCount;
    if (pendingCount > 0) {
      sidebarBadge.classList.remove('hidden');
    } else {
      sidebarBadge.classList.add('hidden');
    }
  }

  const searchBadge = document.getElementById('search-bar-pending-badge');
  if (searchBadge) {
    searchBadge.textContent = pendingCount;
    if (pendingCount > 0) {
      searchBadge.classList.remove('hidden');
    } else {
      searchBadge.classList.add('hidden');
    }
  }

  const tabBadge = document.getElementById('admin-tab-pending-badge');
  if (tabBadge) {
    tabBadge.textContent = pendingCount;
  }
}

function syncAdminDirectStaffName() {
  const offSelect = document.getElementById('admin-direct-office-select');
  const staffInput = document.getElementById('admin-direct-staff-input');
  if (!offSelect || !staffInput) return;
  const staff = getOfficeStaff(offSelect.value);
  staffInput.value = staff ? staff.name : 'Branch Staff';
}

function syncAskStaffName() {
  const askOfficeSelect = document.getElementById('ask-office-select');
  const askStaffInput = document.getElementById('ask-staff-input');
  if (!askOfficeSelect || !askStaffInput) return;

  const officeId = askOfficeSelect.value;
  const staff = getOfficeStaff(officeId);
  askStaffInput.value = staff ? staff.name : '';
}

function openAskModalForOffice(officeId) {
  selectedOfficeId = officeId;
  const select = document.getElementById('ask-office-select');
  if (select) select.value = officeId;
  syncAskStaffName();
  openStaffAskModal();
}

function renderAskPanel() {
  updatePendingBadges();

  // 1. Staff Modal Recent Requests Preview
  const staffModalList = document.getElementById('staff-modal-requests-list');
  if (staffModalList) {
    const staff = (state.currentUser && state.currentUser.role === 'Staff')
      ? (state.staff.find(s => s.id === state.currentUser.staffId) || state.currentUser)
      : null;
    const office = staff ? (state.offices.find(o => o.id === staff.officeId) || state.offices[0]) : null;
    const myReqs = (state.askRequests || []).filter(r => r.officeId === office?.id || (staff && staff.name && r.staffName === staff.name)).slice(0, 3);

    if (myReqs.length === 0) {
      staffModalList.innerHTML = `<p class="text-xs text-slate-400 italic py-2">No previous requests made yet.</p>`;
    } else {
      staffModalList.innerHTML = myReqs.map(r => {
        const isSent = r.status === 'Sent by Admin' || r.status === 'Fulfilled';
        return `
          <div class="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <div>
              <div class="font-bold text-slate-800 dark:text-slate-200">
                ${(r.items || []).map(it => {
                  const c = state.components.find(x => x.id === it.componentId);
                  return `${it.countNeeded || it.count}x ${escapeHtml(it.componentName || (c ? c.name : 'Component'))}`;
                }).join(', ')}
              </div>
              <div class="text-[10px] text-slate-400">
                ${new Date(r.date).toLocaleDateString()}
              </div>
            </div>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${
              isSent ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
            }">
              ${isSent ? '✓ Sent by Admin' : '⏳ Waiting for Admin'}
            </span>
          </div>
        `;
      }).join('');
    }
  }

  // 2. Admin Pending Requests Container (Waiting for Admin to Send)
  const pendingContainer = document.getElementById('pending-asks-container');
  if (pendingContainer) {
    const pendingList = (state.askRequests || []).filter(r => r.status === 'Pending');

    if (pendingList.length === 0) {
      pendingContainer.innerHTML = `
        <div class="text-center py-10 text-slate-400 text-xs border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <i data-lucide="check-circle-2" class="w-10 h-10 mx-auto mb-2 text-emerald-500 opacity-70"></i>
          <p class="font-bold text-slate-700 dark:text-slate-200 text-sm">All Staff Requests Sent & Fulfilled!</p>
          <p class="text-slate-400 mt-1 max-w-sm mx-auto">When branch staff ask for components from their portal, requests will appear here for Admin to review and send.</p>
        </div>
      `;
    } else {
      pendingContainer.innerHTML = pendingList.map(req => {
        const office = state.offices.find(o => o.id === req.officeId);
        return `
          <div class="p-4 bg-white dark:bg-slate-900 rounded-2xl border-2 border-amber-300 dark:border-amber-700/60 shadow-sm space-y-3">
            <div class="flex items-start justify-between gap-3">
              <div>
                <div class="flex items-center gap-2">
                  <span class="inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 animate-pulse">
                    <i data-lucide="clock" class="w-3 h-3 text-amber-600"></i>
                    WAITING FOR ADMIN TO SEND
                  </span>
                  <span class="text-xs font-bold text-slate-900 dark:text-white">
                    ${escapeHtml(office ? office.name : 'Unknown Branch')}
                    ${office ? `<span class="text-blue-600 font-mono">(Pin #${office.number})</span>` : ''}
                  </span>
                </div>
                <p class="text-[11px] text-slate-500 mt-1">
                  Requested by Staff: <strong class="text-slate-800 dark:text-slate-200">${escapeHtml(req.staffName)}</strong> &bull; Date: ${new Date(req.date).toLocaleString()}
                </p>
              </div>

              <!-- Main Admin Action: Send Component -->
              <div class="flex items-center gap-2 flex-shrink-0">
                <button 
                  type="button"
                  onclick="adminSendComponent('${req.id}')" 
                  class="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md shadow-emerald-600/30 flex items-center gap-1.5 transition cursor-pointer"
                  title="Approve and send requested components to this branch office"
                >
                  <i data-lucide="package-check" class="w-4 h-4"></i>
                  <span>Send Component to Branch</span>
                </button>
                <button 
                  type="button"
                  onclick="adminDeclineRequest('${req.id}')" 
                  class="px-2.5 py-2 text-xs font-bold text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-xl transition cursor-pointer"
                  title="Decline this request"
                >
                  Decline
                </button>
              </div>
            </div>

            <!-- List of Asked Components ("make like list") -->
            <div class="space-y-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
              <span class="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Components Asked:</span>
              ${(req.items || []).map(it => {
                const comp = state.components.find(c => c.id === it.componentId);
                const name = it.componentName || it.name || (comp ? comp.name : 'Component');
                const number = it.componentNumber || it.number || (comp ? comp.code : 'CODE');
                const count = it.countNeeded || it.count || 1;
                const reason = it.reason || req.note || '';
                const img = it.image || (comp ? comp.image : DEFAULT_COMP_IMG);

                return `
                  <div class="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700/60 gap-3 text-xs">
                    <div class="flex items-center gap-3 min-w-0">
                      <i data-lucide="cpu" class="w-5 h-5 text-purple-500 flex-shrink-0"></i>
                      <div class="min-w-0">
                        <div class="flex items-center gap-2">
                          <span class="font-extrabold text-slate-900 dark:text-white">${escapeHtml(name)}</span>
                          <span class="text-[10px] font-mono font-bold px-1.5 py-0.2 rounded bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border border-blue-200/60">${escapeHtml(number)}</span>
                        </div>
                        ${reason ? `<div class="text-[11px] text-slate-500 italic mt-0.5">Reason: "${escapeHtml(reason)}"</div>` : ''}
                      </div>
                    </div>
                    <div class="text-right flex-shrink-0">
                      <span class="font-black text-sm text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 block">
                        Qty: ${count}
                      </span>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            ${req.note ? `
              <div class="p-2 bg-slate-50 dark:bg-slate-800/40 rounded-lg text-[11px] text-slate-600 dark:text-slate-300">
                <strong>Summary Note:</strong> "${escapeHtml(req.note)}"
              </div>
            ` : ''}
          </div>
        `;
      }).join('');
    }
  }

  // 3. Admin Dispatched / Sent History Container
  const dispatchedContainer = document.getElementById('admin-dispatched-history-container');
  if (dispatchedContainer) {
    const sentList = (state.askRequests || []).filter(r => r.status === 'Sent by Admin' || r.status === 'Fulfilled');
    if (sentList.length === 0) {
      dispatchedContainer.innerHTML = `
        <div class="text-center py-8 text-slate-400 text-xs">
          No sent records yet. When you click "Send Component", dispatched records will appear here.
        </div>
      `;
    } else {
      dispatchedContainer.innerHTML = sentList.map(req => {
        const office = state.offices.find(o => o.id === req.officeId);
        return `
          <div class="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs">
            <div>
              <div class="flex items-center gap-2">
                <span class="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                  <i data-lucide="check-circle" class="w-3 h-3 text-emerald-600"></i>
                  SENT BY ADMIN
                </span>
                <span class="font-bold text-slate-900 dark:text-white">
                  ${escapeHtml(office ? office.name : 'Office')} ${office ? `(Pin #${office.number})` : ''}
                </span>
              </div>
              <p class="text-[11px] text-slate-500 mt-0.5">
                Staff: ${escapeHtml(req.staffName)} &bull; ${req.sentDate ? new Date(req.sentDate).toLocaleString() : new Date(req.date).toLocaleDateString()}
              </p>
              <div class="mt-1 flex flex-wrap gap-1">
                ${(req.items || []).map(it => {
                  const comp = state.components.find(c => c.id === it.componentId);
                  const name = it.componentName || (comp ? comp.name : 'Part');
                  return `<span class="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-mono text-slate-700 dark:text-slate-300">${it.countNeeded || it.count}x ${escapeHtml(name)}</span>`;
                }).join(' ')}
              </div>
            </div>
            <div class="text-right text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
              ✓ Dispatched
            </div>
          </div>
        `;
      }).join('');
    }
  }

  // 4. Admin Direct Send Office Select and Component Picker
  const directOfficeSelect = document.getElementById('admin-direct-office-select');
  if (directOfficeSelect) {
    if (state.offices.length === 0) {
      directOfficeSelect.innerHTML = `<option value="">No offices created yet</option>`;
    } else {
      directOfficeSelect.innerHTML = state.offices.map(o => 
        `<option value="${o.id}">Pin #${o.number}: ${escapeHtml(o.name)}</option>`
      ).join('');
      syncAdminDirectStaffName();
    }
  }

  const directCompPicker = document.getElementById('admin-direct-component-picker');
  if (directCompPicker) {
    if (state.components.length === 0) {
      directCompPicker.innerHTML = `<p class="text-xs text-slate-400 py-2">No components in catalog</p>`;
    } else {
      directCompPicker.innerHTML = state.components.map(comp => `
        <div class="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
          <div class="flex items-center gap-2">
            <i data-lucide="cpu" class="w-4 h-4 text-purple-600 dark:text-purple-400 flex-shrink-0"></i>
            <div>
              <span class="font-bold text-slate-800 dark:text-slate-100 block">${escapeHtml(comp.name)}</span>
              <span class="text-[10px] text-slate-400 font-mono">${escapeHtml(comp.code)}</span>
            </div>
          </div>
          <div class="flex items-center gap-1">
            <button type="button" onclick="adjustCount('admin-direct-qty-${comp.id}', -1)" class="w-6 h-6 flex items-center justify-center rounded bg-slate-100 dark:bg-slate-800 font-bold cursor-pointer">-</button>
            <input type="number" min="0" value="0" id="admin-direct-qty-${comp.id}" data-component-id="${comp.id}" class="admin-direct-count-field w-14 p-1 text-center font-bold text-xs rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900">
            <button type="button" onclick="adjustCount('admin-direct-qty-${comp.id}', 1)" class="w-6 h-6 flex items-center justify-center rounded bg-purple-100 dark:bg-purple-950 text-purple-700 font-bold cursor-pointer">+</button>
          </div>
        </div>
      `).join('');
    }
  }

  if (window.lucide) lucide.createIcons();
}

function adminSendComponent(requestId) {
  const req = state.askRequests.find(r => r.id === requestId);
  if (!req) return;

  const office = state.offices.find(o => o.id === req.officeId);
  const officeName = office ? office.name : 'Branch Office';

  const itemSummary = req.items.map(it => {
    const name = it.componentName || it.name || 'Component';
    const count = it.countNeeded || it.count || 1;
    return `${count}x ${name}`;
  }).join(', ');

  if (!confirm(`Send components to ${officeName} for ${req.staffName}?\n\nComponents: ${itemSummary}\n\nThis will credit the component stock at ${officeName}.`)) {
    return;
  }

  // 1. For each item in the request, add or locate in catalog and increment stock
  req.items.forEach(it => {
    const compName = it.componentName || it.name || 'Component';
    const compNumber = it.componentNumber || it.number || ('CMP-' + Math.floor(100 + Math.random() * 900));
    const count = parseInt(it.countNeeded || it.count, 10) || 1;
    const img = it.image || findAutoComponentImage(compName, compNumber, 'General');

    let comp = state.components.find(c => 
      (it.componentId && c.id === it.componentId) ||
      (c.code && c.code.toLowerCase() === compNumber.toLowerCase()) ||
      (c.name && c.name.toLowerCase() === compName.toLowerCase())
    );

    if (!comp) {
      comp = {
        id: 'cmp-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
        code: compNumber,
        name: compName,
        category: 'General',
        unit: 'units',
        minStock: 5,
        image: img,
        description: it.reason || 'Added from staff requisition',
        createdAt: new Date().toISOString()
      };
      state.components.push(comp);
    }

    it.componentId = comp.id;

    // Increment stock in target branch office
    const currentStock = getStock(comp.id, req.officeId);
    setStock(comp.id, req.officeId, currentStock + count);

    // Record history log
    state.history.unshift({
      id: 'send-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      date: new Date().toISOString(),
      type: 'SENT_BY_ADMIN',
      fromOfficeId: 'admin',
      toOfficeId: req.officeId,
      componentId: comp.id,
      componentName: comp.name,
      componentNumber: comp.code,
      count: count,
      staffName: req.staffName,
      note: `Admin sent ${count}x ${comp.name} (${comp.code}) to ${officeName} (Reason: "${it.reason || 'Branch requisition'}")`
    });
  });

  // 2. Mark request as sent
  req.status = 'Sent by Admin';
  req.sentDate = new Date().toISOString();

  // 3. Save and re-render all views
  saveData();
  renderApp();
  renderAskPanel();
  showToast(`✓ Admin successfully sent ${itemSummary} to ${officeName}!`, 'success');
}

function fulfillAskRequest(requestId) {
  adminSendComponent(requestId);
}

function adminDeclineRequest(requestId) {
  const req = state.askRequests.find(r => r.id === requestId);
  if (!req) return;

  const reason = prompt('Reason for declining this request (optional):', 'Out of stock at central warehouse');
  if (reason === null) return; // user cancelled

  req.status = 'Declined';
  req.declineReason = reason;
  req.declineDate = new Date().toISOString();

  saveData();
  renderApp();
  renderAskPanel();
  showToast(`Request from ${req.staffName} declined.`, 'info');
}

function handleAdminDirectSendSubmit(e) {
  e.preventDefault();
  const officeId = document.getElementById('admin-direct-office-select')?.value;
  const note = document.getElementById('admin-direct-note-input')?.value.trim();

  if (!officeId) {
    alert('Please select a destination office.');
    return;
  }

  const office = state.offices.find(o => o.id === officeId);
  const items = [];
  document.querySelectorAll('.admin-direct-count-field').forEach(input => {
    const count = parseInt(input.value, 10) || 0;
    if (count > 0) {
      items.push({
        componentId: input.dataset.componentId,
        count: count
      });
    }
  });

  if (items.length === 0) {
    alert('Please enter a quantity greater than 0 for at least one component to send.');
    return;
  }

  items.forEach(it => {
    const comp = state.components.find(c => c.id === it.componentId);
    const current = getStock(it.componentId, officeId);
    setStock(it.componentId, officeId, current + it.count);

    state.history.unshift({
      id: 'send-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
      date: new Date().toISOString(),
      type: 'SENT_BY_ADMIN',
      fromOfficeId: 'admin',
      toOfficeId: officeId,
      componentId: it.componentId,
      componentName: comp ? comp.name : 'Component',
      componentNumber: comp ? comp.code : 'CODE',
      count: it.count,
      staffName: office ? (getOfficeStaff(officeId)?.name || 'Admin Dispatch') : 'Admin Dispatch',
      note: `Direct dispatch by Admin: ${note || 'Stock replenishment'}`
    });
  });

  state.askRequests.unshift({
    id: 'ask-' + Date.now(),
    date: new Date().toISOString(),
    sentDate: new Date().toISOString(),
    officeId: officeId,
    staffName: office ? (getOfficeStaff(officeId)?.name || 'Admin Dispatch') : 'Admin Dispatch',
    status: 'Sent by Admin',
    items: items,
    note: note || 'Direct dispatch from Admin'
  });

  saveData();
  renderApp();
  renderAskPanel();
  showToast(`✓ Admin sent components to ${office ? office.name : 'office'}!`, 'success');
  switchAdminAskTab('history');
}

window.staffAddCompToList = staffAddCompToList;
window.staffRemoveCompFromList = staffRemoveCompFromList;
window.staffClearAskList = staffClearAskList;
window.staffSubmitAskListToAdmin = staffSubmitAskListToAdmin;

// =========================================================
// EDIT COMPONENT IN OFFICE
// =========================================================

function openEditComponentModal(componentId, officeId) {
  const comp = state.components.find(c => c.id === componentId);
  if (!comp) return;

  const currentOfficeId = officeId || selectedOfficeId || (state.offices[0]?.id);
  const office = state.offices.find(o => o.id === currentOfficeId) || state.offices[0];
  const currentStock = office ? getStock(comp.id, office.id) : 0;

  const idField = document.getElementById('edit-comp-id');
  const officeIdField = document.getElementById('edit-comp-office-id');
  const officeNameEl = document.getElementById('edit-comp-office-name');
  const codeField = document.getElementById('edit-comp-code');
  const nameField = document.getElementById('edit-comp-name');
  const catField = document.getElementById('edit-comp-cat');
  const unitField = document.getElementById('edit-comp-unit');
  const stockField = document.getElementById('edit-comp-stock');
  const dateField = document.getElementById('edit-comp-date');
  const descField = document.getElementById('edit-comp-desc');

  if (idField) idField.value = comp.id;
  if (officeIdField) officeIdField.value = office ? office.id : '';
  if (officeNameEl) officeNameEl.textContent = office ? `${office.name}` : 'Branch';
  if (codeField) codeField.value = comp.code || '';
  if (nameField) nameField.value = comp.name || '';
  if (catField) catField.value = comp.category || '';
  if (unitField) unitField.value = comp.unit || 'pcs';
  if (stockField) stockField.value = currentStock;

  if (dateField) {
    if (comp.createdAt) {
      try {
        const dt = new Date(comp.createdAt);
        if (!isNaN(dt.getTime())) {
          const tzOffset = dt.getTimezoneOffset() * 60000;
          const localIso = new Date(dt.getTime() - tzOffset).toISOString().slice(0, 16);
          dateField.value = localIso;
        } else {
          dateField.value = '';
        }
      } catch (err) {
        dateField.value = '';
      }
    } else {
      dateField.value = '';
    }
  }

  if (descField) descField.value = comp.description || '';

  openModal('modal-edit-component');
  if (window.lucide) lucide.createIcons();
}

function handleEditComponentSubmit(e) {
  e.preventDefault();
  const compId = document.getElementById('edit-comp-id').value;
  const officeId = document.getElementById('edit-comp-office-id').value;
  const code = document.getElementById('edit-comp-code').value.trim();
  const name = document.getElementById('edit-comp-name').value.trim();
  const category = document.getElementById('edit-comp-cat').value.trim() || 'General';
  const unit = document.getElementById('edit-comp-unit').value.trim() || 'pcs';
  const stockVal = parseInt(document.getElementById('edit-comp-stock').value, 10);
  const dateVal = document.getElementById('edit-comp-date').value;
  const description = document.getElementById('edit-comp-desc').value.trim();

  if (!code || !name) {
    alert('Component Code and Name are required!');
    return;
  }

  const comp = state.components.find(c => c.id === compId);
  if (!comp) {
    alert('Component not found.');
    return;
  }

  // Update component metadata
  comp.code = code;
  comp.name = name;
  comp.category = category;
  comp.unit = unit;
  comp.description = description;

  if (dateVal) {
    comp.createdAt = new Date(dateVal).toISOString();
  }

  // Update stock for current office
  if (!isNaN(stockVal) && officeId) {
    const prevStock = getStock(comp.id, officeId);
    if (prevStock !== stockVal) {
      setStock(comp.id, officeId, Math.max(0, stockVal));
      const office = state.offices.find(o => o.id === officeId);
      const diff = stockVal - prevStock;
      state.history.unshift({
        id: 'hist-' + Date.now(),
        date: new Date().toISOString(),
        type: diff >= 0 ? 'Stock Correction (+)' : 'Stock Correction (-)',
        componentId: comp.id,
        componentName: comp.name,
        componentNumber: comp.code,
        fromOfficeId: officeId,
        toOfficeId: officeId,
        fromOfficeName: office ? office.name : 'Office',
        toOfficeName: office ? office.name : 'Office',
        count: Math.abs(diff),
        staffName: state.currentUser ? state.currentUser.name : 'Admin',
        note: `Component edit: adjusted stock from ${prevStock} to ${stockVal} ${comp.unit}`
      });
    }
  }

  saveData();
  closeModal('modal-edit-component');
  renderApp();
  renderSketchMap();
  showToast(`Updated component "${comp.name}" (${comp.code}) successfully!`, 'success');
}

// MOVING
function openQuickMoveModal(componentId, fromOfficeId) {
  const compSelect = document.getElementById('move-component-select');
  const fromSelect = document.getElementById('move-from-select');
  const toSelect = document.getElementById('move-to-select');

  if (compSelect) {
    compSelect.innerHTML = state.components.map(c => 
      `<option value="${c.id}" ${c.id === componentId ? 'selected' : ''}>${escapeHtml(c.code)} - ${escapeHtml(c.name)}</option>`
    ).join('');
  }

  if (fromSelect && toSelect) {
    const options = state.offices.map(o => 
      `<option value="${o.id}">Pin #${o.number}: ${escapeHtml(o.name)}</option>`
    ).join('');

    fromSelect.innerHTML = options;
    toSelect.innerHTML = options;

    fromSelect.value = fromOfficeId;
    const other = state.offices.find(o => o.id !== fromOfficeId);
    if (other) toSelect.value = other.id;

    updateMoveAvailableInfo();
  }

  openModal('modal-moving');
}

function updateMoveAvailableInfo() {
  const compId = document.getElementById('move-component-select').value;
  const fromId = document.getElementById('move-from-select').value;
  const label = document.getElementById('move-available-label');

  if (compId && fromId && label) {
    const avail = getStock(compId, fromId);
    const comp = state.components.find(c => c.id === compId);
    label.textContent = `Available at Source Office: ${avail} ${comp ? comp.unit : 'pcs'}`;
  }
}

function handleMoveSubmit(e) {
  e.preventDefault();
  const componentId = document.getElementById('move-component-select').value;
  const fromOfficeId = document.getElementById('move-from-select').value;
  const toOfficeId = document.getElementById('move-to-select').value;
  const count = parseInt(document.getElementById('move-count-input').value, 10);
  const note = document.getElementById('move-note-input').value.trim();

  if (!componentId || !fromOfficeId || !toOfficeId || !count || count <= 0) {
    alert('Please enter valid movement fields.');
    return;
  }

  if (fromOfficeId === toOfficeId) {
    alert('Source office and Destination office must be different!');
    return;
  }

  const avail = getStock(componentId, fromOfficeId);
  if (count > avail) {
    alert(`Insufficient stock! Source office only has ${avail} units.`);
    return;
  }

  setStock(componentId, fromOfficeId, avail - count);
  const destCurrent = getStock(componentId, toOfficeId);
  setStock(componentId, toOfficeId, destCurrent + count);

  const staff = getOfficeStaff(fromOfficeId);

  state.history.unshift({
    id: 'mov-' + Date.now(),
    date: new Date().toISOString(),
    type: 'MOVING',
    fromOfficeId: fromOfficeId,
    toOfficeId: toOfficeId,
    componentId: componentId,
    count: count,
    staffName: staff ? staff.name : (state.currentUser ? state.currentUser.name : 'Admin'),
    note: note || 'Inter-office stock movement'
  });

  saveData();
  closeModal('modal-moving');
  renderApp();
  showToast(`Successfully moved ${count} units!`, 'success');
}

// RECEIVED
function handleReceivedSubmit(e) {
  e.preventDefault();
  const componentId = document.getElementById('received-component-select').value;
  const officeId = document.getElementById('received-office-select').value;
  const count = parseInt(document.getElementById('received-count-input').value, 10);
  const note = document.getElementById('received-note-input').value.trim();

  if (!componentId || !officeId || !count || count <= 0) {
    alert('Please specify a component, destination office, and positive count.');
    return;
  }

  const current = getStock(componentId, officeId);
  setStock(componentId, officeId, current + count);

  state.history.unshift({
    id: 'mov-' + Date.now(),
    date: new Date().toISOString(),
    type: 'RECEIVED',
    fromOfficeId: null,
    toOfficeId: officeId,
    componentId: componentId,
    count: count,
    staffName: state.currentUser ? state.currentUser.name : 'Admin',
    note: note || 'New inventory received'
  });

  saveData();
  closeModal('modal-received');
  renderApp();
  showToast(`Received ${count} units into office!`, 'success');
}

// HISTORY
function renderHistoryView() {
  const container = document.getElementById('history-table-body');
  if (!container) return;

  if (state.history.length === 0) {
    container.innerHTML = `
      <tr>
        <td colspan="6" class="text-center py-8 text-slate-400">
          No stock movements recorded yet.
        </td>
      </tr>
    `;
    return;
  }

  container.innerHTML = state.history.map(item => {
    const comp = state.components.find(c => c.id === item.componentId);
    const fromOff = state.offices.find(o => o.id === item.fromOfficeId);
    const toOff = state.offices.find(o => o.id === item.toOfficeId);

    const isMoving = item.type === 'MOVING';
    const isSentByAdmin = item.type === 'SENT_BY_ADMIN';
    let typeBadge = '';
    if (isSentByAdmin) {
      typeBadge = '<span class="px-2 py-0.5 rounded text-[11px] font-bold bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300">SENT BY ADMIN</span>';
    } else if (isMoving) {
      typeBadge = '<span class="px-2 py-0.5 rounded text-[11px] font-bold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">MOVING</span>';
    } else {
      typeBadge = '<span class="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">RECEIVED</span>';
    }

    let fromText = 'Supplier / External';
    if (isSentByAdmin) {
      fromText = '<strong class="text-purple-600 dark:text-purple-400">Admin (Central)</strong>';
    } else if (fromOff) {
      fromText = `Pin #${fromOff.number} (${fromOff.city || fromOff.name})`;
    }
    const toText = toOff ? `<strong class="text-slate-900 dark:text-white">Pin #${toOff.number} (${toOff.city || toOff.name})</strong>` : 'External';

    return `
      <tr class="border-b border-slate-200 dark:border-slate-800 text-xs">
        <td class="py-2.5 px-3 font-mono text-slate-400">${new Date(item.date).toLocaleDateString()}</td>
        <td class="py-2.5 px-3">${typeBadge}</td>
        <td class="py-2.5 px-3 font-bold text-slate-800 dark:text-slate-100">
          <div class="flex items-center gap-2">
            <i data-lucide="cpu" class="w-4 h-4 text-blue-500 flex-shrink-0"></i>
            <span>${escapeHtml(comp ? comp.name : 'Unknown Component')}</span>
          </div>
        </td>
        <td class="py-2.5 px-3 text-slate-600 dark:text-slate-300">
          ${fromText} &rarr; ${toText}
        </td>
        <td class="py-2.5 px-3 text-center font-black text-blue-600 dark:text-blue-400">${item.count}</td>
        <td class="py-2.5 px-3 text-slate-500">${escapeHtml(item.staffName || 'Admin')}</td>
      </tr>
    `;
  }).join('');
}

// --------------------------------------------------------
// ADMIN DATA CREATION SUITE ("NEW")
// --------------------------------------------------------

function switchNewTab(tabName) {
  document.querySelectorAll('.new-tab-btn').forEach(btn => {
    if (btn.dataset.newtab === tabName) {
      btn.classList.add('bg-blue-600', 'text-white', 'shadow-sm');
      btn.classList.remove('bg-slate-100', 'dark:bg-slate-800', 'text-slate-600', 'dark:text-slate-300');
    } else {
      btn.classList.remove('bg-blue-600', 'text-white', 'shadow-sm');
      btn.classList.add('bg-slate-100', 'dark:bg-slate-800', 'text-slate-600', 'dark:text-slate-300');
    }
  });

  const tabContents = ['comp', 'office', 'staff', 'stock', 'bulk', 'mongo'];
  tabContents.forEach(t => {
    const el = document.getElementById(`new-tab-content-${t}`);
    if (el) {
      if (t === tabName) {
        el.classList.remove('hidden');
      } else {
        el.classList.add('hidden');
      }
    }
  });

  renderNewModalDynamicFields();
  if (window.lucide) lucide.createIcons();
}

function renderNewModalDynamicFields() {
  const compStockContainer = document.getElementById('new-comp-stock-matrix');
  if (compStockContainer) {
    if (state.offices.length === 0) {
      compStockContainer.innerHTML = `
        <div class="p-3 bg-blue-50 dark:bg-blue-950/40 rounded-xl border border-blue-200 dark:border-blue-900 text-xs text-blue-700 dark:text-blue-300">
          <strong>Tip:</strong> No branch offices created yet. You can add this component first, or switch to the <em>"Office / Map Pin"</em> tab to create your branches.
        </div>
      `;
    } else {
      compStockContainer.innerHTML = state.offices.map(o => `
        <div class="flex items-center justify-between text-xs bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg border border-slate-200/70 dark:border-slate-700/60">
          <span class="font-semibold text-slate-700 dark:text-slate-200">
            Pin #${o.number}: ${escapeHtml(o.name)} (${escapeHtml(o.city)})
          </span>
          <div class="flex items-center gap-1">
            <input 
              type="number" 
              min="0" 
              value="0" 
              id="init-stock-off-${o.id}" 
              data-office-id="${o.id}"
              class="init-stock-field w-20 p-1 text-center font-bold text-xs rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900"
            >
            <span class="text-[10px] text-slate-400">units</span>
          </div>
        </div>
      `).join('');
    }
  }

  const offStaffSelect = document.getElementById('new-off-staff-select');
  if (offStaffSelect) {
    offStaffSelect.innerHTML = `
      <option value="new">+ Create New Staff Member Below</option>
      ${state.staff.map(s => `<option value="${s.id}">${escapeHtml(s.name)} (${escapeHtml(s.role)})</option>`).join('')}
    `;
  }

  const staffOffSelect = document.getElementById('new-staff-office-select');
  if (staffOffSelect) {
    if (state.offices.length === 0) {
      staffOffSelect.innerHTML = `<option value="">No offices created yet (Create office first)</option>`;
    } else {
      staffOffSelect.innerHTML = state.offices.map(o => 
        `<option value="${o.id}">Pin #${o.number}: ${escapeHtml(o.name)}</option>`
      ).join('');
    }
  }

  const stockOffSelect = document.getElementById('quick-stock-office-select');
  const stockCompSelect = document.getElementById('quick-stock-comp-select');

  if (stockOffSelect) {
    if (state.offices.length === 0) {
      stockOffSelect.innerHTML = `<option value="">No offices created yet</option>`;
    } else {
      stockOffSelect.innerHTML = state.offices.map(o => 
        `<option value="${o.id}">Pin #${o.number}: ${escapeHtml(o.name)}</option>`
      ).join('');
    }
  }

  if (stockCompSelect) {
    if (state.components.length === 0) {
      stockCompSelect.innerHTML = `<option value="">No components created yet</option>`;
    } else {
      stockCompSelect.innerHTML = state.components.map(c => 
        `<option value="${c.id}">${escapeHtml(c.code)} - ${escapeHtml(c.name)}</option>`
      ).join('');
    }
  }

  syncQuickStockCurrent();

  const recComp = document.getElementById('received-component-select');
  const recOff = document.getElementById('received-office-select');
  if (recComp) {
    if (state.components.length === 0) {
      recComp.innerHTML = `<option value="">No components created yet</option>`;
    } else {
      recComp.innerHTML = state.components.map(c => 
        `<option value="${c.id}">${escapeHtml(c.code)} - ${escapeHtml(c.name)}</option>`
      ).join('');
    }
  }
  if (recOff) {
    if (state.offices.length === 0) {
      recOff.innerHTML = `<option value="">No offices created yet</option>`;
    } else {
      recOff.innerHTML = state.offices.map(o => 
        `<option value="${o.id}">Pin #${o.number}: ${escapeHtml(o.name)}</option>`
      ).join('');
    }
  }
}

function syncQuickStockCurrent() {
  const stockOffSelect = document.getElementById('quick-stock-office-select');
  const stockCompSelect = document.getElementById('quick-stock-comp-select');
  const currentLabel = document.getElementById('quick-stock-current-label');
  const countInput = document.getElementById('quick-stock-count-input');

  if (stockOffSelect && stockCompSelect && currentLabel) {
    const oId = stockOffSelect.value;
    const cId = stockCompSelect.value;
    if (!oId || !cId) {
      currentLabel.textContent = `Current Stock in this Office: 0 pcs`;
      if (countInput) countInput.value = 0;
      return;
    }
    const curr = getStock(cId, oId);
    const comp = state.components.find(c => c.id === cId);
    currentLabel.textContent = `Current Stock in this Office: ${curr} ${comp ? comp.unit : 'pcs'}`;
    if (countInput) countInput.value = curr;
  }
}

function applyCityPreset(cityName, lat, lng, defaultState = 'Tamil Nadu') {
  document.getElementById('new-off-name').value = `${cityName} Innovation Hub`;
  document.getElementById('new-off-city').value = cityName;
  document.getElementById('new-off-state').value = defaultState;
  document.getElementById('new-off-lat').value = lat;
  document.getElementById('new-off-lng').value = lng;
  showToast(`Auto-filled coordinates for ${cityName}!`, 'info');
}

function handleNewComponentSubmit(e) {
  e.preventDefault();
  const code = document.getElementById('new-comp-code').value.trim();
  const name = document.getElementById('new-comp-name').value.trim();
  const category = document.getElementById('new-comp-cat').value.trim() || 'General';
  const unit = document.getElementById('new-comp-unit').value.trim() || 'pcs';
  const minStock = 5; // Default safety threshold since min alert stock removed from form
  const description = document.getElementById('new-comp-desc').value.trim();

  if (!code || !name) {
    alert('Component Code and Name are required!');
    return;
  }

  // Automatically find image based on name and code
  const image = findAutoComponentImage(name, code, category);
  const now = new Date();
  const createdAt = now.toISOString();

  const newComp = {
    id: 'cmp-' + Date.now(),
    code,
    name,
    category,
    unit,
    minStock,
    image,
    description,
    createdAt
  };

  state.components.push(newComp);

  document.querySelectorAll('.init-stock-field').forEach(input => {
    const oId = input.dataset.officeId;
    const count = parseInt(input.value, 10) || 0;
    setStock(newComp.id, oId, count);
  });

  saveData();
  document.getElementById('new-comp-form').reset();
  closeModal('modal-new');
  renderApp();
  renderSketchMap();
  showToast(`Added component "${name}" (Bought: ${formatDateTime(createdAt)})!`, 'success');
}

// High-Precision Google Location Link & GPS Parser Engine
function parseDms(text) {
  if (!text) return null;
  const pattern = /(\d{1,3})[°\s:d]+(\d{1,2})['\s:m]+([\d.]+)[\\"s\s]*([NSEW])/gi;
  const matches = [...text.matchAll(pattern)];
  if (matches.length >= 2) {
    const coords = matches.slice(0, 2).map(m => {
      const deg = parseFloat(m[1]);
      const min = parseFloat(m[2]);
      const sec = parseFloat(m[3]);
      const dir = m[4].toUpperCase();
      let dd = deg + (min / 60.0) + (sec / 3600.0);
      if (dir === 'S' || dir === 'W') dd = -dd;
      return dd;
    });
    if (isValidLatLng(coords[0], coords[1])) {
      return { lat: coords[0], lng: coords[1] };
    }
  }
  return null;
}

function isValidLatLng(lat, lng) {
  return !isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
}

function extractCoordinatesFromGoogleUrl(url) {
  if (!url) return null;
  const raw = String(url).trim();
  let decoded = raw;
  try {
    decoded = decodeURIComponent(raw);
  } catch (e) {}

  // 1. Direct decimal coordinates e.g. "13.0827, 80.2707"
  const directMatch = raw.match(/^(-?\d{1,3}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)$/);
  if (directMatch) {
    const lat = parseFloat(directMatch[1]);
    const lng = parseFloat(directMatch[2]);
    if (isValidLatLng(lat, lng)) return { lat, lng };
  }

  // 2. DMS coordinates (e.g. 13°04'57.7"N 80°16'14.6"E)
  const dms = parseDms(decoded) || parseDms(raw);
  if (dms) {
    return { lat: dms.lat, lng: dms.lng };
  }

  // 3. Exact pinpoint !3d<lat>!4d<lng> or !4d<lng>!3d<lat> (Place Marker Pin)
  const m3d = raw.match(/!3d(-?\d{1,3}(?:\.\d+)?)/);
  const m4d = raw.match(/!4d(-?\d{1,3}(?:\.\d+)?)/);
  if (m3d && m4d) {
    const lat = parseFloat(m3d[1]);
    const lng = parseFloat(m4d[1]);
    if (isValidLatLng(lat, lng)) return { lat, lng };
  }

  // 4. Query / center / ll / destination / daddr / saddr parameters
  const queryMatch = raw.match(/[?&](?:q|query|ll|center|destination|daddr|saddr)=(-?\d{1,3}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)/i);
  if (queryMatch) {
    const lat = parseFloat(queryMatch[1]);
    const lng = parseFloat(queryMatch[2]);
    if (isValidLatLng(lat, lng)) return { lat, lng };
  }

  // 5. /place/<lat>,<lng>
  const placeCoordMatch = raw.match(/\/place\/(-?\d{1,3}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)/i);
  if (placeCoordMatch) {
    const lat = parseFloat(placeCoordMatch[1]);
    const lng = parseFloat(placeCoordMatch[2]);
    if (isValidLatLng(lat, lng)) return { lat, lng };
  }

  // 6. Camera Viewport @lat,lng e.g. /@13.0826802,80.2707184,15z/
  const atMatch = raw.match(/@(-?\d{1,3}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)/);
  if (atMatch) {
    const lat = parseFloat(atMatch[1]);
    const lng = parseFloat(atMatch[2]);
    if (isValidLatLng(lat, lng)) return { lat, lng };
  }

  return null;
}

function extractPlaceNameFromGoogleUrl(url) {
  if (!url) return null;
  let decoded = String(url).trim();
  try {
    decoded = decodeURIComponent(decoded);
  } catch (e) {}

  // Check /maps/place/<name>/ or /maps/search/<name>/
  const mPlace = decoded.match(/\/maps\/(?:place|search)\/([^/@?#]+)/i);
  if (mPlace) {
    const name = mPlace[1].replace(/\+/g, ' ').trim();
    if (name && !name.match(/^-?\d{1,3}\.\d+/) && !name.includes('°')) {
      return name;
    }
  }

  // Check ?q=<name>
  const mQuery = decoded.match(/[?&](?:q|query)=([^&]+)/i);
  if (mQuery) {
    const q = mQuery[1].replace(/\+/g, ' ').trim();
    if (q && !q.match(/^-?\d{1,3}\.\d+/) && !q.includes('°')) {
      return q;
    }
  }

  return null;
}

function extractCoordinatesFromHtml(html) {
  if (!html) return null;
  const m3d = html.match(/!3d(-?\d{1,3}(?:\.\d+)?)/);
  const m4d = html.match(/!4d(-?\d{1,3}(?:\.\d+)?)/);
  if (m3d && m4d) {
    const lat = parseFloat(m3d[1]);
    const lng = parseFloat(m4d[1]);
    if (isValidLatLng(lat, lng)) return { lat, lng };
  }
  const mCenter = html.match(/center=(-?\d{1,3}\.\d+)(?:%2C|,)(-?\d{1,3}\.\d+)/i);
  if (mCenter) {
    const lat = parseFloat(mCenter[1]);
    const lng = parseFloat(mCenter[2]);
    if (isValidLatLng(lat, lng)) return { lat, lng };
  }
  const mAt = html.match(/@(-?\d{1,3}\.\d+),(-?\d{1,3}\.\d+)/);
  if (mAt) {
    const lat = parseFloat(mAt[1]);
    const lng = parseFloat(mAt[2]);
    if (isValidLatLng(lat, lng)) return { lat, lng };
  }
  return null;
}

async function resolveShortGoogleMapsUrl(shortUrl) {
  if (!shortUrl) return null;
  const cleanUrl = shortUrl.trim();

  // Try 1: allorigins.win
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4500);
    const resp = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(cleanUrl)}`, {
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    if (resp.ok) {
      const data = await resp.json();
      if (data && data.status && data.status.url) {
        const coords = extractCoordinatesFromGoogleUrl(data.status.url);
        if (coords) return coords;
      }
      if (data && data.contents) {
        const coordsFromHtml = extractCoordinatesFromHtml(data.contents);
        if (coordsFromHtml) return coordsFromHtml;
        const placeFromHtml = extractPlaceNameFromGoogleUrl(data.status?.url || '');
        if (placeFromHtml) return { address: placeFromHtml };
      }
    }
  } catch (err) {
    console.warn('allorigins resolution failed:', err);
  }

  // Try 2: unshorten.me
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);
    const resp = await fetch(`https://unshorten.me/json/${encodeURIComponent(cleanUrl)}`, {
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    if (resp.ok) {
      const data = await resp.json();
      if (data && data.unshortened_url) {
        const coords = extractCoordinatesFromGoogleUrl(data.unshortened_url);
        if (coords) return coords;
        const place = extractPlaceNameFromGoogleUrl(data.unshortened_url);
        if (place) return { address: place };
      }
    }
  } catch (err) {
    console.warn('unshorten.me resolution failed:', err);
  }

  // Try 3: corsproxy.io
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);
    const resp = await fetch(`https://corsproxy.io/?${encodeURIComponent(cleanUrl)}`, {
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    if (resp.ok && resp.url) {
      const coords = extractCoordinatesFromGoogleUrl(resp.url);
      if (coords) return coords;
    }
  } catch (err) {
    console.warn('corsproxy resolution failed:', err);
  }

  return null;
}

function geocodeAddressPromise(address) {
  return new Promise((resolve) => {
    if (typeof google === 'undefined' || !google.maps || !google.maps.Geocoder) {
      return resolve(null);
    }
    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ address }, (results, status) => {
      if (status === 'OK' && results && results[0] && results[0].geometry && results[0].geometry.location) {
        const loc = results[0].geometry.location;
        resolve({ lat: loc.lat(), lng: loc.lng() });
      } else {
        resolve(null);
      }
    });
  });
}

async function resolveGoogleLocation(locationLink, branchName) {
  if (!locationLink) return null;

  // Step 1: Direct extraction (works for all full Google Maps URLs, DMS, coordinates, !3d!4d, @lat,lng)
  const direct = extractCoordinatesFromGoogleUrl(locationLink);
  if (direct && isValidLatLng(direct.lat, direct.lng)) {
    return direct;
  }

  // Step 2: If short URL, resolve via unshorteners
  if (/maps\.app\.goo\.gl|goo\.gl\/maps/i.test(locationLink)) {
    const resolved = await resolveShortGoogleMapsUrl(locationLink);
    if (resolved) {
      if (isValidLatLng(resolved.lat, resolved.lng)) {
        return resolved;
      }
      if (resolved.address) {
        const geoFromAddr = await geocodeAddressPromise(resolved.address);
        if (geoFromAddr) return geoFromAddr;
      }
    }
  }

  // Step 3: Check if place name / address was in the URL path (e.g. /place/Taj+Coromandel)
  const placeName = extractPlaceNameFromGoogleUrl(locationLink);
  if (placeName) {
    const geoFromPlace = await geocodeAddressPromise(placeName);
    if (geoFromPlace) return geoFromPlace;
  }

  // Step 4: Fall back to geocoding the branch name
  if (branchName) {
    const geoFromName = await geocodeAddressPromise(branchName);
    if (geoFromName) return geoFromName;
  }

  return null;
}

async function handleNewOfficeSubmit(e) {
  if (e && e.preventDefault) e.preventDefault();

  const nameInput = document.getElementById('new-off-name');
  const locationLinkInput = document.getElementById('new-off-location-link');
  const staffNameInput = document.getElementById('new-off-staff-name');
  const staffPhoneInput = document.getElementById('new-off-staff-phone');
  const staffEmailInput = document.getElementById('new-off-staff-email');

  const name = nameInput.value.trim();
  const locationLink = locationLinkInput.value.trim();
  const staffName = staffNameInput.value.trim();
  const staffPhone = staffPhoneInput.value.trim();
  const staffEmail = staffEmailInput.value.trim();

  if (!name) {
    alert('Please enter the Office / Branch Name.');
    nameInput.focus();
    return;
  }
  if (!locationLink) {
    alert('Please enter your Google Location Link.');
    locationLinkInput.focus();
    return;
  }
  if (!staffName || !staffPhone || !staffEmail) {
    alert('Please fill in Staff Name, Staff Number, and Email ID.');
    return;
  }

  const submitBtn = e.target ? e.target.querySelector('button[type="submit"]') : null;
  const originalBtnText = submitBtn ? submitBtn.innerHTML : '';
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="inline-flex items-center gap-2"><span class="animate-spin">⏳</span> Pinpointing Exact Location...</span>`;
  }

  try {
    // Check if coordinates were already cached on input element
    let coords = null;
    if (locationLinkInput.dataset.detectedLat && locationLinkInput.dataset.detectedLng) {
      const dLat = parseFloat(locationLinkInput.dataset.detectedLat);
      const dLng = parseFloat(locationLinkInput.dataset.detectedLng);
      if (isValidLatLng(dLat, dLng)) {
        coords = { lat: dLat, lng: dLng };
      }
    }

    if (!coords) {
      coords = await resolveGoogleLocation(locationLink, name);
    }

    if (!coords || !isValidLatLng(coords.lat, coords.lng)) {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnText;
      }
      alert(
        `Unable to pinpoint exact GPS location from this link.\n\n` +
        `Tips to get the exact location pin:\n` +
        `1. Open Google Maps in your browser and copy the full URL (e.g. https://www.google.com/maps/place/...)\n` +
        `2. Or right-click the location on Google Maps, click the coordinates to copy (e.g. 13.0827, 80.2707), and paste them into the Google Location Link field.`
      );
      return;
    }

    const officeId = 'off-' + Date.now();
    const staffId = 'stf-' + Date.now();
    const officeNumber = state.offices.length + 1;

    // Create Staff with login credentials
    const staffUsername = staffEmail ? staffEmail.split('@')[0] : staffName.toLowerCase().replace(/\s+/g, '');
    const newStaff = {
      id: staffId,
      name: staffName,
      username: staffUsername,
      role: 'Office In-Charge',
      phone: staffPhone,
      email: staffEmail,
      officeId: officeId,
      password: 'staff123'
    };
    state.staff.push(newStaff);

    // Create Office with verified exact coordinates
    const newOffice = {
      id: officeId,
      number: officeNumber,
      name: name,
      code: 'BR-' + String(officeNumber).padStart(2, '0'),
      googleMapsUrl: locationLink,
      lat: Number(coords.lat),
      lng: Number(coords.lng),
      city: name.split(' ')[0] || 'Branch',
      state: 'Regional',
      staffId: staffId,
      staffName: staffName,
      staffPhone: staffPhone,
      staffEmail: staffEmail
    };

    state.offices.push(newOffice);

    // Initialize component stock counts to 0
    state.components.forEach(c => {
      setStock(c.id, officeId, 0);
    });

    saveData();
    document.getElementById('new-off-form').reset();
    locationLinkInput.dataset.detectedLat = '';
    locationLinkInput.dataset.detectedLng = '';
    const statusSpan = document.getElementById('new-off-coords-preview');
    if (statusSpan) statusSpan.textContent = 'Paste Google Maps URL to auto-detect GPS pin';

    closeModal('modal-new');
    renderApp();
    renderGoogleMarkers();
    renderMapMarkers();
    renderSketchMap();
    selectOffice(officeId);
    showToast(`Saved "${name}"! Pin #${newOffice.number} plotted & Staff login activated (Pass: staff123).`, 'success');
  } catch (err) {
    console.error('Error saving office:', err);
    alert('An unexpected error occurred while saving the office. Please try again.');
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.innerHTML = originalBtnText;
    }
  }
}

function handleNewStaffSubmit(e) {
  e.preventDefault();
  const name = document.getElementById('new-staff-name').value.trim();
  const role = document.getElementById('new-staff-role').value.trim() || 'Staff In-Charge';
  const email = document.getElementById('new-staff-email').value.trim();
  const phone = document.getElementById('new-staff-phone').value.trim();
  const officeId = document.getElementById('new-staff-office-select').value;
  const password = document.getElementById('new-staff-password')?.value.trim() || 'staff123';

  if (!name) {
    alert('Staff Name is required!');
    return;
  }

  const staffId = 'stf-' + Date.now();
  const staffUsername = email ? email.split('@')[0] : name.toLowerCase().replace(/\s+/g, '');
  const newStaff = {
    id: staffId,
    name,
    username: staffUsername,
    role,
    email: email || `${name.toLowerCase().replace(/\s+/g, '.')}@aurora.com`,
    phone: phone || '+91 90000 00000',
    officeId: officeId,
    password: password
  };

  state.staff.push(newStaff);

  const targetOff = state.offices.find(o => o.id === officeId);
  if (targetOff) {
    targetOff.staffId = staffId;
  }

  saveData();
  document.getElementById('new-staff-form').reset();
  closeModal('modal-new');
  renderApp();
  showToast(`Added staff "${name}"! Login password: "${password}"`, 'success');
}

function handleQuickStockSubmit(e) {
  e.preventDefault();
  const oId = document.getElementById('quick-stock-office-select').value;
  const cId = document.getElementById('quick-stock-comp-select').value;
  const count = parseInt(document.getElementById('quick-stock-count-input').value, 10);
  const note = document.getElementById('quick-stock-note-input').value.trim();

  if (isNaN(count) || count < 0) {
    alert('Quantity must be 0 or higher!');
    return;
  }

  const old = getStock(cId, oId);
  setStock(cId, oId, count);

  state.history.unshift({
    id: 'mov-' + Date.now(),
    date: new Date().toISOString(),
    type: 'RECEIVED',
    fromOfficeId: null,
    toOfficeId: oId,
    componentId: cId,
    count: Math.abs(count - old),
    staffName: state.currentUser ? state.currentUser.name : 'Admin',
    note: `Direct count adjustment from ${old} to ${count}. ${note}`
  });

  saveData();
  closeModal('modal-new');
  renderApp();
  renderSketchMap();
  showToast(`Updated stock count to ${count} units!`, 'success');
}

// Bulk Data Management
function exportDataJSON() {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state, null, 2));
  const dl = document.createElement('a');
  dl.setAttribute("href", dataStr);
  dl.setAttribute("download", `aurora_loc_backup_${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(dl);
  dl.click();
  dl.remove();
  showToast('Database exported to JSON file!', 'success');
}

function triggerImportJSON() {
  document.getElementById('import-file-input').click();
}

function handleFileImport(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(event) {
    try {
      const imported = JSON.parse(event.target.result);
      if (imported.offices && imported.components && imported.stocks) {
        state = imported;
        saveData();
        renderApp();
        renderGoogleMarkers();
        renderMapMarkers();
        renderSketchMap();
        closeModal('modal-new');
        showToast('All database records restored successfully!', 'success');
      } else {
        alert('Invalid backup file structure.');
      }
    } catch (err) {
      alert('Error parsing JSON backup file: ' + err.message);
    }
  };
  reader.readAsText(file);
}

function exportToCSV() {
  if (state.components.length === 0) {
    alert('No components to export.');
    return;
  }

  let headers = ['Component Code', 'Name', 'Category', 'Unit', 'Min Threshold'];
  state.offices.forEach(o => headers.push(`"Pin #${o.number} ${o.name} (${o.city})"`));
  headers.push('Total Units');

  let rows = [headers.join(',')];

  state.components.forEach(c => {
    let row = [
      `"${c.code}"`,
      `"${c.name.replace(/"/g, '""')}"`,
      `"${(c.category || '').replace(/"/g, '""')}"`,
      `"${c.unit || 'pcs'}"`,
      c.minStock
    ];

    let tot = 0;
    state.offices.forEach(o => {
      const q = getStock(c.id, o.id);
      tot += q;
      row.push(q);
    });

    row.push(tot);
    rows.push(row.join(','));
  });

  const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `aurora_inventory_report_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  link.remove();
  showToast('Inventory report exported to CSV / Excel!', 'success');
}

function clearAllUserData() {
  if (confirm('Are you sure you want to clear all data? This will wipe all offices, components, staff, and history so you can start completely fresh with real data.')) {
    state = JSON.parse(JSON.stringify(INITIAL_DATA));
    selectedOfficeId = null;
    saveData();
    renderApp();
    renderGoogleMarkers();
    renderMapMarkers();
    renderSketchMap();
    closeModal('modal-new');
    showToast('Database wiped clean. Ready for new data entry!', 'info');
  }
}

function resetToDefaultData() {
  clearAllUserData();
}

window.clearAllUserData = clearAllUserData;
window.resetToDefaultData = resetToDefaultData;

// UI Views
function openView(viewName) {
  currentView = viewName;

  document.querySelectorAll('.sidebar-nav-btn').forEach(btn => {
    if (btn.dataset.view === viewName) {
      btn.classList.add('bg-blue-600', 'text-white', 'shadow-md');
      btn.classList.remove('text-slate-600', 'hover:bg-slate-100', 'dark:text-slate-300', 'dark:hover:bg-slate-800');
    } else {
      btn.classList.remove('bg-blue-600', 'text-white', 'shadow-md');
      btn.classList.add('text-slate-600', 'hover:bg-slate-100', 'dark:text-slate-300', 'dark:hover:bg-slate-800');
    }
  });

  if (viewName === 'ask') {
    if (state.currentUser && state.currentUser.role === 'Staff') {
      openStaffAskModal();
    } else {
      openAdminRequestsModal();
    }
  } else if (viewName === 'moving') {
    if (state.offices.length < 2) {
      alert('You need at least 2 branch offices created to move stock between locations. Please go to "New" -> "Office / Map Pin" first.');
      openView('new');
      switchNewTab('office');
      return;
    }
    if (state.components.length === 0) {
      alert('No components available in inventory to move. Please go to "New" -> "Component" first.');
      openView('new');
      switchNewTab('comp');
      return;
    }
    openQuickMoveModal(state.components[0]?.id, selectedOfficeId || state.offices[0]?.id);
  } else if (viewName === 'received') {
    if (state.offices.length === 0) {
      alert('No offices found! Please create a branch office in "New" before receiving stock.');
      openView('new');
      switchNewTab('office');
      return;
    }
    if (state.components.length === 0) {
      alert('No components found! Please create a component in "New" before receiving stock.');
      openView('new');
      switchNewTab('comp');
      return;
    }
    openModal('modal-received');
  } else if (viewName === 'history') {
    openModal('modal-history');
  } else if (viewName === 'staff') {
    openStaffListModal();
  } else if (viewName === 'new') {
    openModal('modal-new');
    switchNewTab('comp');
  }
}

function openModal(modalId) {
  const m = document.getElementById(modalId);
  if (m) {
    m.classList.remove('hidden');
    m.classList.add('flex');
    win11RegisterOpenModal(modalId);
    if (window.lucide) lucide.createIcons();
  }
}

function closeModal(modalId) {
  const m = document.getElementById(modalId);
  if (m) {
    m.classList.add('hidden');
    m.classList.remove('flex');
    win11RegisterCloseModal(modalId);
  }
}

// Event Listeners
function setupEventListeners() {
  document.getElementById('login-form')?.addEventListener('submit', handleLogin);
  document.getElementById('ask-form')?.addEventListener('submit', handleAskSubmit);

  const staffImgInput = document.getElementById('staff-text-comp-image-file');
  if (staffImgInput) {
    staffImgInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64 = event.target.result;
          const dataInput = document.getElementById('staff-text-comp-image-data');
          const preview = document.getElementById('staff-text-img-preview');
          const previewWrap = document.getElementById('staff-text-img-preview-wrap');
          const label = document.getElementById('staff-text-img-label');
          if (dataInput) dataInput.value = base64;
          if (preview) preview.src = base64;
          if (previewWrap) previewWrap.classList.remove('hidden');
          if (label) label.textContent = 'Change Image';
        };
        reader.readAsDataURL(file);
      }
    });
  }
  document.getElementById('admin-direct-send-form')?.addEventListener('submit', handleAdminDirectSendSubmit);
  document.getElementById('move-form')?.addEventListener('submit', handleMoveSubmit);
  document.getElementById('received-form')?.addEventListener('submit', handleReceivedSubmit);
  document.getElementById('edit-comp-form')?.addEventListener('submit', handleEditComponentSubmit);
  
  document.getElementById('new-comp-form')?.addEventListener('submit', handleNewComponentSubmit);
  document.getElementById('new-off-form')?.addEventListener('submit', handleNewOfficeSubmit);
  document.getElementById('new-staff-form')?.addEventListener('submit', handleNewStaffSubmit);
  document.getElementById('staff-manage-form')?.addEventListener('submit', handleStaffManageSubmit);
  document.getElementById('staff-modal-search-input')?.addEventListener('input', () => {
    renderStaffModalList();
    if (window.lucide) lucide.createIcons();
  });
  document.getElementById('quick-stock-form')?.addEventListener('submit', handleQuickStockSubmit);
  document.getElementById('import-file-input')?.addEventListener('change', handleFileImport);

  document.getElementById('ask-office-select')?.addEventListener('change', syncAskStaffName);
  document.getElementById('move-from-select')?.addEventListener('change', updateMoveAvailableInfo);
  document.getElementById('move-component-select')?.addEventListener('change', updateMoveAvailableInfo);
  document.getElementById('quick-stock-office-select')?.addEventListener('change', syncQuickStockCurrent);
  document.getElementById('quick-stock-comp-select')?.addEventListener('change', syncQuickStockCurrent);

  window.addEventListener('resize', () => {
    if (leafletMap) leafletMap.invalidateSize();
  });

  // Live Google Location Link Coordinate Detector
  const offLinkInput = document.getElementById('new-off-location-link');
  if (offLinkInput) {
    let resolveDebounceTimer = null;

    const handleLinkInput = async () => {
      const val = offLinkInput.value.trim();
      const statusSpan = document.getElementById('new-off-coords-preview');
      if (!val) {
        if (statusSpan) statusSpan.textContent = 'Paste Google Maps URL to auto-detect GPS pin';
        offLinkInput.dataset.detectedLat = '';
        offLinkInput.dataset.detectedLng = '';
        return;
      }

      // 1. Direct synchronous extraction (instant for full Google Maps links, DMS, coordinates, !3d!4d, @lat,lng)
      const directCoords = extractCoordinatesFromGoogleUrl(val);
      if (directCoords && isValidLatLng(directCoords.lat, directCoords.lng)) {
        offLinkInput.dataset.detectedLat = directCoords.lat;
        offLinkInput.dataset.detectedLng = directCoords.lng;
        if (statusSpan) {
          statusSpan.innerHTML = `<span class="text-emerald-600 dark:text-emerald-400 font-bold">✓ Exact GPS Pinpoint: ${directCoords.lat.toFixed(5)}° N, ${directCoords.lng.toFixed(5)}° E</span>`;
        }
        return;
      }

      // 2. Check if place name / address is recognized in the URL
      const placeName = extractPlaceNameFromGoogleUrl(val);
      if (placeName && statusSpan) {
        statusSpan.innerHTML = `<span class="text-emerald-600 dark:text-emerald-400 font-bold">✓ Place recognized: "${escapeHtml(placeName)}"</span>`;
      }

      // 3. If short link (maps.app.goo.gl or goo.gl/maps), resolve asynchronously
      if (/maps\.app\.goo\.gl|goo\.gl\/maps/i.test(val)) {
        if (statusSpan) {
          statusSpan.innerHTML = `<span class="text-blue-600 dark:text-blue-400 font-bold flex items-center gap-1.5"><span class="inline-block animate-spin">⏳</span> Detecting GPS coordinates from Google Maps link...</span>`;
        }

        clearTimeout(resolveDebounceTimer);
        resolveDebounceTimer = setTimeout(async () => {
          const resolved = await resolveShortGoogleMapsUrl(val);
          if (resolved && isValidLatLng(resolved.lat, resolved.lng)) {
            offLinkInput.dataset.detectedLat = resolved.lat;
            offLinkInput.dataset.detectedLng = resolved.lng;
            if (statusSpan) {
              statusSpan.innerHTML = `<span class="text-emerald-600 dark:text-emerald-400 font-bold">✓ Verified GPS Pinpoint: ${resolved.lat.toFixed(5)}° N, ${resolved.lng.toFixed(5)}° E</span>`;
            }
          } else if (statusSpan) {
            statusSpan.innerHTML = `<span class="text-blue-600 dark:text-blue-400">Google link received • Pin will be placed on map when saving</span>`;
          }
        }, 300);
        return;
      }

      if (statusSpan && !placeName) {
        statusSpan.innerHTML = `<span class="text-blue-600 dark:text-blue-400">Link received • GPS coordinates will be resolved upon saving</span>`;
      }
    };

    offLinkInput.addEventListener('input', handleLinkInput);
    offLinkInput.addEventListener('change', handleLinkInput);
    offLinkInput.addEventListener('paste', () => setTimeout(handleLinkInput, 50));
  }

  const handleOfficeCompFilter = (q) => {
    q = (q || '').toLowerCase().trim();
    document.querySelectorAll('#per-office-components-container > div').forEach(card => {
      const text = card.textContent.toLowerCase();
      card.style.display = (!q || text.includes(q)) ? '' : 'none';
    });
  };

  document.getElementById('search-input')?.addEventListener('input', (e) => {
    handleOfficeCompFilter(e.target.value);
  });

  document.getElementById('office-comp-search-input')?.addEventListener('input', (e) => {
    handleOfficeCompFilter(e.target.value);
  });

  document.getElementById('staff-search-input')?.addEventListener('input', (e) => {
    const q = e.target.value.toLowerCase().trim();
    document.querySelectorAll('.staff-comp-entry, .staff-comp-row').forEach(row => {
      const text = row.textContent.toLowerCase();
      row.style.display = (!q || text.includes(q)) ? '' : 'none';
    });
  });

  // Initialize Windows 11 Page Resizers & Window Controls
  initWin11PageResizers();
  initWin11WindowManager();
}

function showToast(msg, type = 'info') {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toast-msg');
  if (!toast || !toastMsg) return;

  toastMsg.textContent = msg;
  toast.classList.remove('translate-y-24', 'opacity-0');
  toast.classList.add('translate-y-0', 'opacity-100');

  setTimeout(() => {
    toast.classList.add('translate-y-24', 'opacity-0');
    toast.classList.remove('translate-y-0', 'opacity-100');
  }, 2500);
}

// =========================================================
// WINDOWS 11 PAGE RESIZERS & WINDOW MANAGER SYSTEM
// =========================================================

let win11TopZIndex = 60;
const win11ModalsMeta = {
  'modal-asking': { title: 'Component Requests', icon: 'hand' },
  'modal-moving': { title: 'Stock Transfer', icon: 'arrow-left-right' },
  'modal-edit-component': { title: 'Edit Component', icon: 'edit-3' },
  'modal-received': { title: 'Receive Stock', icon: 'package-plus' },
  'modal-history': { title: 'Activity History', icon: 'history' },
  'modal-staff': { title: 'Staff List', icon: 'users' },
  'modal-new': { title: 'Creation Suite', icon: 'plus-circle' }
};

const win11OpenModals = new Map();

function initWin11PageResizers() {
  const resizer = document.getElementById('page-layout-resizer');
  const rightAside = document.getElementById('right-panel-aside');
  if (resizer && rightAside) {
    // Restore saved width from localStorage
    const savedWidth = parseInt(localStorage.getItem('aurora_aside_width'), 10);
    if (savedWidth && window.innerWidth >= 768) {
      const clamped = Math.max(280, Math.min(Math.floor(window.innerWidth * 0.82), savedWidth));
      rightAside.style.width = clamped + 'px';
      if (typeof leafletMap !== 'undefined' && leafletMap) {
        setTimeout(() => leafletMap.invalidateSize(), 150);
      }
    }

    let isDragging = false;
    let startX = 0;
    let startWidth = 0;

    const onPointerDown = (e) => {
      isDragging = true;
      startX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
      startWidth = rightAside.offsetWidth;
      resizer.classList.add('is-dragging');
      document.body.classList.add('select-none');
      document.body.style.cursor = 'col-resize';
      window.addEventListener('mousemove', onPointerMove, { passive: false });
      window.addEventListener('touchmove', onPointerMove, { passive: false });
      window.addEventListener('mouseup', onPointerUp);
      window.addEventListener('touchend', onPointerUp);
    };

    const onPointerMove = (e) => {
      if (!isDragging) return;
      if (e.cancelable) e.preventDefault();
      const currentX = e.clientX || (e.touches && e.touches[0].clientX) || startX;
      const delta = currentX - startX;
      // Since aside is on right, dragging left increases width
      const newWidth = Math.max(280, Math.min(Math.floor(window.innerWidth * 0.82), startWidth - delta));
      rightAside.style.width = newWidth + 'px';
      if (typeof leafletMap !== 'undefined' && leafletMap) {
        leafletMap.invalidateSize();
      }
    };

    const onPointerUp = () => {
      if (!isDragging) return;
      isDragging = false;
      resizer.classList.remove('is-dragging');
      document.body.classList.remove('select-none');
      document.body.style.cursor = '';
      window.removeEventListener('mousemove', onPointerMove);
      window.removeEventListener('touchmove', onPointerMove);
      window.removeEventListener('mouseup', onPointerUp);
      window.removeEventListener('touchend', onPointerUp);
      localStorage.setItem('aurora_aside_width', rightAside.offsetWidth);
      if (typeof leafletMap !== 'undefined' && leafletMap) {
        leafletMap.invalidateSize();
      }
    };

    resizer.addEventListener('mousedown', onPointerDown);
    resizer.addEventListener('touchstart', onPointerDown, { passive: true });

    // Double click to toggle 50:50 split vs default 430px
    resizer.addEventListener('dblclick', () => {
      const currentW = rightAside.offsetWidth;
      const halfW = Math.floor(window.innerWidth * 0.5);
      if (Math.abs(currentW - 430) < 40) {
        rightAside.style.width = halfW + 'px';
        localStorage.setItem('aurora_aside_width', halfW);
        showToast('✓ Split 50 / 50 (Windows 11 Snap)', 'info');
      } else {
        rightAside.style.width = '430px';
        localStorage.setItem('aurora_aside_width', '430');
        showToast('✓ Reset to Default Width (430px)', 'info');
      }
      if (typeof leafletMap !== 'undefined' && leafletMap) {
        leafletMap.invalidateSize();
      }
    });
  }

  // Horizontal splitter for Office List vs Components
  const hSplitter = document.getElementById('office-list-h-splitter');
  const officeListContainer = document.getElementById('office-list-container');
  if (hSplitter && officeListContainer) {
    const savedH = parseInt(localStorage.getItem('aurora_office_list_height'), 10);
    if (savedH) {
      officeListContainer.style.maxHeight = savedH + 'px';
    }

    let isHDragging = false;
    let startY = 0;
    let startHeight = 0;

    const onHDown = (e) => {
      isHDragging = true;
      startY = e.clientY || (e.touches && e.touches[0].clientY) || 0;
      startHeight = officeListContainer.offsetHeight;
      hSplitter.classList.add('is-dragging');
      document.body.classList.add('select-none');
      document.body.style.cursor = 'row-resize';
      window.addEventListener('mousemove', onHMove, { passive: false });
      window.addEventListener('touchmove', onHMove, { passive: false });
      window.addEventListener('mouseup', onHUp);
      window.addEventListener('touchend', onHUp);
    };

    const onHMove = (e) => {
      if (!isHDragging) return;
      if (e.cancelable) e.preventDefault();
      const currentY = e.clientY || (e.touches && e.touches[0].clientY) || startY;
      const delta = currentY - startY;
      const newHeight = Math.max(70, Math.min(460, startHeight + delta));
      officeListContainer.style.maxHeight = newHeight + 'px';
    };

    const onHUp = () => {
      if (!isHDragging) return;
      isHDragging = false;
      hSplitter.classList.remove('is-dragging');
      document.body.classList.remove('select-none');
      document.body.style.cursor = '';
      window.removeEventListener('mousemove', onHMove);
      window.removeEventListener('touchmove', onHMove);
      window.removeEventListener('mouseup', onHUp);
      window.removeEventListener('touchend', onHUp);
      localStorage.setItem('aurora_office_list_height', officeListContainer.offsetHeight);
    };

    hSplitter.addEventListener('mousedown', onHDown);
    hSplitter.addEventListener('touchstart', onHDown, { passive: true });

    hSplitter.addEventListener('dblclick', () => {
      officeListContainer.style.maxHeight = '144px';
      localStorage.removeItem('aurora_office_list_height');
      showToast('✓ Office List Height Reset', 'info');
    });
  }

  // Close snap menu if clicked outside
  window.addEventListener('click', (e) => {
    const snapBtn = document.getElementById('win11-snap-btn');
    const snapMenu = document.getElementById('win11-snap-menu');
    if (snapMenu && !snapMenu.classList.contains('hidden')) {
      if (!snapMenu.contains(e.target) && !snapBtn?.contains(e.target)) {
        snapMenu.classList.add('hidden');
      }
    }
  });
}

function toggleWin11SnapMenu() {
  const menu = document.getElementById('win11-snap-menu');
  if (menu) {
    menu.classList.toggle('hidden');
    if (window.lucide) lucide.createIcons();
  }
}

function applyWin11SnapLayout(mode) {
  const rightAside = document.getElementById('right-panel-aside');
  const menu = document.getElementById('win11-snap-menu');
  if (menu) menu.classList.add('hidden');
  if (!rightAside) return;

  const totalW = window.innerWidth;
  if (mode === '50-50') {
    const target = Math.floor(totalW * 0.5);
    rightAside.style.width = target + 'px';
    localStorage.setItem('aurora_aside_width', target);
    showToast('✓ Windows 11 Snap: Split 50 / 50', 'info');
  } else if (mode === '70-30') {
    const target = Math.max(280, Math.floor(totalW * 0.28));
    rightAside.style.width = target + 'px';
    localStorage.setItem('aurora_aside_width', target);
    showToast('✓ Windows 11 Snap: Wide Map View', 'info');
  } else if (mode === '30-70') {
    const target = Math.min(Math.floor(totalW * 0.68), totalW - 280);
    rightAside.style.width = target + 'px';
    localStorage.setItem('aurora_aside_width', target);
    showToast('✓ Windows 11 Snap: Wide Inventory View', 'info');
  } else if (mode === 'default') {
    rightAside.style.width = '430px';
    localStorage.setItem('aurora_aside_width', '430');
    showToast('✓ Windows 11 Snap: Default Layout (430px)', 'info');
  }

  if (typeof leafletMap !== 'undefined' && leafletMap) {
    setTimeout(() => leafletMap.invalidateSize(), 60);
  }
}

function toggleWin11Fullscreen() {
  const menu = document.getElementById('win11-snap-menu');
  if (menu) menu.classList.add('hidden');
  const txt = document.getElementById('fullscreen-btn-text');

  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen?.().catch(() => {});
    if (txt) txt.textContent = 'Exit Fullscreen';
    showToast('✓ Entered Fullscreen Mode (Windows 11)', 'info');
  } else {
    document.exitFullscreen?.().catch(() => {});
    if (txt) txt.textContent = 'Toggle Fullscreen Page';
    showToast('Exited Fullscreen', 'info');
  }
}

function initWin11WindowManager() {
  document.querySelectorAll('.win11-window').forEach(windowCard => {
    if (windowCard.dataset.win11Inited) return;
    windowCard.dataset.win11Inited = 'true';

    const modalOuter = windowCard.closest('[id^="modal-"]');
    const modalId = modalOuter ? modalOuter.id : '';

    // Bring to front on click
    windowCard.addEventListener('mousedown', () => {
      win11BringToFront(windowCard, modalId);
    });

    // 1. Draggable Titlebar
    const titlebar = windowCard.querySelector('.win11-titlebar');
    if (titlebar) {
      let isDragging = false;
      let startX = 0, startY = 0;
      let initialLeft = 0, initialTop = 0;

      const onTitleDown = (e) => {
        if (e.target.closest('button, input, select, textarea, a, .win11-window-controls')) return;
        if (windowCard.classList.contains('is-maximized')) return;

        isDragging = true;
        win11BringToFront(windowCard, modalId);

        const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
        const clientY = e.clientY || (e.touches && e.touches[0].clientY) || 0;
        startX = clientX;
        startY = clientY;

        const rect = windowCard.getBoundingClientRect();
        initialLeft = rect.left;
        initialTop = rect.top;

        // Switch to fixed coordinates
        windowCard.style.position = 'fixed';
        windowCard.style.margin = '0';
        windowCard.style.transform = 'none';
        windowCard.style.left = initialLeft + 'px';
        windowCard.style.top = initialTop + 'px';
        windowCard.style.width = rect.width + 'px';

        document.body.classList.add('select-none');
        document.body.style.cursor = 'grabbing';

        window.addEventListener('mousemove', onTitleMove, { passive: false });
        window.addEventListener('touchmove', onTitleMove, { passive: false });
        window.addEventListener('mouseup', onTitleUp);
        window.addEventListener('touchend', onTitleUp);
      };

      const onTitleMove = (e) => {
        if (!isDragging) return;
        if (e.cancelable) e.preventDefault();
        const clientX = e.clientX || (e.touches && e.touches[0].clientX) || startX;
        const clientY = e.clientY || (e.touches && e.touches[0].clientY) || startY;

        const dx = clientX - startX;
        const dy = clientY - startY;

        const newLeft = Math.max(8, Math.min(window.innerWidth - 120, initialLeft + dx));
        const newTop = Math.max(8, Math.min(window.innerHeight - 60, initialTop + dy));

        windowCard.style.left = newLeft + 'px';
        windowCard.style.top = newTop + 'px';
      };

      const onTitleUp = () => {
        if (!isDragging) return;
        isDragging = false;
        document.body.classList.remove('select-none');
        document.body.style.cursor = '';
        window.removeEventListener('mousemove', onTitleMove);
        window.removeEventListener('touchmove', onTitleMove);
        window.removeEventListener('mouseup', onTitleUp);
        window.removeEventListener('touchend', onTitleUp);
      };

      titlebar.addEventListener('mousedown', onTitleDown);
      titlebar.addEventListener('touchstart', onTitleDown, { passive: true });

      // Double click titlebar to toggle maximize
      titlebar.addEventListener('dblclick', (e) => {
        if (e.target.closest('button, input, select, textarea, a, .win11-window-controls')) return;
        if (modalId) win11ToggleMaximizeModal(modalId);
      });
    }

    // 2. Corner Resize Grip
    const grip = windowCard.querySelector('.win11-resize-grip');
    if (grip) {
      let isResizing = false;
      let startX = 0, startY = 0;
      let startW = 0, startH = 0;

      const onGripDown = (e) => {
        if (windowCard.classList.contains('is-maximized')) return;
        isResizing = true;
        win11BringToFront(windowCard, modalId);

        const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
        const clientY = e.clientY || (e.touches && e.touches[0].clientY) || 0;
        startX = clientX;
        startY = clientY;

        const rect = windowCard.getBoundingClientRect();
        startW = rect.width;
        startH = rect.height;

        windowCard.style.position = 'fixed';
        windowCard.style.margin = '0';
        windowCard.style.transform = 'none';
        windowCard.style.left = rect.left + 'px';
        windowCard.style.top = rect.top + 'px';
        windowCard.style.maxWidth = 'none';
        windowCard.style.maxHeight = 'none';

        document.body.classList.add('select-none');
        document.body.style.cursor = 'nwse-resize';

        window.addEventListener('mousemove', onGripMove, { passive: false });
        window.addEventListener('touchmove', onGripMove, { passive: false });
        window.addEventListener('mouseup', onGripUp);
        window.addEventListener('touchend', onGripUp);
      };

      const onGripMove = (e) => {
        if (!isResizing) return;
        if (e.cancelable) e.preventDefault();
        const clientX = e.clientX || (e.touches && e.touches[0].clientX) || startX;
        const clientY = e.clientY || (e.touches && e.touches[0].clientY) || startY;

        const newW = Math.max(300, Math.min(window.innerWidth - 20, startW + (clientX - startX)));
        const newH = Math.max(180, Math.min(window.innerHeight - 20, startH + (clientY - startY)));

        windowCard.style.width = newW + 'px';
        windowCard.style.height = newH + 'px';
      };

      const onGripUp = () => {
        if (!isResizing) return;
        isResizing = false;
        document.body.classList.remove('select-none');
        document.body.style.cursor = '';
        window.removeEventListener('mousemove', onGripMove);
        window.removeEventListener('touchmove', onGripMove);
        window.removeEventListener('mouseup', onGripUp);
        window.removeEventListener('touchend', onGripUp);
      };

      grip.addEventListener('mousedown', onGripDown);
      grip.addEventListener('touchstart', onGripDown, { passive: true });
    }
  });
}

function win11BringToFront(windowCard, modalId) {
  if (!windowCard) return;
  win11TopZIndex += 2;
  const modalOuter = windowCard.closest('[id^="modal-"]');
  if (modalOuter) {
    modalOuter.style.zIndex = win11TopZIndex;
  }
  windowCard.style.zIndex = win11TopZIndex + 1;
  updateWin11Taskbar();
}

function win11RegisterOpenModal(modalId) {
  const meta = win11ModalsMeta[modalId] || { title: modalId.replace('modal-', ''), icon: 'app-window' };
  win11OpenModals.set(modalId, {
    modalId,
    title: meta.title,
    icon: meta.icon,
    isMinimized: false,
    isMaximized: false
  });

  const m = document.getElementById(modalId);
  const card = m?.querySelector('.win11-window');
  if (card) {
    card.style.display = '';
    win11BringToFront(card, modalId);
  }
  initWin11WindowManager();
  updateWin11Taskbar();
}

function win11RegisterCloseModal(modalId) {
  win11OpenModals.delete(modalId);
  const m = document.getElementById(modalId);
  const card = m?.querySelector('.win11-window');
  if (card) {
    card.style.display = '';
    card.classList.remove('is-maximized');
  }
  updateWin11Taskbar();
}

function win11MinimizeModal(modalId) {
  const info = win11OpenModals.get(modalId);
  if (info) {
    info.isMinimized = true;
  }
  const m = document.getElementById(modalId);
  const card = m?.querySelector('.win11-window');
  if (card) {
    card.style.display = 'none';
  }
  if (m) {
    m.classList.remove('flex');
    m.classList.add('hidden');
  }
  updateWin11Taskbar();
  showToast(`Minimized "${info?.title || 'Window'}" to Taskbar`, 'info');
}

function win11RestoreModal(modalId) {
  const info = win11OpenModals.get(modalId);
  if (info) {
    info.isMinimized = false;
  }
  const m = document.getElementById(modalId);
  const card = m?.querySelector('.win11-window');
  if (m) {
    m.classList.remove('hidden');
    m.classList.add('flex');
  }
  if (card) {
    card.style.display = '';
    win11BringToFront(card, modalId);
  }
  updateWin11Taskbar();
}

function win11ToggleMaximizeModal(modalId) {
  const m = document.getElementById(modalId);
  const card = m?.querySelector('.win11-window');
  if (!card) return;

  const info = win11OpenModals.get(modalId);
  const isMax = card.classList.contains('is-maximized');
  const maxIcon = card.querySelector('.win11-max-icon');

  if (!isMax) {
    // Save current bounds
    card.dataset.prevLeft = card.style.left;
    card.dataset.prevTop = card.style.top;
    card.dataset.prevWidth = card.style.width;
    card.dataset.prevHeight = card.style.height;

    card.classList.add('is-maximized');
    if (maxIcon) maxIcon.innerHTML = '&#10065;'; // restore symbol
    if (info) info.isMaximized = true;
    showToast('Window Maximized (Windows 11)', 'info');
  } else {
    card.classList.remove('is-maximized');
    card.style.left = card.dataset.prevLeft || '';
    card.style.top = card.dataset.prevTop || '';
    card.style.width = card.dataset.prevWidth || '';
    card.style.height = card.dataset.prevHeight || '';
    if (maxIcon) maxIcon.innerHTML = '&#9634;'; // maximize symbol
    if (info) info.isMaximized = false;
  }
  win11BringToFront(card, modalId);
}

function updateWin11Taskbar() {
  const dock = document.getElementById('win11-taskbar-dock');
  const itemsContainer = document.getElementById('win11-taskbar-items');
  if (!dock || !itemsContainer) return;

  if (win11OpenModals.size === 0) {
    dock.classList.add('hidden');
    itemsContainer.innerHTML = '';
    return;
  }

  dock.classList.remove('hidden');
  const itemsHtml = [];
  win11OpenModals.forEach((info) => {
    const isMin = info.isMinimized;
    const itemClass = isMin 
      ? 'bg-slate-100/70 dark:bg-slate-800/60 opacity-60 hover:opacity-100 text-slate-500'
      : 'bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-900/60 text-blue-700 dark:text-blue-300 font-bold';

    itemsHtml.push(`
      <button 
        type="button" 
        onclick="${isMin ? `win11RestoreModal('${info.modalId}')` : `win11BringToFront(document.querySelector('#${info.modalId} .win11-window'), '${info.modalId}')`}" 
        class="flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs transition cursor-pointer hover:scale-105 ${itemClass}"
        title="${info.title} (${isMin ? 'Click to Restore' : 'Active'})"
      >
        <span class="w-1.5 h-1.5 rounded-full ${isMin ? 'bg-slate-400' : 'bg-emerald-500'}"></span>
        <i data-lucide="${info.icon || 'app-window'}" class="w-3.5 h-3.5"></i>
        <span class="max-w-[120px] truncate text-[11px]">${escapeHtml(info.title)}</span>
      </button>
    `);
  });

  itemsContainer.innerHTML = itemsHtml.join('');
  if (window.lucide) lucide.createIcons();
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

document.addEventListener('DOMContentLoaded', initApp);

// =========================================================
// MONGODB ATLAS CLOUD SYNCHRONIZATION ENGINE
// =========================================================
const MONGO_API_BASE = (window.AURORA_BACKEND_URL)
  ? window.AURORA_BACKEND_URL
  : (window.location.origin.includes('vercel.app') || window.location.port.includes('5000'))
    ? ''
    : (window.location.protocol === 'file:' ? 'http://localhost:5000' : '');
let isMongoOnline = false;
let mongoSyncTimeout = null;

async function checkMongoConnection(showToastAlert = false) {
  // If running on GitHub Pages without a backend, gracefully use local storage
  if (window.location.origin.includes('github.io') && !window.AURORA_BACKEND_URL) {
    isMongoOnline = false;
    updateMongoBadges(false);
    if (showToastAlert) {
      showToast(`GitHub Pages is static-only (Local Storage mode active). Use Vercel or local server for MongoDB Atlas live sync.`, 'info');
    }
    return false;
  }
  try {
    const res = await fetch(`${MONGO_API_BASE}/api/status`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      cache: 'no-cache'
    });
    
    let data = null;
    try {
      data = await res.json();
    } catch(jsonErr) {}

    if (res.ok && data && data.status === 'connected') {
      isMongoOnline = true;
      updateMongoBadges(true, data.latencyMs);
      updateMongoModalStats(data);
      if (showToastAlert) {
        showToast(`✓ MongoDB Atlas Live! Connected to ${data.database} (${data.latencyMs}ms)`, 'success');
      }
      return true;
    } else {
      const helpMsg = data && data.help ? data.help : (data && data.error ? data.error : `HTTP ${res.status}`);
      throw new Error(helpMsg);
    }
  } catch (err) {
    isMongoOnline = false;
    updateMongoBadges(false);
    if (showToastAlert) {
      showToast(`MongoDB Offline: ${err.message}`, 'error');
    }
    return false;
  }
}

function updateMongoBadges(online, latencyMs = 0) {
  const badges = [
    document.getElementById('admin-mongo-badge'),
    document.getElementById('staff-mongo-badge')
  ];

  badges.forEach(b => {
    if (!b) return;
    const dot = b.querySelector('span:first-child');
    const text = b.querySelector('.mongo-badge-text');

    if (online) {
      b.classList.remove('bg-amber-50', 'text-amber-700', 'border-amber-200', 'dark:bg-amber-950/60', 'dark:text-amber-300', 'dark:border-amber-800');
      b.classList.add('bg-emerald-50', 'text-emerald-700', 'border-emerald-200', 'dark:bg-emerald-950/60', 'dark:text-emerald-300', 'dark:border-emerald-800');
      if (dot) {
        dot.className = 'w-2 h-2 rounded-full bg-emerald-500 animate-pulse';
      }
      if (text) text.textContent = latencyMs ? `🍃 MongoDB Live (${latencyMs}ms)` : '🍃 MongoDB Live';
    } else {
      b.classList.remove('bg-emerald-50', 'text-emerald-700', 'border-emerald-200', 'dark:bg-emerald-950/60', 'dark:text-emerald-300', 'dark:border-emerald-800');
      b.classList.add('bg-amber-50', 'text-amber-700', 'border-amber-200', 'dark:bg-amber-950/60', 'dark:text-amber-300', 'dark:border-amber-800');
      if (dot) {
        dot.className = 'w-2 h-2 rounded-full bg-amber-500';
      }
      if (text) text.textContent = '🍃 MongoDB Offline (Local)';
    }
  });

  const modalBadge = document.getElementById('mongo-modal-status-badge');
  if (modalBadge) {
    if (online) {
      modalBadge.className = 'px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200';
      modalBadge.textContent = 'CONNECTED (ONLINE)';
    } else {
      modalBadge.className = 'px-2.5 py-0.5 rounded-full text-[10px] font-black bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200';
      modalBadge.textContent = 'OFFLINE (LOCAL MODE)';
    }
  }
}

function updateMongoModalStats(data) {
  const counts = data.counts || {};
  const offEl = document.getElementById('mongo-count-offices');
  const stEl = document.getElementById('mongo-count-staff');
  const compEl = document.getElementById('mongo-count-components');

  if (offEl) offEl.textContent = counts.offices !== undefined ? counts.offices : state.offices.length;
  if (stEl) stEl.textContent = counts.staff !== undefined ? counts.staff : state.staff.length;
  if (compEl) compEl.textContent = counts.components !== undefined ? counts.components : state.components.length;
}

async function syncFromMongoDB(showToastAlert = false) {
  try {
    const res = await fetch(`${MONGO_API_BASE}/api/state`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      cache: 'no-cache'
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const result = await res.json();

    if (result && result.success && result.state) {
      const cloud = result.state;
      const hasCloudData = (cloud.offices && cloud.offices.length > 0) || (cloud.components && cloud.components.length > 0);
      const hasLocalData = (state.offices && state.offices.length > 0) || (state.components && state.components.length > 0);

      if (hasCloudData) {
        state.offices = cloud.offices || [];
        state.staff = cloud.staff || [];
        state.components = cloud.components || [];
        state.stocks = cloud.stocks || {};
        state.askRequests = cloud.askRequests || [];
        state.history = cloud.history || [];

        saveData(true);
        renderApp();
        if (selectedOfficeId && state.offices.some(o => o.id === selectedOfficeId)) {
          selectOffice(selectedOfficeId);
        } else if (state.offices.length > 0) {
          selectOffice(state.offices[0].id);
        }

        if (showToastAlert) {
          showToast(`✓ Pulled ${state.offices.length} offices & ${state.components.length} components from MongoDB Atlas!`, 'success');
        }
      } else if (hasLocalData) {
        await syncToMongoDB(false);
      }
      isMongoOnline = true;
      updateMongoBadges(true);
    }
  } catch (err) {
    console.warn("Could not sync from MongoDB Atlas:", err.message);
    if (showToastAlert) {
      showToast("Cannot connect to MongoDB Atlas backend. Using local storage.", "info");
    }
  }
}

async function syncToMongoDB(showToastAlert = false) {
  try {
    const payload = {
      offices: state.offices || [],
      staff: state.staff || [],
      components: state.components || [],
      stocks: state.stocks || {},
      askRequests: state.askRequests || [],
      history: (state.history || []).slice(0, 200)
    };

    const res = await fetch(`${MONGO_API_BASE}/api/state`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    if (data && data.success) {
      isMongoOnline = true;
      updateMongoBadges(true);
      if (showToastAlert) {
        showToast('✓ State successfully persisted to MongoDB Atlas!', 'success');
      }
      return true;
    }
  } catch (err) {
    console.warn("Could not push to MongoDB Atlas:", err.message);
    if (showToastAlert) {
      showToast("Failed to push to MongoDB Atlas. Ensure server.py is running.", "error");
    }
    return false;
  }
}

function queueMongoSync() {
  if (mongoSyncTimeout) clearTimeout(mongoSyncTimeout);
  mongoSyncTimeout = setTimeout(() => {
    syncToMongoDB(false);
  }, 400);
}

window.checkMongoConnection = checkMongoConnection;
window.syncFromMongoDB = syncFromMongoDB;
window.syncToMongoDB = syncToMongoDB;
window.openEditComponentModal = openEditComponentModal;
window.handleEditComponentSubmit = handleEditComponentSubmit;
window.toggleCompFolder = toggleCompFolder;

// Windows 11 Global Helpers
window.initWin11PageResizers = initWin11PageResizers;
window.initWin11WindowManager = initWin11WindowManager;
window.toggleWin11SnapMenu = toggleWin11SnapMenu;
window.applyWin11SnapLayout = applyWin11SnapLayout;
window.toggleWin11Fullscreen = toggleWin11Fullscreen;
window.win11MinimizeModal = win11MinimizeModal;
window.win11RestoreModal = win11RestoreModal;
window.win11ToggleMaximizeModal = win11ToggleMaximizeModal;
window.win11BringToFront = win11BringToFront;
