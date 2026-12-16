/* الشفق للسياحة والتنظيم — 2027 prototype
   Vanilla JS, no dependencies. All user input is written with textContent, never innerHTML. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- header ---------- */
  var header = $('.header');
  if (header) {
    var onScroll = function () {
      header.classList.toggle('is-stuck', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- drawer (mobile menu) ---------- */
  var drawer = $('#drawer');
  var opener = $('[data-drawer-open]');
  if (drawer && opener) {
    var panel = drawer.querySelector('.drawer__panel');
    var lastFocus = null;
    var focusables = function () {
      return Array.prototype.slice.call(panel.querySelectorAll('a[href], button:not([disabled])'));
    };
    var openDrawer = function () {
      lastFocus = document.activeElement;
      drawer.hidden = false;
      requestAnimationFrame(function () { drawer.classList.add('is-open'); });
      document.body.classList.add('drawer-open');
      opener.setAttribute('aria-expanded', 'true');
      drawer.setAttribute('aria-hidden', 'false');
      try { history.pushState({ drawer: true }, ''); } catch (e) {}
      var f = focusables();
      if (f.length) f[0].focus();
    };
    var closeDrawer = function () {
      drawer.classList.remove('is-open');
      document.body.classList.remove('drawer-open');
      opener.setAttribute('aria-expanded', 'false');
      drawer.setAttribute('aria-hidden', 'true');
      window.setTimeout(function () { if (!drawer.classList.contains('is-open')) drawer.hidden = true; }, 320);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    };
    opener.addEventListener('click', openDrawer);
    $$('[data-drawer-close]', drawer).forEach(function (b) { b.addEventListener('click', closeDrawer); });
    drawer.addEventListener('click', function (e) { if (e.target === drawer) closeDrawer(); });
    $$('a', drawer).forEach(function (a) { a.addEventListener('click', closeDrawer); });
    document.addEventListener('keydown', function (e) {
      if (drawer.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); closeDrawer(); return; }
      if (e.key === 'Tab') {
        var f = focusables();
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    window.addEventListener('popstate', function () { if (!drawer.hidden) closeDrawer(); });
  }

  /* ---------- hide bottom bar when the keyboard is open ---------- */
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', function () {
      var gap = window.innerHeight - window.visualViewport.height;
      document.body.classList.toggle('kb-open', gap > 140);
    });
  }

  /* ---------- حقل التاريخ: عربي وواضح (يوم/شهر/سنة) ---------- */
  var AR_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  $$('[data-date-field]').forEach(function (wrap) {
    var text = $('[name=travel_date]', wrap);
    var native = $('input[type=date]', wrap);
    var btn = $('[data-date-pick]', wrap);
    if (!text || !native) return;
    var pretty = function (iso) {
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
      if (!m) return '';
      return parseInt(m[3], 10) + ' ' + AR_MONTHS[parseInt(m[2], 10) - 1] + ' ' + m[1];
    };
    var fromTyped = function (v) {
      var m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(v || '');
      if (!m) return '';
      var d = parseInt(m[1], 10), mo = parseInt(m[2], 10), y = parseInt(m[3], 10);
      if (d < 1 || d > 31 || mo < 1 || mo > 12) return '';
      var iso = y + '-' + ('0' + mo).slice(-2) + '-' + ('0' + d).slice(-2);
      var dt = new Date(iso + 'T00:00:00');
      if (isNaN(dt) || dt.getMonth() !== mo - 1) return '';
      return iso;
    };
    var setIso = function (iso) {
      if (iso) { native.value = iso; text.dataset.iso = iso; } else { native.value = ''; delete text.dataset.iso; }
    };
    if (btn) btn.addEventListener('click', function () {
      if (typeof native.showPicker === 'function') { try { native.showPicker(); return; } catch (e) {} }
      native.focus(); native.click();
    });
    native.addEventListener('change', function () {
      var iso = native.value;
      setIso(iso);
      if (iso) text.value = pretty(iso);
    });
    text.addEventListener('input', function () {
      var d = text.value.replace(/[^\d]/g, '').slice(0, 8), out = d;
      if (d.length > 4) out = d.slice(0, 2) + '/' + d.slice(2, 4) + '/' + d.slice(4);
      else if (d.length > 2) out = d.slice(0, 2) + '/' + d.slice(2);
      text.value = out;
      setIso(fromTyped(out));
    });
    text.addEventListener('change', function () {
      if (text.dataset.iso) text.value = pretty(text.dataset.iso);
    });
  });

  /* ---------- reveal on scroll (staggered) ---------- */
  var reveals = $$('.reveal');
  if (reveals.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      reveals.forEach(function (el) { el.classList.add('is-in'); });
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
      reveals.forEach(function (el) { io.observe(el); });
    }
  }

  /* ---------- animated counters ---------- */
  var counters = $$('[data-count]');
  if (counters.length) {
    var run = function (el) {
      var target = parseInt(el.getAttribute('data-count'), 10) || 0;
      if (reduceMotion) { el.textContent = target.toLocaleString('ar-EG'); return; }
      var start = null, dur = 1400;
      var tick = function (t) {
        if (start === null) start = t;
        var p = Math.min((t - start) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased).toLocaleString('ar-EG');
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    if (!('IntersectionObserver' in window)) {
      counters.forEach(run);
    } else {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { run(e.target); cio.unobserve(e.target); }
        });
      }, { threshold: 0.4 });
      counters.forEach(function (el) { cio.observe(el); });
    }
  }

  /* ---------- gallery ---------- */
  $$('[data-gallery]').forEach(function (gal) {
    var slides = $$('img', gal);
    var dots = $$('[data-dot]', gal.parentNode);
    var i = 0;
    var show = function (n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.hidden = k !== i; });
      dots.forEach(function (d, k) { d.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    };
    if (slides.length < 2) { dots.forEach(function (d) { d.hidden = true; }); return; }
    $$('[data-gnav]', gal.parentNode).forEach(function (b) {
      b.addEventListener('click', function () {
        show(i + (b.getAttribute('data-gnav') === 'next' ? 1 : -1));
      });
    });
    dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); }); });
    gal.parentNode.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(i + 1);
      if (e.key === 'ArrowRight') show(i - 1);
    });
    show(0);
  });

  /* ---------- hero parallax (cheap, rAF, desktop only) ---------- */
  var media = $('.hero__media img');
  if (media && !reduceMotion && window.matchMedia('(min-width: 900px)').matches) {
    var ticking = false;
    var move = function () {
      var y = window.scrollY;
      if (y < 900) media.style.setProperty('--py', (y * 0.06).toFixed(1) + 'px');
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(move); }
    }, { passive: true });
  }

  /* ---------- toast ---------- */
  var toastEl = $('.toast');
  var toastTimer = null;
  var toast = function (msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2600);
  };

  /* ---------- footer year ---------- */
  $$('[data-year]').forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ---------- trip finder ---------- */
  var finder = $('[data-finder]');
  if (finder) {
    finder.addEventListener('submit', function (e) {
      e.preventDefault();
      var params = new URLSearchParams();
      var c = finder.querySelector('[name=country]');
      var m = finder.querySelector('[name=month]');
      var p = finder.querySelector('[name=people]');
      if (c && c.value) params.set('country', c.value);
      if (m && m.value) params.set('month', m.value);
      if (p && p.value) params.set('people', p.value);
      window.location.href = finder.getAttribute('data-target') + (params.toString() ? '?' + params.toString() : '');
    });
  }

  /* ---------- tours list filtering ---------- */
  var list = $('[data-tours]');
  if (list) {
    var cards = $$('[data-tour]', list);
    var chips = $$('[data-filter-country]');
    var monthSel = $('[data-filter-month]');
    var sortSel = $('[data-filter-sort]');
    var countEl = $('[data-count-out]');
    var emptyEl = $('[data-empty]');
    var state = { country: 'all', sort: 'featured' };

    var params = new URLSearchParams(window.location.search);
    if (params.get('country')) state.country = params.get('country');
    if (params.get('month') && monthSel) monthSel.value = params.get('month');

    var apply = function () {
      var shown = 0;
      cards.forEach(function (card) {
        var ok = state.country === 'all' || card.getAttribute('data-country') === state.country;
        card.hidden = !ok;
        if (ok) shown++;
      });
      chips.forEach(function (c) {
        c.setAttribute('aria-pressed', c.getAttribute('data-filter-country') === state.country ? 'true' : 'false');
      });
      if (state.sort === 'low' || state.sort === 'high') {
        var sorted = cards.slice().sort(function (a, b) {
          var av = parseInt(a.getAttribute('data-price'), 10);
          var bv = parseInt(b.getAttribute('data-price'), 10);
          return state.sort === 'low' ? av - bv : bv - av;
        });
        sorted.forEach(function (c) { list.appendChild(c); });
      }
      if (countEl) countEl.textContent = String(shown);
      if (emptyEl) emptyEl.hidden = shown !== 0;
    };

    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        state.country = c.getAttribute('data-filter-country');
        apply();
      });
    });
    if (sortSel) sortSel.addEventListener('change', function () { state.sort = sortSel.value; apply(); });
    if (monthSel) monthSel.addEventListener('change', function () {
      // Month is a travel-date preference, not a season claim: it is carried into the quote.
      try { sessionStorage.setItem('alshafq_month', monthSel.value); } catch (err) {}
    });
    apply();
  }

  /* ---------- booking flow ---------- */
  var flow = $('[data-flow]');
  if (flow) {
    var step = 1;
    var panels = $$('[data-panel]', flow);
    var stepEls = $$('.step', flow);
    var pkgSel = $('[name=package]', flow);
    var monthSelB = $('[name=month]', flow);
    var adults = $('[name=adults]', flow);
    var kids = $('[name=children]', flow);
    var infants = $('[name=infants]', flow);
    var dateIn = $('[name=travel_date]', flow);
    var consent = $('[name=consent]', flow);
    var nameIn = $('[name=name]', flow);
    var phoneIn = $('[name=phone]', flow);
    var emailIn = $('[name=email]', flow);
    var notesIn = $('[name=notes]', flow);
    var wa = flow.getAttribute('data-wa');
    var mail = flow.getAttribute('data-email');

    var q = new URLSearchParams(window.location.search);
    if (q.get('tour') && pkgSel) {
      var want = q.get('tour');
      Array.prototype.forEach.call(pkgSel.options, function (o) {
        if (o.value === want) pkgSel.value = want;
      });
    }
    if (monthSelB) {
      var savedMonth = q.get('month');
      if (!savedMonth) { try { savedMonth = sessionStorage.getItem('alshafq_month'); } catch (err) {} }
      if (savedMonth) {
        Array.prototype.forEach.call(monthSelB.options, function (o) {
          if (o.value === savedMonth) monthSelB.value = savedMonth;
        });
      }
    }
    if (q.get('people') && adults) {
      var n = parseInt(q.get('people'), 10);
      if (n > 0 && n <= 20) adults.value = String(n);
    }

    var setStep = function (n) {
      step = n;
      panels.forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== String(n); });
      stepEls.forEach(function (s) {
        var k = parseInt(s.getAttribute('data-step'), 10);
        s.classList.toggle('is-active', k === n);
        s.classList.toggle('is-done', k < n);
      });
      var top = flow.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top: top, behavior: reduceMotion ? 'auto' : 'smooth' });
      if (n === 3) fillReview();
    };

    var setErr = function (field, msg) {
      var wrap = field.closest('.field');
      if (!wrap) return;
      wrap.classList.toggle('is-invalid', !!msg);
      var e = wrap.querySelector('.field__err');
      if (e) e.textContent = msg || '';
    };

    var validName = function (v) { return /^[\u0600-\u06FFa-zA-Z\s'.-]{3,60}$/.test(v.trim()); };
    var validPhone = function (v) { return /^(?:\+?966|0)?5\d{8}$/.test(v.replace(/[\s-]/g, '')); };
    var validMail = function (v) { return v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); };

    var validate2 = function () {
      var ok = true;
      if (!validName(nameIn.value)) { setErr(nameIn, 'اكتب الاسم الكامل (٣ أحرف على الأقل).'); ok = false; } else setErr(nameIn, '');
      if (!validPhone(phoneIn.value)) { setErr(phoneIn, 'أدخل رقم جوال سعودي صحيح مثل 0555229565 أو 966555229565.'); ok = false; } else setErr(phoneIn, '');
      if (!validMail(emailIn.value)) { setErr(emailIn, 'تحقق من صيغة البريد الإلكتروني.'); ok = false; } else setErr(emailIn, '');
      if (consent && !consent.checked) { setErr(consent, 'يلزم الموافقة على سياسة الخصوصية للمتابعة.'); ok = false; } else if (consent) setErr(consent, '');
      if (notesIn.value.length > 500) { setErr(notesIn, 'الملاحظات أطول من ٥٠٠ حرف.'); ok = false; } else setErr(notesIn, '');
      return ok;
    };

    var contactLabel = function () {
      var r = flow.querySelector('[name=contact]:checked');
      var map = { whatsapp: 'واتساب', call: 'اتصال هاتفي', email: 'بريد إلكتروني' };
      return r ? (map[r.value] || r.value) : 'واتساب';
    };

    var summary = function () {
      var pkg = pkgSel ? pkgSel.options[pkgSel.selectedIndex] : null;
      var lines = [
        'مرحبًا الشفق للسياحة والتنظيم، أرغب في طلب عرض سعر:',
        '• الباقة: ' + (pkg ? pkg.text : 'غير محددة'),
        '• الشهر المفضل للسفر: ' + (monthSelB && monthSelB.value ? monthSelB.value : 'غير محدد'),
        '• عدد المسافرين: ' + (adults ? adults.value : '2') + ' بالغ' + (kids && kids.value !== '0' ? ' + ' + kids.value + ' أطفال' : '') + (infants && infants.value !== '0' ? ' + ' + infants.value + ' رضّع' : ''),
        '• تاريخ السفر: ' + ((dateIn && dateIn.value) ? dateIn.value : 'مرن'),
        '• الاسم: ' + nameIn.value.trim(),
        '• الجوال: ' + phoneIn.value.trim(),
        '• التواصل المفضل: ' + contactLabel()
      ];
      if (emailIn.value.trim()) lines.push('• البريد: ' + emailIn.value.trim());
      if (notesIn.value.trim()) lines.push('• ملاحظات: ' + notesIn.value.trim().slice(0, 500));
      if (document.querySelector('[data-ref]') && document.querySelector('[data-ref]').textContent !== '—') {
        lines.push('', 'رقم الطلب المرجعي: ' + document.querySelector('[data-ref]').textContent);
      }
      lines.push('', 'أرسلت هذا الطلب من موقع الشفق (نموذج 2027).');
      return lines.join('\n');
    };

    var fillReview = function () {
      var box = $('[data-review]', flow);
      if (!box) return;
      var pkg = pkgSel ? pkgSel.options[pkgSel.selectedIndex] : null;
      var rows = [
        ['الباقة', pkg ? pkg.text : '—'],
        ['الشهر المفضل', monthSelB && monthSelB.value ? monthSelB.value : 'غير محدد'],
        ['المسافرون', (adults ? adults.value : '2') + ' بالغ' + (kids && kids.value !== '0' ? ' + ' + kids.value + ' أطفال' : '') + (infants && infants.value !== '0' ? ' + ' + infants.value + ' رضّع' : '')],
        ['تاريخ السفر', (dateIn && dateIn.value) ? dateIn.value : 'مرن — حسب الشهر المفضل'],
        ['الاسم', nameIn.value.trim() || '—'],
        ['الجوال', phoneIn.value.trim() || '—'],
        ['التواصل', contactLabel()]
      ];
      if (emailIn.value.trim()) rows.push(['البريد', emailIn.value.trim()]);
      if (notesIn.value.trim()) rows.push(['ملاحظات', notesIn.value.trim()]);
      box.textContent = '';
      rows.forEach(function (r) {
        var d = document.createElement('div');
        var s1 = document.createElement('span'); s1.textContent = r[0];
        var s2 = document.createElement('strong'); s2.textContent = r[1];
        d.appendChild(s1); d.appendChild(s2); box.appendChild(d);
      });
    };

    $$('[data-next]', flow).forEach(function (b) {
      b.addEventListener('click', function () {
        if (step === 2 && !validate2()) return;
        if (step < 3) setStep(step + 1);
      });
    });
    $$('[data-back]', flow).forEach(function (b) {
      b.addEventListener('click', function () { if (step > 1) setStep(step - 1); });
    });
    $$('[data-stepper]', flow).forEach(function (b) {
      b.addEventListener('click', function () {
        var target = $(b.getAttribute('data-stepper'), flow);
        var dir = parseInt(b.getAttribute('data-dir'), 10);
        var min = parseInt(target.getAttribute('min'), 10) || 1;
        var max = parseInt(target.getAttribute('max'), 10) || 20;
        var v = (parseInt(target.value, 10) || min) + dir;
        target.value = String(Math.min(max, Math.max(min, v)));
      });
    });

    var sent = $('[data-success]', flow);
    var payload = function () {
      var pkgOpt = pkgSel ? pkgSel.options[pkgSel.selectedIndex] : null;
      return {
        tour_slug: pkgSel && pkgSel.value !== 'custom' ? pkgSel.value : null,
        tour_title: pkgOpt ? pkgOpt.text : 'برنامج خاص',
        travel_month: monthSelB ? monthSelB.value : '',
        party_adults: adults ? adults.value : '2',
        party_children: kids ? kids.value : '0',
        party_infants: infants ? infants.value : '0',
        travel_date: (dateIn && dateIn.dataset.iso) ? dateIn.dataset.iso : null,
        contact_name: nameIn.value.trim(),
        contact_phone: phoneIn.value.trim(),
        contact_email: emailIn.value.trim(),
        contact_method: (flow.querySelector('[name=contact]:checked') || {}).value || 'whatsapp',
        notes: notesIn.value.trim().slice(0, 500),
        consent: true
      };
    };

    var showSuccess = function () {
      if (sent) {
        $$('[data-panel]', flow).forEach(function (p) { p.hidden = true; });
        sent.hidden = false;
        stepEls.forEach(function (s) { s.classList.add('is-done'); s.classList.remove('is-active'); });
        window.scrollTo({ top: flow.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
      }
    };

    var submit = function (after) {
      var data = window.AlsData;
      var btn = flow.querySelector('[data-send-wa]');
      if (btn) { btn.disabled = true; btn.style.opacity = '.7'; }
      var p = data ? data.submitBooking(payload()) : Promise.reject(new Error('no data layer'));
      p.then(function (res) {
        var refEl = $('[data-ref]', flow);
        if (refEl) refEl.textContent = (res && res.reference) || '—';
        after(res);
      }).catch(function () {
        toast('تعذّر حفظ الطلب. استخدم زر واتساب المباشر.');
        var refEl = $('[data-ref]', flow);
        if (refEl) refEl.textContent = '—';
        after(null);
      }).then(function () {
        if (btn) { btn.disabled = false; btn.style.opacity = ''; }
      });
    };

    var sendWa = $('[data-send-wa]', flow);
    if (sendWa) {
      sendWa.addEventListener('click', function () {
        submit(function () {
          var text = summary();
          var link = 'https://wa.me/' + wa + '?text=' + encodeURIComponent(text);
          var w = window.open(link, '_blank', 'noopener,noreferrer');
          if (w) w.opener = null;
          showSuccess();
        });
      });
    }

    var copyBtn = $('[data-copy]', flow);
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var text = summary();
        var done = function () { toast('تم نسخ الملخص'); };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { toast('لم يتم النسخ، انسخ النص يدويًا'); });
        } else {
          var ta = document.createElement('textarea');
          ta.value = text; document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); done(); } catch (e) { toast('لم يتم النسخ'); }
          document.body.removeChild(ta);
        }
      });
    }
    var mailBtn = $('[data-send-mail]', flow);
    if (mailBtn) {
      mailBtn.addEventListener('click', function () {
        submit(function () {
          var subject = 'طلب عرض سعر — ' + (pkgSel ? pkgSel.options[pkgSel.selectedIndex].text : 'باقة');
          window.location.href = 'mailto:' + mail + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(summary());
        });
      });
    }
    var preview = $('[data-preview]', flow);
    if (preview) {
      preview.addEventListener('click', function () {
        var box = $('[data-summary-box]', flow);
        if (box) box.textContent = summary();
      });
    }
    setStep(1);
  }


  /* ---------- helpers: copy + toast ---------- */
  var copyText = function (text, okMsg) {
    var done = function () { toast(okMsg || 'تم النسخ'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { toast('لم يتم النسخ، انسخ النص يدويًا'); });
    } else {
      var ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { toast('لم يتم النسخ'); }
      document.body.removeChild(ta);
    }
  };

  /* ---------- share buttons ---------- */
  $$('[data-share]').forEach(function (box) {
    var url = location.href.split('#')[0];
    var title = box.getAttribute('data-title') || document.title;
    var wa = box.querySelector('[data-share-wa]');
    var x = box.querySelector('[data-share-x]');
    var cp = box.querySelector('[data-share-copy]');
    if (wa) wa.href = 'https://wa.me/?text=' + encodeURIComponent(title + ' — ' + url);
    if (x) x.href = 'https://x.com/intent/tweet?text=' + encodeURIComponent(title) + '&url=' + encodeURIComponent(url);
    if (cp) cp.addEventListener('click', function () { copyText(url, 'تم نسخ رابط الباقة'); });
  });

  /* ---------- account / order lookup ---------- */
  var acc = $('[data-account]');
  if (acc) {
    var data = window.AlsData;
    var listEl = $('[data-account-list]', acc);
    var emptyEl = $('[data-account-empty]', acc);
    var modeEl = $('[data-account-mode]');

    var statusLabel = function (st) {
      var m = { new: 'بانتظار رد فريق الحجز', contacted: 'تم التواصل', quoted: 'أُرسل عرض السعر', confirmed: 'مؤكد', cancelled: 'ملغى' };
      return m[st] || st || 'بانتظار رد فريق الحجز';
    };

    var bookingCard = function (b, local) {
      var card = document.createElement('div');
      card.className = 'panel';
      card.style.marginBottom = '14px';

      var head = document.createElement('div');
      head.className = 'acc-head';
      var ref = document.createElement('b'); ref.className = 'acc-ref'; ref.textContent = b.reference || '—';
      var st = document.createElement('span'); st.className = 'acc-status'; st.textContent = statusLabel(b.status);
      head.appendChild(ref); head.appendChild(st);

      var title = document.createElement('h2');
      title.style.fontSize = '1.05rem'; title.style.margin = '6px 0 2px';
      title.textContent = b.tour_title || 'برنامج خاص';

      var meta = document.createElement('p');
      meta.className = 'panel__hint'; meta.style.margin = '0 0 12px';
      var bits = [];
      if (b.travel_month) bits.push('شهر السفر: ' + b.travel_month);
      if (b.party_adults) bits.push('المسافرون: ' + b.party_adults + ' بالغ' + (b.party_children && String(b.party_children) !== '0' ? ' + ' + b.party_children + ' أطفال' : ''));
      if (b.created_at) {
        try { bits.push('تاريخ الطلب: ' + new Date(b.created_at).toLocaleDateString('ar-EG')); } catch (e) {}
      }
      meta.textContent = bits.join(' — ');

      var acts = document.createElement('div');
      acts.className = 'panel__actions'; acts.style.marginTop = '0';
      var waBtn = document.createElement('a');
      waBtn.className = 'btn btn--wa btn--sm';
      waBtn.href = 'https://wa.me/' + '966535229565' + '?text=' + encodeURIComponent('مرحبًا الشفق، أتابع طلب رقم ' + (b.reference || ''));
      waBtn.target = '_blank'; waBtn.rel = 'noopener noreferrer';
      waBtn.textContent = 'متابعة على واتساب';
      acts.appendChild(waBtn);
      if (local) {
        var del = document.createElement('button');
        del.className = 'btn btn--ghost btn--sm'; del.type = 'button'; del.textContent = 'حذف من هذا الجهاز';
        del.addEventListener('click', function () {
          data.removeLocal(b.reference); renderLocal(); toast('حُذف الطلب من هذا الجهاز');
        });
        acts.appendChild(del);
      }
      card.appendChild(head); card.appendChild(title); card.appendChild(meta); card.appendChild(acts);
      return card;
    };

    var renderLocal = function () {
      var items = data ? data.listLocal() : [];
      listEl.textContent = '';
      emptyEl.hidden = items.length > 0;
      listEl.hidden = items.length === 0;
      items.forEach(function (r) { listEl.appendChild(bookingCard(r, true)); });
    };

    if (modeEl) {
      modeEl.textContent = data && data.isLive
        ? 'الوضع الحقيقي: الطلبات تُحفظ في قاعدة البيانات ويصلك رقم مرجعي من الخادم.'
        : 'الوضع التجريبي: الطلبات تُحفظ في هذا المتصفح فقط حتى تُضاف مفاتيح Supabase.';
    }
    renderLocal();

    var lookupForm = $('[data-lookup]');
    if (lookupForm) {
      lookupForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var input = lookupForm.querySelector('[name=ref]');
        var out = $('[data-lookup-result]');
        var ref = (input.value || '').trim();
        if (!ref) return;
        out.hidden = false;
        out.textContent = 'جارٍ البحث…';
        (data ? data.lookupBooking(ref) : Promise.resolve(null)).then(function (res) {
          out.textContent = '';
          if (!res) {
            out.appendChild(Object.assign(document.createElement('p'), { className: 'note', textContent: 'لا يوجد طلب بهذا الرقم. تأكد من الرقم المرجعي أو أرسل طلبًا جديدًا.' }));
            return;
          }
          out.appendChild(bookingCard(res.booking, res.mode === 'demo'));
        }).catch(function () {
          out.textContent = '';
          out.appendChild(Object.assign(document.createElement('p'), { className: 'note', textContent: 'تعذّر البحث الآن. جرّب لاحقًا أو راسلنا على واتساب.' }));
        });
      });
    }

    var clearBtn = $('[data-account-clear]');
    if (clearBtn) clearBtn.addEventListener('click', function () {
      if (data) data.clearLocal();
      renderLocal(); toast('حُذفت كل الطلبات المحلية');
    });
  }

  /* ---------- PWA ---------- */
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    var root = document.documentElement.getAttribute('data-root') || '';
    window.addEventListener('load', function () {
      navigator.serviceWorker.register(root + 'sw.js', { scope: root || './' }).catch(function () {});
    });
  }
  var installBtn = $('[data-install]');
  if (installBtn) {
    var deferred = null;
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferred = e;
      installBtn.hidden = false;
    });
    installBtn.addEventListener('click', function () {
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; installBtn.hidden = true; });
    });
  }
})();
