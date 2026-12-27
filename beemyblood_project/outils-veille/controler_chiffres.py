"""Contrôle de sites/beemyblood.ch/chiffres/chiffres.json (page Chiffres).

Vérifie la forme du fichier : champs obligatoires, types, identifiants uniques, services connus,
dates, calculs rapportés à la population, puis (sauf --sans-reseau) que chaque adresse de source répond.

Usage : python controler_chiffres.py [--sans-reseau]
Code de sortie 1 s'il reste une erreur.
"""
import json
import os
import re
import sys
import urllib.error
import urllib.request

ICI = os.path.dirname(os.path.abspath(__file__))
FICHIER = os.path.join(ICI, '..', 'sites', 'beemyblood.ch', 'chiffres', 'chiffres.json')

CHAMPS = ['id', 'service', 'region', 'theme', 'groupe', 'indicateur', 'valeur', 'unite', 'annee',
          'perimetre', 'definition', 'type', 'source', 'verifie_le']
CHAMPS_SOURCE = ['titre', 'editeur', 'url', 'page']
THEMES = {'dons', 'donneurs', 'nouveaux', 'age', 'age_sexe', 'lieux', 'localites', 'part', 'population', 'besoins', 'securite'}
TYPES = {'publié', 'calcul BeeMyBlood', 'enquête'}
UNITES = {'dons', 'personnes', '%', 'ans', 'lieux', 'localités', 'collectes', 'communes', 'dons pour 1000 habitants', 'poches', 'déclarations'}
DATE = re.compile(r'^\d{4}-\d{2}-\d{2}$')


def controler_forme(d):
    erreurs = []
    for cle in ('verifie_le', 'services', 'chiffres', 'ecartes'):
        if cle not in d:
            erreurs.append('clé de premier niveau absente : ' + cle)
    services = {s.get('id') for s in d.get('services', [])}
    for s in d.get('services', []):
        for c in ('id', 'nom', 'service', 'perimetre'):
            if not s.get(c):
                erreurs.append('service %s : champ %s vide' % (s.get('id'), c))
    vus = {}
    for i, c in enumerate(d.get('chiffres', [])):
        nom = c.get('id') or '#%d' % i
        for k in CHAMPS:
            if k not in c or c[k] in (None, ''):
                erreurs.append('%s : champ obligatoire absent ou vide : %s' % (nom, k))
        if nom in vus:
            erreurs.append('%s : identifiant en double' % nom)
        vus[nom] = c
        if c.get('service') not in services:
            erreurs.append('%s : service inconnu %r' % (nom, c.get('service')))
        if c.get('theme') not in THEMES:
            erreurs.append('%s : thème inconnu %r' % (nom, c.get('theme')))
        if c.get('type') not in TYPES:
            erreurs.append('%s : type inconnu %r' % (nom, c.get('type')))
        if c.get('unite') not in UNITES:
            erreurs.append('%s : unité nouvelle %r (ajouter sa traduction « {0} %s » et la liste UNITES)' % (nom, c.get('unite'), c.get('unite')))
        if not isinstance(c.get('valeur'), (int, float)) or isinstance(c.get('valeur'), bool):
            erreurs.append('%s : la valeur doit être un nombre' % nom)
        if not isinstance(c.get('annee'), int) or not 1990 <= c.get('annee', 0) <= 2100:
            erreurs.append('%s : année invalide %r' % (nom, c.get('annee')))
        if not DATE.match(str(c.get('verifie_le', ''))):
            erreurs.append('%s : date de vérification invalide %r' % (nom, c.get('verifie_le')))
        src = c.get('source') or {}
        for k in CHAMPS_SOURCE:
            if not src.get(k):
                erreurs.append('%s : source.%s vide' % (nom, k))
        if src.get('url') and not str(src['url']).startswith('https://'):
            erreurs.append('%s : adresse de source hors https : %s' % (nom, src['url']))
        if c.get('theme') == 'localites' and not c.get('localite'):
            erreurs.append('%s : chiffre par localité sans champ localite' % nom)
        if c.get('type') == 'calcul BeeMyBlood' and c.get('theme') == 'population':
            k = c.get('calcul') or {}
            for champ in ('numerateur', 'numerateur_valeur', 'denominateur', 'denominateur_valeur', 'facteur', 'formule'):
                if champ not in k:
                    erreurs.append('%s : calcul.%s absent' % (nom, champ))
    for nom, c in vus.items():
        k = c.get('calcul')
        if not k or c.get('theme') != 'population':
            continue
        n = vus.get(k.get('numerateur'))
        if not n:
            erreurs.append('%s : numérateur %r introuvable' % (nom, k.get('numerateur')))
            continue
        if n['valeur'] != k.get('numerateur_valeur'):
            erreurs.append('%s : numérateur %s a changé (%s au lieu de %s)' % (nom, n['id'], n['valeur'], k.get('numerateur_valeur')))
        try:
            attendu = round(k['numerateur_valeur'] / k['denominateur_valeur'] * k['facteur'], 1)
        except (KeyError, TypeError, ZeroDivisionError):
            erreurs.append('%s : calcul impossible' % nom)
            continue
        if abs(attendu - c['valeur']) > 0.05:
            erreurs.append('%s : valeur %s, le calcul donne %s' % (nom, c['valeur'], attendu))
    for e in d.get('ecartes', []):
        for k in ('element', 'source', 'raison'):
            if not e.get(k):
                erreurs.append('écarté sans %s : %s' % (k, e.get('element', '?')[:60]))
    return erreurs


def repond(url):
    entetes = {'User-Agent': 'Mozilla/5.0 (BeeMyBlood, controle des sources)'}
    for methode in ('HEAD', 'GET'):
        try:
            req = urllib.request.Request(url, headers=entetes, method=methode)
            with urllib.request.urlopen(req, timeout=40) as r:
                return r.status, None
        except urllib.error.HTTPError as e:
            if methode == 'HEAD' and e.code in (403, 405, 404, 400, 501):
                continue
            return e.code, str(e)
        except Exception as e:  # réseau, certificat, délai
            if methode == 'HEAD':
                continue
            return None, str(e)
    return None, 'pas de réponse'


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    with open(FICHIER, encoding='utf-8') as f:
        d = json.load(f)
    erreurs = controler_forme(d)
    print('%d chiffres, %d écartés, %d services' % (len(d.get('chiffres', [])), len(d.get('ecartes', [])), len(d.get('services', []))))
    if '--sans-reseau' not in sys.argv:
        urls = sorted({c['source']['url'] for c in d.get('chiffres', []) if c.get('source', {}).get('url')}
                      | {e['source'] for e in d.get('ecartes', []) if e.get('source')})
        for u in urls:
            code, err = repond(u)
            ok = code is not None and 200 <= code < 400
            print(('OK  ' if ok else 'ERR ') + str(code) + ' ' + u)
            if not ok:
                erreurs.append('adresse qui ne répond pas (%s) : %s %s' % (code, u, err or ''))
    for e in erreurs:
        print('ERREUR', e)
    print('Aucune erreur.' if not erreurs else '%d erreur(s).' % len(erreurs))
    sys.exit(1 if erreurs else 0)


if __name__ == '__main__':
    main()
