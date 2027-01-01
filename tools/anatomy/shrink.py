import os,re,json,gzip,struct,sys,numpy as np,trimesh,fast_simplification as fs
D='/root/anat/bp/assets/BodyParts3D_data/'
N={}
for l in open(D+'parts_list_e.txt',encoding='latin1'):
    a=l.rstrip().split('\t')
    if len(a)>1: N[a[0].strip()]=a[1].strip()
ALL=[(N.get(f[:-4],'?'),f[:-4]) for f in sorted(os.listdir(D+'stl')) if f.endswith('.stl')]
used=set(); cache={}
def mesh(i):
    if i not in cache:
        m=trimesh.load(D+'stl/'+i+'.stl',process=False); m.merge_vertices(); cache[i]=m
    return cache[i]
def pick(rx,no=None):
    r=re.compile(rx); n=re.compile(no) if no else None
    return [(a,i) for a,i in ALL if r.search(a) and not (n and n.search(a))]
def cluster(v,f,h):
    k=np.floor((v-v.min(0))/h).astype(np.int64); k=k[:,0]*4000003+k[:,1]*2003+k[:,2]
    u,inv,cnt=np.unique(k,return_inverse=True,return_counts=True); w=np.zeros((len(u),3)); np.add.at(w,inv,v); w/=cnt[:,None]
    g=inv[f]; g=g[(g[:,0]!=g[:,1])&(g[:,1]!=g[:,2])&(g[:,0]!=g[:,2])]
    _,i=np.unique(np.sort(g,1),axis=0,return_index=True); return w.astype(np.float32),g[i].astype(np.int32)
def small(v,f,want):
    import pymeshlab as ml
    ms=ml.MeshSet(); ms.add_mesh(ml.Mesh(v.astype(float),f)); ms.meshing_remove_duplicate_vertices(); ms.meshing_remove_duplicate_faces(); ms.meshing_remove_null_faces()
    ms.meshing_decimation_quadric_edge_collapse(targetfacenum=int(want),preservetopology=False,preserveboundary=True,boundaryweight=3,qualitythr=0.3,optimalplacement=True,autoclean=True)
    m=ms.current_mesh(); v1,f1=m.vertex_matrix().astype(np.float32),m.face_matrix().astype(np.int32)
    if len(f1)>want*1.3:
        d=float(np.ptp(v,0).max()); lo,hi=d/400,d/6
        for _ in range(14):
            h=(lo*hi)**.5; a,b=cluster(v,f,h)
            if len(b)>want: lo=h
            else: hi=h
        v1,f1=cluster(v,f,hi)
    return v1,f1
def build(rx,tris,no=None):
    L=pick(rx,no); assert L,rx
    for a,i in L: used.add(i)
    V=[];F=[];o=0
    total=sum(len(mesh(i).faces) for _,i in L)
    for a,i in L:
        m=mesh(i); want=max(24,int(tris*len(m.faces)/total)); v,f=m.vertices.astype(np.float32),m.faces.astype(np.int32)
        if len(f)>want:
            v,f=small(v,f,want)
        V.append(v);F.append(f+o);o+=len(v)
    return np.vstack(V),np.vstack(F)
def write(name,items,box=None):
    """header: JSON length, JSON, then for each item int16 xyz (delta coded) and indices (delta coded, 16 or 32 bit)"""
    M=[(n,*build(rx,t,no)) for n,rx,t,no in items]
    lo=np.min([v.min(0) for _,v,f in M],0); hi=np.max([v.max(0) for _,v,f in M],0); c=(lo+hi)/2; s=float((hi-lo).max()/2)
    H=[];B=b''
    for n,v,f in M:
        # order vertices by first use, so that deltas are small
        u,first=np.unique(f.ravel(),return_index=True); order=u[np.argsort(first)]; back=np.full(len(v),-1); back[order]=np.arange(len(order)); v=v[order]; f=back[f]
        q=np.round((v-c)/s*32000).astype(np.int32); d=np.diff(q,axis=0,prepend=np.zeros((1,3),int)); d=((d+32768)%65536-32768).astype('<i2')
        k=f.ravel().astype(np.int64); e=np.diff(k,prepend=0); wide=len(v)>32000
        b=d.T.tobytes()+(e.astype('<i4') if wide else e.astype('<i2')).tobytes()
        H.append([n,len(v),len(f),int(wide)]); B+=b
    h=json.dumps({'items':H,'mm':s}).encode(); h+=b' '*((4-len(h)%4)%4)
    z=gzip.compress(struct.pack('<I',len(h))+h+B,9); open(f'/root/anat/out/{name}.bin','wb').write(z)
    print(name,'tris',sum(x[2] for x in H),'KB',len(z)//1000,[(x[0],x[2]) for x in H])
S='(left|right|) ?'
BR=[('Frontal lobe','(superior frontal|middle frontal|orbital gyri)',None,),('Movement strip','precentral gyrus'),('Touch strip','postcentral gyrus'),('Parietal lobe','(superior parietal|supramarginal|angular gyrus)'),('Temporal lobe','(superior temporal|middle temporal|inferior temporal|fusiform)'),('Occipital lobe','occipital lobe'),('Cingulate gyrus','cingulate'),('Insula','(insula$|short gyrus)'),('Hippocampus','(hippocampus|parahippocampal|fornix of|commissure of fornix)'),('Amygdala','amygdala'),('Thalamus','(thalamus$|geniculate)','hypo'),('Basal ganglia','(caudate|putamen|globus)'),('Corpus callosum','corpus callosum'),('Ventricles','(ventricle$|aqueduct|choroid plexus|interventricular foramen)','right ventricle|left ventricle$.*heart|muscle'),('Hypothalamus and pituitary','(hypothalamus|pituitary|mammillary|tuber cinereum)'),('Optic nerves','(optic (nerve|tract|chiasm))'),('Cerebellum','^cerebellum'),('Brain stem','(^pons|medulla oblongata|midbrain|colliculus$|peduncle)')]
def fr(L,t): 
    w=dict(t); return [(x[0],x[1],w.get(x[0],w['*']),x[2] if len(x)>2 else None) for x in L]
if __name__=='__main__':
    for n,rx,*no in BR: print(n,[a for a,i in pick(rx,no[0] if no else None)])
    write('brain',fr(BR,{'*':3000,'Frontal lobe':26000,'Movement strip':11000,'Touch strip':11000,'Parietal lobe':20000,'Temporal lobe':24000,'Occipital lobe':18000,'Cerebellum':20000,'Brain stem':7000,'Cingulate gyrus':8000}))
