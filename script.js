/* ===========================================================
   MAROUN PERFORMANCE REHAB — shared site script
   =========================================================== */

document.addEventListener('DOMContentLoaded', function () {

  /* ---------- Sticky nav ---------- */
  var nav = document.querySelector('.site-nav');
  if (nav) {
    var onScroll = function () {
      if (window.scrollY > 30) nav.classList.add('is-scrolled');
      else nav.classList.remove('is-scrolled');
    };
    onScroll();
    window.addEventListener('scroll', onScroll);
  }

  /* ---------- Mobile nav toggle ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      links.classList.toggle('open');
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { links.classList.remove('open'); });
    });
  }

  /* ---------- Active nav link ---------- */
  var current = (location.pathname.split('/').pop() || 'index.html');
  document.querySelectorAll('.nav-links a[data-page]').forEach(function (a) {
    if (a.getAttribute('data-page') === current) a.classList.add('active');
  });

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* ---------- Footer year ---------- */
  var yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Contact form (mailto fallback, no backend) ---------- */
  var contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = contactForm.name.value.trim();
      var email = contactForm.email.value.trim();
      var message = contactForm.message.value.trim();
      var subject = encodeURIComponent('New enquiry from ' + name);
      var body = encodeURIComponent(message + '\n\n— ' + name + ' (' + email + ')');
      window.location.href = 'mailto:marounrehab@gmail.com?subject=' + subject + '&body=' + body;
    });
  }

  /* =========================================================
     TESTIMONIALS — add / display / remove, saved per-browser
     ========================================================= */
  var grid = document.getElementById('testimonials-grid');
  if (grid) {
    var STORAGE_KEY = 'mpr_testimonials';
    var addBtn = document.getElementById('show-testimonial-form');
    var cancelBtn = document.getElementById('cancel-testimonial-form');
    var form = document.getElementById('add-testimonial-form');
    var msgEl = document.getElementById('testimonial-form-msg');
    var starPicker = document.getElementById('star-picker');
    var ratingInput = document.getElementById('testimonial-rating');
    var emptyState = document.getElementById('testimonials-empty');

    function loadTestimonials() {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
      } catch (err) {
        return [];
      }
    }
    function saveTestimonials(list) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch (err) {}
    }
    function escapeHTML(str) {
      var div = document.createElement('div');
      div.textContent = str;
      return div.innerHTML;
    }
    function starString(rating) {
      var full = '★'.repeat(rating);
      var empty = '☆'.repeat(5 - rating);
      return full + empty;
    }
    function renderCard(item, index) {
      var card = document.createElement('div');
      card.className = 'testimonial-card is-you reveal in-view';
      card.innerHTML =
        '<div class="stars" aria-label="' + item.rating + ' out of 5 stars">' + starString(item.rating) + '</div>' +
        '<p class="msg">"' + escapeHTML(item.message) + '"</p>' +
        '<div class="author">' +
          '<div><strong>' + escapeHTML(item.name) + '</strong><span>' + escapeHTML(item.role || 'Client') + '</span></div>' +
          '<button class="remove-btn" title="Remove this testimonial" data-index="' + index + '"><i class="fa-solid fa-xmark"></i></button>' +
        '</div>';
      return card;
    }
    function renderAll() {
      var stored = loadTestimonials();
      grid.querySelectorAll('.testimonial-card.is-you').forEach(function (el) { el.remove(); });
      if (emptyState) emptyState.style.display = (stored.length === 0 && grid.dataset.hasDefault !== 'true') ? 'block' : 'none';
      stored.forEach(function (item, i) { grid.insertBefore(renderCard(item, i), grid.firstChild); });
    }
    renderAll();

    if (addBtn && form) {
      addBtn.addEventListener('click', function () {
        form.classList.add('open');
        addBtn.setAttribute('aria-expanded', 'true');
        form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    }
    if (cancelBtn && form) {
      cancelBtn.addEventListener('click', function () {
        form.classList.remove('open');
        form.reset();
        ratingInput.value = '';
        if (starPicker) starPicker.querySelectorAll('i').forEach(function (s) { s.classList.remove('active'); });
      });
    }
    if (starPicker) {
      var stars = starPicker.querySelectorAll('i');
      stars.forEach(function (star, i) {
        star.addEventListener('click', function () {
          ratingInput.value = i + 1;
          stars.forEach(function (s, j) { s.classList.toggle('active', j <= i); });
        });
      });
    }
    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var name = form.testimonialName.value.trim();
        var role = form.testimonialRole.value.trim();
        var message = form.testimonialMessage.value.trim();
        var rating = parseInt(ratingInput.value, 10);

        if (!name || !message || !rating) {
          msgEl.textContent = 'Please add your name, a rating, and a short message.';
          msgEl.className = 'form-msg error';
          return;
        }
        var list = loadTestimonials();
        list.push({ name: name, role: role, message: message, rating: rating, date: Date.now() });
        saveTestimonials(list);
        renderAll();

        form.reset();
        ratingInput.value = '';
        if (starPicker) starPicker.querySelectorAll('i').forEach(function (s) { s.classList.remove('active'); });
        msgEl.textContent = 'Thank you for sharing your story!';
        msgEl.className = 'form-msg success';
        setTimeout(function () {
          form.classList.remove('open');
          msgEl.textContent = '';
        }, 1800);
      });
    }
    grid.addEventListener('click', function (e) {
      var btn = e.target.closest('.remove-btn');
      if (!btn) return;
      var idx = parseInt(btn.getAttribute('data-index'), 10);
      var list = loadTestimonials();
      list.splice(idx, 1);
      saveTestimonials(list);
      renderAll();
    });
  }
});
