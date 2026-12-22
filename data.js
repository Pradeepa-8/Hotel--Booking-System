/* ============================================================
   Grand Vista Hotel — Data Layer
   Simulates the 4 database tables using browser localStorage:
     admins | rooms | customers | bookings
   ============================================================ */
window.HBS = (function () {
  'use strict';

  var KEYS = {
    admins: 'hbs_admins',
    rooms: 'hbs_rooms',
    customers: 'hbs_customers',
    bookings: 'hbs_bookings',
    seeded: 'hbs_seeded_v2'
  };

  /* Room images (generated, keyed by room type) */
  var IMG = {
    'Standard Room': 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=modern+minimalist+hotel+standard+room+queen+bed+warm+neutral+tones+window+city+view+professional+interior+photography&image_size=landscape_4_3',
    'Superior Room': 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=elegant+superior+hotel+room+queen+bed+soft+linen+neutral+palette+large+window+morning+light+contemporary+interior+photography&image_size=landscape_4_3',
    'Deluxe Room': 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=luxury+deluxe+hotel+room+king+bed+navy+and+gold+accents+floor+to+ceiling+window+warm+lighting+interior+photography&image_size=landscape_4_3',
    'Club Room': 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=upscale+club+hotel+room+king+bed+dark+wood+accents+lounge+armchair+ambient+wall+lighting+luxury+interior+photography&image_size=landscape_4_3',
    'Junior Suite': 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=spacious+junior+hotel+suite+separate+living+area+sofa+elegant+contemporary+interior+golden+hour+light+photography&image_size=landscape_4_3',
    'Executive Suite': 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=executive+hotel+suite+with+work+desk+panoramic+city+skyline+view+sophisticated+navy+interior+design&image_size=landscape_4_3',
    'Family Room': 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=family+hotel+room+two+double+beds+bright+modern+interior+design+professional+photography&image_size=landscape_4_3',
    'Presidential Suite': 'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=opulent+presidential+hotel+suite+living+room+chandelier+marble+floors+luxury+five+star+interior+photography&image_size=landscape_4_3'
  };

  /* ---- Seed data for the 4 tables ---- */
  var SEED = {
    admins: [
      { admin_id: 'ADM-001', full_name: 'Arjun Kumar',      email: 'arjun.kumar@vistahotel.com',  role: 'Super Admin',           username: 'arjun.k' },
      { admin_id: 'ADM-002', full_name: 'Priya Raman',      email: 'priya.raman@vistahotel.com',  role: 'Reservations Manager',  username: 'priya.r' },
      { admin_id: 'ADM-003', full_name: 'David Fernandes',  email: 'david.f@vistahotel.com',      role: 'Front Desk Officer',    username: 'david.f' }
    ],
    rooms: [
      { room_id: 'RM-101', room_number: '101', room_type: 'Standard Room',      price_per_night: 3500,  capacity: 2, status: 'available',   amenities: ['Wi-Fi', 'AC', 'TV', 'Breakfast'],                 image: IMG['Standard Room'] },
      { room_id: 'RM-102', room_number: '102', room_type: 'Superior Room',      price_per_night: 4200,  capacity: 2, status: 'available',   amenities: ['Wi-Fi', 'AC', 'TV', 'Breakfast'],                 image: IMG['Superior Room'] },
      { room_id: 'RM-201', room_number: '201', room_type: 'Deluxe Room',        price_per_night: 5200,  capacity: 3, status: 'available',   amenities: ['Wi-Fi', 'AC', 'TV', 'Breakfast', 'City View'],    image: IMG['Deluxe Room'] },
      { room_id: 'RM-202', room_number: '202', room_type: 'Club Room',          price_per_night: 6000,  capacity: 3, status: 'occupied',    amenities: ['Wi-Fi', 'AC', 'TV', 'Lounge Access', 'Mini Bar'], image: IMG['Club Room'] },
      { room_id: 'RM-301', room_number: '301', room_type: 'Junior Suite',       price_per_night: 6800,  capacity: 3, status: 'available',   amenities: ['Wi-Fi', 'AC', 'TV', 'Living Area', 'Mini Bar'],   image: IMG['Junior Suite'] },
      { room_id: 'RM-302', room_number: '302', room_type: 'Family Room',        price_per_night: 7200,  capacity: 5, status: 'available',   amenities: ['Wi-Fi', 'AC', 'TV', '2 Beds', 'Breakfast'],       image: IMG['Family Room'] },
      { room_id: 'RM-401', room_number: '401', room_type: 'Executive Suite',    price_per_night: 8900,  capacity: 4, status: 'available',   amenities: ['Wi-Fi', 'AC', 'TV', 'Work Desk', 'Lounge Access'],image: IMG['Executive Suite'] },
      { room_id: 'RM-501', room_number: '501', room_type: 'Presidential Suite', price_per_night: 18500, capacity: 6, status: 'available',   amenities: ['Wi-Fi', 'AC', 'TV', 'Butler', 'Jacuzzi', 'Lounge'], image: IMG['Presidential Suite'] }
    ],
    customers: [
      { customer_id: 'CUS-1001', full_name: 'Rahul Menon',           email: 'rahul.menon@example.com',   phone: '+91 98400 12345', joined: '2025-11-02' },
      { customer_id: 'CUS-1002', full_name: 'Sneha Iyer',            email: 'sneha.iyer@example.com',    phone: '+91 98860 44556', joined: '2025-11-18' },
      { customer_id: 'CUS-1003', full_name: 'Emily Watson',          email: 'emily.watson@example.com',  phone: '+44 7700 900123', joined: '2025-12-01' },
      { customer_id: 'CUS-1004', full_name: 'Karthik Subramanian',   email: 'karthik.s@example.com',     phone: '+91 99620 77889', joined: '2025-12-09' }
    ],
    bookings: [
      { booking_id: 'BKG-5001', customer_id: 'CUS-1001', room_id: 'RM-201', check_in: '2026-01-05', check_out: '2026-01-08', guests: 2, total_amount: 15600, status: 'confirmed', created_at: '2025-12-10' },
      { booking_id: 'BKG-5002', customer_id: 'CUS-1002', room_id: 'RM-302', check_in: '2026-01-12', check_out: '2026-01-14', guests: 4, total_amount: 14400, status: 'pending',   created_at: '2025-12-14' },
      { booking_id: 'BKG-5003', customer_id: 'CUS-1003', room_id: 'RM-501', check_in: '2026-02-01', check_out: '2026-02-05', guests: 2, total_amount: 74000, status: 'confirmed', created_at: '2025-12-16' },
      { booking_id: 'BKG-5004', customer_id: 'CUS-1004', room_id: 'RM-101', check_in: '2026-01-20', check_out: '2026-01-21', guests: 1, total_amount: 3500,  status: 'cancelled', created_at: '2025-12-17' },
      { booking_id: 'BKG-5005', customer_id: 'CUS-1001', room_id: 'RM-401', check_in: '2026-03-10', check_out: '2026-03-13', guests: 2, total_amount: 26700, status: 'confirmed', created_at: '2025-12-19' }
    ]
  };

  /* ---- storage helpers ---- */
  function read(key) {
    try { return JSON.parse(localStorage.getItem(key)) || []; }
    catch (e) { return []; }
  }
  function write(key, val) { localStorage.setItem(key, JSON.stringify(val)); }

  function init() {
    if (localStorage.getItem(KEYS.seeded) === 'yes') return;
    write(KEYS.admins, SEED.admins);
    write(KEYS.rooms, SEED.rooms);
    write(KEYS.customers, SEED.customers);
    write(KEYS.bookings, SEED.bookings);
    localStorage.setItem(KEYS.seeded, 'yes');
  }

  function reset() {
    localStorage.removeItem(KEYS.seeded);
    init();
  }

  function nextId(prefix, list, key) {
    var max = 0;
    list.forEach(function (item) {
      var n = parseInt(String(item[key]).replace(/\D/g, ''), 10);
      if (!isNaN(n) && n > max) max = n;
    });
    return prefix + (max + 1);
  }

  return {
    IMG: IMG,
    init: init,
    reset: reset,

    getAdmins: function () { return read(KEYS.admins); },
    getRooms: function () { return read(KEYS.rooms); },
    getCustomers: function () { return read(KEYS.customers); },
    getBookings: function () { return read(KEYS.bookings); },

    saveAdmins: function (a) { write(KEYS.admins, a); },
    saveRooms: function (a) { write(KEYS.rooms, a); },
    saveCustomers: function (a) { write(KEYS.customers, a); },
    saveBookings: function (a) { write(KEYS.bookings, a); },

    nextId: nextId
  };
})();
