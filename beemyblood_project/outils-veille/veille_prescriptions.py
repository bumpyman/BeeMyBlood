#!/usr/bin/env python3
"""Veille des « Prescriptions pour le don de sang » de Transfusion CRS Suisse.

Récupère la liste complète des documents publiés sur
https://vorschriften.blutspende.ch/fr/downloads/document_versions, télécharge chaque fichier
nouveau ou modifié, en extrait le texte (PDF) et tient un inventaire daté.

Usage :
    python veille_prescriptions.py [dossier_de_stockage]

Par défaut, les fichiers vont dans C:\\beemyblood\\veille\\prescriptions (hors du dépôt public :
les documents appartiennent à Transfusion CRS Suisse et ne sont pas republiés par BeeMyBlood).
L'inventaire (titres, numéros, versions, dates, empreintes, sans le contenu) est aussi écrit dans
beemyblood_project/recherche/prescriptions/inventaire.json, avec un journal des changements.
"""
import datetime
import hashlib
import html
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request

BASE = 'https://vorschriften.blutspende.ch'
LISTE = BASE + '/fr/downloads/document_versions'
UA = {'User-Agent': 'BeeMyBlood-veille/1.0 (+https://www.beemyblood.ch; contact@beemyblood.ch)'}
PAUSE = 1.0  # seconde entre deux requêtes, par égard pour le serveur
ICI = os.path.dirname(os.path.abspath(__file__))
DEPOT = os.path.join(ICI, '..', 'recherche', 'prescriptions')
STOCK = sys.argv[1] if len(sys.argv) > 1 else r'C:\beemyblood\veille\prescriptions'
AUJ = datetime.date.today().isoformat()


def lire(url, essais=3):
    for i in range(essais):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90) as r:
                return r.read(), r.headers
        except (urllib.error.URLError, TimeoutError) as e:
            if i == essais - 1:
                raise
            time.sleep(5 * (i + 1))


def texte(cellule):
    return html.unescape(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', ' ', cellule))).strip()


def lister():
    """Parcourt toutes les pages de la liste et rend les documents."""
    docs, page = [], 1
    while True:
        brut, _ = lire(LISTE + ('?page=%d' % page if page > 1 else ''))
        h = brut.decode('utf-8', 'replace')
        lignes = re.findall(r'<tr[^>]*>(.*?)</tr>', h[h.find('<main'):], flags=re.S)
        trouves = 0
        for ligne in lignes:
            cellules = re.findall(r'<td[^>]*>(.*?)</td>', ligne, flags=re.S)
            lien = re.search(r'href="([^"]*/document_versions/([^/"]+)/document_file)"', ligne)
            if len(cellules) < 7 or not lien:
                continue
            brut_titre = texte(cellules[0])
            m = re.match(r'(.+?\.(?:pdf|docx?|xlsx?|pptx?|zip|txt))(?:\s|$)', brut_titre, flags=re.I)
            titre = m.group(1).strip() if m else brut_titre[:120]
            docs.append({
                'id': lien.group(2),
                'titre': titre,
                'numero': texte(cellules[1]), 'type': texte(cellules[2]),
                'en_vigueur_des': texte(cellules[3]), 'en_vigueur_jusqu': texte(cellules[4]),
                'version': texte(cellules[5]), 'langue': texte(cellules[6]),
                'cfb': texte(cellules[7]) if len(cellules) > 7 else '',
                'url': html.unescape(lien.group(1)) if lien.group(1).startswith('http') else BASE + html.unescape(lien.group(1)),
            })
            trouves += 1
        if not trouves or ('?page=%d' % (page + 1)) not in h:
            break
        page += 1
        time.sleep(PAUSE)
    return docs


def nom_fichier(d):
    base, ext = os.path.splitext(d['titre'])
    if not re.fullmatch(r'\.[A-Za-z0-9]{2,5}', ext or ''):
        base, ext = d['titre'], '.pdf'
    propre = re.sub(r'[^\w.\- ]', '_', base, flags=re.U).strip()[:90]
    return '%s_v%s_%s_%s%s' % (d['numero'] or 'sans-numero', d['version'] or '0', d['id'][:6], propre, ext.lower())


def extraire_texte(chemin):
    try:
        from pypdf import PdfReader
    except ImportError:
        return None
    try:
        return '\n\n'.join((p.extract_text() or '') for p in PdfReader(chemin).pages)
    except Exception:
        return None


def main():
    os.makedirs(DEPOT, exist_ok=True)
    inv_chemin = os.path.join(DEPOT, 'inventaire.json')
    ancien = {}
    if os.path.exists(inv_chemin):
        ancien = {d['id']: d for d in json.load(open(inv_chemin, encoding='utf-8')).get('documents', [])}

    docs = lister()
    if not docs:
        print('Aucun document lu : la page a peut-être changé de structure. Rien n\'est modifié.')
        return 2
    nouveaux, modifies, erreurs = [], [], []
    for d in docs:
        prec = ancien.get(d['id'], {})
        d['premiere_vue'] = prec.get('premiere_vue', AUJ)
        d['derniere_vue'] = AUJ
        for k in ('sha256', 'taille', 'telecharge_le', 'fichier', 'texte'):
            if k in prec:
                d[k] = prec[k]
        dossier = os.path.join(STOCK, 'fichiers', d['langue'] or 'XX')
        chemin = os.path.join(dossier, nom_fichier(d))
        change = (not prec) or any(prec.get(k) != d[k] for k in ('version', 'en_vigueur_des', 'en_vigueur_jusqu'))
        ancien_chemin = os.path.join(STOCK, prec['fichier']) if prec.get('fichier') else None
        if not change and not os.path.exists(chemin) and ancien_chemin and os.path.exists(ancien_chemin):
            os.makedirs(dossier, exist_ok=True)
            os.replace(ancien_chemin, chemin)  # même document, simple changement de nom de fichier
            d['fichier'] = os.path.relpath(chemin, STOCK)
        if not change and os.path.exists(chemin) and chemin.lower().endswith('.pdf') and not (d.get('texte') and os.path.exists(os.path.join(STOCK, d['texte']))):
            t = extraire_texte(chemin)
            if t and t.strip():
                tdossier = os.path.join(STOCK, 'texte', d['langue'] or 'XX')
                os.makedirs(tdossier, exist_ok=True)
                tchemin = os.path.join(tdossier, os.path.splitext(nom_fichier(d))[0] + '.txt')
                with open(tchemin, 'w', encoding='utf-8') as f:
                    f.write(t)
                d['texte'] = os.path.relpath(tchemin, STOCK)
        if change or not os.path.exists(chemin):
            try:
                brut, _ = lire(d['url'])
                os.makedirs(dossier, exist_ok=True)
                with open(chemin, 'wb') as f:
                    f.write(brut)
                empreinte = hashlib.sha256(brut).hexdigest()
                if prec and prec.get('sha256') and prec['sha256'] != empreinte:
                    modifies.append(d)
                elif not prec:
                    nouveaux.append(d)
                d.update(sha256=empreinte, taille=len(brut), telecharge_le=AUJ, fichier=os.path.relpath(chemin, STOCK))
                if chemin.lower().endswith('.pdf'):
                    t = extraire_texte(chemin)
                    if t and t.strip():
                        tdossier = os.path.join(STOCK, 'texte', d['langue'] or 'XX')
                        os.makedirs(tdossier, exist_ok=True)
                        tchemin = os.path.join(tdossier, os.path.splitext(nom_fichier(d))[0] + '.txt')
                        with open(tchemin, 'w', encoding='utf-8') as f:
                            f.write(t)
                        d['texte'] = os.path.relpath(tchemin, STOCK)
                time.sleep(PAUSE)
            except Exception as e:  # un fichier en échec ne bloque pas les autres
                erreurs.append((d, str(e)))
    disparus = [a for i, a in ancien.items() if i not in {d['id'] for d in docs}]
    for a in disparus:
        a['retire_constate_le'] = a.get('retire_constate_le', AUJ)

    inventaire = {
        'source': LISTE, 'releve_le': AUJ, 'nombre': len(docs),
        'documents': sorted(docs, key=lambda d: (d['langue'], d['type'], d['numero'])),
        'retires': sorted(disparus + [], key=lambda d: d.get('numero', '')),
    }
    with open(inv_chemin, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(inventaire, f, ensure_ascii=False, indent=1)

    lignes = ['', '## Relevé du ' + AUJ, '',
              '%d documents en ligne. %d nouveaux, %d modifiés, %d retirés, %d en erreur.' % (len(docs), len(nouveaux), len(modifies), len(disparus), len(erreurs))]
    for titre, groupe in (('Nouveaux', nouveaux), ('Modifiés', modifies), ('Retirés', disparus)):
        if groupe and (ancien or titre != 'Nouveaux'):
            lignes += ['', '### ' + titre] + ['- %s · n° %s · %s · version %s · %s · en vigueur dès le %s' % (d['titre'], d['numero'], d['type'], d['version'], d['langue'], d['en_vigueur_des']) for d in groupe]
    if not ancien:
        lignes += ['', 'Premier relevé : tous les documents sont enregistrés comme état de départ.']
    if erreurs:
        lignes += ['', '### Erreurs'] + ['- %s : %s' % (d['titre'], e) for d, e in erreurs]
    journal = os.path.join(DEPOT, 'JOURNAL.md')
    entete = '' if os.path.exists(journal) else '# Journal de veille des Prescriptions pour le don de sang (Transfusion CRS Suisse)\n\nSource : ' + LISTE + '\n'
    with open(journal, 'a', encoding='utf-8', newline='\n') as f:
        f.write(entete + '\n'.join(lignes) + '\n')
    print('\n'.join(lignes))
    return 1 if erreurs else 0


if __name__ == '__main__':
    sys.exit(main())
