/* الشفق — طبقة البيانات: وضع تجريبي محلي (بدون مفاتيح) ووضع حقيقي عبر Supabase.
   لا تُخزَّن أي أسرار هنا. المفتاح المستخدم هو anon public فقط. */
(function () {
  'use strict';
  var cfg = window.ALSHAFQ_CONFIG || {};
  var url = (cfg.SUPABASE_URL || '').replace(/\/+$/, '');
  var key = cfg.SUPABASE_ANON_KEY || '';
  var live = !!(url && key);
  var TABLE = cfg.BOOKING_TABLE || 'bookings';
  var RPC = cfg.LOOKUP_RPC || 'get_booking';
  var STORE = 'alshafq_requests';

  function headers(extra) {
    var h = { apikey: key, Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' };
    if (extra) for (var k in extra) h[k] = extra[k];
    return h;
  }
  function readLocal() {
    try { var v = JSON.parse(localStorage.getItem(STORE) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function writeLocal(arr) {
    try { localStorage.setItem(STORE, JSON.stringify(arr.slice(0, 20))); } catch (e) {}
  }
  function newRef() {
    var t = Date.now().toString(36).toUpperCase().slice(-5);
    var r = Math.random().toString(36).toUpperCase().slice(2, 4);
    return 'SHF-' + t + r;
  }

  function localSave(p) {
    var rec = {
      reference: newRef(),
      tour_title: p.tour_title, tour_slug: p.tour_slug,
      travel_month: p.travel_month, party_adults: p.party_adults, party_children: p.party_children,
      party_infants: p.party_infants, travel_date: p.travel_date,
      contact_name: p.contact_name, contact_phone: p.contact_phone, contact_email: p.contact_email,
      contact_method: p.contact_method, notes: p.notes,
      status: 'new', created_at: new Date().toISOString()
    };
    var arr = readLocal(); arr.unshift(rec); writeLocal(arr);
    return Promise.resolve({ reference: rec.reference, status: 'new', mode: 'demo' });
  }

  function submitBooking(p) {
    var payload = {
      tour_slug: p.tour_slug || null,
      tour_title: p.tour_title,
      travel_month: p.travel_month || null,
      party_adults: parseInt(p.party_adults, 10) || 1,
      party_children: parseInt(p.party_children, 10) || 0,
      party_infants: parseInt(p.party_infants, 10) || 0,
      travel_date: p.travel_date || null,
      contact_name: p.contact_name,
      contact_phone: p.contact_phone,
      contact_email: p.contact_email || null,
      contact_method: p.contact_method || 'whatsapp',
      notes: p.notes || null
    };
    if (!live) return localSave(payload);
    return fetch(url + '/rest/v1/' + TABLE, {
      method: 'POST',
      headers: headers({ Prefer: 'return=representation' }),
      body: JSON.stringify(payload)
    }).then(function (r) {
      if (!r.ok) return r.text().then(function (t) { throw new Error('HTTP ' + r.status + ' ' + t.slice(0, 200)); });
      return r.json();
    }).then(function (rows) {
      var row = Array.isArray(rows) ? rows[0] : rows;
      return { reference: row && row.reference, status: (row && row.status) || 'new', mode: 'live' };
    });
  }

  function lookupBooking(ref) {
    var clean = String(ref || '').trim().toUpperCase();
    if (!clean) return Promise.resolve(null);
    if (!live) {
      var hit = readLocal().filter(function (x) { return String(x.reference).toUpperCase() === clean; })[0];
      return Promise.resolve(hit ? { booking: hit, mode: 'demo' } : null);
    }
    return fetch(url + '/rest/v1/rpc/' + RPC, {
      method: 'POST',
      headers: headers(),
      body: JSON.stringify({ p_reference: clean })
    }).then(function (r) {
      if (!r.ok) return r.text().then(function (t) { throw new Error('HTTP ' + r.status + ' ' + t.slice(0, 200)); });
      return r.json();
    }).then(function (rows) {
      var row = Array.isArray(rows) ? rows[0] : rows;
      return row ? { booking: row, mode: 'live' } : null;
    });
  }

  function listLocal() { return readLocal(); }
  function clearLocal() { writeLocal([]); }
  function removeLocal(ref) {
    writeLocal(readLocal().filter(function (x) { return x.reference !== ref; }));
  }

  window.AlsData = {
    isLive: live,
    submitBooking: submitBooking,
    lookupBooking: lookupBooking,
    listLocal: listLocal,
    clearLocal: clearLocal,
    removeLocal: removeLocal
  };
})();
