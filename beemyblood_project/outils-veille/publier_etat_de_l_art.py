#!/usr/bin/env python3
"""Version publique de l'état de l'art, pour la page projet.

Lit recherche/etat_de_l_art_2026-12.json et écrit sites/beemyblood.ch/projet/etat-de-l-art.json.
Seuls les faits vérifiés et publiables sont repris. Les remarques internes de relecture ne sont pas publiées.

    python outils-veille/publier_etat_de_l_art.py
"""
import json
import os
import re
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
SOURCE = os.path.join(ICI, '..', 'recherche', 'etat_de_l_art_2026-12.json')
SORTIE = os.path.join(ICI, '..', 'sites', 'beemyblood.ch', 'projet', 'etat-de-l-art.json')
# Traductions des constats : { id: { fr: texte traduit, en, de, it, rm } }. Une traduction n'est publiée
# que si son champ fr est identique au constat actuel ; sinon elle est périmée et le fait reste en français.
TRADUCTIONS = os.path.join(ICI, '..', 'recherche', 'etat_de_l_art_2026-12.traductions.json')
LANGUES = ('en', 'de', 'it', 'rm')
CERTITUDES = ['élevée', 'modérée', 'faible', 'très faible']
# Noms courts des thèmes transversaux
COURT = {'Données et interopérabilité': 'Données', 'Équité d’accès': 'Équité', 'Réglementation': 'Réglementation'}
# Outil public de BeeMyBlood qui répond au fait (clé de la table OUTILS de la page projet). Absent : pas encore d'outil.
OUTIL = {
    '1-a': 'chiffres', '1-b': 'pro', '1-d': 'chiffres', '2-a': 'collectes', '2-d': 'collectes', '4-a': 'pro',
    '5-a': 'stocks', '5-c': 'stocks', '5-d': 'jumeau', '6-a': 'recherche', '6-b': 'receveur', '8-c': 'receveur',
    'T-donnees-a': 'maturite', 'T-donnees-c': 'chiffres', 'T-donnees-d': 'stocks', 'T-equite-a': 'jumeau', 'T-equite-b': 'eligibilite',
    'T-equite-c': 'chiffres', 'T-regl-a': 'soho',
    # défis rapportés par le terrain
    '2-terrain-a': 'pro', '5-terrain-a': 'recherche', '5-terrain-b': 'jumeau', '5-terrain-d': 'recherche', '6-terrain-a': 'recherche',
    '8-terrain-a': 'receveur', 'T-equite-terrain-a': 'recherche',
}


def main():
    with open(SOURCE, encoding='utf-8') as h:
        d = json.load(h)
    traductions = {}
    if os.path.exists(TRADUCTIONS):
        with open(TRADUCTIONS, encoding='utf-8') as h:
            traductions = json.load(h)
    faits, etapes, ecartes, sans_traduction = [], [], [], []
    for c in d['constats']:
        v = c.get('verification') or {}
        terrain = c.get('origine') == 'terrain'
        if not v.get('publiable') or v.get('statut') not in ('confirmé', 'corrigé') or (not terrain and c.get('certitude') not in CERTITUDES):
            ecartes.append(c['id'])
            continue
        outil_attendu = c['beemyblood']['etat'] != 'rien'
        if outil_attendu != (c['id'] in OUTIL):
            print('table OUTIL à mettre à jour pour', c['id'])
            return 1
        e = COURT.get(c['etape'], re.sub(r'^\d+\.\s*', '', c['etape']))
        if e not in etapes:
            etapes.append(e)
        s = c['source']
        if terrain:
            # Défi rapporté par le terrain : entretiens sans nom ni adresse, aucun niveau de certitude.
            # Un chiffre n'y figure que s'il vient d'une source publique, donnée dans appui_public.
            if s.get('url') or c.get('certitude'):
                print('défi de terrain avec adresse ou certitude :', c['id'])
                return 1
            fait = {'id': c['id'], 'e': e, 'c': c['constat'], 'or': 'terrain', 's': {'t': s.get('titre', ''), 'a': s.get('annee', '')}, 'o': OUTIL.get(c['id'])}
            a = c.get('appui_public')
            if a:
                if not re.match(r'^https?://', a.get('url', '')):
                    print('adresse de la source publique absente pour', c['id'])
                    return 1
                fait['sp'] = {'t': a.get('titre', ''), 'ed': a.get('editeur', ''), 'a': a.get('annee', ''), 'u': a['url']}
            faits.append(fait)
        else:
            if not re.match(r'^https?://', s.get('url', '')):
                print('adresse de source absente pour', c['id'])
                return 1
            faits.append({'id': c['id'], 'e': e, 'c': c['constat'], 'p': 'ch' if c['portee'] == 'Suisse' else 'int', 'cert': c['certitude'],
                          's': {'t': s.get('titre', ''), 'ed': s.get('editeur', ''), 'a': s.get('annee', ''), 'u': s['url']},
                          'o': OUTIL.get(c['id'])})
        tr = traductions.get(c['id']) or {}
        t = {l: tr[l] for l in LANGUES if tr.get(l)}
        if tr.get('fr') == c['constat'] and t:
            faits[-1]['t'] = t
        else:
            sans_traduction.append(c['id'] + (' (traduction périmée)' if tr else ' (pas de traduction)'))
    if sans_traduction:
        print('affichés en français faute de traduction à jour : %s' % ', '.join(sans_traduction))
    with open(SORTIE, 'w', encoding='utf-8', newline='\n') as h:
        json.dump({'verifie_le': d.get('verifie_le'), 'etapes': etapes, 'faits': faits}, h, ensure_ascii=False, separators=(',', ':'))
    print('écrit : %s (%d faits, %d étapes ; écartés : %s)' % (os.path.normpath(SORTIE), len(faits), len(etapes), ', '.join(ecartes) or 'aucun'))
    return 0


if __name__ == '__main__':
    sys.exit(main())
