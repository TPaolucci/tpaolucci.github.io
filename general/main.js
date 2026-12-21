// Research and Teaching pages: sticky offsets, abstract/BibTeX toggles,
// copy button, figure thumbnails.
(function () {
  // Local preview: browsers don't open folder/index.html for links like
  // "../research/" when the site is opened from disk, so point them at the file.
  // Online (GitHub Pages) nothing changes and the clean addresses are kept.
  if (location.protocol === 'file:') {
    document.querySelectorAll('a[href$="/"]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (!/^[a-z]+:/i.test(h)) a.setAttribute('href', h + 'index.html');
    });
  }

  // Measure the header and section-heading heights for the sticky layout
  var root = document.documentElement;
  // Size the name in the header so that logo + name are exactly as wide as
  // the home-page photo (desktop only; phones keep the default size)
  var fitBrand = function () {
    var brand = document.querySelector('.brand');
    var name = document.querySelector('.brand-name');
    if (!brand || !name) return;
    name.style.fontSize = '';
    if (window.innerWidth <= 680) return;
    var target = parseFloat(getComputedStyle(root).getPropertyValue('--photo-w')) || 280;
    var base = parseFloat(getComputedStyle(name).fontSize);
    var nameW = name.getBoundingClientRect().width;
    var rest = brand.getBoundingClientRect().width - nameW;
    if (nameW > 0) name.style.fontSize = (base * (target - rest) / nameW) + 'px';
  };

  var setOffsets = function () {
    fitBrand();
    var header = document.querySelector('.site-header');
    var h2 = document.querySelector('main h2');
    if (header) root.style.setProperty('--header-h', header.offsetHeight + 'px');
    if (h2) root.style.setProperty('--h2-h', h2.offsetHeight + 'px');
  };
  setOffsets();
  window.addEventListener('resize', setOffsets);
  window.addEventListener('load', setOffsets);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setOffsets);

  // Abstract / BibTeX toggles
  document.querySelectorAll('.actions button[aria-controls]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var panel = document.getElementById(btn.getAttribute('aria-controls'));
      var open = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', open ? 'false' : 'true');
      panel.hidden = open;
    });
  });

  // Copy BibTeX
  document.querySelectorAll('.copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.parentNode.querySelector('pre').textContent;
      var done = function () {
        btn.textContent = 'Copied';
        setTimeout(function () { btn.textContent = 'Copy BibTeX'; }, 1500);
      };
      if (navigator.clipboard) { navigator.clipboard.writeText(text).then(done); }
      else {
        var ta = document.createElement('textarea');
        ta.value = text; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (e) {}
        document.body.removeChild(ta);
      }
    });
  });

  // Thumbnails: open the full figure with its key-result caption
  var thumbs = document.querySelectorAll('.thumb');
  if (thumbs.length) {
    var box = document.createElement('div');
    box.className = 'lightbox';
    box.hidden = true;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Main result');
    box.innerHTML =
      '<div class="lightbox-box" tabindex="-1">' +
        '<button type="button" class="lightbox-close" aria-label="Close">&times;</button>' +
        '<img alt="">' +
        '<div class="lightbox-caption"><span class="lightbox-label">Main result</span><p></p></div>' +
      '</div>';
    document.body.appendChild(box);
    var bigImg = box.querySelector('img');
    var text = box.querySelector('.lightbox-caption p');
    var closeBtn = box.querySelector('.lightbox-close');
    var opener = null;

    var close = function () {
      box.hidden = true;
      document.body.style.overflow = '';
      if (opener) opener.focus();
    };

    thumbs.forEach(function (t) {
      t.addEventListener('click', function () {
        var img = t.querySelector('img');
        var cap = t.closest('figure').querySelector('.key-result');
        bigImg.src = img.src;
        bigImg.alt = img.alt;
        text.textContent = cap ? cap.textContent : '';
        box.querySelector('.lightbox-caption').hidden = !cap;
        opener = t;
        box.hidden = false;
        document.body.style.overflow = 'hidden';
        box.querySelector('.lightbox-box').focus();
      });
    });

    closeBtn.addEventListener('click', close);
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) close(); });
  }
})();
