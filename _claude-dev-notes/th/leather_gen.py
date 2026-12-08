import numpy as np
from scipy.spatial import cKDTree
from PIL import Image
rng=np.random.default_rng(11)
N=640
def blur_wrap(a,s):
    from scipy.ndimage import gaussian_filter
    return gaussian_filter(a,s,mode='wrap')
def worley(n,cells,seed):
    r=np.random.default_rng(seed)
    g=cells
    pts=r.uniform(0,1,(g*g,2))
    # wrap: replicate 3x3
    allp=np.concatenate([pts+[dx,dy] for dx in(-1,0,1) for dy in(-1,0,1)])
    tree=cKDTree(allp)
    xs=(np.arange(n)+.5)/n
    X,Y=np.meshgrid(xs,xs)
    wx=blur_wrap(r.normal(0,1,(n,n)),14);wy=blur_wrap(r.normal(0,1,(n,n)),14)
    wx=wx/np.abs(wx).max()*0.012;wy=wy/np.abs(wy).max()*0.012
    X=(X+wx)%1;Y=(Y+wy)%1
    d,_=tree.query(np.stack([X.ravel(),Y.ravel()],1),k=2)
    f1=d[:,0].reshape(n,n)*g;f2=d[:,1].reshape(n,n)*g
    return f1,f2
def blur_wrap(a,s):
    from scipy.ndimage import gaussian_filter
    return gaussian_filter(a,s,mode='wrap')
f1a,f2a=worley(N,30,3);f1b,f2b=worley(N,46,8)
f1=0.6*f1a+0.4*f1b*30/46;f2=0.6*f2a+0.4*f2b*30/46
edge=np.clip((f2-f1)/0.32,0,1)            # 0 in crevices, 1 on pebble
dome=np.clip(1-f1/0.78,0,1)               # pebble dome height
h=(0.55*edge+0.45*dome)
h=blur_wrap(h,1.1)
# micro grain
g=blur_wrap(rng.normal(0,1,(N,N)),0.7)*0.05
h=h+g
# lighting from top-left
gy,gx=np.gradient(h)
shade=0.5+(-gx*1.0-gy*1.0)*5.5
lum=0.78+0.13*(h-0.5)+0.17*(shade-0.5)
lum=np.clip(lum,0.18,1.0)
img=(lum*255).astype(np.uint8)
Image.fromarray(img,'L').save('pebble.jpg',quality=62,optimize=True)
Image.fromarray(img,'L').crop((0,0,320,320)).resize((960,960),Image.NEAREST).save('pebble_zoom.png')
import os;print(os.path.getsize('pebble.jpg'))
