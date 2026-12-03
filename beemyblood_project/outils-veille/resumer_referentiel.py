#!/usr/bin/env python3
"""Résumé du Référentiel pour la page d'accueil.

Le fichier complet (pratiques.json) pèse environ 1 Mo : la page d'accueil ne le charge pas.
Ce script écrit referentiel/resume.json : pour chaque étape, le nombre de fiches par verdict
et une fiche d'exemple (la première de l'étape qui est traduite dans les quatre autres langues).

À relancer après toute modification de pratiques.json ou des fichiers pratiques.<langue>.json :
    python outils-veille/resumer_referentiel.py
"""
import json
import os
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
REF = os.path.join(ICI, '..', 'sites', 'beemyblood.ch', 'referentiel')
MAILLONS = ['Recrutement', 'Fidélisation des donneurs', 'Sécurité des donneurs', 'Collecte', 'Stocks et logistique',
            'Compatibilité', 'Usage clinique', 'Vigilance et qualité', 'Outils numériques']
VERDICTS = ['Efficace', 'Probablement efficace', 'Preuves mitigées', 'Sans effet démontré', 'Peu étudié']
LANGUES = ['en', 'de', 'it', 'rm']
# Phrase de conclusion de la fiche d'exemple (numéro de la phrase dans « en_clair », à partir de 0) : celle qui donne le résultat,
# mise en évidence sur la page d'accueil. Une fiche absente de cette table prend sa première phrase.
CONCLUSION = {
    'Rappels et relances par téléphone ou courrier': 1,
    'Plasma de donneurs masculins contre le TRALI': 1,
    'Outils de don sur les réseaux sociaux': 1,
}


def lire(nom):
    with open(os.path.join(REF, nom), encoding='utf-8') as h:
        return json.load(h)


def main():
    d = lire('pratiques.json')
    fiches = d['pratiques']
    trad = {}
    for l in LANGUES:
        try:
            trad[l] = lire('pratiques.%s.json' % l).get('fiches', {})
        except (OSError, ValueError):
            trad[l] = {}
    inconnus = sorted({f['maillon'] for f in fiches} - set(MAILLONS))
    if inconnus:
        print('étapes inconnues :', inconnus)
        return 1
    etapes = []
    for m in MAILLONS:
        du_maillon = [f for f in fiches if f['maillon'] == m]
        if not du_maillon:
            continue
        compte = [sum(1 for f in du_maillon if f['verdict'] == v) for v in VERDICTS]
        if sum(compte) != len(du_maillon):
            print('verdict hors liste dans', m)
            return 1
        # la fiche d'exemple : le meilleur verdict d'abord (ordre du fichier), traduite partout si possible
        traduites = [f for f in du_maillon if all(trad[l].get(f['titre'], {}).get('en_clair') for l in LANGUES)]
        ex = min(traduites or du_maillon, key=lambda f: VERDICTS.index(f['verdict']))
        en_clair = {'fr': ex['en_clair']}
        for l in LANGUES:
            t = trad[l].get(ex['titre'], {}).get('en_clair')
            if t:
                en_clair[l] = t
        titres = {'fr': ex['titre']}
        for l in LANGUES:
            tt = trad[l].get(ex['titre'], {}).get('titre')
            if tt:
                titres[l] = tt
        etapes.append({'nom': m, 'v': compte, 'exemple': {'titre': ex['titre'], 'titres': titres, 'verdict': ex['verdict'], 'en_clair': en_clair, 'cle': CONCLUSION.get(ex['titre'], 0)}})
    resume = {'verifie_le': d.get('verifie_le'), 'edition': d.get('edition'), 'total': len(fiches), 'verdicts': VERDICTS, 'etapes': etapes}
    sortie = os.path.join(REF, 'resume.json')
    with open(sortie, 'w', encoding='utf-8', newline='\n') as h:
        json.dump(resume, h, ensure_ascii=False, separators=(',', ':'))
    print('écrit : %s (%d étapes, %d fiches)' % (os.path.normpath(sortie), len(etapes), len(fiches)))
    return 0


if __name__ == '__main__':
    sys.exit(main())
