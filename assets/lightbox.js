/* Customised Artworks: tap any photo to see it full screen.
   One file, no library. Every <img> on the page opens, unless it sits inside a link
   or carries data-nolightbox. Caption = the figure's figcaption, else the alt text.
   Close: tap the photo or background, the X, or Esc. Move: arrows, keys, or swipe. */
(function () {
  var imgs = [].slice.call(document.querySelectorAll('main img, section img, figure img'))
    .filter(function (im, i, a) { return a.indexOf(im) === i && !im.closest('a') && !im.hasAttribute('data-nolightbox'); });
  if (!imgs.length) return;

  var css = '' +
    '.lb-zoom{cursor:zoom-in}' +
    '.lb{position:fixed;inset:0;z-index:1000;background:rgba(18,21,29,.97);display:none;align-items:center;justify-content:center;flex-direction:column;padding:56px 16px 20px;box-sizing:border-box}' +
    '.lb.open{display:flex}' +
    '.lb img{max-width:100%;max-height:calc(100vh - 130px);object-fit:contain;border-radius:6px;box-shadow:0 20px 60px rgba(0,0,0,.5);cursor:zoom-out}' +
    '.lb p{color:#f7f2ea;font-size:15px;line-height:1.5;max-width:760px;text-align:center;margin:14px auto 0}' +
    '.lb button{position:absolute;background:rgba(255,255,255,.12);color:#fff;border:0;border-radius:50%;width:44px;height:44px;font-size:26px;line-height:44px;cursor:pointer;padding:0}' +
    '.lb button:hover,.lb button:focus-visible{background:rgba(255,255,255,.28);outline:none}' +
    '.lb .lb-x{top:12px;right:12px}' +
    '.lb .lb-p{left:12px;top:50%;transform:translateY(-50%)}' +
    '.lb .lb-n{right:12px;top:50%;transform:translateY(-50%)}' +
    '@media (max-width:640px){.lb .lb-p,.lb .lb-n{top:auto;bottom:14px;transform:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var box = document.createElement('div');
  box.className = 'lb'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
  box.innerHTML = '<button class="lb-x" aria-label="Close">&times;</button>' +
    '<button class="lb-p" aria-label="Previous photo">&#8249;</button>' +
    '<button class="lb-n" aria-label="Next photo">&#8250;</button>' +
    '<img alt=""><p></p>';
  document.body.appendChild(box);
  var big = box.querySelector('img'), cap = box.querySelector('p');
  var prev = box.querySelector('.lb-p'), next = box.querySelector('.lb-n');
  var cur = 0, opener = null;

  function caption(im) {
    var f = im.closest('figure'), fc = f && f.querySelector('figcaption');
    return (fc ? fc.textContent : im.alt || '').trim();
  }
  function show(i) {
    cur = (i + imgs.length) % imgs.length;
    var im = imgs[cur];
    big.src = im.currentSrc || im.src; big.alt = im.alt || '';
    cap.textContent = caption(im); cap.style.display = cap.textContent ? '' : 'none';
  }
  function open(i) {
    opener = document.activeElement; show(i);
    prev.style.display = next.style.display = imgs.length > 1 ? '' : 'none';
    box.classList.add('open'); document.body.style.overflow = 'hidden';
    box.querySelector('.lb-x').focus();
  }
  function close() {
    box.classList.remove('open'); document.body.style.overflow = '';
    big.removeAttribute('src');
    if (opener && opener.focus) opener.focus();
  }

  imgs.forEach(function (im, i) {
    im.classList.add('lb-zoom'); im.tabIndex = 0; im.setAttribute('role', 'button');
    im.addEventListener('click', function () { open(i); });
    im.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(i); } });
  });
  box.querySelector('.lb-x').addEventListener('click', close);
  prev.addEventListener('click', function (e) { e.stopPropagation(); show(cur - 1); });
  next.addEventListener('click', function (e) { e.stopPropagation(); show(cur + 1); });
  box.addEventListener('click', function (e) { if (e.target === box || e.target === big) close(); });
  document.addEventListener('keydown', function (e) {
    if (!box.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowLeft') show(cur - 1);
    else if (e.key === 'ArrowRight') show(cur + 1);
  });
  var x0 = null;
  box.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  box.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 50) { show(cur + (dx < 0 ? 1 : -1)); }
  });
})();
