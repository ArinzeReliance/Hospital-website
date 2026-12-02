(function () {
  // Footer year
  document.getElementById('year').textContent = new Date().getFullYear();

  // Mobile menu
  var toggle = document.getElementById('menuToggle');
  var links = document.getElementById('navLinks');
  toggle.addEventListener('click', function () {
    var open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  links.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Header shadow + back-to-top button
  var header = document.querySelector('header.site');
  var toTop = document.getElementById('toTop');
  function onScroll() {
    var y = window.scrollY;
    header.classList.toggle('scrolled', y > 10);
    toTop.classList.toggle('show', y > 500);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Animated counters
  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var start = null, duration = 1600;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.floor(eased * target).toLocaleString() + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // Reveal on scroll + start counters when visible
  var revealEls = document.querySelectorAll('.reveal');
  var counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });

    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCount(e.target); co.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { co.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('visible'); });
    counters.forEach(animateCount);
  }

  // Testimonials slider
  var slides = document.querySelectorAll('#slider .slide');
  var dotsWrap = document.getElementById('dots');
  var current = 0, timer;
  slides.forEach(function (_, i) {
    var b = document.createElement('button');
    b.setAttribute('aria-label', 'Show testimonial ' + (i + 1));
    if (i === 0) b.classList.add('active');
    b.addEventListener('click', function () { show(i); restart(); });
    dotsWrap.appendChild(b);
  });
  var dots = dotsWrap.querySelectorAll('button');
  function show(i) {
    slides[current].classList.remove('active');
    dots[current].classList.remove('active');
    current = i;
    slides[current].classList.add('active');
    dots[current].classList.add('active');
  }
  function restart() {
    clearInterval(timer);
    timer = setInterval(function () { show((current + 1) % slides.length); }, 5000);
  }
  restart();

  // Appointment form validation
  var form = document.getElementById('bookForm');
  var msg = document.getElementById('formMsg');
  var dateInput = document.getElementById('date');
  var today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  var todayStr = today.toISOString().split('T')[0];
  dateInput.min = todayStr;

  function setError(input, text) {
    var field = input.closest('.field');
    field.classList.toggle('invalid', !!text);
    field.querySelector('.error').textContent = text || '';
    return !text;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.elements.name;
    var phone = form.elements.phone;
    var email = form.elements.email;
    var date = form.elements.date;
    var service = form.elements.service;
    var ok = true;

    ok = setError(name, name.value.trim().length < 2 ? 'Please enter your full name.' : '') && ok;
    ok = setError(phone, !/^\+?[0-9\s-]{7,15}$/.test(phone.value.trim()) ? 'Please enter a valid phone number.' : '') && ok;
    ok = setError(email, email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value) ? 'Please enter a valid email.' : '') && ok;
    ok = setError(date, !date.value ? 'Please pick a date.' : (date.value < todayStr ? 'Please pick a future date.' : '')) && ok;
    ok = setError(service, !service.value ? 'Please choose a service.' : '') && ok;

    if (!ok) { msg.classList.remove('show'); return; }

    var first = name.value.trim().split(' ')[0];
    var nice = new Date(date.value + 'T00:00:00').toLocaleDateString(undefined, {
      weekday: 'long', day: 'numeric', month: 'long'
    });
    msg.textContent = 'Thank you, ' + first + '! Your request for ' + service.value + ' on ' + nice +
      ' has been received. We will call you shortly to confirm.';
    msg.classList.add('show');
    form.reset();
    dateInput.min = todayStr;
  });
})();
