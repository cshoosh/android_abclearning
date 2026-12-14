"""Project the mascot painting using silhouette registration and visible-surface depth."""
from pathlib import Path
import sys,json
import numpy as np
import cv2
from scipy.interpolate import RBFInterpolator
from scipy.ndimage import distance_transform_edt

d=Path(sys.argv[1]);k=sys.argv[2]
reg=json.loads((d/(k+'-view.json')).read_text())
frame=np.array(reg['frame']);p=np.load(d/(k+'-verts.npy'))@frame.T
N=256
lo=p.min(axis=0);span=np.ptp(p,axis=0)
uv=np.column_stack(((p[:,0]-lo[0])/span[0],1-(p[:,2]-lo[2])/span[2]))
ix,iy=np.clip(np.rint(uv*(N-1)).astype(int),0,N-1).T
depth=np.full((N,N),-10.);np.maximum.at(depth,(iy,ix),p[:,1])
depth=cv2.dilate(depth,np.ones((3,3),np.uint8))
nearest=distance_transform_edt(depth<-9,return_distances=False,return_indices=True)
depth=depth[nearest[0],nearest[1]]
anchors={
 'yak':((430,303),[
 (42,4,50,3),(165,22,210,31),(21,64,24,74),(167,85,198,112),
 (55,57,72,83),(118,65,145,99),(73,86,94,113),(80,102,100,136),
 (88,122,100,157),(107,24,121,32),(214,78,242,104),(283,95,303,110),
 (380,120,394,136),(115,267,111,283),(158,252,166,284),(288,288,269,275),(330,272,340,278)]),
 'alligator':((430,251),[
 (72,16,77,19),(91,27,79,33),(158,42,148,57),(156,28,151,35),
 (31,57,4,48),(62,46,43,54),(82,74,73,89),(133,82,123,96),
 (159,100,174,104),(97,111,96,116),(195,120,207,117),(277,129,267,132),
 (347,148,349,152),(332,76,357,75),(415,128,419,122),(389,194,397,184),
 (21,228,27,223),(159,239,153,242),(279,231,294,231)]),
 'whale':((430,275),[
 (65,49,44,64),(141,75,142,101),(29,84,16,87),(81,101,76,118),
 (127,103,130,124),(102,23,98,30),(196,144,180,152),
 (263,246,300,267),(13,260,13,242),(246,121,243,117),(308,9,275,8),(420,32,422,32)]),
}
ys,xs=np.indices((N,N));coords=np.stack([xs,ys],axis=-1)/(N-1);mapping=coords.copy()
if k in anchors:
    size,values=anchors[k];a=np.array(values,dtype=float).reshape(-1,2,2)/size
    edge=np.array([[0,0],[1,0],[0,1],[1,1],[.5,0],[1,.5],[.5,1],[0,.5]])
    orig=np.vstack((a[:,0],edge));dest=np.vstack((a[:,1],edge))
    offset=RBFInterpolator(orig,dest-orig,kernel='thin_plate_spline',smoothing=.0008)(coords.reshape(-1,2))
    mapping+=offset.reshape(N,N,2)
np.savez(d/(k+'-projection.npz'),mapping=mapping,depth=depth,lo=lo,span=span)
