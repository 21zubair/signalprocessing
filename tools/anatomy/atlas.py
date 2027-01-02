"""The brain for the atlas: every structure by itself, left and right apart. Needs the STL files of BodyParts3D (see shrink.py)."""
import sys; sys.path.insert(0, '/root/signalprocessing/tools/anatomy')
import shrink as s, numpy as np
P = lambda n, l, r, t: [(n + '|L', l, t, None), (n + '|R', r, t, None)]
def two(n, x, t): return P(n, f'^left {x}$', f'^right {x}$', t)
A = (two('Superior frontal gyrus', 'superior frontal gyrus', 9000) + two('Middle frontal gyrus', 'middle frontal gyrus', 8000)
  # called accessory short gyrus in the source, but place and size are those of the inferior frontal gyrus
  + two('Inferior frontal gyrus', 'accessory short gyrus', 6000) + [('Orbital gyri', '^orbital gyri straight gyrus$', 7000, None)]
  + two('Precentral gyrus', 'precentral gyrus', 6000) + two('Postcentral gyrus', 'postcentral gyrus', 6000)
  + two('Superior parietal lobule and precuneus', 'superior parietal lobule precuneus', 6500) + two('Supramarginal gyrus', 'supramarginal gyrus', 3500) + two('Angular gyrus', 'angular gyrus', 3500)
  + P('Superior temporal gyrus', 'part of left superior temporal gyrus', 'part of right superior temporal gyrus', 6000) + two('Middle temporal gyrus', 'middle temporal gyrus', 5000) + two('Inferior temporal gyrus', 'inferior temporal gyrus', 4500)
  + two('Fusiform gyrus', 'fusiform gyrus', 3500) + two('Parahippocampal gyrus', 'parahippocampal gyrus', 2500) + two('Occipital lobe', 'occipital lobe', 7000) + two('Cingulate gyrus', 'cingulate gyrus', 4500) + two('Insula', 'insula', 2500)
  + two('Hippocampus', 'hippocampus', 2200) + two('Amygdala', 'amygdala', 700) + two('Caudate nucleus', 'caudate nucleus', 2000) + two('Putamen', 'putamen', 1500) + two('Globus pallidus', 'globus pallidus', 900) + two('Thalamus', 'thalamus', 1600)
  + two('Lateral geniculate body', 'lateral geniculate body', 300) + two('Medial geniculate body', 'medial geniculate body', 200)
  + [('Hypothalamus', '^(hypothalamus, nsn|tuber cinereum)$', 2400, None), ('Mammillary bodies', '^mammillary body$', 600, None), ('Pituitary gland', '^pituitary gland$', 1200, None), ('Pineal body', '^pineal body$', 500, None), ('Habenula', '^habenula$', 380, None)]
  + [('White matter', '^white matter structure of cerebral hemisphere$', 34000, None), ('Corpus callosum', '^corpus callosum$', 7000, None), ('Fornix', '(^left fornix|^right fornix|^commissure of fornix)', 4500, None), ('Anterior commissure', '^anterior commissure$', 700, None), ('Septum pellucidum', '^septum pellucidum$', 1500, None), ('Optic chiasm and tracts', '(optic chiasm|optic tract$)', 2400, None), ('Optic nerves', 'optic nerve$', 1600, None)]
  + two('Lateral ventricles', 'lateral ventricle', 4500) + [('Third ventricle', '^third ventricle$', 1400, None), ('Cerebral aqueduct', '^cerebral aqueduct$', 500, None), ('Fourth ventricle', '^fourth ventricle$', 1800, None), ('Choroid plexus', '^choroid plexus of (left|right)', 3000, None)]
  + [('Midbrain', '^(midbrain, nsn|peduncle of midbrain)$', 4500, None), ('Superior colliculi', '^(left|right) superior colliculus$', 400, None), ('Inferior colliculi', '^(left|right) inferior colliculus$', 500, None), ('Pons', '^pons$', 4500, None), ('Medulla oblongata', '^medulla oblongata$', 4000, None), ('Cerebellum', '^cerebellum$', 26000, None)])
for n, rx, t, no in A: assert s.pick(rx), n
s.write('brainatlas', A)
s.write('auricle', [('Auricle', '^ear$', 9000, None)])
