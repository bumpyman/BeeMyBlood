#!/usr/bin/env python3
"""Historique des collectes de sang annoncées en Suisse romande.

Le calendrier officiel ne montre que les dates à venir. Ce script relève le calendrier servi par
https://www.beemyblood.ch/api/donnees.php (Transfusion CRS Suisse, blutspende.ch, et CTS des HUG),
ajoute les collectes nouvelles à un fichier cumulatif et écrit la copie que lit la page Collectes.

Usage :
    python veille_collectes.py [adresse_ou_fichier_json]

Sans argument, le script lit l'adresse en ligne. Un chemin de fichier sert aux essais.

Fichiers écrits :
    beemyblood_project/recherche/collectes/historique.json   toutes les collectes vues, une par adresse
        officielle (la même collecte n'est jamais comptée deux fois), avec la date où elle a été vue
        pour la première et la dernière fois ;
    beemyblood_project/recherche/collectes/JOURNAL.md        une entrée par relevé ;
    beemyblood_project/sites/beemyblood.ch/collectes/historique.json   la copie lue par la page :
        collectes mobiles, centres fixes, dates écartées.

Règles :
    - une collecte de Genève publiée à la fois par les HUG et par Transfusion CRS Suisse (même jour,
      même code postal) est gardée une fois, avec les deux adresses ;
    - une date placée plus de deux ans après le relevé est gardée dans le fichier cumulatif mais
      écartée de la page (erreur de saisie probable dans le calendrier) ;
    - une collecte à venir qui disparaît du calendrier alors que des dates plus lointaines y restent
      est notée « retirée » et écartée de la page ; elle revient si le calendrier la publie de nouveau ;
    - si une source est en erreur, les collectes déjà connues ne sont pas touchées.
"""
import datetime
import json
import os
import sys
import urllib.error
import urllib.request

SOURCE = 'https://www.beemyblood.ch/api/collectes.php'      # calendrier complet, toutes les pages
SECOURS = 'https://www.beemyblood.ch/api/donnees.php'     # premières dates seulement, si le premier ne répond pas
UA = {'User-Agent': 'BeeMyBlood-veille/1.0 (+https://www.beemyblood.ch; contact@beemyblood.ch)'}
ICI = os.path.dirname(os.path.abspath(__file__))
DEPOT = os.path.join(ICI, '..', 'recherche', 'collectes')
PAGE = os.path.join(ICI, '..', 'sites', 'beemyblood.ch', 'collectes')
CANTONS = ['GE', 'VD', 'VS', 'FR', 'NE', 'JU', 'BE']
AUJ = datetime.date.today().isoformat()
ECART_MAX = 730  # jours : au-delà, la date est tenue pour une erreur de saisie
CHAMPS = ('source', 'canton', 'mobile', 'jour', 'date', 'date_iso', 'type', 'localite', 'lieu', 'horaire', 'url')


def lire(origine):
    if not origine.lower().startswith('http'):
        with open(origine, encoding='utf-8') as f:
            return json.load(f)
    with urllib.request.urlopen(urllib.request.Request(origine, headers=UA), timeout=60) as r:
        return json.loads(r.read().decode('utf-8'))


def cle(c):
    return c.get('url') or 'sans-adresse:%s|%s|%s|%s' % (c.get('canton', ''), c.get('date_iso', ''), c.get('localite', ''), c.get('lieu', ''))


def npa(c):
    return (c.get('localite') or '').strip()[:4]


def douteuse(c, repere):
    try:
        ecart = (datetime.date.fromisoformat(c['date_iso']) - datetime.date.fromisoformat(repere)).days
    except (KeyError, TypeError, ValueError):
        return True
    return ecart > ECART_MAX


def releve(donnees):
    """Rend les collectes du calendrier dans une forme commune, et les sources lues sans erreur."""
    bloc = donnees.get('collectes') or {}
    erreurs = [e for e in (donnees.get('erreurs') or []) if str(e).startswith('collectes:')]
    vues, lues = [], set()
    for code, canton in (bloc.get('cantons') or {}).items():
        if code not in CANTONS or not canton.get('items'):
            continue
        lues.add('CRS:' + code)
        for it in canton['items']:
            c = {k: it[k] for k in CHAMPS if k in it}
            c['source'] = 'Transfusion CRS Suisse'
            c['canton'] = code
            vues.append(c)
    hug = bloc.get('geneve') or []
    if hug:
        lues.add('HUG')
    for it in hug:
        heures = ' à '.join(h for h in (it.get('debut'), it.get('fin')) if h)
        vues.append({
            'source': 'HUG', 'canton': 'GE', 'mobile': True, 'date': it.get('date', ''), 'date_iso': it.get('date_iso', ''),
            'type': 'Don de sang', 'localite': ('%s %s' % (it.get('npa', ''), it.get('localite', ''))).strip(),
            'lieu': it.get('titre', ''), 'adresse': it.get('adresse', ''), 'horaire': heures, 'url': it.get('url', ''),
        })
    return [c for c in vues if c.get('date_iso') and c.get('localite')], lues, erreurs


def groupe(c):
    return 'HUG' if c.get('source') == 'HUG' else 'CRS:' + c.get('canton', '')


def main():
    origine = sys.argv[1] if len(sys.argv) > 1 else SOURCE
    try:
        donnees = lire(origine)
    except (urllib.error.URLError, TimeoutError, OSError, ValueError) as e:
        if len(sys.argv) > 1:
            print('Calendrier illisible (%s). Rien n\'est modifié.' % e)
            return 2
        try:
            donnees = lire(SECOURS)
            print('Calendrier complet injoignable (%s) : relevé partiel par %s.' % (e, SECOURS))
        except (urllib.error.URLError, TimeoutError, OSError, ValueError) as e2:
            print('Calendrier illisible (%s). Rien n\'est modifié.' % e2)
            return 2
    vues, lues, erreurs = releve(donnees)
    if not vues:
        print('Aucune collecte dans le calendrier : la source a peut-être changé de structure. Rien n\'est modifié.')
        return 2

    os.makedirs(DEPOT, exist_ok=True)
    chemin = os.path.join(DEPOT, 'historique.json')
    hist = {'premier_releve': AUJ, 'releves': [], 'collectes': {}}
    if os.path.exists(chemin):
        with open(chemin, encoding='utf-8') as f:
            hist = json.load(f)
    connues = hist['collectes']

    nouvelles, changees, presentes = [], [], set()
    for c in vues:
        k = cle(c)
        presentes.add(k)
        prec = connues.get(k)
        if prec is None:
            c['premiere_vue'] = AUJ
            connues[k] = c
            nouvelles.append(c)
        else:
            if prec.get('date_iso') != c['date_iso']:
                prec.setdefault('modifications', []).append({'constate_le': AUJ, 'date_iso_avant': prec.get('date_iso'), 'date_iso_apres': c['date_iso']})
                changees.append(c)
            prec.update(c)
            prec.pop('retiree_constatee_le', None)
            c = prec
        c['derniere_vue'] = AUJ

    # collecte à venir absente du relevé alors que le calendrier montre des dates plus lointaines : retirée
    horizon = {}
    for c in vues:
        if c.get('mobile') and not douteuse(c, AUJ):
            g = groupe(c)
            horizon[g] = max(horizon.get(g, ''), c['date_iso'])
    retirees = []
    for k, c in connues.items():
        g = groupe(c)
        if k in presentes or not c.get('mobile') or g not in lues or 'retiree_constatee_le' in c:
            continue
        if AUJ <= c.get('date_iso', '') < horizon.get(g, ''):
            c['retiree_constatee_le'] = AUJ
            retirees.append(c)

    # Genève : la même collecte publiée par les HUG et par Transfusion CRS Suisse n'est gardée qu'une fois
    crs_ge = {(c['date_iso'], npa(c)): k for k, c in connues.items() if c.get('canton') == 'GE' and c.get('source') != 'HUG' and c.get('mobile')}
    for k, c in connues.items():
        c.pop('doublon_de', None)
        if c.get('source') == 'HUG':
            jumelle = crs_ge.get((c['date_iso'], npa(c)))
            if jumelle:
                c['doublon_de'] = jumelle
                connues[jumelle]['url_hug'] = c.get('url', '')
                if c.get('adresse'):
                    connues[jumelle]['adresse'] = c['adresse']

    hist['source'] = SOURCE
    hist['origine'] = 'Calendrier de Transfusion CRS Suisse (blutspende.ch) et du CTS des HUG (hug.ch), lu par api/donnees.php'
    hist['dernier_releve'] = AUJ
    hist['releves'] = [r for r in hist.get('releves', []) if r.get('date') != AUJ] + [{
        'date': AUJ, 'donnees_du': donnees.get('maj', ''), 'vues': len(vues), 'nouvelles': len(nouvelles),
        'dates_modifiees': len(changees), 'retirees': len(retirees), 'erreurs': erreurs,
    }]
    hist['collectes'] = dict(sorted(connues.items(), key=lambda kv: (kv[1].get('date_iso', ''), kv[1].get('canton', ''), kv[0])))
    with open(chemin, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(hist, f, ensure_ascii=False, indent=1)
        f.write('\n')

    # copie pour la page : collectes mobiles gardées, centres fixes, dates écartées
    valables = [c for c in hist['collectes'].values() if 'doublon_de' not in c and 'retiree_constatee_le' not in c]
    public = ('canton', 'date_iso', 'localite', 'lieu', 'adresse', 'horaire', 'url', 'url_hug', 'source')
    mobiles = [{k: c[k] for k in public if c.get(k)} for c in valables if c.get('mobile') and not douteuse(c, c['premiere_vue'])]
    ecartees = [{k: c[k] for k in public if c.get(k)} for c in valables if c.get('mobile') and douteuse(c, c['premiere_vue'])]
    centres = {}
    for c in valables:
        if c.get('mobile'):
            continue
        k = (c['canton'], c['localite'], c.get('lieu', ''))
        z = centres.setdefault(k, {'canton': c['canton'], 'localite': c['localite'], 'lieu': c.get('lieu', ''), 'premiere_vue': c['premiere_vue'], 'derniere_vue': c['derniere_vue'], 'url': c.get('url', ''), '_jour': c['date_iso']})
        z['premiere_vue'] = min(z['premiere_vue'], c['premiere_vue'])
        z['derniere_vue'] = max(z['derniere_vue'], c['derniere_vue'])
        if c['date_iso'] >= z['_jour']:
            z['_jour'], z['url'] = c['date_iso'], c.get('url', '')
    for z in centres.values():
        del z['_jour']
    par_canton = {}
    for code in CANTONS:
        m = [c for c in mobiles if c['canton'] == code]
        par_canton[code] = {
            'collectes': len(m), 'lieux': len({c['localite'] for c in m}),
            'premiere_date': min((c['date_iso'] for c in m), default=None), 'derniere_date': max((c['date_iso'] for c in m), default=None),
            'centres_fixes': len([z for z in centres.values() if z['canton'] == code]),
        }
    os.makedirs(PAGE, exist_ok=True)
    with open(os.path.join(PAGE, 'historique.json'), 'w', encoding='utf-8', newline='\n') as f:
        json.dump({
            'source': hist['origine'], 'adresse': SOURCE,
            'depuis': hist['premier_releve'], 'releve_le': AUJ, 'donnees_du': donnees.get('maj', ''), 'nombre_de_releves': len(hist['releves']),
            'par_canton': par_canton, 'collectes': mobiles, 'centres': sorted(centres.values(), key=lambda z: (z['canton'], z['localite'])), 'ecartees': ecartees,
        }, f, ensure_ascii=False, indent=1)
        f.write('\n')

    lignes = ['', '## Relevé du ' + AUJ, '',
              '%d dates lues, %d nouvelles, %d dates modifiées, %d retirées. Depuis le %s : %d collectes mobiles, %d centres fixes, %d dates écartées.' % (
                  len(vues), len(nouvelles), len(changees), len(retirees), hist['premier_releve'], len(mobiles), len(centres), len(ecartees)),
              '', '| Canton | Collectes mobiles | Lieux | Première date | Dernière date | Centres fixes |', '|---|---|---|---|---|---|']
    lignes += ['| %s | %d | %d | %s | %s | %d |' % (code, v['collectes'], v['lieux'], v['premiere_date'] or '', v['derniere_date'] or '', v['centres_fixes']) for code, v in par_canton.items()]
    if ecartees:
        lignes += ['', '### Dates écartées (plus de deux ans après le relevé)'] + ['- %s · %s · %s · %s' % (c['date_iso'], c['canton'], c['localite'], c.get('url', '')) for c in ecartees]
    if retirees:
        lignes += ['', '### Retirées du calendrier'] + ['- %s · %s · %s · %s' % (c['date_iso'], c['canton'], c['localite'], c.get('url', '')) for c in retirees]
    if changees:
        lignes += ['', '### Dates modifiées'] + ['- %s · %s · %s' % (c['date_iso'], c['canton'], c['localite']) for c in changees]
    if erreurs:
        lignes += ['', '### Sources en erreur'] + ['- ' + e for e in erreurs]
    journal = os.path.join(DEPOT, 'JOURNAL.md')
    entete = '' if os.path.exists(journal) else '# Journal des relevés du calendrier des collectes\n\nSource : ' + SOURCE + '\n'
    with open(journal, 'a', encoding='utf-8', newline='\n') as f:
        f.write(entete + '\n'.join(lignes) + '\n')
    print('\n'.join(lignes))
    return 1 if erreurs else 0


if __name__ == '__main__':
    sys.exit(main())
