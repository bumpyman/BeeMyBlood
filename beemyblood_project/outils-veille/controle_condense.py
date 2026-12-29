#!/usr/bin/env python3
"""Contrôle du condensé des Prescriptions utilisé par les assistants (BeeBots).

Compare les documents cités dans
    sites/beemyblood.ch/api/condense-prescriptions.json
à l'inventaire tenu par veille_prescriptions.py
    recherche/prescriptions/inventaire.json

Pour chaque numéro de document cité, l'ensemble des versions françaises de l'inventaire
(version, date d'entrée en vigueur, empreinte) doit être exactement celui du condensé.
Sinon, le condensé est périmé : une version a été ajoutée, retirée ou modifiée.

Le script signale aussi :
- une version « à venir » dont la date est passée (le condensé doit basculer sur elle) ;
- un document de l'article 7 (annexes 7.x) présent dans l'inventaire mais absent du condensé ;
- une référence de point qui ne correspond à aucun document déclaré.
- une page du site qui affiche une version ou une date différente de celle du condensé (attribut data-prescriptions).

Usage :
    python controle_condense.py [--fixer-empreintes]

--fixer-empreintes remplit seulement les empreintes vides avec celles de l'inventaire
(à utiliser juste après une relecture complète, jamais pour faire taire une alerte).

Code de sortie : 0 si le condensé est à jour, 1 s'il est périmé, 2 en cas d'erreur de lecture.
"""
import datetime
import json
import os
import re
import sys

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.normpath(os.path.join(ICI, '..'))
CONDENSE = os.path.join(RACINE, 'sites', 'beemyblood.ch', 'api', 'condense-prescriptions.json')
INVENTAIRE = os.path.join(RACINE, 'recherche', 'prescriptions', 'inventaire.json')
SITE = os.path.join(RACINE, 'sites', 'beemyblood.ch')


def date_iso(jjmmaaaa):
    """'01/02/2027' -> date(2027, 2, 1) ; None si vide ou illisible."""
    m = re.match(r'^(\d{2})/(\d{2})/(\d{4})$', (jjmmaaaa or '').strip())
    if not m:
        return None
    return datetime.date(int(m.group(3)), int(m.group(2)), int(m.group(1)))


def cle_version(version, date, empreinte, avec_empreinte):
    return (str(version or ''), str(date or ''), (empreinte or '')[:12] if avec_empreinte else '')


def charger(chemin):
    with open(chemin, encoding='utf-8') as f:
        return json.load(f)


def main():
    fixer = '--fixer-empreintes' in sys.argv
    try:
        condense = charger(CONDENSE)
        inventaire = charger(INVENTAIRE)
    except (OSError, ValueError) as e:
        print('Lecture impossible :', e)
        return 2

    aujourdhui = datetime.date.today()
    alertes, infos = [], []

    fr = [d for d in inventaire.get('documents', []) if d.get('langue') == 'FR']
    par_numero = {}
    for d in fr:
        par_numero.setdefault(str(d.get('numero')), []).append(d)

    cites = condense.get('documents', [])
    cles_declarees = {d['cle'] for d in cites}
    numeros_cites = {}
    for d in cites:
        numeros_cites.setdefault(str(d['numero']), []).append(d)

    # 1. Versions citées contre versions de l'inventaire, numéro par numéro
    for numero, docs in sorted(numeros_cites.items()):
        avec_empreinte = all(d.get('suivi') != 'date' for d in docs)
        attendu = {cle_version(d.get('version'), d.get('en_vigueur_des'), d.get('empreinte'),
                               avec_empreinte and bool(d.get('empreinte'))) for d in docs}
        inv = par_numero.get(numero, [])
        if not inv:
            alertes.append(f'n° {numero} : cité dans le condensé, absent de l\'inventaire (document retiré ?)')
            continue
        # empreinte comparée seulement là où le condensé en donne une
        empreintes_condense = {(str(d.get('version') or ''), d.get('en_vigueur_des')): bool(d.get('empreinte'))
                               for d in docs}
        reel = set()
        for d in inv:
            v = str(d.get('version') or '')
            dt = d.get('en_vigueur_des')
            garder = avec_empreinte and empreintes_condense.get((v, dt), False)
            reel.add(cle_version(v, dt, d.get('sha256'), garder))
        for x in sorted(reel - attendu):
            alertes.append(f'n° {numero} : version en ligne non reprise dans le condensé : v{x[0] or "?"} dès {x[1]}'
                           + (f' (empreinte {x[2]})' if x[2] else ''))
        for x in sorted(attendu - reel):
            alertes.append(f'n° {numero} : version citée qui n\'est plus en ligne ou a changé : v{x[0] or "?"} dès {x[1]}'
                           + (f' (empreinte {x[2]})' if x[2] else ''))
        if fixer:
            for d in docs:
                if not d.get('empreinte') and d.get('suivi') != 'date':
                    for i in inv:
                        if str(i.get('version') or '') == str(d.get('version') or '') and i.get('en_vigueur_des') == d.get('en_vigueur_des'):
                            d['empreinte'] = (i.get('sha256') or '')[:12]

    # 2. Versions « à venir » dont la date est passée
    for d in cites:
        if 'venir' in (d.get('statut') or ''):
            debut = date_iso(d.get('en_vigueur_des'))
            if debut and debut <= aujourdhui:
                alertes.append(f'{d["cle"]} : en vigueur depuis le {d["en_vigueur_des"]}. Basculer le condensé sur cette version.')

    # 3. Documents donneur (article 7 et annexes) présents en ligne mais pas suivis
    for numero, inv in sorted(par_numero.items()):
        titre = inv[0].get('titre', '')
        if re.search(r'\bArt(icle|\.)\s*7(\.\d)?\b', titre) and numero not in numeros_cites:
            infos.append(f'n° {numero} « {titre} » : document donneur absent du condensé (à évaluer).')

    # 4. Références de points
    def refs(points):
        for p in points:
            for r in p.get('refs', []):
                if r not in cles_declarees:
                    alertes.append(f'Référence inconnue « {r} » dans le point : {p.get("texte", "")[:60]}…')
    for s in condense.get('sections', []):
        refs(s.get('points', []))
    refs(condense.get('a_venir', {}).get('points', []))

    # 5. Pages qui affichent une version : l'attribut data-prescriptions="clé:version:date …" doit suivre le condensé
    par_cle = {d['cle']: d for d in cites}
    for dossier, _, fichiers in os.walk(SITE):
        if 'obsolete' in dossier.split(os.sep):
            continue
        for nom in fichiers:
            if not nom.endswith(('.html', '.js')):
                continue
            chemin = os.path.join(dossier, nom)
            with open(chemin, encoding='utf-8') as f:
                texte = f.read()
            for bloc in re.findall(r'data-prescriptions="([^"]*)"', texte):
                for jeton in bloc.split():
                    cle, version, date = (jeton.split(':') + ['', ''])[:3]
                    d = par_cle.get(cle)
                    rel = os.path.relpath(chemin, SITE).replace(os.sep, '/')
                    if not d:
                        alertes.append(f'{rel} : affiche le document « {cle} », absent du condensé.')
                    elif str(d.get('version') or '') != version or d.get('en_vigueur_des') != date:
                        alertes.append(f'{rel} : affiche {cle} v{version or "?"} dès {date}, le condensé donne '
                                       f'v{d.get("version") or "?"} dès {d.get("en_vigueur_des")}. Corriger le texte de la page.')

    # 6. Ancienneté
    verifie = condense.get('verifie_le', '')
    releve = inventaire.get('releve_le', '')
    print(f'Condensé vérifié le {verifie} ; inventaire relevé le {releve}.')
    if releve and verifie and releve > verifie:
        infos.append('L\'inventaire est plus récent que la dernière vérification du condensé.')

    if fixer:
        with open(CONDENSE, 'w', encoding='utf-8', newline='\n') as f:
            json.dump(condense, f, ensure_ascii=False, indent=2)
            f.write('\n')
        print('Empreintes vides complétées.')

    for i in infos:
        print('INFO   ', i)
    for a in alertes:
        print('PÉRIMÉ ', a)
    if alertes:
        print(f'\n{len(alertes)} alerte(s) : relire le condensé avant toute mise en ligne (voir REVISION.md).')
        return 1
    print('Condensé à jour par rapport à l\'inventaire.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
