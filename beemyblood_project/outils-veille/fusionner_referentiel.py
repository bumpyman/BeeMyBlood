#!/usr/bin/env python3
"""Fusionne les fichiers de recherche recherche/v2_*.json en un référentiel publié.

- contrôle la forme de chaque fiche ;
- vérifie de façon indépendante chaque PMID (premier auteur et année) par les E-utilities ;
- écrit sites/beemyblood.ch/referentiel/pratiques.json (fiches) et recherche/requetes_veille.json (requêtes à rejouer).

Usage : python fusionner_referentiel.py [--sans-pubmed]
"""
import glob
import json
import os
import re
import sys
import time
import unicodedata
import urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
RECH = os.path.join(ICI, '..', 'recherche')
SORTIE = os.path.join(ICI, '..', 'sites', 'beemyblood.ch', 'referentiel', 'pratiques.json')
MAILLONS = ['Recrutement', 'Fidélisation des donneurs', 'Sécurité des donneurs', 'Collecte', 'Stocks et logistique',
            'Compatibilité', 'Usage clinique', 'Vigilance et qualité', 'Outils numériques']
# Depuis le 3 décembre 2026, « Fidélisation et sécurité des donneurs » est scindé en deux étapes.
# Les fichiers de recherche plus anciens portent encore l'ancien nom : la répartition par titre s'applique à la lecture.
# Une fiche à l'ancien nom absente de la table est signalée comme « maillon inconnu » : il faut alors la classer dans la table.
REPARTITION_DONNEURS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'repartition_donneurs.json'), encoding='utf-8'))


def maillon_actuel(f):
    if f.get('maillon') == 'Fidélisation et sécurité des donneurs':
        f['maillon'] = REPARTITION_DONNEURS.get(f.get('titre', ''), f['maillon'])
    return f
VERDICTS = ['Efficace', 'Probablement efficace', 'Preuves mitigées', 'Sans effet démontré', 'Peu étudié']
NIVEAUX = ['Revue systématique', 'Essai randomisé', 'Recommandation', 'Étude observationnelle', 'Guide professionnel']


def sans_accent(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')


def main():
    fiches, requetes, dates, problemes = [], [], [], []
    for chemin in sorted(glob.glob(os.path.join(RECH, 'v2_*.json'))):
        d = json.load(open(chemin, encoding='utf-8'))
        nom = os.path.basename(chemin)
        dates.append(d.get('verifie_le', ''))
        maillons_fichier = sorted({f.get('maillon') for f in d.get('fiches', [])})
        for f in d.get('fiches', []):
            f['_source'] = nom
            fiches.append(f)
        for j in d.get('journal', []):
            if str(j.get('source', '')).lower().startswith('pubmed') and j.get('requete') and 'elink' not in j['requete'].lower():
                requetes.append({'requete': j['requete'], 'maillon': ' / '.join(maillons_fichier), 'fichier': nom})

    # contrôle de forme
    vus = {}
    for f in fiches:
        maillon_actuel(f)
        t = f.get('titre', '?')
        for champ in ('titre', 'maillon', 'verdict', 'en_clair', 'en_pratique', 'resume', 'limites', 'niveau', 'references'):
            if not f.get(champ):
                problemes.append('%s : champ « %s » vide (%s)' % (t, champ, f['_source']))
        if f.get('maillon') not in MAILLONS:
            problemes.append('%s : maillon inconnu « %s »' % (t, f.get('maillon')))
        if f.get('verdict') not in VERDICTS:
            problemes.append('%s : verdict inconnu « %s »' % (t, f.get('verdict')))
        if f.get('niveau') not in NIVEAUX:
            problemes.append('%s : niveau inconnu « %s »' % (t, f.get('niveau')))
        if not isinstance(f.get('en_pratique'), list):
            problemes.append('%s : en_pratique doit être une liste' % t)
        cle = sans_accent(t)
        if cle in vus:
            # même pratique traitée par deux recherches : on garde la fiche d'origine enrichie, sinon la première
            autre = vus[cle]
            garde, retire = (f, autre) if (autre.get('nouvelle') and not f.get('nouvelle')) else (autre, f)
            refs = {r.get('url'): r for r in garde.get('references', [])}
            for r in retire.get('references', []):
                if len(refs) < 4 and r.get('url') not in refs:
                    refs[r.get('url')] = r
            garde['references'] = list(refs.values())
            retire['_doublon'] = True
            vus[cle] = garde
            print('  doublon fusionné : « %s » (gardé : %s, maillon %s)' % (t, garde['_source'], garde.get('maillon')))
        else:
            vus[cle] = f
        for r in f.get('references', []):
            if not r.get('url') or not r.get('citation'):
                problemes.append('%s : référence sans url ou sans citation' % t)

    fiches = [f for f in fiches if not f.get('_doublon')]

    # contrôle indépendant des PMID
    ecarts = []
    if '--sans-pubmed' not in sys.argv:
        cites = [(str(r['pmid']), r['citation'], f['titre']) for f in fiches for r in f.get('references', []) if r.get('pmid')]
        ids = sorted({c[0] for c in cites})
        res = {}
        for k in range(0, len(ids), 80):
            u = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&retmode=json&tool=beemyblood-veille&id=' + ','.join(ids[k:k + 80])
            res.update(json.loads(urllib.request.urlopen(u, timeout=60).read())['result'])
            time.sleep(0.5)
        for pmid, citation, titre in cites:
            a = res.get(pmid)
            if not a or 'error' in a:
                ecarts.append('%s : PMID %s introuvable (%s)' % (titre, pmid, citation))
                continue
            auteur = sans_accent((a.get('sortfirstauthor') or '').split(' ')[0])
            annee = (a.get('pubdate') or '')[:4]
            annee2 = (a.get('epubdate') or '')[:4]
            collectif = re.search(r'collaborat|group|investigators|consortium|committee', citation, flags=re.I)
            if (auteur not in sans_accent(citation) and not collectif) or (annee not in citation and (not annee2 or annee2 not in citation)):
                ecarts.append('%s : PMID %s = %s %s, citation « %s »' % (titre, pmid, a.get('sortfirstauthor'), annee, citation))
        print('%d citations PubMed, %d PMID distincts, %d écarts' % (len(cites), len(ids), len(ecarts)))

    for p in problemes + ecarts:
        print('  !', p)

    verifie = max(dates) if dates else ''
    ordre_v = {v: i for i, v in enumerate(VERDICTS)}
    fiches.sort(key=lambda f: (MAILLONS.index(f['maillon']) if f.get('maillon') in MAILLONS else 99, ordre_v.get(f.get('verdict'), 9), sans_accent(f.get('titre', ''))))
    publie = []
    for f in fiches:
        publie.append({
            'titre': f['titre'], 'maillon': f['maillon'], 'verdict': f['verdict'], 'niveau': f['niveau'],
            'en_clair': f['en_clair'], 'pourquoi': f.get('pourquoi', ''), 'en_pratique': f['en_pratique'],
            'resume': f['resume'], 'limites': f['limites'],
            'references': [{k: r.get(k) for k in ('citation', 'pmid', 'doi', 'url', 'type')} for r in f['references']],
            'verifie': f.get('verifie', verifie), 'revise_le': f.get('verifie', verifie), 'revisions': [],
        })
    with open(SORTIE, 'w', encoding='utf-8', newline='\n') as h:
        json.dump({'verifie_le': verifie, 'edition': 2, 'pratiques': publie}, h, ensure_ascii=False, separators=(',', ':'))
    uniques, deja = [], set()
    for q in requetes:
        if q['requete'] not in deja:
            deja.add(q['requete'])
            uniques.append(q)
    with open(os.path.join(RECH, 'requetes_veille.json'), 'w', encoding='utf-8', newline='\n') as h:
        json.dump({'derniere_revue': verifie, 'requetes': uniques}, h, ensure_ascii=False, indent=1)

    par = {}
    for f in publie:
        par.setdefault(f['maillon'], [0, 0])
        par[f['maillon']][0] += 1
    print('%d fiches publiées, %d références, %d requêtes de veille' % (len(publie), sum(len(f['references']) for f in publie), len(uniques)))
    for m in MAILLONS:
        if m in par:
            print('  %-40s %d' % (m, par[m][0]))
    print('verdicts :', {v: sum(1 for f in publie if f['verdict'] == v) for v in VERDICTS})
    print('%d problèmes de forme, %d écarts PubMed' % (len(problemes), len(ecarts)))
    return 1 if (problemes or ecarts) else 0


if __name__ == '__main__':
    sys.exit(main())
