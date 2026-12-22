/* ============================================================
   Grand Vista — Application Logic
   Handles: room cards, booking form, booking list, admin tables
   ============================================================ */
(function () {
  'use strict';

  /* ---------- small utilities ---------- */
  function $(sel) { return document.querySelector(sel); }
  function $all(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  function money(n) { return '\u20B9' + Number(n || 0).toLocaleString('en-IN'); }

  function fmtDate(s) {
    if (!s) return '\u2014';
    var d = new Date(s + 'T00:00:00');
    if (isNaN(d)) return s;
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function nightsBetween(a, b) {
    if (!a || !b) return 0;
    var d1 = new Date(a + 'T00:00:00'), d2 = new Date(b + 'T00:00:00');
    return Math.max(0, Math.round((d2 - d1) / 86400000));
  }

  var AVATARS = [
    'linear-gradient(135deg,#1E3A31,#0F2019)',
    'linear-gradient(135deg,#A67C48,#7A5830)',
    'linear-gradient(135deg,#3C7A5A,#244E38)',
    'linear-gradient(135deg,#6E5B8A,#40314F)',
    'linear-gradient(135deg,#A33A2B,#6E251B)',
    'linear-gradient(135deg,#2C4F42,#16291F)'
  ];
  function avatar(name) {
    var clean = String(name || '?').trim();
    var parts = clean.split(/\s+/);
    var initials = (parts[0][0] || '?') + (parts.length > 1 ? parts[parts.length - 1][0] : '');
    var idx = 0;
    for (var i = 0; i < clean.length; i++) idx = (idx + clean.charCodeAt(i)) % AVATARS.length;
    return '<span class="avatar" style="background:' + AVATARS[idx] + '">' + esc(initials.toUpperCase()) + '</span>';
  }

  function roomById(id) {
    var r = HBS.getRooms().filter(function (x) { return x.room_id === id; });
    return r[0] || null;
  }
  function customerById(id) {
    var r = HBS.getCustomers().filter(function (x) { return x.customer_id === id; });
    return r[0] || null;
  }

  var ICON = {
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.7" stroke-linecap="round"><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
    bed: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 18v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5"/><path d="M3 18h18"/><path d="M7 11V7h10v4"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 6a3 3 0 0 1 0 6M21 20a6 6 0 0 0-5-5.9"/></svg>',
    heart: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20s-7-4.4-7-9.6A3.9 3.9 0 0 1 12 7.6 3.9 3.9 0 0 1 19 10.4C19 15.6 12 20 12 20z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    guest: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="8" r="3.2"/><path d="M5 20a7 7 0 0 1 14 0"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>'
  };

  var DESCRIPTIONS = {
    'Standard Room': 'A smartly appointed retreat with a plush queen bed, warm wood tones and all the essentials for an easy, restful stay.',
    'Superior Room': 'A step up from the everyday \u2014 a calm, light-filled room with a plush queen bed, a comfortable armchair and a little more room to settle in.',
    'Deluxe Room': 'Extra space, a king bed and a wall of glass \u2014 a bright, generous room made for lingering mornings and quiet city views.',
    'Club Room': 'A quietly upscale retreat with a king bed, deep armchairs and warm, layered lighting \u2014 made for slow evenings and easy mornings.',
    'Junior Suite': 'A relaxed suite with a separate sitting area, soft linens and room to spread out after a long day in the city.',
    'Family Room': 'Two comfortable beds, plenty of daylight and thoughtful storage \u2014 designed so everyone has a corner of their own.',
    'Executive Suite': 'A refined suite with a dedicated work desk, lounge access and sweeping skyline views for the modern traveller.',
    'Presidential Suite': 'The house at its most generous \u2014 a grand living space, butler service, a private jacuzzi and uninterrupted views.'
  };

  function descFor(type) {
    return DESCRIPTIONS[type] ||
      'A thoughtfully designed room with warm textures, comfortable bedding and everything you need for a calm, unhurried stay.';
  }

  function extraImages(room) {
    var t = room.room_type.toLowerCase().replace(/[^a-z0-9]+/g, '+');
    return [
      'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=' + t + '+hotel+room+bathroom+marble+vanity+soft+lighting+luxury+interior+photography&image_size=landscape_4_3',
      'https://coresg-normal.trae.ai/api/ide/v1/text_to_image?prompt=' + t + '+hotel+room+lounge+armchair+tall+window+daylight+warm+interior+photography&image_size=landscape_4_3'
    ];
  }

  /* ---- resilient images: retry a dropped generated image, then show a placeholder ---- */
  var IMG_PLACEHOLDER = 'data:image/svg+xml,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320">' +
    '<rect width="480" height="320" fill="#EFEDE6"/>' +
    '<g fill="none" stroke="#C3BFAF" stroke-width="8" stroke-linecap="round" stroke-linejoin="round">' +
    '<rect x="152" y="118" width="176" height="120" rx="10"/>' +
    '<circle cx="197" cy="160" r="15"/>' +
    '<path d="M152 224l52-44 44 38 40-28 40 34"/></g></svg>'
  );

  function guardImage(img) {
    if (!img) return;
    var src = img.getAttribute('src');
    if (!src || src === IMG_PLACEHOLDER) return;
    var tries = 0;
    img.onerror = function () {
      if (tries < 2) {
        tries++;
        var sep = src.indexOf('?') > -1 ? '&' : '?';
        var n = tries;
        setTimeout(function () { img.src = src + sep + '_r=' + n + Date.now(); }, 700 * n);
      } else {
        img.onerror = null;
        img.src = IMG_PLACEHOLDER;
      }
    };
    if (img.complete && img.naturalWidth === 0) img.onerror();
  }

  function guardImages(scope) {
    if (!scope) return;
    Array.prototype.slice.call(scope.querySelectorAll('img')).forEach(guardImage);
  }

  /* ============================================================
     HOME PAGE — stats + room cards + booking form
     ============================================================ */
  function initHome() {
    var grid = $('#roomGrid');
    var form = $('#bookingForm');
    var roomSelect = $('#roomSelect');
    if (!grid || !form) return;

    renderHomeStats();
    buildTypeFilter();
    renderRoomCards(grid);
    fillRoomSelect(roomSelect);
    initFilters(grid);
    initHeroCta();

    // Card click -> open the room detail modal
    grid.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-book]');
      if (!btn) return;
      var room = roomById(btn.getAttribute('data-book'));
      if (room) openModal(room);
    });

    /* ---- room detail modal ---- */
    var modal = $('#roomModal');
    var shots = [];

    if (modal) {
      modal.addEventListener('click', function (e) {
        if (e.target.closest('[data-close-modal]')) closeModal();
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
      });
      $('#modalThumbs').addEventListener('click', function (e) {
        var img = e.target.closest('img[data-shot]');
        if (!img) return;
        $('#modalImage').src = img.getAttribute('src');
        guardImage($('#modalImage'));
        $all('#modalThumbs img').forEach(function (i) { i.classList.remove('active'); });
        img.classList.add('active');
      });
      $('#modalBook').addEventListener('click', function () {
        var id = modal.getAttribute('data-room');
        if (id) roomSelect.value = id;
        closeModal();
        document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
        updateSummary();
      });
    }

    function openModal(room) {
      if (!modal) return;
      modal.setAttribute('data-room', room.room_id);
      $('#modalImage').src = room.image;
      $('#modalImage').alt = room.room_type;
      guardImage($('#modalImage'));
      $('#modalKicker').textContent = 'Room ' + room.room_number + ' \u00B7 A place to unwind';
      $('#modalTitle').textContent = room.room_type;
      $('#modalDesc').textContent = descFor(room.room_type);
      $('#modalMeta').innerHTML =
        '<span>' + ICON.guest + 'Sleeps up to ' + room.capacity + '</span>' +
        '<span>' + ICON.bed + 'Room ' + esc(room.room_number) + '</span>' +
        '<span>' + ICON.pin + 'Chennai, India</span>';
      $('#modalDetails').innerHTML = room.amenities.map(function (a) {
        return '<li>' + ICON.check + '<span>' + esc(a) + '</span></li>';
      }).join('');

      var availText = room.status === 'available' ? 'Available today'
        : room.status === 'occupied' ? 'On a stay' : 'Under maintenance';
      $('#modalAvail').innerHTML =
        '<span class="pill pill-' + esc(room.status) + '">' + esc(availText) + '</span>' +
        '<span class="avail-note">' + (room.status === 'available' ? '1 room available today' : 'Currently unavailable') + '</span>';

      $('#modalPrice').textContent = money(room.price_per_night);

      shots = [room.image].concat(extraImages(room));
      $('#modalThumbs').innerHTML = shots.map(function (src, i) {
        return '<img src="' + esc(src) + '" alt="' + esc(room.room_type) + ' view ' + (i + 1) +
          '" data-shot="' + i + '"' + (i === 0 ? ' class="active"' : '') + '>';
      }).join('');
      guardImages($('#modalThumbs'));

      document.body.classList.add('modal-open');
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
    }

    function closeModal() {
      if (!modal) return;
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
    }

    ['#checkIn', '#checkOut', '#guests'].forEach(function (s) {
      var el = $(s); if (el) el.addEventListener('input', updateSummary);
    });
    roomSelect.addEventListener('change', updateSummary);

    function updateSummary() {
      var room = roomById(roomSelect.value);
      var nights = nightsBetween($('#checkIn').value, $('#checkOut').value);
      var guests = parseInt($('#guests').value, 10) || 0;
      var price = room ? room.price_per_night : 0;
      $('#sumRoom').textContent = room ? room.room_type + ' \u00B7 ' + room.room_number : 'Select a room';
      $('#sumNights').textContent = nights > 0 ? nights : '\u2014';
      $('#sumGuests').textContent = guests > 0 ? guests : '\u2014';
      $('#sumRate').textContent = room ? money(price) + ' / night' : '\u2014';
      $('#sumTotal').textContent = money(nights * price);
      var warn = $('#capacityWarn');
      if (room && guests > room.capacity) {
        warn.textContent = 'This room holds a maximum of ' + room.capacity + ' guests.';
        warn.classList.remove('hidden');
      } else {
        warn.classList.add('hidden');
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var alertBox = $('#formAlert');
      alertBox.className = 'alert hidden';

      var name = $('#guestName').value.trim();
      var email = $('#guestEmail').value.trim().toLowerCase();
      var phone = $('#guestPhone').value.trim();
      var roomId = roomSelect.value;
      var checkIn = $('#checkIn').value;
      var checkOut = $('#checkOut').value;
      var guests = parseInt($('#guests').value, 10) || 0;

      if (!name || !email || !phone || !roomId || !checkIn || !checkOut || !guests) {
        return showAlert('Please complete every field before confirming your booking.', 'error');
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return showAlert('Please enter a valid email address.', 'error');
      }
      var nights = nightsBetween(checkIn, checkOut);
      if (nights <= 0) {
        return showAlert('Check-out must fall after the check-in date.', 'error');
      }
      var room = roomById(roomId);
      if (guests > room.capacity) {
        return showAlert('The selected room accommodates a maximum of ' + room.capacity + ' guests.', 'error');
      }

      // upsert customer by email
      var customers = HBS.getCustomers();
      var customer = customers.filter(function (c) { return c.email.toLowerCase() === email; })[0];
      if (!customer) {
        customer = {
          customer_id: HBS.nextId('CUS-', customers, 'customer_id'),
          full_name: name, email: email, phone: phone,
          joined: new Date().toISOString().slice(0, 10)
        };
        customers.push(customer);
        HBS.saveCustomers(customers);
      } else if (customer.full_name !== name || customer.phone !== phone) {
        customer.full_name = name; customer.phone = phone;
        HBS.saveCustomers(customers);
      }

      var bookings = HBS.getBookings();
      var booking = {
        booking_id: HBS.nextId('BKG-', bookings, 'booking_id'),
        customer_id: customer.customer_id,
        room_id: roomId,
        check_in: checkIn,
        check_out: checkOut,
        guests: guests,
        total_amount: nights * room.price_per_night,
        status: 'confirmed',
        created_at: new Date().toISOString().slice(0, 10)
      };
      bookings.push(booking);
      HBS.saveBookings(bookings);

      showAlert('Reservation confirmed \u2014 reference <b>' + esc(booking.booking_id) + '</b>. ' +
        esc(room.room_type) + ' for ' + nights + ' night(s). Total ' + money(booking.total_amount) + '.', 'success');
      form.reset();
      updateSummary();
      renderHomeStats();
      alertBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    function showAlert(msg, type) {
      var alertBox = $('#formAlert');
      alertBox.innerHTML = msg;
      alertBox.className = 'alert alert-' + type;
    }

    updateSummary();
  }

  function renderHomeStats() {
    if (!$('#statAvailToday')) return;
    var rooms = HBS.getRooms();
    var bookings = HBS.getBookings();
    var today = new Date().toISOString().slice(0, 10);
    var available = rooms.filter(function (r) { return r.status === 'available'; }).length;
    var upcoming = bookings.filter(function (b) {
      return (b.status === 'confirmed' || b.status === 'pending') && b.check_in >= today;
    }).length;
    var from = rooms.length ? Math.min.apply(null, rooms.map(function (r) { return r.price_per_night; })) : 0;

    set('#statAvailToday', available);
    set('#statTotalRooms', rooms.length);
    set('#statArrivals', pad(upcoming));
    set('#statCollection', rooms.length);
    set('#statFrom', money(from));
    function set(sel, v) { var el = $(sel); if (el) el.textContent = v; }
    function pad(n) { return n < 10 ? '0' + n : String(n); }
  }

  function buildTypeFilter() {
    var sel = $('#roomFilter');
    if (!sel) return;
    var types = [];
    HBS.getRooms().forEach(function (r) { if (types.indexOf(r.room_type) === -1) types.push(r.room_type); });
    sel.innerHTML = '<option value="">All rooms</option>' + types.map(function (t) {
      return '<option value="' + esc(t) + '">' + esc(t) + '</option>';
    }).join('');
  }

  function initFilters(grid) {
    var search = $('#roomSearch');
    var filter = $('#roomFilter');
    function apply() { renderRoomCards(grid); }
    if (search) search.addEventListener('input', apply);
    if (filter) filter.addEventListener('change', apply);
  }

  function initHeroCta() {
    var cta = $('[data-scroll-booking]');
    if (!cta) return;
    cta.addEventListener('click', function (e) {
      e.preventDefault();
      var b = document.getElementById('booking');
      if (b) b.scrollIntoView({ behavior: 'smooth' });
    });
  }

  function renderRoomCards(grid) {
    var q = ($('#roomSearch') && $('#roomSearch').value || '').trim().toLowerCase();
    var type = ($('#roomFilter') && $('#roomFilter').value) || '';

    var rooms = HBS.getRooms().filter(function (r) {
      if (type && r.room_type !== type) return false;
      if (!q) return true;
      var hay = (r.room_type + ' ' + r.room_number + ' ' + r.amenities.join(' ')).toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    if (!rooms.length) {
      grid.innerHTML = '<div class="empty" style="grid-column:1/-1"><b>No rooms match your search</b>' +
        'Try another keyword or reset the room filter.</div>';
      return;
    }

    grid.innerHTML = rooms.map(function (r) {
      var bookable = r.status === 'available';
      var statusClass = r.status === 'available' ? 'available'
        : r.status === 'occupied' ? 'occupied' : 'cleaning';
      var statusText = r.status === 'available' ? 'Available today'
        : r.status === 'occupied' ? 'On a stay' : 'Under maintenance';
      var availText = bookable ? '1 room available today' : 'No rooms available today';
      return '' +
        '<button class="room-card" type="button" data-book="' + esc(r.room_id) + '">' +
          '<div class="room-image">' +
            '<img src="' + esc(r.image) + '" alt="' + esc(r.room_type) + '" loading="lazy">' +
            '<span class="room-status ' + statusClass + '"><i></i>' + esc(statusText) + '</span>' +
            '<span class="room-number">Room ' + esc(r.room_number) + '</span>' +
            '<span class="room-open">' + ICON.arrow + '</span>' +
          '</div>' +
          '<div class="room-info">' +
            '<div class="room-title">' +
              '<h3>' + esc(r.room_type) + '</h3>' +
              '<span>' + ICON.guest + 'Up to ' + r.capacity + '</span>' +
            '</div>' +
            '<p class="room-desc">' + esc(descFor(r.room_type)) + '</p>' +
            '<div class="amenities">' +
              r.amenities.slice(0, 4).map(function (a) { return '<span>' + esc(a) + '</span>'; }).join('') +
            '</div>' +
            '<div class="room-foot">' +
              '<strong>' + money(r.price_per_night) + ' <small>/ night</small></strong>' +
              '<span class="today-count">' + esc(availText) + '</span>' +
            '</div>' +
          '</div>' +
        '</button>';
    }).join('');

    guardImages(grid);
  }

  function fillRoomSelect(select) {
    var rooms = HBS.getRooms();
    var opts = '<option value="">Select a room\u2026</option>';
    rooms.forEach(function (r) {
      var disabled = r.status !== 'available' ? ' disabled' : '';
      var label = r.room_type + ' \u2014 Room ' + r.room_number + ' (' + money(r.price_per_night) + '/night)' +
        (r.status !== 'available' ? ' \u2013 ' + r.status : '');
      opts += '<option value="' + esc(r.room_id) + '"' + disabled + '>' + esc(label) + '</option>';
    });
    select.innerHTML = opts;
  }

  /* ============================================================
     BOOKINGS PAGE — booking list
     ============================================================ */
  function initBookingsPage() {
    var tbody = $('#bookingTable');
    if (!tbody) return;
    var search = $('#bookingSearch');

    function render() {
      var q = (search.value || '').trim().toLowerCase();
      var bookings = HBS.getBookings().slice().reverse();
      var rows = bookings.filter(function (b) {
        if (!q) return true;
        var c = customerById(b.customer_id);
        var r = roomById(b.room_id);
        return (b.booking_id + ' ' + (c ? c.full_name + ' ' + c.email : '') + ' ' + (r ? r.room_type + ' ' + r.room_number : ''))
          .toLowerCase().indexOf(q) !== -1;
      });

      if (!rows.length) {
        tbody.innerHTML = '<tr><td colspan="9"><div class="empty"><b>No reservations found</b>' +
          'Try a different search, or book a room from the Rooms page.</div></td></tr>';
        return;
      }

      tbody.innerHTML = rows.map(function (b) {
        var c = customerById(b.customer_id);
        var r = roomById(b.room_id);
        var nights = nightsBetween(b.check_in, b.check_out);
        var cancellable = b.status === 'confirmed' || b.status === 'pending';
        return '<tr>' +
          '<td class="mono">' + esc(b.booking_id) + '</td>' +
          '<td><div class="cell-user">' + avatar(c ? c.full_name : '?') +
            '<div><b>' + esc(c ? c.full_name : 'Unknown') + '</b><small>' + esc(c ? c.email : '') + '</small></div></div></td>' +
          '<td>' + esc(r ? r.room_type : '\u2014') + '<br><small style="color:var(--ink-mute)">Room ' + esc(r ? r.room_number : '\u2014') + '</small></td>' +
          '<td>' + fmtDate(b.check_in) + '<br><small style="color:var(--ink-mute)">' + nights + ' night(s)</small></td>' +
          '<td>' + fmtDate(b.check_out) + '</td>' +
          '<td>' + b.guests + '</td>' +
          '<td><b>' + money(b.total_amount) + '</b></td>' +
          '<td><span class="pill pill-' + esc(b.status) + '">' + esc(statusLabel(b.status)) + '</span></td>' +
          '<td>' + (cancellable
            ? '<button class="btn btn-outline btn-sm" data-cancel="' + esc(b.booking_id) + '">Cancel</button>'
            : '\u2014') + '</td>' +
        '</tr>';
      }).join('');
    }

    tbody.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-cancel]');
      if (!btn) return;
      var id = btn.getAttribute('data-cancel');
      if (!confirm('Cancel reservation ' + id + '? This cannot be undone.')) return;
      var bookings = HBS.getBookings();
      bookings.forEach(function (b) { if (b.booking_id === id) b.status = 'cancelled'; });
      HBS.saveBookings(bookings);
      render();
    });

    search.addEventListener('input', render);
    render();
  }

  function statusLabel(s) {
    return { confirmed: 'Confirmed', pending: 'Pending', cancelled: 'Cancelled', completed: 'Completed', available: 'Available', occupied: 'Occupied', maintenance: 'Maintenance' }[s] || s;
  }

  /* ============================================================
     ADMIN PAGE — dashboard + 4 tables
     ============================================================ */
  function initAdmin() {
    if (!$('#adminRoomsBody')) return;

    $all('.tab').forEach(function (tab) {
      tab.addEventListener('click', function () {
        $all('.tab').forEach(function (t) { t.classList.remove('active'); });
        $all('.tab-panel').forEach(function (p) { p.classList.remove('active'); });
        tab.classList.add('active');
        var target = $(tab.getAttribute('data-target'));
        if (target) target.classList.add('active');
      });
    });

    renderStats();
    renderRooms();
    renderCustomers();
    renderBookings();
    renderAdmins();

    var addForm = $('#addRoomForm');
    if (addForm) {
      addForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var rooms = HBS.getRooms();
        var number = $('#newNumber').value.trim();
        var type = $('#newType').value;
        var price = parseInt($('#newPrice').value, 10);
        var cap = parseInt($('#newCapacity').value, 10);
        if (!number || !type || !price || !cap) return;
        if (rooms.some(function (r) { return r.room_number === number; })) {
          alert('Room number ' + number + ' already exists.');
          return;
        }
        rooms.push({
          room_id: HBS.nextId('RM-', rooms, 'room_id'),
          room_number: number, room_type: type, price_per_night: price,
          capacity: cap, status: 'available',
          amenities: ['Wi-Fi', 'AC', 'TV'],
          image: HBS.IMG[type] || HBS.IMG['Standard Room']
        });
        HBS.saveRooms(rooms);
        addForm.reset();
        renderRooms(); renderStats();
      });
    }

    var resetBtn = $('#resetData');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (!confirm('Reset all data back to the original sample records?')) return;
        HBS.reset();
        renderStats(); renderRooms(); renderCustomers(); renderBookings(); renderAdmins();
      });
    }
  }

  function renderStats() {
    var rooms = HBS.getRooms(), bookings = HBS.getBookings(), customers = HBS.getCustomers();
    var available = rooms.filter(function (r) { return r.status === 'available'; }).length;
    var revenue = bookings.reduce(function (s, b) { return b.status === 'cancelled' ? s : s + b.total_amount; }, 0);
    var active = bookings.filter(function (b) { return b.status === 'confirmed' || b.status === 'pending'; }).length;
    set('#statRooms', rooms.length);
    set('#statAvailable', available);
    set('#statBookings', bookings.length);
    set('#statActive', active);
    set('#statCustomers', customers.length);
    set('#statRevenue', money(revenue));
    function set(sel, v) { var el = $(sel); if (el) el.textContent = v; }
  }

  function renderRooms() {
    var tbody = $('#adminRoomsBody');
    if (!tbody) return;
    var rooms = HBS.getRooms();
    if (!rooms.length) { tbody.innerHTML = emptyRow(6); return; }
    tbody.innerHTML = rooms.map(function (r) {
      return '<tr>' +
        '<td class="mono">' + esc(r.room_id) + '</td>' +
        '<td><b>' + esc(r.room_number) + '</b></td>' +
        '<td>' + esc(r.room_type) + '</td>' +
        '<td>' + money(r.price_per_night) + '</td>' +
        '<td>' + r.capacity + ' guests</td>' +
        '<td>' + statusSelect('room', r.room_id, r.status, ['available', 'occupied', 'maintenance']) + '</td>' +
      '</tr>';
    }).join('');

    tbody.onchange = function (e) {
      var sel = e.target.closest('[data-room-status]');
      if (!sel) return;
      var rooms = HBS.getRooms();
      rooms.forEach(function (r) { if (r.room_id === sel.getAttribute('data-room-status')) r.status = sel.value; });
      HBS.saveRooms(rooms);
      renderStats();
    };
  }

  function renderCustomers() {
    var tbody = $('#adminCustomersBody');
    if (!tbody) return;
    var customers = HBS.getCustomers();
    if (!customers.length) { tbody.innerHTML = emptyRow(5); return; }
    tbody.innerHTML = customers.map(function (c) {
      var count = HBS.getBookings().filter(function (b) { return b.customer_id === c.customer_id; }).length;
      return '<tr>' +
        '<td class="mono">' + esc(c.customer_id) + '</td>' +
        '<td><div class="cell-user">' + avatar(c.full_name) + '<div><b>' + esc(c.full_name) + '</b><small>' + esc(c.email) + '</small></div></div></td>' +
        '<td>' + esc(c.phone) + '</td>' +
        '<td>' + fmtDate(c.joined) + '</td>' +
        '<td>' + count + ' booking(s)</td>' +
      '</tr>';
    }).join('');
  }

  function renderBookings() {
    var tbody = $('#adminBookingsBody');
    if (!tbody) return;
    var bookings = HBS.getBookings().slice().reverse();
    if (!bookings.length) { tbody.innerHTML = emptyRow(8); return; }
    tbody.innerHTML = bookings.map(function (b) {
      var c = customerById(b.customer_id), r = roomById(b.room_id);
      return '<tr>' +
        '<td class="mono">' + esc(b.booking_id) + '</td>' +
        '<td>' + esc(c ? c.full_name : '\u2014') + '</td>' +
        '<td>' + esc(r ? r.room_number + ' \u00B7 ' + r.room_type : '\u2014') + '</td>' +
        '<td>' + fmtDate(b.check_in) + '</td>' +
        '<td>' + fmtDate(b.check_out) + '</td>' +
        '<td>' + b.guests + '</td>' +
        '<td><b>' + money(b.total_amount) + '</b></td>' +
        '<td>' + statusSelect('booking', b.booking_id, b.status, ['pending', 'confirmed', 'completed', 'cancelled']) + '</td>' +
      '</tr>';
    }).join('');

    tbody.onchange = function (e) {
      var sel = e.target.closest('[data-booking-status]');
      if (!sel) return;
      var bookings = HBS.getBookings();
      bookings.forEach(function (b) { if (b.booking_id === sel.getAttribute('data-booking-status')) b.status = sel.value; });
      HBS.saveBookings(bookings);
      renderStats();
    };
  }

  function renderAdmins() {
    var tbody = $('#adminAdminsBody');
    if (!tbody) return;
    var admins = HBS.getAdmins();
    if (!admins.length) { tbody.innerHTML = emptyRow(5); return; }
    tbody.innerHTML = admins.map(function (a) {
      return '<tr>' +
        '<td class="mono">' + esc(a.admin_id) + '</td>' +
        '<td><div class="cell-user">' + avatar(a.full_name) + '<div><b>' + esc(a.full_name) + '</b><small>' + esc(a.email) + '</small></div></div></td>' +
        '<td>' + esc(a.role) + '</td>' +
        '<td class="mono">' + esc(a.username) + '</td>' +
        '<td><span class="pill pill-confirmed">Active</span></td>' +
      '</tr>';
    }).join('');
  }

  function statusSelect(kind, id, value, options) {
    var attr = kind === 'room' ? 'data-room-status' : 'data-booking-status';
    var opts = options.map(function (o) {
      return '<option value="' + o + '"' + (o === value ? ' selected' : '') + '>' + esc(statusLabel(o)) + '</option>';
    }).join('');
    return '<select class="inline-select" ' + attr + '="' + esc(id) + '">' + opts + '</select>';
  }

  function emptyRow(cols) {
    return '<tr><td colspan="' + cols + '"><div class="empty"><b>No records</b>Nothing to display here yet.</div></td></tr>';
  }

  /* ---------- boot ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    HBS.init();
    if ($('#roomGrid')) initHome();
    if ($('#bookingTable')) initBookingsPage();
    if ($('#adminRoomsBody')) initAdmin();
  });
})();
