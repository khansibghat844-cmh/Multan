/* ==========================================================================
   Multan Enclave — Shared Site Interactions
   Scroll Progress • Staggered Wipe Motion • Directional Slider Arrows • Map & Blueprint Flow
   ========================================================================== */

(function () {
  'use strict';

  function loadStatuses(houses) {
    try {
      const raw = localStorage.getItem('multan_enclave_sold');
      if (!raw) return;
      const saved = JSON.parse(raw);
      houses.forEach((h) => {
        if (saved[h.id]) h.status = saved[h.id];
      });
    } catch (e) {}
  }

  function saveStatuses(houses) {
    try {
      const map = {};
      houses.forEach((h) => { map[h.id] = h.status; });
      localStorage.setItem('multan_enclave_sold', JSON.stringify(map));
    } catch (e) {}
  }

  function setupScrollChrome() {
    const header = document.querySelector('.site-header');
    const progWrap = document.createElement('div');
    progWrap.className = 'scroll-progress';
    progWrap.setAttribute('aria-hidden', 'true');
    const progBar = document.createElement('div');
    progBar.className = 'scroll-progress-bar';
    progWrap.appendChild(progBar);
    document.body.insertBefore(progWrap, document.body.firstChild);

    function syncScroll() {
      const sy = window.scrollY || window.pageYOffset || 0;
      if (header) header.classList.toggle('scrolled', sy > 12);
      const docH = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
      const ratio = Math.min(Math.max(sy / docH, 0), 1);
      progBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
    }
    window.addEventListener('scroll', syncScroll, { passive: true });
    syncScroll();
  }

  function animateCounters() {
    const els = document.querySelectorAll('[data-count-to]');
    els.forEach(function (el) {
      if (el.dataset.counted === '1') return;
      el.dataset.counted = '1';
      const target = parseInt(el.getAttribute('data-count-to'), 10);
      const suffix = el.getAttribute('data-count-suffix') || '';
      if (isNaN(target)) return;
      const start = performance.now();
      const duration = 950;

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const val = Math.round(target * eased);
        el.textContent = val + suffix;
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = target + suffix;
        }
      }
      requestAnimationFrame(tick);
    });
  }

  function setupScrollReveals() {
    // Assign automatic staggered entrance delays to child cards inside reveal sections
    document.querySelectorAll('.reveal-on-scroll').forEach(function (section) {
      const cards = section.querySelectorAll('.spec-card, .grid-2 > div, .grid-3 > div');
      cards.forEach(function (card, idx) {
        if (!card.classList.contains('reveal-wipe')) {
          card.classList.add('stagger-child');
          card.style.setProperty('--stagger-delay', (idx * 90) + 'ms');
        }
      });
    });

    const revealEls = Array.from(document.querySelectorAll('.reveal-on-scroll, .reveal-wipe'));
    if (revealEls.length === 0) return;

    function checkVisibleFallback() {
      const vh = window.innerHeight || 800;
      revealEls.forEach(function (el) {
        if (el.classList.contains('visible')) return;
        const rect = el.getBoundingClientRect();
        if (rect.top <= vh * 0.94) {
          el.classList.add('visible');
        }
      });
    }

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.05, rootMargin: '0px 0px -24px 0px' });
      revealEls.forEach(function (el) { obs.observe(el); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('visible'); });
    }

    window.addEventListener('scroll', checkVisibleFallback, { passive: true });
    checkVisibleFallback();
  }

  document.addEventListener('DOMContentLoaded', function () {
    setupScrollChrome();
    animateCounters();

    // 1. Mobile Navigation Drawer
    const menuBtn = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-nav-drawer');
    if (menuBtn && drawer) {
      menuBtn.addEventListener('click', function () {
        drawer.classList.toggle('open');
      });
    }

    // 2. Homepage Featured Sample Cards (4 Quick Links -> property.html?id=...)
    const homeFeaturedBox = document.getElementById('home-featured-houses');
    if (homeFeaturedBox && window.SOCIETY_DATA) {
      const houses = window.SOCIETY_DATA.houses;
      loadStatuses(houses);
      const picks = ['H-01', 'H-03', 'H-26', 'H-29'].map((id) => houses.find((h) => h.id === id)).filter(Boolean);
      homeFeaturedBox.innerHTML = picks.map((h, i) => renderPropertyCardHTML(h, i)).join('');
    }

    // Setup scroll reveals after dynamic home cards are injected
    setupScrollReveals();

    // 3. Houses Listing Page (houses.html — Zameen.com Grid + Society Road Map)
    const gridEl = document.getElementById('houses-listing-grid');
    if (gridEl && window.SOCIETY_DATA) {
      const houses = window.SOCIETY_DATA.houses;
      loadStatuses(houses);

      let filter = 'all';
      let query = '';
      let view = 'grid';

      const countEl = document.getElementById('listing-count');
      const mapEl = document.getElementById('houses-road-map');

      function matches(h) {
        if (filter === '3.5' && h.marla !== '3.5') return false;
        if (filter === '4' && h.marla !== '4') return false;
        if (filter === 'available' && h.status !== 'available') return false;
        if (filter === 'sold' && h.status !== 'sold') return false;
        if (query) {
          const hay = `${h.id} ${h.marlaLabel} ${h.block} ${h.street} ${h.feature}`.toLowerCase();
          if (!hay.includes(query)) return false;
        }
        return true;
      }

      function renderListings() {
        const list = houses.filter(matches);
        if (countEl) {
          const soldNum = houses.filter((h) => h.status === 'sold').length;
          countEl.textContent = `Showing ${list.length} of 50 Houses (${50 - soldNum} Available • ${soldNum} Sold)`;
        }

        if (list.length === 0) {
          gridEl.innerHTML = '<div style="grid-column:1/-1; text-align:center; padding:48px 16px; background:#FFF; border-radius:8px;">No houses match your search or filter.</div>';
        } else {
          gridEl.innerHTML = list.map((h, idx) => renderPropertyCardHTML(h, idx)).join('');
        }

        if (mapEl) {
          const makePlot = (h) => {
            const isSold = h.status === 'sold';
            const ok = matches(h);
            return `
              <a href="property.html?id=${h.id}" class="map-plot" style="${!ok ? 'opacity:0.25;' : ''}">
                <div style="position:relative;">
                  <img src="${h.thumb}" alt="${h.id}">
                  ${isSold ? '<div class="sold-overlay"><span class="sold-stamp" style="font-size:0.75rem; padding:2px 8px;">SOLD</span></div>' : ''}
                </div>
                <div class="map-plot-info">
                  <strong>${h.id} • ${h.marla}M</strong>
                  <span style="color:${isSold ? '#B91C1C' : '#1C4532'}; font-weight:700;">${isSold ? 'SOLD' : h.price}</span>
                </div>
              </a>
            `;
          };
          document.getElementById('map-r1').innerHTML = houses.slice(0, 13).map(makePlot).join('');
          document.getElementById('map-r2').innerHTML = houses.slice(13, 25).map(makePlot).join('') + '<div style="background:#3B6638; color:#FFF; border-radius:6px; display:grid; place-items:center; text-align:center; padding:6px; font-size:0.72rem; font-weight:700;">Park &amp; Masjid</div>';
          document.getElementById('map-r3').innerHTML = houses.slice(25, 38).map(makePlot).join('');
          document.getElementById('map-r4').innerHTML = houses.slice(38, 50).map(makePlot).join('') + '<div style="background:#3B6638; color:#FFF; border-radius:6px; display:grid; place-items:center; text-align:center; padding:6px; font-size:0.72rem; font-weight:700;">Family Park</div>';
        }
      }

      document.querySelectorAll('[data-filter]').forEach((btn) => {
        btn.addEventListener('click', () => {
          filter = btn.getAttribute('data-filter');
          document.querySelectorAll('[data-filter]').forEach((b) => b.classList.toggle('active', b === btn));
          renderListings();
        });
      });

      document.querySelectorAll('[data-list-view]').forEach((btn) => {
        btn.addEventListener('click', () => {
          view = btn.getAttribute('data-list-view');
          document.querySelectorAll('[data-list-view]').forEach((b) => b.classList.toggle('active', b === btn));
          gridEl.style.display = view === 'grid' ? 'grid' : 'none';
          if (mapEl) mapEl.style.display = view === 'map' ? 'block' : 'none';
        });
      });

      const searchEl = document.getElementById('house-search-input');
      if (searchEl) {
        searchEl.addEventListener('input', (e) => {
          query = e.target.value.trim().toLowerCase();
          renderListings();
        });
      }

      renderListings();
    }

    // 4. Separate Property Detail Page (property.html?id=H-01) WITH DIRECTIONAL SLIDER ARROWS
    const propTitleEl = document.getElementById('prop-page-title');
    if (propTitleEl && window.SOCIETY_DATA) {
      const houses = window.SOCIETY_DATA.houses;
      loadStatuses(houses);

      const params = new URLSearchParams(window.location.search);
      const reqId = (params.get('id') || 'H-01').toUpperCase();
      const house = houses.find((h) => h.id === reqId) || houses[0];

      let photoIdx = 0;
      let floorKey = 'ground';

      const mainImg = document.getElementById('prop-main-img');
      const photoCounter = document.getElementById('prop-photo-counter');
      const thumbContainer = document.getElementById('prop-thumbs');
      const soldOverlay = document.getElementById('prop-sold-overlay');
      const toggleBtn = document.getElementById('prop-toggle-sold');

      function renderPhotoStage(direction) {
        const g = house.gallery[photoIdx];
        mainImg.classList.remove('slide-next-enter', 'slide-prev-enter');
        mainImg.src = g.src;
        mainImg.alt = `${house.id} ${g.label}`;

        if (direction === 'next' || direction === 'prev') {
          void mainImg.offsetWidth;
          mainImg.classList.add(direction === 'next' ? 'slide-next-enter' : 'slide-prev-enter');
        }

        photoCounter.textContent = `${photoIdx + 1} / ${house.gallery.length} • ${g.label}`;
        thumbContainer.querySelectorAll('.thumb-btn').forEach((tb, idx) => {
          tb.classList.toggle('active', idx === photoIdx);
        });
      }

      function renderStatusUI() {
        const isSold = house.status === 'sold';
        soldOverlay.style.display = isSold ? 'flex' : 'none';
        document.getElementById('prop-price').textContent = isSold ? 'SOLD' : house.price;
        document.getElementById('prop-price').style.color = isSold ? '#B91C1C' : '#1A1917';
        document.getElementById('prop-plan-text').textContent = isSold
          ? `House ${house.id} has been sold. Please browse available houses.`
          : house.bookingDown;

        toggleBtn.textContent = isSold ? 'Status: SOLD (Click to Reopen)' : 'Status: Available (Mark SOLD)';
        toggleBtn.style.backgroundColor = isSold ? '#B91C1C' : '#FFFFFF';
        toggleBtn.style.color = isSold ? '#FFFFFF' : '#1A1917';

        const bookBtn = document.getElementById('prop-book-submit');
        bookBtn.disabled = isSold;
        bookBtn.textContent = isSold ? 'Sold Out' : `Request Booking for ${house.id}`;
      }

      document.title = `House ${house.id} (${house.marlaLabel}) | Multan Enclave`;
      document.getElementById('prop-breadcrumb-id').textContent = `House ${house.id}`;
      propTitleEl.textContent = `House ${house.id} — ${house.marlaLabel} Double-Story Home`;
      document.getElementById('prop-subtitle').textContent = `${house.block} • ${house.street} • ${house.feature}`;

      // Build Thumbnail Buttons
      thumbContainer.innerHTML = house.gallery.map((item, idx) => `
        <button type="button" class="thumb-btn${idx === 0 ? ' active' : ''}" data-idx="${idx}">
          <img src="${item.src}" alt="${item.label}">
          <span>${item.label}</span>
        </button>
      `).join('');

      thumbContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('.thumb-btn');
        if (!btn) return;
        const nextIdx = parseInt(btn.getAttribute('data-idx'), 10);
        if (nextIdx === photoIdx) return;
        const dir = nextIdx > photoIdx ? 'next' : 'prev';
        photoIdx = nextIdx;
        renderPhotoStage(dir);
      });

      // Left / Right Arrow Buttons on Gallery Stage
      document.getElementById('arrow-prev').addEventListener('click', () => {
        photoIdx = (photoIdx - 1 + house.gallery.length) % house.gallery.length;
        renderPhotoStage('prev');
      });
      document.getElementById('arrow-next').addEventListener('click', () => {
        photoIdx = (photoIdx + 1) % house.gallery.length;
        renderPhotoStage('next');
      });

      // Keyboard Left/Right Arrow support
      document.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
          photoIdx = (photoIdx - 1 + house.gallery.length) % house.gallery.length;
          renderPhotoStage('prev');
        } else if (e.key === 'ArrowRight') {
          photoIdx = (photoIdx + 1) % house.gallery.length;
          renderPhotoStage('next');
        }
      });

      // Populate Exact Dimensions & Rooms
      document.getElementById('pd-id').textContent = `${house.id} (${house.block})`;
      document.getElementById('pd-marla').textContent = house.marlaLabel;
      document.getElementById('pd-dim').textContent = house.dimensions;
      document.getElementById('pd-area').textContent = house.coveredArea;
      document.getElementById('pd-road').textContent = house.roadWidth;
      document.getElementById('pd-facing').textContent = `${house.facing} (${house.feature})`;
      document.getElementById('pd-ground').innerHTML = house.groundRooms.map((r) => `<li>${r}</li>`).join('');
      document.getElementById('pd-first').innerHTML = house.firstRooms.map((r) => `<li>${r}</li>`).join('');
      document.getElementById('prop-blueprint').innerHTML = window.SOCIETY_DATA.renderBlueprintSVG(house, 'ground');

      document.querySelectorAll('[data-floor-tab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          floorKey = btn.getAttribute('data-floor-tab');
          document.querySelectorAll('[data-floor-tab]').forEach((b) => b.classList.toggle('active', b === btn));
          document.getElementById('prop-blueprint').innerHTML = window.SOCIETY_DATA.renderBlueprintSVG(house, floorKey);
        });
      });

      // Prev / Next House Links
      const prevId = `H-${String(house.index <= 1 ? 50 : house.index - 1).padStart(2, '0')}`;
      const nextId = `H-${String(house.index >= 50 ? 1 : house.index + 1).padStart(2, '0')}`;
      document.getElementById('link-prev-house').href = `property.html?id=${prevId}`;
      document.getElementById('link-next-house').href = `property.html?id=${nextId}`;

      // Toggle Sold Status
      toggleBtn.addEventListener('click', () => {
        house.status = house.status === 'sold' ? 'available' : 'sold';
        saveStatuses(houses);
        renderStatusUI();
      });

      // Booking Form
      document.getElementById('prop-inquiry-form').addEventListener('submit', (e) => {
        e.preventDefault();
        if (house.status === 'sold') return;
        const name = document.getElementById('inq-name').value.trim();
        const phone = document.getElementById('inq-phone').value.trim();
        const pay = document.getElementById('inq-pay').value;
        const msg = [
          `Assalam-o-Alaikum, I am inquiring about House ${house.id} (${house.marlaLabel} Double Story).`,
          `Block/Street: ${house.block}, ${house.street}`,
          `Dimensions: ${house.dimensions} (${house.coveredArea})`,
          `Price: ${house.price}`,
          `Name: ${name}`,
          `Phone: ${phone}`,
          `Payment: ${pay}`
        ].join('\n');
        document.getElementById('prop-wa-text').textContent = msg;
        document.getElementById('prop-wa-btn').href = `https://wa.me/${window.SOCIETY_DATA.whatsapp}?text=${encodeURIComponent(msg)}`;
        document.getElementById('prop-wa-result').style.display = 'block';
      });

      // Similar Properties at Bottom (Zameen Style)
      const simBox = document.getElementById('similar-houses');
      if (simBox) {
        const similar = houses.filter((h) => h.id !== house.id && h.marla === house.marla && h.status === 'available').slice(0, 3);
        simBox.innerHTML = similar.map((h, i) => renderPropertyCardHTML(h, i)).join('');
      }

      renderPhotoStage();
      renderStatusUI();
    }

    // 5. Contact Page Form
    const contactForm = document.getElementById('general-contact-form');
    if (contactForm) {
      contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const out = document.getElementById('contact-confirm');
        if (out) out.style.display = 'block';
        contactForm.reset();
      });
    }
  });

  function renderPropertyCardHTML(h, idx) {
    const isSold = h.status === 'sold';
    const delayMs = Math.min((idx || 0) * 24, 240);
    return `
      <a href="property.html?id=${h.id}" class="property-card" style="--card-delay:${delayMs}ms;">
        <div class="prop-thumb">
          <img src="${h.thumb}" alt="House ${h.id} ${h.marlaLabel}">
          <span class="prop-badge">${h.marlaLabel} • ${h.stories}</span>
          ${isSold ? '<div class="sold-overlay"><span class="sold-stamp">SOLD</span></div>' : ''}
        </div>
        <div class="prop-body">
          <div class="prop-price ${isSold ? 'is-sold' : ''}">${isSold ? 'SOLD' : h.price}</div>
          <div class="prop-title">House ${h.id} — ${h.feature}</div>
          <div class="prop-loc">${h.block}, ${h.street}</div>
          <div class="prop-meta-bar">
            <span>${h.dimensions}</span>
            <span>${h.coveredArea}</span>
            <span style="color:var(--forest);">View →</span>
          </div>
        </div>
      </a>
    `;
  }
})();
