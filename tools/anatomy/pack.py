from shrink import *
import shrink as pack
BR[0]=('Frontal lobe','(superior frontal|middle frontal|orbital gyri|accessory short gyrus)'); BR[7]=('Insula','insula$')
_b=pack.build
def near(rx,tris,no=None):      # the vessels of the lungs are cut a little outside the heart
    if rx not in ('pulmonary artery','pulmonary vein'): return _b(rx,tris,no)
    w=mesh('FMA7274').bounds; c=w.mean(0)+np.array([0,2,14]); h=(w[1]-w[0])/2*np.array([1.0,1.0,1.12]); v,f=_b(rx,60000,no); m=trimesh.Trimesh(v,f,process=False)
    for d in range(3):
        for s in (-1,1):
            n=np.zeros(3); n[d]=-s; o=c.copy(); o[d]+=s*h[d]; m=trimesh.intersections.slice_mesh_plane(m,n,o)
    k=sorted(m.split(only_watertight=False),key=lambda q:-q.area)[:2 if 'vein' in rx else 1]; m=trimesh.util.concatenate(k); v,f=np.asarray(m.vertices,np.float32),np.asarray(m.faces,np.int32)
    return small(v,f,tris) if len(f)>tris else (v,f)
pack.build=near
BR[13]=('Ventricles','(ventricle$|aqueduct|choroid plexus|interventricular foramen)','veins|muscle')
HE=[('Heart wall','^wall of heart'),('Aorta','(ascending aorta|arch of aorta)'),('Pulmonary artery','pulmonary artery'),('Pulmonary veins','pulmonary vein'),('Vena cava','(superior vena cava)'),('Coronary arteries','coronary artery'),('Heart veins','(cardiac vein|coronary sinus|posterior veins of left)'),('Valves','(mitral|tricuspid|pulmonary) valve'),('Papillary muscles','papillary muscle')]
hand=r'(scaphoid|lunate|triquetral|pisiform|^right trapezium|^right trapezoid|capitate|hamate)'
AR=[('Bones',r'(^right (humerus|radius|ulna|scaphoid|lunate|triquetral|pisiform|trapezium|trapezoid|capitate|hamate)$|(metacarpal|phalanx).*right)','toe|foot|metatarsal'),
('Biceps and brachialis',r'(right biceps brachii|right brachialis|right coracobrachialis)'),('Triceps',r'(right triceps brachii|right anconeus)'),
('Finger flexors',r'right (flexor (digitorum superficialis|digitorum profundus|pollicis longus|carpi radialis)|flexor carpi ulnaris|palmaris longus|pronator teres|pronator quadratus)|(of right flexor (carpi ulnaris|digitorum superficialis)|of right pronator teres)'),
('Finger extensors',r'right (extensor (digitorum|carpi radialis|digiti minimi|pollicis|indicis)|brachioradialis|supinator|abductor pollicis longus)|of right extensor carpi ulnaris','digitorum longus|digitorum brevis|hallucis'),
('Hand muscles',r'(right (abductor pollicis brevis|opponens pollicis)|right (flexor pollicis brevis|adductor pollicis)|(digiti minimi|digiti minimi brevis) of right hand|(lumbrical|interosse).*right hand)')]
V=r'(vertebra|^atlas$|^axis$|sacrum|coccyx)'
BO=[('Skull',r'(frontal bone|parietal bone|occipital bone|temporal bone|sphenoid|ethmoid|maxilla|mandible|zygomatic bone|nasal bone|lacrimal|palatine|vomer|nasal concha|tooth|incisor|canine|molar)','gum|gingiva|periodont'),
('Spine',V,'rotator|muscle'),('Ribs and breastbone',r'(\brib\b|sternum|manubrium|xiphoid|costal cartilage)'),
('Arms and shoulders',r'(clavicle|scapula$|humerus$|radius$|ulna$|scaphoid|lunate|triquetral|pisiform|(left|right) trapezi(um|oid)$|trapezoid$|capitate|hamate|metacarpal|phalanx)','toe|foot|metatarsal|hallu'),
('Hips and legs',r'(hip bone|femur$|patella$|tibia$|fibula$|talus$|calcaneus$|cuneiform bone|cuboid|navicular|metatarsal|phalanx.*toe|phalanx.*foot|sesamoid)'),
('Brain',r'(gyrus|gyri|insula$|lobule|occipital lobe|^cerebellum|^pons|medulla oblongata|midbrain)','stria|superior occipital'),('Eyes',r'(eyeball|optic nerve|optic chiasm)'),('Ears',r'^ear$'),
('Throat and windpipe',r'(thyroid cartilage|trachea|^bronchus|hyoid bone)'),('Lungs',r'(lobe of (left|right) lung|middle lobe of lung)'),('Diaphragm','^diaphragm'),
('Heart',r'^wall of heart'),('Arteries',r'(aorta|artery)','coronary|pulmonary'),('Veins',r'(vena cava|vein)','cardiac|pulmonary|ventricle'),('Lung vessels','pulmonary (artery|vein)'),
('Liver','^liver'),('Gallbladder','^gallbladder'),('Stomach','(^stomach|esophagus)'),('Pancreas','^pancrea'),('Spleen','^spleen'),('Small intestine','(duodenum|jejunum|ileum)'),('Large intestine','(^colon|appendix|^rectum|taenia)'),
('Kidneys',r'(left|right) kidney$'),('Ureters and bladder','(ureter$|urinary bladder)'),('Adrenal glands','adrenal gland'),('Thymus','thymus'),
('Face muscles',r'(orbicularis|frontalis|occipitalis|buccinator|masseter|temporalis|zygomaticus|risorius|mentalis|levator (labii|anguli)|depressor (anguli|labii)|nasalis|procerus|corrugator|platysma|pterygoid|epicranius|temporoparietalis)'),
('Neck and back muscles',r'(trapezius|sternocleidomastoid|splenius|latissimus|rhomboid|levator scapulae|longissimus|spinalis|semispinalis|scalenus|multifidus|hyoid$|digastric|quadratus lumborum|serratus posterior)','hyoid bone'),
('Chest and belly muscles',r'(pectoralis|serratus anterior|rectus abdominis|external oblique|internal oblique|transversus abdominis|linea alba|intercostal)'),
('Arm muscles',r'(deltoid|biceps brachii|triceps brachii|brachialis|brachioradialis|coracobrachialis|supraspinatus|infraspinatus|teres|subscapularis|anconeus|supinator|pronator|carpi|palmaris|extensor (digitorum$|pollicis|indicis|digiti)|flexor (digitorum (superficialis|profundus)|pollicis)|pollicis|of (left|right) hand$)','hallucis|phalanx|metacarpal|foot|retinaculum'),
('Leg muscles',r'(gluteus|femoris|vastus|sartorius|gracilis|adductor (longus|brevis|magnus|minimus)|semimembranosus|semitendinosus|gastrocnemius|soleus|tibialis|fibularis|peroneus|plantaris|popliteus|psoas|iliacus|pectineus|tensor fasciae|iliotibial|calcaneal tendon|hallucis|digitorum (longus|brevis)|piriformis|obturator|gemellus)','artery|vein'),
('Skin','^skin$')]
for G in (HE,AR,BO):
    for n,rx,*no in G:
        L=[a for a,i in pick(rx,no[0] if no else None)]; print(n,len(L),L[:4],'…',L[-2:])
import sys
if 'body' not in sys.argv: BO=[]
write('brain',fr(BR,{'*':3000,'Frontal lobe':26000,'Movement strip':11000,'Touch strip':11000,'Parietal lobe':20000,'Temporal lobe':24000,'Occipital lobe':18000,'Cerebellum':20000,'Brain stem':7000,'Cingulate gyrus':8000,'Insula':4000}))
write('heart',fr(HE,{'*':5000,'Heart wall':36000,'Aorta':7000,'Pulmonary artery':12000,'Pulmonary veins':10000,'Coronary arteries':12000,'Heart veins':9000,'Papillary muscles':4000}))
write('arm',fr(AR,{'*':12000,'Bones':22000,'Finger flexors':18000,'Finger extensors':18000,'Hand muscles':12000}))
if BO: write('body',fr(BO,{'*':2000,'Skull':9000,'Spine':12000,'Ribs and breastbone':9000,'Arms and shoulders':9000,'Hips and legs':10000,'Brain':12000,'Eyes':800,'Ears':900,'Lungs':7000,'Heart':3500,'Arteries':7000,'Veins':5000,'Lung vessels':4000,'Liver':3000,'Small intestine':9000,'Large intestine':6000,'Face muscles':7000,'Neck and back muscles':14000,'Chest and belly muscles':9000,'Arm muscles':16000,'Leg muscles':18000,'Skin':16000}))
MB=[('Left half','^left .*(gyrus|insula|lobule precuneus|occipital lobe)|part of left superior temporal'),('Right half','^right .*(gyrus|insula|lobule precuneus|occipital lobe)|part of right superior temporal|orbital gyri'),('Cerebellum','^cerebellum'),('Brain stem','(^pons|medulla oblongata|midbrain)')]
write('minibrain',fr(MB,{'*':1000,'Left half':5000,'Right half':5000})); write('miniheart',fr(HE[:6],{'*':900,'Heart wall':3000})); write('miniarm',fr([AR[0],('Muscles','|'.join(x[1] for x in AR[1:]),'hallucis|digitorum longus|digitorum brevis|metacarpal|phalanx')],{'*':4000}))
