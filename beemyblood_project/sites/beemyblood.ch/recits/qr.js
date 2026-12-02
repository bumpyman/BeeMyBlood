/* BeeMyBlood : générateur de codes QR, sans dépendance et sans appel réseau.
   Mode octets (UTF-8), correction d'erreur M, versions 1 à 10 (jusqu'à 213 octets).
   Usage : BeeQR.svg('https://…', { fonce:'#000', clair:'#fff', titre:'…' }) rend une balise <svg>.
   Licence AGPL-3.0, voir le fichier LICENSE du dépôt. */
(function () {
  'use strict';
  // Version : [codewords de correction par bloc, nombre de blocs] pour le niveau M
  var ECC_M = [null, [10, 1], [16, 1], [26, 1], [18, 2], [24, 2], [16, 4], [18, 4], [22, 4], [22, 5], [26, 5]];

  function bitsBruts(v) {
    var r = (16 * v + 128) * v + 64;
    if (v >= 2) { var n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; }
    return r;
  }
  function capacite(v) { return (Math.floor(bitsBruts(v) / 8) - ECC_M[v][0] * ECC_M[v][1]) * 8; }
  function mul(x, y) { var z = 0; for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; }
  function diviseur(d) {
    var r = []; for (var i = 0; i < d; i++) r.push(0); r[d - 1] = 1;
    var racine = 1;
    for (i = 0; i < d; i++) {
      for (var j = 0; j < d; j++) { r[j] = mul(r[j], racine); if (j + 1 < d) r[j] ^= r[j + 1]; }
      racine = mul(racine, 2);
    }
    return r;
  }
  function reste(donnees, div) {
    var r = div.map(function () { return 0; });
    donnees.forEach(function (b) {
      var f = b ^ r.shift(); r.push(0);
      for (var i = 0; i < r.length; i++) r[i] ^= mul(div[i], f);
    });
    return r;
  }
  function utf8(s) { return Array.prototype.map.call(unescape(encodeURIComponent(s)), function (c) { return c.charCodeAt(0); }); }

  function matrice(texte) {
    var octets = utf8(texte), v;
    for (v = 1; v <= 10; v++) if (4 + (v < 10 ? 8 : 16) + octets.length * 8 <= capacite(v)) break;
    if (v > 10) throw new Error('texte trop long pour le code QR');
    var cap = capacite(v), bits = [];
    function ajouter(val, n) { for (var i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
    ajouter(4, 4); ajouter(octets.length, v < 10 ? 8 : 16);
    octets.forEach(function (b) { ajouter(b, 8); });
    ajouter(0, Math.min(4, cap - bits.length));
    ajouter(0, (8 - bits.length % 8) % 8);
    var donnees = [];
    for (var i = 0; i < bits.length; i += 8) { var o = 0; for (var k = 0; k < 8; k++) o = (o << 1) | bits[i + k]; donnees.push(o); }
    for (var p = 0xEC; donnees.length < cap / 8; p ^= 0xEC ^ 0x11) donnees.push(p);

    // Blocs et correction d'erreur, puis entrelacement
    var nb = ECC_M[v][1], le = ECC_M[v][0], brut = Math.floor(bitsBruts(v) / 8);
    var courts = nb - brut % nb, longCourt = Math.floor(brut / nb), div = diviseur(le), blocs = [], pos = 0;
    for (i = 0; i < nb; i++) {
      var d = donnees.slice(pos, pos + longCourt - le + (i < courts ? 0 : 1)); pos += d.length;
      var e = reste(d, div); if (i < courts) d.push(0);
      blocs.push(d.concat(e));
    }
    var flux = [];
    for (i = 0; i < blocs[0].length; i++) for (var j = 0; j < blocs.length; j++) if (i !== longCourt - le || j >= courts) flux.push(blocs[j][i]);

    var taille = v * 4 + 17, m = [], fonc = [];
    for (i = 0; i < taille; i++) { m.push([]); fonc.push([]); for (j = 0; j < taille; j++) { m[i].push(false); fonc[i].push(false); } }
    function poser(x, y, noir) { m[y][x] = noir; fonc[y][x] = true; }
    for (i = 0; i < taille; i++) { poser(6, i, i % 2 === 0); poser(i, 6, i % 2 === 0); }
    [[3, 3], [taille - 4, 3], [3, taille - 4]].forEach(function (c) {
      for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) {
        var dist = Math.max(Math.abs(dx), Math.abs(dy)), xx = c[0] + dx, yy = c[1] + dy;
        if (xx >= 0 && xx < taille && yy >= 0 && yy < taille) poser(xx, yy, dist !== 2 && dist !== 4);
      }
    });
    if (v > 1) {
      var na = Math.floor(v / 7) + 2, pas = Math.ceil((v * 4 + 4) / (na * 2 - 2)) * 2, al = [6];
      for (var q = taille - 7; al.length < na; q -= pas) al.splice(1, 0, q);
      for (i = 0; i < na; i++) for (j = 0; j < na; j++) {
        if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) continue;
        for (var ay = -2; ay <= 2; ay++) for (var ax = -2; ax <= 2; ax++) poser(al[i] + ax, al[j] + ay, Math.max(Math.abs(ax), Math.abs(ay)) !== 1);
      }
    }
    function format(masque) {
      var dat = (0 << 3) | masque, r = dat; // niveau M = 00
      for (var t = 0; t < 10; t++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      var b = ((dat << 10) | r) ^ 0x5412;
      function bit(n) { return ((b >>> n) & 1) !== 0; }
      for (var t2 = 0; t2 <= 5; t2++) poser(8, t2, bit(t2));
      poser(8, 7, bit(6)); poser(8, 8, bit(7)); poser(7, 8, bit(8));
      for (t2 = 9; t2 < 15; t2++) poser(14 - t2, 8, bit(t2));
      for (t2 = 0; t2 < 8; t2++) poser(taille - 1 - t2, 8, bit(t2));
      for (t2 = 8; t2 < 15; t2++) poser(8, taille - 15 + t2, bit(t2));
      poser(8, taille - 8, true);
    }
    format(0);
    if (v >= 7) {
      var rv = v; for (i = 0; i < 12; i++) rv = (rv << 1) ^ ((rv >>> 11) * 0x1F25);
      var bv = (v << 12) | rv;
      for (i = 0; i < 18; i++) { var bb = ((bv >>> i) & 1) !== 0, a = taille - 11 + i % 3, c2 = Math.floor(i / 3); poser(a, c2, bb); poser(c2, a, bb); }
    }
    // Placement en zigzag
    var n = 0;
    for (var droite = taille - 1; droite >= 1; droite -= 2) {
      if (droite === 6) droite = 5;
      for (var vert = 0; vert < taille; vert++) for (j = 0; j < 2; j++) {
        var x = droite - j, monte = ((droite + 1) & 2) === 0, y = monte ? taille - 1 - vert : vert;
        if (!fonc[y][x] && n < flux.length * 8) { m[y][x] = ((flux[n >>> 3] >>> (7 - (n & 7))) & 1) !== 0; n++; }
      }
    }
    var MASQUES = [
      function (x, y) { return (x + y) % 2 === 0; }, function (x, y) { return y % 2 === 0; },
      function (x) { return x % 3 === 0; }, function (x, y) { return (x + y) % 3 === 0; },
      function (x, y) { return (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0; }, function (x, y) { return x * y % 2 + x * y % 3 === 0; },
      function (x, y) { return (x * y % 2 + x * y % 3) % 2 === 0; }, function (x, y) { return ((x + y) % 2 + x * y % 3) % 2 === 0; }
    ];
    function appliquer(k) { for (var y = 0; y < taille; y++) for (var x = 0; x < taille; x++) if (!fonc[y][x] && MASQUES[k](x, y)) m[y][x] = !m[y][x]; }
    function penalite() {
      var s = 0, y, x, noirs = 0;
      function lignes(get) {
        for (var a = 0; a < taille; a++) {
          var suite = 1, l = [];
          for (var b = 0; b < taille; b++) {
            l.push(get(a, b) ? 1 : 0);
            if (b > 0) { if (get(a, b) === get(a, b - 1)) { suite++; if (suite === 5) s += 3; else if (suite > 5) s++; } else suite = 1; }
          }
          var ch = '0000' + l.join('') + '0000';
          var re = /(?=(00001011101|10111010000))/g, r;
          while ((r = re.exec(ch))) { s += 40; re.lastIndex++; }
        }
      }
      lignes(function (a, b) { return m[a][b]; });
      lignes(function (a, b) { return m[b][a]; });
      for (y = 0; y < taille - 1; y++) for (x = 0; x < taille - 1; x++) { var c = m[y][x]; if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) s += 3; }
      for (y = 0; y < taille; y++) for (x = 0; x < taille; x++) if (m[y][x]) noirs++;
      var tot = taille * taille;
      s += (Math.ceil(Math.abs(noirs * 20 - tot * 10) / tot) - 1) * 10;
      return s;
    }
    var meilleur = 0, min = Infinity;
    for (var k2 = 0; k2 < 8; k2++) { appliquer(k2); format(k2); var pe = penalite(); if (pe < min) { min = pe; meilleur = k2; } appliquer(k2); }
    appliquer(meilleur); format(meilleur);
    return { taille: taille, version: v, masque: meilleur, modules: m };
  }

  function svg(texte, o) {
    o = o || {};
    var q = matrice(texte), marge = 4, t = q.taille + marge * 2, chemin = '';
    for (var y = 0; y < q.taille; y++) for (var x = 0; x < q.taille; x++) if (q.modules[y][x]) chemin += 'M' + (x + marge) + ',' + (y + marge) + 'h1v1h-1z';
    var titre = o.titre ? '<title>' + String(o.titre).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</title>' : '';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + t + ' ' + t + '" shape-rendering="crispEdges"' + (o.titre ? ' role="img"' : ' aria-hidden="true"') + '>' + titre +
      '<rect width="' + t + '" height="' + t + '" fill="' + (o.clair || '#fff') + '"/><path d="' + chemin + '" fill="' + (o.fonce || '#000') + '"/></svg>';
  }

  window.BeeQR = { matrice: matrice, svg: svg, _rs: function (d, n) { return reste(d, diviseur(n)); } };
})();
