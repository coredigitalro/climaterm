/* Climaterm - script.js
   Fara librarii externe. Tot ce e mai jos merge si daca JS pica partial:
   meniul are link-uri reale, formularul are fallback pe numarul de telefon. */

(function () {
  'use strict';

  var d = document;
  var telefon = '+40731100011';
  var wa = '40731100011';

  /* ---- meniu mobil ---- */
  var burger = d.getElementById('burger');
  var nav = d.getElementById('nav');

  if (burger && nav) {
    burger.addEventListener('click', function () {
      var deschis = nav.classList.toggle('deschis');
      burger.setAttribute('aria-expanded', deschis ? 'true' : 'false');
    });
  }

  /* ---- submeniuri ---- */
  var toggles = d.querySelectorAll('.sub-toggle');
  for (var i = 0; i < toggles.length; i++) {
    toggles[i].addEventListener('click', function (e) {
      e.preventDefault();
      var li = this.parentNode;
      var eraDeschis = li.classList.contains('open');
      // inchidem restul ca sa nu ramana doua submeniuri deschise
      var toate = d.querySelectorAll('.has-sub.open');
      for (var j = 0; j < toate.length; j++) {
        toate[j].classList.remove('open');
        var t = toate[j].querySelector('.sub-toggle');
        if (t) { t.setAttribute('aria-expanded', 'false'); }
      }
      if (!eraDeschis) {
        li.classList.add('open');
        this.setAttribute('aria-expanded', 'true');
      }
    });
  }

  // click in afara meniului -> inchide submeniurile deschise
  d.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('.has-sub')) { return; }
    var deschise = d.querySelectorAll('.has-sub.open');
    for (var k = 0; k < deschise.length; k++) {
      deschise[k].classList.remove('open');
    }
  });

  d.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') { return; }
    if (nav) { nav.classList.remove('deschis'); }
    if (burger) { burger.setAttribute('aria-expanded', 'false'); }
    var lb = d.getElementById('lb');
    if (lb) { lb.classList.remove('on'); }
  });

  /* ---- umbra la header cand se face scroll ---- */
  var head = d.getElementById('head');
  var ultimul = -1;
  function laScroll() {
    var y = window.pageYOffset || d.documentElement.scrollTop;
    var stare = y > 12 ? 1 : 0;
    if (stare !== ultimul && head) {
      head.classList.toggle('scrolled', stare === 1);
      ultimul = stare;
    }
  }
  window.addEventListener('scroll', laScroll, { passive: true });
  laScroll();

  /* ---- aparitie blocuri la scroll (daca browserul stie IntersectionObserver) ---- */
  var deAratat = d.querySelectorAll('.rev');
  if ('IntersectionObserver' in window && deAratat.length) {
    var obs = new IntersectionObserver(function (intrari) {
      intrari.forEach(function (intrare) {
        if (intrare.isIntersecting) {
          intrare.target.classList.add('vazut');
          obs.unobserve(intrare.target);
        }
      });
    }, { rootMargin: '0px 0px -60px 0px', threshold: 0.05 });
    for (var r = 0; r < deAratat.length; r++) { obs.observe(deAratat[r]); }
  } else {
    for (var r2 = 0; r2 < deAratat.length; r2++) { deAratat[r2].classList.add('vazut'); }
  }

  /* ---- galerie / lightbox ---- */
  var poze = d.querySelectorAll('.galerie img');
  if (poze.length) {
    var lb = d.createElement('div');
    lb.id = 'lb';
    lb.className = 'lb';
    lb.innerHTML =
      '<button class="lb-close" type="button" aria-label="Inchide">&times;</button>' +
      '<button class="lb-nav lb-prev" type="button" aria-label="Poza anterioara">&lsaquo;</button>' +
      '<img alt="">' +
      '<button class="lb-nav lb-next" type="button" aria-label="Poza urmatoare">&rsaquo;</button>';
    d.body.appendChild(lb);

    var lbImg = lb.querySelector('img');
    var idx = 0;

    function arata(n) {
      idx = (n + poze.length) % poze.length;
      lbImg.src = poze[idx].getAttribute('src');
      lbImg.alt = poze[idx].getAttribute('alt') || '';
    }

    for (var p = 0; p < poze.length; p++) {
      (function (n) {
        poze[n].addEventListener('click', function () {
          arata(n);
          lb.classList.add('on');
        });
      })(p);
    }

    lb.querySelector('.lb-close').addEventListener('click', function () { lb.classList.remove('on'); });
    lb.querySelector('.lb-prev').addEventListener('click', function (e) { e.stopPropagation(); arata(idx - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function (e) { e.stopPropagation(); arata(idx + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) { lb.classList.remove('on'); } });
    d.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('on')) { return; }
      if (e.key === 'ArrowLeft') { arata(idx - 1); }
      if (e.key === 'ArrowRight') { arata(idx + 1); }
    });
  }

  /* ---- formular: compune mesajul si il deschide in WhatsApp ----
     Nu folosim email, deci nu avem nevoie de server. */
  var form = d.getElementById('form-cerere');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nume = (d.getElementById('f-nume').value || '').trim();
      var loc = (d.getElementById('f-loc').value || '').trim();
      var serv = d.getElementById('f-serviciu').value;
      var det = (d.getElementById('f-detalii').value || '').trim();
      var eroare = d.getElementById('form-eroare');

      if (nume.length < 2 || loc.length < 2) {
        eroare.textContent = 'Completeaza numele si localitatea ca sa stim cu cine vorbim.';
        return;
      }
      eroare.textContent = '';

      var mesaj = 'Buna ziua, sunt ' + nume + ' din ' + loc + '.' +
        '\nSolicitare: ' + serv + '.';
      if (det) { mesaj += '\nDetalii: ' + det; }
      mesaj += '\n(trimis din formularul de pe site)';

      window.open('https://wa.me/' + wa + '?text=' + encodeURIComponent(mesaj), '_blank');
    });
  }

  /* ---- anul curent in footer ---- */
  var an = d.getElementById('an');
  if (an) { an.textContent = new Date().getFullYear(); }

  /* ---- redirecturi vechi (link-uri ramase prin Google / carti de vizita) ----
     Sunt tratate si in 404.html, dar le lasam si aici pentru hash-urile vechi. */
  var vechi = {
    '#servicii-montaj': 'montaj-aer-conditionat.html',
    '#servicii-service': 'service-reparatii.html',
    '#igienizare': 'igienizare-aer-conditionat.html',
    '#freon': 'incarcare-freon.html',
    '#contact': 'contact.html'
  };
  var h = window.location.hash;
  if (h && vechi[h] && !d.querySelector(h)) {
    window.location.replace(vechi[h]);
  }
}());
