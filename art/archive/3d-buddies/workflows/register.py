import cv2,numpy as np,json
from PIL import Image
from pathlib import Path
from scipy.ndimage import distance_transform_edt
src=Image.open('/Users/syed.shahnawaz/.codex-personal/generated_images/01a25ec5-e28b-7022-9b0e-08b0ce117917/exec-38aa3ae9-5516-4a88-bd6e-9ef55572bc49.png').convert('RGBA');W,H=src.size;assert W==2*H
for j,n in enumerate(['lion','rabbit']):
 panel=np.array(src.crop((j*H,0,(j+1)*H,H)));base=np.array(Image.open('/tmp/abc-mesh-fix/'+n+'/direct57.png').convert('RGBA'))
 size=448;res=cv2.resize(panel,(size,size),interpolation=cv2.INTER_AREA)
 mask=((base[:,:,3]>180)*255).astype('uint8');mask[140:,240:]=0
 sift=cv2.SIFT_create();a,da=sift.detectAndCompute(cv2.cvtColor(base[:,:,:3],cv2.COLOR_RGB2GRAY),mask);b,db=sift.detectAndCompute(cv2.cvtColor(res[:,:,:3],cv2.COLOR_RGB2GRAY),None)
 pairs=cv2.BFMatcher().knnMatch(da,db,k=2);good=[p for p,q in pairs if p.distance<.72*q.distance]
 A,inliers=cv2.estimateAffinePartial2D(np.float32([a[p.queryIdx].pt for p in good]),np.float32([b[p.trainIdx].pt for p in good]),method=cv2.RANSAC,ransacReprojThreshold=3)
 print(n,'registration',A.tolist(),int(inliers.sum()),'of',len(good));A*=H/448
 Path('/tmp/abc-mesh-fix',n,'texture-registration.json').write_text(json.dumps({'matrix':A.tolist(),'size':H}))
 iy,ix=distance_transform_edt(panel[:,:,3]<120,return_distances=False,return_indices=True);Image.fromarray(panel[iy,ix,:3]).save('/tmp/abc-mesh-fix/'+n+'/greeting-coat.png')
