#!/usr/bin/env python3
"""Données de référence de la page Collectes : localités, communes et population.

Lit trois sources officielles et écrit deux fichiers statiques dans
beemyblood_project/sites/beemyblood.ch/collectes/ :

  localites.json   Répertoire officiel des localités avec le code postal et le périmètre
                   (Office fédéral de topographie swisstopo, data.geo.admin.ch) : code postal,
                   nom de la localité, commune (numéro OFS et nom), canton, coordonnées.
  population.json  Population résidante permanente au 31 décembre, par commune
                   (Office fédéral de la statistique, STATPOP, tableau px-x-0102010000_101),
                   ramenée à l'état actuel des communes avec la table officielle des
                   correspondances du Répertoire officiel des communes (OFS).

Les deux fichiers sont limités aux cantons GE, VD, VS, FR, NE, JU et BE.

Usage :
    python reference_collectes.py

À relancer une fois par an (nouvelle année STATPOP, fin août) et après une fusion de communes.
Si une source ne répond pas ou change de structure, le script s'arrête sans rien écrire :
aucune valeur n'est estimée ni reprise d'une autre source.
"""
import csv
import datetime
import io
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
import zipfile

CANTONS = ['GE', 'VD', 'VS', 'FR', 'NE', 'JU', 'BE']
UA = {'User-Agent': 'BeeMyBlood-veille/1.0 (+https://www.beemyblood.ch; contact@beemyblood.ch)'}
ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, '..', 'sites', 'beemyblood.ch', 'collectes')
AUJ = datetime.date.today()

LOC_ITEM = 'https://data.geo.admin.ch/api/stac/v0.9/collections/ch.swisstopo-vd.ortschaftenverzeichnis_plz/items/ortschaftenverzeichnis_plz'
LOC_CSV = 'https://data.geo.admin.ch/ch.swisstopo-vd.ortschaftenverzeichnis_plz/ortschaftenverzeichnis_plz/ortschaftenverzeichnis_plz_4326.csv.zip'
PX = 'https://www.pxweb.bfs.admin.ch/api/v1/fr/px-x-0102010000_101/px-x-0102010000_101.px'
CORR = 'https://www.agvchapp.bfs.admin.ch/api/communes/correspondances?includeUnmodified=false&startPeriod=%s&endPeriod=%s&format=csv'
GEO = 'Kanton (-) / Bezirk (>>) / Gemeinde (......)'


class Arret(Exception):
    pass


def lire(url, corps=None):
    en_tetes = dict(UA)
    if corps is not None:
        en_tetes['Content-Type'] = 'application/json'
    try:
        with urllib.request.urlopen(urllib.request.Request(url, data=corps, headers=en_tetes), timeout=120) as r:
            return r.read()
    except (urllib.error.URLError, TimeoutError) as e:
        raise Arret('Source injoignable : %s (%s)' % (url, e))


def localites():
    """Répertoire officiel des localités : une ligne par localité et par commune touchée."""
    item = json.loads(lire(LOC_ITEM))
    etat = item['properties']['datetime'][:10]
    archive = zipfile.ZipFile(io.BytesIO(lire(LOC_CSV)))
    noms = [n for n in archive.namelist() if n.lower().endswith('.csv')]
    if len(noms) != 1:
        raise Arret('Archive du répertoire des localités : un fichier CSV attendu, %d trouvés.' % len(noms))
    lignes = list(csv.DictReader(io.StringIO(archive.read(noms[0]).decode('utf-8-sig')), delimiter=';'))
    attendues = ['Ortschaftsname', 'PLZ4', 'Zusatzziffer', 'Gemeindename', 'BFS-Nr', 'Kantonskürzel', 'Adressenanteil', 'E', 'N']
    if not lignes or any(c not in lignes[0] for c in attendues):
        raise Arret('Répertoire des localités : colonnes inattendues (%s).' % ', '.join(lignes[0].keys() if lignes else []))
    communes, groupes = {}, {}
    for l in lignes:
        ofs = int(l['BFS-Nr'])
        if l['Kantonskürzel'] in CANTONS:
            communes[ofs] = [l['Gemeindename'], l['Kantonskürzel']]
        part = float(l['Adressenanteil'].replace('%', '').strip() or 0)
        groupes.setdefault((l['PLZ4'], l['Zusatzziffer']), []).append((part, l, ofs))
    liste = []
    for (npa, zz), parts in groupes.items():
        # une localité à cheval sur plusieurs communes est rattachée à celle qui réunit le plus d'adresses
        parts.sort(key=lambda p: -p[0])
        part, l, ofs = parts[0]
        if l['Kantonskürzel'] not in CANTONS:
            continue
        liste.append([npa, zz, l['Ortschaftsname'], ofs, round(part, 1), round(float(l['N']), 5), round(float(l['E']), 5)])
    liste.sort(key=lambda x: (x[0], x[1]))
    return etat, communes, liste, len(lignes)


def population():
    """Population résidante permanente de la dernière année publiée, par numéro OFS de commune."""
    meta = json.loads(lire(PX))
    annees = [v for v in meta['variables'] if v['code'] == 'Jahr'][0]['values']
    annee = max(annees)

    def requete(geo, forme):
        return json.dumps({'query': [
            {'code': 'Jahr', 'selection': {'filter': 'item', 'values': [annee]}},
            {'code': GEO, 'selection': geo},
            {'code': 'Bevölkerungstyp', 'selection': {'filter': 'item', 'values': ['1']}},
            {'code': 'Staatsangehörigkeit (Kategorie)', 'selection': {'filter': 'item', 'values': ['-99999']}},
            {'code': 'Geschlecht', 'selection': {'filter': 'item', 'values': ['-99999']}},
            {'code': 'Alter', 'selection': {'filter': 'item', 'values': ['-99999']}},
        ], 'response': {'format': forme}}).encode('utf-8')

    # en-tête du tableau : date de mise à jour et état des communes
    entete = lire(PX, requete({'filter': 'item', 'values': ['8100']}, 'px')).decode('iso-8859-15', 'replace')
    maj = re.search(r'LAST-UPDATED="(\d{4})(\d\d)(\d\d)', entete)
    etat = re.search(r'Raumbezug: Gemeinden / (\d\d)\.(\d\d)\.(\d{4})', entete)
    jour = re.search(r'Stichtag: ([^#"]+)', entete)
    if not (maj and etat and jour):
        raise Arret('Tableau STATPOP : en-tête inattendu (mise à jour, état des communes ou jour de référence introuvable).')
    if jour.group(1).strip() != '31. Dezember':
        raise Arret('Tableau STATPOP : jour de référence inattendu (%s).' % jour.group(1).strip())

    d = json.loads(lire(PX, requete({'filter': 'all', 'values': ['*']}, 'json-stat')))['dataset']
    cat = d['dimension'][GEO]['category']
    valeurs, pop, canton = d['value'], {}, None
    for code in sorted(cat['index'], key=lambda c: cat['index'][c]):
        nom = cat['label'][code]
        if nom.startswith('- '):
            canton = code
        elif nom.startswith('......') and canton in CANTONS:
            v = valeurs[cat['index'][code]]
            if isinstance(v, (int, float)):
                pop[int(code)] = int(v)
    if len(pop) < 500:
        raise Arret('Tableau STATPOP : %d communes lues seulement.' % len(pop))
    return {
        'annee': int(annee), 'mise_a_jour': '%s-%s-%s' % maj.groups(),
        'etat_communes': '%s-%s-%s' % (etat.group(3), etat.group(2), etat.group(1)),
    }, pop


def correspondances(depuis, jusque):
    """Table officielle des correspondances entre deux états des communes (fusions, changements de numéro)."""
    f = lambda iso: '%s-%s-%s' % (iso[8:10], iso[5:7], iso[0:4])
    brut = lire(CORR % (f(depuis), f(jusque))).decode('utf-8-sig')
    lignes = list(csv.DictReader(io.StringIO(brut)))
    if lignes and any(c not in lignes[0] for c in ('InitialCode', 'InitialName', 'TerminalCode', 'TerminalName')):
        raise Arret('Table des correspondances de communes : colonnes inattendues.')
    return [(int(l['InitialCode']), l['InitialName'], int(l['TerminalCode']), l['TerminalName']) for l in lignes]


def ecrire(nom, contenu):
    os.makedirs(SORTIE, exist_ok=True)
    with open(os.path.join(SORTIE, nom), 'w', encoding='utf-8', newline='\n') as f:
        json.dump(contenu, f, ensure_ascii=False, separators=(',', ':'))
        f.write('\n')


def main():
    etat_loc, communes, liste, brutes = localites()
    statpop, pop = population()
    corr = correspondances(statpop['etat_communes'], etat_loc)

    # population ramenée à l'état des communes du répertoire des localités
    cibles = {}
    for ini, _, fin, _ in corr:
        cibles.setdefault(fin, set()).add(ini)
    pop_actuelle, notes = {}, []
    for ofs in communes:
        if ofs in cibles:
            sources = sorted(cibles[ofs])
            if all(s in pop for s in sources):
                pop_actuelle[ofs] = sum(pop[s] for s in sources)
                if sources != [ofs]:
                    noms = {i: n for i, n, _, _ in corr}
                    notes.append({'ofs': ofs, 'commune': communes[ofs][0],
                                  'somme_de': [{'ofs': s, 'commune': noms[s], 'population': pop[s]} for s in sources]})
        elif ofs in pop:
            pop_actuelle[ofs] = pop[ofs]
    sans = sorted(o for o in communes if o not in pop_actuelle)

    ecrire('localites.json', {
        'titre': 'Répertoire officiel des localités avec le code postal et le périmètre',
        'editeur': 'Office fédéral de topographie swisstopo',
        'url': 'https://data.geo.admin.ch/browser/index.html#/collections/ch.swisstopo-vd.ortschaftenverzeichnis_plz',
        'fichier': LOC_CSV,
        'licence': 'Conditions d’utilisation des géodonnées gratuites de swisstopo (OGD) : utilisation libre, source obligatoire (© swisstopo)',
        'licence_url': 'https://www.swisstopo.admin.ch/ogd-conditions',
        'etat': etat_loc, 'extrait_le': AUJ.isoformat(), 'cantons': CANTONS,
        'colonnes_localites': ['code postal', 'chiffres complémentaires', 'localité', 'numéro OFS de la commune principale', 'part des adresses dans cette commune (%)', 'latitude', 'longitude'],
        'communes': {str(o): communes[o] for o in sorted(communes)},
        'localites': liste,
    })
    ecrire('population.json', {
        'titre': 'Population résidante permanente et non permanente selon les niveaux géographiques institutionnels, la nationalité (catégorie), le sexe et l’âge, 2010-%d' % statpop['annee'],
        'editeur': 'Office fédéral de la statistique (OFS), Statistique de la population et des ménages (STATPOP)',
        'numero_ofs': 'px-x-0102010000_101',
        'url': 'https://www.bfs.admin.ch/asset/fr/px-x-0102010000_101',
        'api': PX,
        'licence': 'OPEN-BY : utilisation libre, obligation d’indiquer la source',
        'indicateur': 'Population résidante permanente, total',
        'annee': statpop['annee'], 'jour_de_reference': '%d-12-31' % statpop['annee'],
        'mise_a_jour_source': statpop['mise_a_jour'], 'extrait_le': AUJ.isoformat(),
        'etat_communes_source': statpop['etat_communes'], 'etat_communes_fichier': etat_loc,
        'correspondances': {
            'titre': 'Répertoire officiel des communes de la Suisse, correspondances entre deux états',
            'editeur': 'Office fédéral de la statistique (OFS)',
            'url': CORR % ('-'.join(reversed(statpop['etat_communes'].split('-'))), '-'.join(reversed(etat_loc.split('-')))),
            'communes_recalculees': notes,
        },
        'sans_population': [{'ofs': o, 'nom': communes[o][0], 'canton': communes[o][1]} for o in sans],
        'communes': {str(o): pop_actuelle[o] for o in sorted(pop_actuelle)},
    })

    print('Répertoire des localités, état du %s : %d lignes lues, %d localités et %d communes gardées (%s).' % (etat_loc, brutes, len(liste), len(communes), ', '.join(CANTONS)))
    print('STATPOP %d (mis à jour le %s, communes au %s) : %d communes avec une population.' % (statpop['annee'], statpop['mise_a_jour'], statpop['etat_communes'], len(pop_actuelle)))
    for n in notes:
        print('  Population recalculée : %s = %s' % (n['commune'], ' + '.join('%s (%d)' % (s['commune'], s['population']) for s in n['somme_de'])))
    for o in sans:
        print('  Sans population dans STATPOP : %s (%s, n° OFS %d)' % (communes[o][0], communes[o][1], o))
    return 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    except Arret as e:
        print('ARRÊT : %s Rien n’est écrit.' % e)
        sys.exit(2)
