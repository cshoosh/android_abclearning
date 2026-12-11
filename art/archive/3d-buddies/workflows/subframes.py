import bpy,bmesh,sys,numpy as np
from mathutils.bvhtree import BVHTree
n=sys.argv[-1];s=bpy.context.scene;o=next(o for o in s.objects if o.type=='MESH');m=o.data
bm=bmesh.new();bm.from_mesh(m);assert not any(not e.is_manifold for e in bm.edges);bm.free()
mi=next(i for i,x in enumerate(m.materials) if x.name=='Furry foreleg');faces=[list(p.vertices) for p in m.polygons if p.material_index==mi];ids=np.unique([i for f in faces for i in f]);mapping={a:i for i,a in enumerate(ids)};ff=[[mapping[a] for a in f] for f in faces];sets=[set(f) for f in ff]
def coordinates(f):
 s.frame_set(int(f),subframe=float(f)-int(f));ob=o.evaluated_get(bpy.context.evaluated_depsgraph_get());a=np.empty(len(ob.data.vertices)*3,dtype='f');ob.data.vertices.foreach_get('co',a);return a.reshape(-1,3)
a=coordinates(49);body=np.array([any(o.vertex_groups[g.group].name=='Body' and g.weight>.99999 for g in v.groups) for v in m.vertices]);body[ids]=False
peak=0;worst=0
for f in np.arange(49,64.01,.25):
 b=coordinates(f);assert np.isfinite(b).all();assert np.max(abs(a[body]-b[body]))<1e-5
 v=b[ids];tree=BVHTree.FromPolygons(v.tolist(),ff);pairs=[(i,j) for i,j in tree.overlap(tree) if i<j and not sets[i]&sets[j]];worst=max(worst,len(pairs))
 peak=max(peak,float((b-a)[ids,2].max()))
 print(n,f,'self intersections',len(pairs))
assert worst==0, worst
assert peak>.5 and np.max(abs(coordinates(64)-a))<1e-5
print(n,'closed surfaces, no foreleg intersections, body stable, loop exact, vertical paw travel',peak)
