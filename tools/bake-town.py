# 起始之鎮的原創高清貼圖：木紋、灰泥、屋瓦、石板路。用法：python3 bake-town.py <輸出資料夾>
import numpy as np,sys
from PIL import Image
from scipy import ndimage as nd
O=sys.argv[1]+'/';rs=np.random.RandomState(31)
G=lambda a,s:nd.gaussian_filter(a,s,mode='wrap')
def norm(x):return (x-x.min())/(x.max()-x.min())
def noise(n,fy,fx):
    g=rs.rand(fy,fx)
    def ax(f):
        x=np.arange(n)*f/n;i=x.astype(int);t=x-i;return i,(i+1)%f,t*t*(3-2*t)
    i,ii,ty=ax(fy);j,jj,tx=ax(fx);a=g[np.ix_(i,j)]*(1-tx)+g[np.ix_(i,jj)]*tx;b=g[np.ix_(ii,j)]*(1-tx)+g[np.ix_(ii,jj)]*tx;return a*(1-ty[:,None])+b*ty[:,None]
def fbm(n,fy,fx=None,o=6,g=.5):
    fx=fx or fy;s=0;a=1;w=0
    for k in range(o):
        if max(fx,fy)>n//2:break
        s=s+a*noise(n,fy,fx);w+=a;a*=g;fx*=2;fy*=2
    return s/w
def nrm(h,s,b=None):
    dx=nd.sobel(h,1,mode='wrap')/8*s;dy=nd.sobel(h,0,mode='wrap')/8*s;l=np.sqrt(dx*dx+dy*dy+1);return np.stack([-dx/l*.5+.5,-dy/l*.5+.5,(1/l*.5+.5) if b is None else b],-1)
def save(n,a,q=86):Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).save(O+n+'.webp',quality=q,method=5);print(n)
def ramp(t,cs):
    t=np.clip(t,0,1)*(len(cs)-1);i=np.minimum(t.astype(int),len(cs)-2);f=(t-i)[...,None];c=np.array(cs)/255.;return c[i]*(1-f)+c[i+1]*f
def wp(a,dy,dx):
    n=len(a);yy,xx=np.mgrid[:n,:n];return nd.map_coordinates(a,[yy+dy,xx+dx],order=1,mode='wrap')
N=1024;yy,xx=np.mgrid[:N,:N]
# 木紋：紋理沿 V 方向，幾個節疤把木紋推開
dx=(fbm(N,3,2,4)-.5)*120;kn=np.zeros((N,N))
for _ in range(7):
    cx,cy,r=rs.randint(N),rs.randint(N),rs.uniform(16,34);ex=(xx-cx+N/2)%N-N/2;ey=((yy-cy+N/2)%N-N/2)/2.6;d=np.hypot(ex,ey);dx+=np.sign(ex)*np.exp(-(d/r)**2/2.2)*r*1.1*-1;kn=np.maximum(kn,np.exp(-(d/(r*.42))**2))
ring=.5+.5*np.sin((xx+dx)/N*2*np.pi*17+fbm(N,2,8,3)*9);fine=norm(nd.gaussian_filter(rs.rand(N,N),(38,.8),mode='wrap'));fine2=norm(nd.gaussian_filter(rs.rand(N,N),(14,.6),mode='wrap'));fine=wp(fine,0,dx)
crack=np.clip((norm(wp(nd.gaussian_filter(rs.rand(N,N),(70,1.1),mode='wrap'),0,dx))-.74)*7,0,1)
h=ring**2*.35+fine*.6+fine2*.2-crack*.9-kn*.25
c=ramp(norm(ring*.32+fine*.75+fbm(N,2,5)*.5),[(96,68,46),(146,108,74),(186,146,106),(214,178,136)]);c*=(1-.62*crack-.5*kn)[...,None];save('wood',c);save('wood_n',nrm(h,7),90)
# 灰泥：抹刀痕、細裂縫、雨漬
tr=norm(nd.gaussian_filter(rs.rand(N,N),(5,22),mode='wrap')+.8*nd.gaussian_filter(rs.rand(N,N),(20,6),mode='wrap'));b=fbm(N,5);pit=np.clip((fbm(N,90,None,3)-.66)*7,0,1)
P=rs.rand(26,2)*N;A=np.concatenate([P+[a*N,q*N] for a in(-1,0,1) for q in(-1,0,1)])
from scipy.spatial import cKDTree
wx=(fbm(N,12)-.5)*70;wy=(fbm(N,12)-.5)*70;dd,_=cKDTree(A).query(np.stack([yy+wy,xx+wx],-1).reshape(-1,2),k=2);ck=np.clip(1-(dd[:,1]-dd[:,0]).reshape(N,N)/2.6,0,1)*np.clip((fbm(N,4)-.52)*9,0,1)
h=tr*.5+b*.5+fbm(N,40,None,4)*.35-pit*.2-ck*1.2;c=ramp(norm(b*.8+tr*.3+.25*fbm(N,120,None,3)),[(206,194,172),(230,222,204),(246,240,226)])*(1-.55*ck-.09*pit)[...,None]
st=np.clip((nd.gaussian_filter(rs.rand(N,N),(120,7),mode='wrap')-.5)*26,0,1)[...,None];c=c*(1-.13*st)+np.array([.55,.5,.42])*.05*st;save('plaster',c);save('plaster_n',nrm(h,9),90)
# 屋瓦：一張圖 8 片寬、4 排高，下緣圓弧、交錯排列
W,R=8,4;tw,rh=N/W,N/R;H=np.zeros((N,N));V=np.zeros((N,N));E=np.zeros((N,N))
for q in range(R):
    y=yy-q*rh;m=(y>=0)&(y<rh);x=(xx+(q%2)*tw/2)%N;i=(x//tw).astype(int);u=(x%tw)/tw*2-1;t=y/rh;edge=.80+.17*np.sqrt(np.clip(1-u*u,0,1));ins=t<edge
    bow=1-.35*u*u;hh=np.where(ins,(.35+.65*t)*bow,.06);gap=np.clip((1-np.abs(u))/.06,0,1);rv=rs.rand(W)[i]
    H=np.where(m,hh*(.3+.7*gap),H);V=np.where(m,np.where(ins,rv,rs.rand(W)[(i+1)%W]*.6),V);E=np.where(m,np.where(ins,np.clip((edge-t)/.05,0,1)*gap,.12),E)
f=fbm(N,9);c=ramp(norm(V*.7+f*.7+.3*fbm(N,70,None,3)),[(150,140,134),(196,188,180),(236,228,218)])*(.3+.7*E)[...,None];save('tile',c);save('tile_n',nrm(H+f*.12+.05*fbm(N,60),16),90)
# 石板路 2048：大小不一的石板，縫隙有土和青苔；法線圖 B 存高度給水窪用
N=2048;yy,xx=np.mgrid[:N,:N];C=20;cs=N/C;own=-np.ones((C,C),int);rc=[]
for y in range(C):
    for x in range(C):
        if own[y,x]>=0:continue
        for w,hh in [[(3,2),(2,2),(2,1)],[(2,2),(2,1),(1,2)],[(2,1),(1,1)],[(1,2),(1,1)],[(2,3),(2,2),(1,2)]][rs.randint(5)]+[(1,1)]:
            q=[((y+a)%C,(x+b)%C) for a in range(hh) for b in range(w)]
            if all(own[p]<0 for p in q):
                for p in q:own[p]=len(rc)
                rc.append((x,y,w,hh));break
w1=(fbm(N,14)-.5)*34;w2=(fbm(N,14)-.5)*34;X=(xx+w1)%N;Y=(yy+w2)%N;idx=own[(Y//cs).astype(int)%C,(X//cs).astype(int)%C];RC=np.array(rc,float)*cs
lx=(X-RC[idx,0])%N;ly=(Y-RC[idx,1])%N;ww=RC[idx,2];hh=RC[idx,3];ax=np.minimum(lx,ww-lx);ay=np.minimum(ly,hh-ly);rr=22.;d=np.where((ax<rr)&(ay<rr),rr-np.hypot(rr-np.minimum(ax,rr),rr-np.minimum(ay,rr)),np.minimum(ax,ay))
gapn=5+5*fbm(N,20);e=np.clip((d-gapn)/15,0,1);e=1-(1-e)**2.2;k=len(rc);tone=rs.rand(k)[idx];hue=rs.rand(k)[idx];tilt=((rs.rand(k)[idx]-.5)*lx/ww+(rs.rand(k)[idx]-.5)*ly/hh)
rough=fbm(N,26,None,7);chip=np.clip((fbm(N,40,None,5)-.62)*6,0,1);P=rs.rand(34,2)*N;A=np.concatenate([P+[a*N,q*N] for a in(-1,0,1) for q in(-1,0,1)]);wx=(fbm(N,20)-.5)*110;wy=(fbm(N,20)-.5)*110;dd,_=cKDTree(A).query(np.stack([yy+wy,xx+wx],-1).reshape(-1,2),k=2);ck=np.clip(1-(dd[:,1]-dd[:,0]).reshape(N,N)/3.2,0,1)*np.clip((fbm(N,5)-.5)*9,0,1)*(tone>.45)
h=e*(.62+.22*tone+.26*tilt)+rough*.2*e-chip*.12*e-ck*.25
base=ramp(norm(tone*.75+rough*.7+.3*fbm(N,160,None,3)),[(122,116,108),(158,151,140),(190,183,170),(214,207,194)]);warm=np.array([1.08,1.0,.88]);cool=np.array([.92,.98,1.07]);base*=(warm*(hue[...,None])+cool*(1-hue[...,None]))
base*=(1-.55*ck-.14*chip)[...,None];soil=ramp(fbm(N,60),[(58,48,36),(96,82,62)]);moss=ramp(fbm(N,120,None,4),[(52,70,26),(98,120,48)]);mk=np.clip((fbm(N,6)-.42)*6,0,1)[...,None];g=soil*(1-mk)+moss*mk;q=e[...,None];c=base*q+g*(1-q);mo=np.clip((fbm(N,9)-.6)*7,0,1)*(1-e*.6)*np.clip(1.2-d/60,0,1);c=c*(1-mo[...,None]*.6)+moss*mo[...,None]*.6;c*=(.72+.28*np.clip(d/26,0,1))[...,None]
save('cobble',c,84);save('cobble_n',nrm(h,24,norm(h)),88)
