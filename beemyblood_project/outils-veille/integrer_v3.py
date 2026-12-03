#!/usr/bin/env python3
"""Intègre au référentiel publié les résultats de la troisième passe (recherche/v3_*.json) :
nouvelles fiches et compléments (références ajoutées, note de révision datée, verdict modifié s'il est justifié).

Usage : python integrer_v3.py [--essai] [--sans-pubmed] [--appliquer-verdicts] [fichier.json ...]
  --essai              ne rien écrire, seulement le bilan
  --sans-pubmed        ne pas recontrôler les PMID
  --appliquer-verdicts appliquer les changements de verdict proposés (sinon ils sont seulement listés)
  fichier.json         ne traiter que ces fichiers de recherche/ (par défaut : tous les v3_*.json).
                       Un fichier déjà intégré ne doit pas être repassé : ses notes de révision seraient doublées.

Un fichier peut aussi porter une clé « reecritures » : [{titre_fiche, champs: {en_clair, en_pratique, resume, limites},
note_revision}] pour corriger le texte d'une fiche existante, avec une note de révision datée. « champs » peut aussi porter
« verdict », pour un changement de verdict décidé par le responsable du projet.

Chaque fiche porte « cle » : le numéro (à partir de 0) de la phrase de « en_clair » qui donne le résultat (sa conclusion),
affichée en gras et en italique sur le site. Une nouvelle fiche, ou un « en_clair » réécrit, sans « cle » valide reçoit 0,
et le cas est signalé dans la sortie : relire alors la fiche et corriger le numéro.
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
PUBLIE = os.path.join(ICI, '..', 'sites', 'beemyblood.ch', 'referentiel', 'pratiques.json')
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


def plat(s):
    s = (s or '').lower().replace('’', "'")
    return ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn').strip()


def phrases(s):
    # même découpe que les pages du site : coupure après « . », « ! » ou « ? » suivi d'un espace
    return re.split(r'(?<=[.!?])\s+', (s or '').strip())


def conclusion(f, nom, pb):
    """Numéro (à partir de 0) de la phrase de conclusion de « en_clair », mise en gras et en italique sur le site.
    0 si le champ manque ou ne désigne pas une phrase du texte ; le cas est signalé."""
    n = len(phrases(f.get('en_clair')))
    c = f.get('cle')
    if isinstance(c, int) and not isinstance(c, bool) and 0 <= c < n:
        return c
    pb.append('%s : « cle » %s, 0 par défaut (phrase de conclusion à vérifier) « %s »' % (
        nom, 'absent' if c is None else 'invalide (%r)' % (c,), f.get('titre') or f.get('titre_fiche')))
    return 0


def cle_ref(r):
    return str(r.get('pmid')) if r.get('pmid') else (r.get('url') or r.get('citation'))


def main():
    essai = '--essai' in sys.argv
    d = json.load(open(PUBLIE, encoding='utf-8'))
    fiches = d['pratiques']
    par_titre = {plat(f['titre']): f for f in fiches}
    pb, ajoutees, completees, refs_ajoutees, verdicts = [], 0, 0, 0, []
    nouvelles_refs = []
    dates = []
    choisis = [x for x in sys.argv[1:] if x.endswith('.json')]
    chemins = [os.path.join(RECH, os.path.basename(x)) for x in choisis] or sorted(glob.glob(os.path.join(RECH, 'v3_*.json')))
    reecrites = 0
    for chemin in chemins:
        v = json.load(open(chemin, encoding='utf-8'))
        nom = os.path.basename(chemin)
        jour = v.get('verifie_le') or ''
        dates.append(jour)
        for f in v.get('nouvelles_fiches', []):
            maillon_actuel(f)
            t = f.get('titre', '')
            manque = [c for c in ('titre', 'maillon', 'verdict', 'en_clair', 'en_pratique', 'resume', 'limites', 'niveau', 'references') if not f.get(c)]
            if manque or f.get('maillon') not in MAILLONS or f.get('verdict') not in VERDICTS or f.get('niveau') not in NIVEAUX:
                pb.append('%s : fiche écartée (%s) « %s »' % (nom, ', '.join(manque) or 'valeur hors liste', t))
                continue
            if plat(t) in par_titre:
                pb.append('%s : titre déjà présent, fiche écartée « %s »' % (nom, t))
                continue
            nf = {
                'titre': t, 'maillon': f['maillon'], 'verdict': f['verdict'], 'niveau': f['niveau'],
                'en_clair': f['en_clair'], 'cle': conclusion(f, nom, pb), 'pourquoi': f.get('pourquoi', ''), 'en_pratique': f['en_pratique'],
                'resume': f['resume'], 'limites': f['limites'],
                'references': [{k: r.get(k) for k in ('citation', 'pmid', 'doi', 'url', 'type')} for r in f['references']],
                'verifie': f.get('verifie', jour), 'revise_le': f.get('verifie', jour), 'ajoutee_le': jour, 'revisions': [],
            }
            if f.get('mots_cles'):
                nf['mots_cles'] = f['mots_cles']
            fiches.append(nf)
            par_titre[plat(t)] = nf
            nouvelles_refs += [(r, t) for r in nf['references']]
            ajoutees += 1
        for c in v.get('complements', []):
            f = par_titre.get(plat(c.get('titre_fiche', '')))
            if not f:
                pb.append('%s : complément sans fiche « %s »' % (nom, c.get('titre_fiche')))
                continue
            deja = {cle_ref(r) for r in f['references']}
            n = 0
            for r in c.get('references_a_ajouter', []):
                if not r.get('citation') or not r.get('url') or cle_ref(r) in deja:
                    continue
                f['references'].append({k: r.get(k) for k in ('citation', 'pmid', 'doi', 'url', 'type')})
                deja.add(cle_ref(r))
                nouvelles_refs.append((r, f['titre']))
                n += 1
            note = (c.get('note_revision') or '').strip()
            if not n and not note:
                continue
            if c.get('verdict_propose') in VERDICTS and c['verdict_propose'] != f['verdict']:
                verdicts.append((f['titre'], f['verdict'], c['verdict_propose'], c.get('justification_verdict', '')))
                # un changement de verdict n'est jamais appliqué automatiquement : il est listé pour décision
                if '--appliquer-verdicts' in sys.argv:
                    note += ' Verdict modifié : « %s » devient « %s ».' % (f['verdict'], c['verdict_propose'])
                    f['verdict'] = c['verdict_propose']
            f.setdefault('revisions', []).append({'date': jour, 'note': note or 'Références ajoutées.'})
            f['revise_le'] = jour
            refs_ajoutees += n
            completees += 1
        for c in v.get('reecritures', []):
            f = par_titre.get(plat(c.get('titre_fiche', '')))
            note = (c.get('note_revision') or '').strip()
            champs = c.get('champs') or {}
            if not f or not note or not champs or any(k not in ('en_clair', 'cle', 'en_pratique', 'resume', 'limites', 'pourquoi', 'verdict') for k in champs) or champs.get('verdict', f['verdict']) not in VERDICTS:
                pb.append('%s : réécriture écartée « %s »' % (nom, c.get('titre_fiche')))
                continue
            f.update(champs)
            if 'en_clair' in champs or 'cle' in champs:
                # un « en_clair » réécrit doit venir avec sa phrase de conclusion « cle »
                f['cle'] = conclusion({'titre': f['titre'], 'en_clair': f['en_clair'], 'cle': champs.get('cle')}, nom, pb)
            f.setdefault('revisions', []).append({'date': jour, 'note': note})
            f['revise_le'] = jour
            reecrites += 1

    ecarts = []
    if '--sans-pubmed' not in sys.argv:
        cites = [(str(r['pmid']), r['citation'], t) for r, t in nouvelles_refs if r.get('pmid')]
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
            auteur = plat((a.get('sortfirstauthor') or '').split(' ')[0])
            annees = {(a.get('pubdate') or '')[:4], (a.get('epubdate') or '')[:4]} - {''}
            collectif = re.search(r'collaborat|group|investigators|consortium|committee|network', citation, flags=re.I)
            if (auteur not in plat(citation) and not collectif) or not any(y in citation for y in annees):
                ecarts.append('%s : PMID %s = %s %s, citation « %s »' % (titre, pmid, a.get('sortfirstauthor'), sorted(annees), citation))
        print('%d références PubMed nouvelles, %d PMID distincts, %d écarts' % (len(cites), len(ids), len(ecarts)))

    ordre_v = {v: i for i, v in enumerate(VERDICTS)}
    fiches.sort(key=lambda f: (MAILLONS.index(f['maillon']), ordre_v.get(f['verdict'], 9), plat(f['titre'])))
    d['pratiques'] = fiches
    d['edition'] = 3
    if dates:
        d['verifie_le'] = max([d.get('verifie_le', '')] + dates)
    for x in pb + ecarts:
        print('  !', x)
    for t, a, b, j in verdicts:
        print('  verdict : %s : %s → %s (%s)' % (t, a, b, j[:120]))
    print('%d fiches au total (%d nouvelles), %d fiches complétées, %d réécrites, %d références ajoutées, %d problèmes, %d écarts PubMed' % (
        len(fiches), ajoutees, completees, reecrites, refs_ajoutees, len(pb), len(ecarts)))
    for m in MAILLONS:
        print('  %-40s %d' % (m, sum(1 for f in fiches if f['maillon'] == m)))
    if not essai:
        with open(PUBLIE, 'w', encoding='utf-8', newline='\n') as h:
            json.dump(d, h, ensure_ascii=False, separators=(',', ':'))
        print('écrit :', PUBLIE)
    return 1 if ecarts else 0


if __name__ == '__main__':
    sys.exit(main())
