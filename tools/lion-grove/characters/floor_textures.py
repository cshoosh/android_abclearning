"""Create seamless material detail for the habitat floors."""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

root=Path(__file__).resolve().parents[1]/'src/art'
size=512
y,x=np.indices((size,size))*2*np.pi/size
rng=np.random.default_rng(4903)
def noise(sigma):
    v=gaussian_filter(rng.normal(size=(size,size)),sigma,mode='wrap')
    return v/v.std()
for name in ['whale','yak','alligator']:
    if name=='whale':
        phase=2*x+.9*np.sin(2*y+x)+.33*np.sin(4*y-x)
        waves=np.sin(phase)+.83*np.cos(2*y+.49*np.cos(2*x+y))
        caustic=np.exp(-8*abs(waves-.44))
        base=204+37*caustic+5*np.sin(8*x+np.sin(2*y))+4*noise(.45)+3*noise(13)
    elif name=='yak':
        base=208+11*noise(.7)+6*noise(2)+6*noise(10)
        grass=np.cos(34*x+np.sin(4*y)*3+6*y)*np.cos(29*y+.5*np.sin(4*x))
        base+=10*grass
    else:
        ripple=10*y+2*np.sin(2*x+y)+.33*np.cos(3*x-2*y)
        base=202+20*np.maximum(0,np.cos(ripple))**12+4*noise(6)+3*np.sin(5*x+3*y)
    Image.fromarray(np.uint8(np.clip(base,0,255))).convert('RGB').save(root/(name+'-floor.jpg'),quality=90)
