#!/usr/bin/env python3
"""Contrôle indépendant des fichiers pratiques.<langue>.json et acteurs.<langue>.json.
Usage : python controler_traductions_fiches.py en [de it rm]"""
import json, os, re, sys
ICI = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(ICI, '..', 'sites', 'beemyblood.ch')
def nombres(s):
    s = re.sub(r'(?<=\d)[.,](?=\d)', '', s or '')                     # séparateur décimal
    s = re.sub(r'(?<=\d)[  ’\' ](?=\d{3}(?!\d))', '', s)     # séparateur de milliers
    return re.findall(r'\d+', s)
fr = json.load(open(os.path.join(SITE, 'referentiel', 'pratiques.json'), encoding='utf-8'))['pratiques']
ac = json.load(open(os.path.join(SITE, 'reseau', 'acteurs.json'), encoding='utf-8'))['acteurs']
for l in sys.argv[1:]:
    pb = []
    try:
        t = json.load(open(os.path.join(SITE, 'referentiel', 'pratiques.%s.json' % l), encoding='utf-8'))
        r = json.load(open(os.path.join(SITE, 'reseau', 'acteurs.%s.json' % l), encoding='utf-8'))
    except Exception as e:
        print(l, ': fichier absent ou illisible', e); continue
    F = t.get('fiches', {}); R = r.get('roles', {})
    ecarts = 0
    for p in fr:
        x = F.get(p['titre'])
        if not x: pb.append('fiche absente : ' + p['titre']); continue
        if len(x.get('en_pratique', [])) != len(p['en_pratique']): pb.append('gestes : ' + p['titre'])
        for c in ('titre', 'en_clair', 'pourquoi', 'resume', 'limites'):
            if not x.get(c): pb.append('vide %s : %s' % (c, p['titre']))
            elif sorted(nombres(x[c])) != sorted(nombres(p.get(c, ''))): ecarts += 1; pb.append('nombres %s : %s' % (c, p['titre']))
        for a, b in zip(x.get('en_pratique', []), p['en_pratique']):
            if sorted(nombres(a)) != sorted(nombres(b)): ecarts += 1; pb.append('nombres geste : ' + p['titre'])
    for a in ac:
        if not R.get(a['nom']): pb.append('rôle absent : ' + a['nom'])
        elif sorted(nombres(R[a['nom']])) != sorted(nombres(a['role'])): pb.append('nombres rôle : ' + a['nom'])
    mots = sum(len(' '.join([x.get('titre',''), x.get('en_clair',''), x.get('pourquoi',''), ' '.join(x.get('en_pratique', [])), x.get('resume',''), x.get('limites','')]).split()) for x in F.values())
    print('%s : %d fiches, %d rôles, %d mots, %d problèmes' % (l, len(F), len(R), mots, len(pb)))
    for x in pb[:12]: print('   !', x)
