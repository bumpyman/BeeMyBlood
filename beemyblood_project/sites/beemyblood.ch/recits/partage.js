/* BeeMyBlood : image de partage d'un témoignage, dessinée dans le navigateur (aucun envoi, aucun service tiers).
   Formats : carré 1080 × 1080 (publications) et vertical 1080 × 1920 (statuts, stories).
   Contenu : titre, première phrase du témoignage, prénom, commune, lien avec le don, adresse de la page.
   La photo n'y figure que si la personne y a consenti (champ photo_partage du témoignage publié).
   Licence AGPL-3.0, voir le fichier LICENSE du dépôt. */
(function () {
  'use strict';
  var T = function (s) { return (window.bmbT ? window.bmbT(s) : s); };
  var OR = '#C8A960', OR_CLAIR = '#E8D5A3', FOND = '#0a0a12', TEXTE = '#f0ece2', TERNE = '#b4b4c4';

  // Première phrase du témoignage ; avec min, ajoute les suivantes jusqu'à atteindre min signes
  function premierePhrase(t, min) {
    t = String(t || '').replace(/\s+/g, ' ').trim();
    var re = /.{20,}?[.!?…](?=\s|$)/g, res = '', m;
    while ((m = re.exec(t))) { res = t.slice(0, re.lastIndex); if (res.length >= (min || 0)) break; }
    return res || t;
  }

  // Coupe un texte en lignes qui tiennent dans la largeur ; ajoute « … » au-delà de max lignes
  function lignes(ctx, texte, largeur, max) {
    var mots = String(texte).split(' '), res = [], cour = '';
    for (var i = 0; i < mots.length; i++) {
      var essai = cour ? cour + ' ' + mots[i] : mots[i];
      if (ctx.measureText(essai).width <= largeur || !cour) cour = essai;
      else { res.push(cour); cour = mots[i]; }
    }
    if (cour) res.push(cour);
    if (res.length > max) {
      res = res.slice(0, max);
      var der = res[max - 1];
      while (der.length && ctx.measureText(der + '…').width > largeur) der = der.replace(/\s*\S+$/, '');
      res[max - 1] = der + '…';
    }
    return res;
  }

  function chargerImage(url) {
    return new Promise(function (ok) {
      if (!url) return ok(null);
      var img = new Image(); img.crossOrigin = 'anonymous';
      img.onload = function () { ok(img); }; img.onerror = function () { ok(null); };
      img.src = url;
    });
  }

  function polices() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    return Promise.all([
      document.fonts.load('700 64px "Playfair Display"'), document.fonts.load('400 34px "DM Sans"'), document.fonts.load('700 34px "DM Sans"')
    ]).catch(function () {});
  }

  function couvrir(ctx, img, x, y, l, h) {
    var k = Math.max(l / img.width, h / img.height), lw = l / k, lh = h / k;
    ctx.drawImage(img, (img.width - lw) / 2, (img.height - lh) / 2, lw, lh, x, y, l, h);
  }

  // r : { titre, texte, qui (« Prénom, lien avec le don »), commune, teinte, fictif } ; photo : Image ou null
  function dessiner(r, format, photo) {
    var L = 1080, H = format === 'vertical' ? 1920 : 1080, M = 84;
    var c = document.createElement('canvas'); c.width = L; c.height = H;
    var ctx = c.getContext('2d');
    var g = ctx.createLinearGradient(0, 0, L, H);
    g.addColorStop(0, r.teinte || '#4a2330'); g.addColorStop(.55, FOND); g.addColorStop(1, FOND);
    ctx.fillStyle = g; ctx.fillRect(0, 0, L, H);

    // En-tête : nom du site et rubrique
    var y = M + 40;
    ctx.textBaseline = 'alphabetic';
    ctx.font = '700 44px "Playfair Display", Georgia, serif';
    ctx.fillStyle = TEXTE; ctx.fillText('Bee', M, y);
    var x = M + ctx.measureText('Bee').width;
    ctx.fillStyle = OR; ctx.fillText('My', x, y); x += ctx.measureText('My').width;
    ctx.fillStyle = TEXTE; ctx.fillText('Blood™', x, y);
    ctx.font = '700 30px "DM Sans", Arial, sans-serif'; ctx.fillStyle = OR;
    var rub = T('Témoignages').toUpperCase();
    ctx.fillText(rub, L - M - ctx.measureText(rub).width, y - 4);
    y += 50;

    if (r.fictif) {
      ctx.font = '700 28px "DM Sans", Arial, sans-serif';
      var f = T('Exemple fictif'), lf = ctx.measureText(f).width + 40;
      ctx.fillStyle = FOND; ctx.strokeStyle = OR; ctx.lineWidth = 3;
      ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(M, y, lf, 52, 26); else ctx.rect(M, y, lf, 52); ctx.fill(); ctx.stroke();
      ctx.fillStyle = OR_CLAIR; ctx.fillText(f, M + 20, y + 36);
      y += 76;
    }

    var vertical = format === 'vertical';
    if (photo) {
      var hp = vertical ? 760 : 330;
      ctx.save(); ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(M, y, L - 2 * M, hp, 24); else ctx.rect(M, y, L - 2 * M, hp); ctx.clip();
      couvrir(ctx, photo, M, y, L - 2 * M, hp); ctx.restore();
      y += hp + 60;
    } else {
      if (vertical) y += 200;
      ctx.font = '700 ' + (vertical ? 220 : 180) + 'px "Playfair Display", Georgia, serif'; ctx.fillStyle = OR;
      ctx.fillText('«', M - 8, y + (vertical ? 150 : 120));
      y += vertical ? 290 : 230;
    }

    // Titre
    var tt = vertical ? (photo ? 76 : 88) : (photo ? 56 : 64);
    ctx.font = '700 ' + tt + 'px "Playfair Display", Georgia, serif'; ctx.fillStyle = TEXTE;
    lignes(ctx, r.titre, L - 2 * M, vertical ? 4 : 3).forEach(function (l) { ctx.fillText(l, M, y); y += tt * 1.18; });
    y += 18;

    // Une phrase du témoignage
    var tp = vertical ? 40 : 34;
    ctx.font = '400 ' + tp + 'px "DM Sans", Arial, sans-serif'; ctx.fillStyle = TEXTE;
    lignes(ctx, '« ' + premierePhrase(r.texte, vertical && !photo ? 110 : 0) + ' »', L - 2 * M, vertical ? 6 : (photo ? 2 : 3)).forEach(function (l) { ctx.fillText(l, M, y); y += tp * 1.4; });
    y += 22;

    // Signature
    ctx.font = '700 ' + (vertical ? 38 : 32) + 'px "DM Sans", Arial, sans-serif'; ctx.fillStyle = OR_CLAIR;
    ctx.fillText(lignes(ctx, T(r.qui), L - 2 * M, 1)[0], M, y); y += vertical ? 48 : 42;
    ctx.font = '400 ' + (vertical ? 32 : 28) + 'px "DM Sans", Arial, sans-serif'; ctx.fillStyle = TERNE;
    ctx.fillText(lignes(ctx, T(r.commune), L - 2 * M, 1)[0], M, y);

    // Pied : accroche de la page et adresse
    var yb = H - M;
    ctx.font = '700 ' + (vertical ? 44 : 38) + 'px "DM Sans", Arial, sans-serif'; ctx.fillStyle = OR;
    ctx.fillText('beemyblood.ch/temoignages', M, yb);
    ctx.font = '400 ' + (vertical ? 30 : 26) + 'px "DM Sans", Arial, sans-serif'; ctx.fillStyle = TERNE;
    var acc = lignes(ctx, T('Donner du sang, en recevoir, en attendre. La Suisse romande témoigne.'), L - 2 * M, 2);
    for (var i = acc.length - 1; i >= 0; i--) { yb -= (vertical ? 58 : 46) - (i === acc.length - 1 ? 0 : 12); ctx.fillText(acc[i], M, yb); }
    ctx.fillStyle = OR; ctx.fillRect(M, yb - (vertical ? 60 : 50), 90, 5);
    return c;
  }

  // Rend { carre, vertical } : deux canvas
  function produire(r, photoUrl) {
    return polices().then(function () { return chargerImage(photoUrl); }).then(function (img) {
      return { carre: dessiner(r, 'carre', img), vertical: dessiner(r, 'vertical', img), photo: !!img };
    });
  }

  window.BeeRecitImage = { produire: produire, premierePhrase: premierePhrase };
})();
