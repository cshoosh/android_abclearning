"""Register a reconstructed ComfyUI mesh to the app animal portrait for texture projection."""
import json
import sys
from pathlib import Path
import cv2
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt
from scipy.spatial import cKDTree

work, name = Path(sys.argv[1]), sys.argv[2]
im = Image.open(work / (name + '.png')).convert('RGBA')
pixels = np.array(im)
mask = pixels[:, :, 3] > 96
# Extend the coat color to the edges so silhouette mismatches do not introduce a white outline.
nearest = distance_transform_edt(~mask, return_distances=False, return_indices=True)
Image.fromarray(pixels[nearest[0], nearest[1], :3]).save(work / (name + '-coat.jpg'), quality=94)
width, height = im.size
target = cv2.resize(mask.astype('uint8'), (100,100), interpolation=cv2.INTER_NEAREST).astype(bool)
verts = np.load(work / (name + '-verts.npy'))
sample = verts[::max(1,len(verts)//26000)]
def project(yaw,pitch):
    a,b=np.radians([yaw,pitch])
    right=np.array([np.cos(a),np.sin(a),0])
    toward=np.array([np.sin(a)*np.cos(b),-np.cos(a)*np.cos(b),np.sin(b)])
    up=np.cross(toward,right)
    frame=np.stack([right,toward,up])
    p=sample@frame.T
    x,z=p[:,0],p[:,2]
    u=np.clip(np.rint((x-x.min())/np.ptp(x)*99).astype(int),0,99)
    v=np.clip(np.rint((z.max()-z)/np.ptp(z)*99).astype(int),0,99)
    pix=np.zeros((100,100),np.uint8);pix[v,u]=1
    pix=cv2.morphologyEx(pix,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)).astype(bool)
    score=(target&pix).sum()/(target|pix).sum()-.10*abs(np.log((np.ptp(x)/np.ptp(z))/(width/height)))
    return float(score),frame
best=(-5,0,0)
for step,yaws,pitches in [(10,range(-180,180,10),range(-20,35,7)),(1,None,None)]:
    for a in yaws or range(best[1]-9,best[1]+10):
        for b in pitches or range(best[2]-4,best[2]+5):
            score,_=project(a,b)
            if score>best[0]:best=(score,a,b)
frame=project(*best[1:])[1]
# Estimate the sagittal plane from bilateral symmetry of the face and torso.
p=sample@frame.T
body=sample[(p[:,0]<np.quantile(p[:,0],.79)) & (sample[:,2]>np.quantile(sample[:,2],.18))]
tree=cKDTree(body)
test=body[::max(1,len(body)//2200)]
best_sym=(1e3,None,None)
for a in np.arange(0,180,2):
    n=np.array([np.cos(np.radians(a)),np.sin(np.radians(a)),0]);v=body@n
    width_q=np.quantile(v,.97)-np.quantile(v,.03)
    for offset in np.median(v)+width_q*np.array([-.07,-.035,0,.035,.07]):
        reflected=test-2*np.outer(test@n-offset,n)
        err=np.quantile(tree.query(reflected)[0],.65)
        if err<best_sym[0]:best_sym=(err,n,offset)
_,side,offset=best_sym
if side@frame[1]<0:side=-side;offset=-offset
forward=np.cross(side,[0,0,1])
if forward@frame[0]>0:forward=-forward
# Positive longitudinal coordinate points toward the face at the left of the artwork.
out=dict(frame=frame.tolist(),side=side.tolist(),offset=float(offset),forward=forward.tolist(),score=best[0])
(work/(name+'-view.json')).write_text(json.dumps(out))
print(name,'portrait match',best,'forward',forward,'width axis',side,flush=True)
