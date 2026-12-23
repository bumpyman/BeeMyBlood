'use strict';
/* Scripts écrits dans une page HTML, avec leur première ligne. Les blocs de données (JSON) sont ignorés. */
function scripts(html) {
  const out = [];
  // une ligne de commentaire HTML peut contenir une balise : on garde les positions en remplaçant par des blancs
  const texte = html.replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, ' '));
  for (const m of texte.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    if (/\bsrc\s*=/.test(m[1]) || !m[2].trim()) continue;
    const type = (/\btype\s*=\s*["']?([^"'\s>]+)/.exec(m[1]) || [])[1];
    if (type && !/^(text\/javascript|module)$/.test(type)) continue;
    const debut = m.index + m[0].indexOf('>') + 1;
    out.push({ code: m[2], ligne: texte.slice(0, debut).split('\n').length, module: type === 'module' });
  }
  return out;
}
module.exports = { scripts };
