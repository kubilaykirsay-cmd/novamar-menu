(function () {
  const menu = document.getElementById('menu');
  const sekmeler = [...document.querySelectorAll('.sekmeler a')];

  function el(etiket, sinif, metin) {
    const e = document.createElement(etiket);
    if (sinif) e.className = sinif;
    if (metin !== undefined) e.textContent = metin;
    return e;
  }

  function kart(urun, paraBirimi, sira) {
    const k = el('article', 'kart');
    const foto = el('div', 'foto');
    const yerTutucu = () => { foto.replaceChildren(); foto.classList.add('yok'); };

    if (urun.gorsel) {
      const img = el('img');
      img.alt = urun.ad;
      img.width = 800;
      img.height = 600;
      img.decoding = 'async';
      img.loading = sira === 0 ? 'eager' : 'lazy';
      img.onerror = yerTutucu;
      img.src = urun.gorsel;
      foto.append(img);
      if (urun.temsili) foto.append(el('span', 'temsili', 'Görsel temsilidir'));
    } else {
      yerTutucu();
    }

    const yazi = el('div');
    yazi.append(el('h3', '', urun.ad), el('p', '', urun.aciklama));
    const bilgi = el('div', 'bilgi');
    bilgi.append(yazi, el('span', 'fiyat', urun.fiyat.toLocaleString('tr-TR') + ' ' + paraBirimi));
    k.append(foto, bilgi);
    return k;
  }

  function sekmeleriIzle() {
    const bolumler = [...menu.querySelectorAll('section')];
    function guncelle() {
      const sinir = window.innerHeight * 0.35;
      let aktif = bolumler[0];
      for (const b of bolumler) if (b.getBoundingClientRect().top <= sinir) aktif = b;
      const enAltta = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (enAltta) aktif = bolumler[bolumler.length - 1];
      for (const s of sekmeler) {
        const secili = s.hash === '#' + aktif.id;
        s.classList.toggle('aktif', secili);
        if (secili) s.setAttribute('aria-current', 'true');
        else s.removeAttribute('aria-current');
      }
    }
    addEventListener('scroll', guncelle, { passive: true });
    guncelle();
  }

  fetch('menu.json', { cache: 'no-cache' })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((veri) => {
      let sira = 0;
      menu.replaceChildren();
      for (const kategori of veri.kategoriler) {
        const bolum = el('section');
        bolum.id = kategori.id;
        const liste = el('div', 'kartlar');
        for (const urun of kategori.urunler) liste.append(kart(urun, veri.paraBirimi, sira++));
        bolum.append(el('h2', '', kategori.ad), liste);
        menu.append(bolum);
      }
      if (veri.not) menu.append(el('p', 'not', veri.not));
      sekmeleriIzle();
      if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    })
    .catch(() => {
      menu.replaceChildren(el('p', 'durum', 'Menü şu anda yüklenemedi. Lütfen sayfayı yenileyin.'));
    });
})();
