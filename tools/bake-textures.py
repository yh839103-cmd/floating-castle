# 產生 assets/tex 的原創程式貼圖（可重複拼接的反照率、法線與遮罩）。用法：python3 bake-textures.py <輸出資料夾>
import numpy as np,sys,math
from PIL import Image,ImageDraw,ImageFilter
from scipy import ndimage as nd
O=sys.argv[1]+'/';N=1024;rs=np.random.RandomState(7)
def noise(n,f):
    g=rs.rand(f,f);x=np.arange(n)*f/n;i=x.astype(int);t=x-i;t=t*t*(3-2*t);j=(i+1)%f
    a=g[np.ix_(i,i)]*(1-t)+g[np.ix_(i,j)]*t;b=g[np.ix_(j,i)]*(1-t)+g[np.ix_(j,j)]*t
    return a*(1-t[:,None])+b*t[:,None]
def fbm(n,f,o=6,g=.5):
    s=0;a=1;w=0
    for k in range(o):
        if f>n//2:break
        s=s+a*noise(n,f);w+=a;a*=g;f*=2
    return s/w
def norm(x):return (x-x.min())/(x.max()-x.min())
def worley(n,f,jit=.9):
    P=(np.stack(np.meshgrid(np.arange(f),np.arange(f)),-1)+.5+(rs.rand(f,f,2)-.5)*jit).reshape(-1,2)*n/f
    A=np.concatenate([P+[a*n,b*n] for a in(-1,0,1) for b in(-1,0,1)]);from scipy.spatial import cKDTree
    yy,xx=np.mgrid[:n,:n];d,i=cKDTree(A).query(np.stack([xx,yy],-1).reshape(-1,2),k=2)
    return d[:,0].reshape(n,n)*f/n,d[:,1].reshape(n,n)*f/n,(i[:,0]%len(P)).reshape(n,n)
def nrm(h,s,wrap=True):
    m='wrap' if wrap else 'nearest';dx=nd.sobel(h,1,mode=m)/8*s;dy=nd.sobel(h,0,mode=m)/8*s;l=np.sqrt(dx*dx+dy*dy+1)
    return np.stack([-dx/l,-dy/l,1/l],-1)*.5+.5
def save(n,a,q=88):Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).save(O+n+'.webp',quality=q,method=5);print(n)
def ramp(t,cs):
    t=np.clip(t,0,1)*(len(cs)-1);i=np.minimum(t.astype(int),len(cs)-2);f=(t-i)[...,None];c=np.array(cs)/255.;return c[i]*(1-f)+c[i+1]*f
warp=lambda a,k,f=4:nd.map_coordinates(a,[(np.mgrid[:a.shape[0],:a.shape[0]][0]+(fbm(a.shape[0],f)-.5)*k),(np.mgrid[:a.shape[0],:a.shape[0]][1]+(fbm(a.shape[0],f)-.5)*k)],order=1,mode='wrap')
# 岩壁
r=0
for f,a in((4,1),(8,.55),(16,.3),(32,.17),(64,.1)):r=r+a*(1-np.abs(noise(N,f)*2-1))**2
d1,d2,ci=worley(N,7);cr=np.clip((d2-d1)*7,0,1);cell=rs.rand(49)[ci]
h=norm(warp(norm(r)*1.0+cell*.3+cr*.07,110)+.1*fbm(N,64,4));
save('rock',ramp(norm(h*.8+.35*fbm(N,6)),[(52,48,50),(96,88,84),(134,124,114),(172,160,142)])*(.78+.3*fbm(N,128,3))[...,None]);save('rock_n',nrm(h,26),92)
# 草地
g=fbm(N,8);b=nd.gaussian_filter(rs.rand(N,N),(3.2,.7),mode='wrap');b2=nd.gaussian_filter(rs.rand(N,N),(.7,3.0),mode='wrap');s=norm(np.where(noise(N,32)>.5,b,b2))
save('grass',ramp(norm(s*.75+g*.7),[(38,56,22),(66,92,34),(98,126,48),(142,158,74)]));save('grass_n',nrm(s*.5+g*.5,14),90)
# 泥土碎石
d1,d2,ci=worley(N,22);dd1,dd2,cj=worley(N,48);v=rs.rand(48*48)
st=np.clip(1-d1*(1.5+1.6*v[ci]),0,1)**.6*(v[ci]>.45);sm=np.clip(1-dd1*2,0,1)**.6*(v[cj]>.6)*.45;h=np.maximum(st,sm);dt=fbm(N,8)
c=ramp(norm(dt+.4*fbm(N,90,3)),[(92,70,48),(134,106,74),(168,138,98)]);sc=ramp(v[ci]*.7+.3*fbm(N,40),[(112,104,94),(160,150,134),(196,184,162)])
k=np.clip(h*4,0,1)[...,None];save('dirt',c*(1-k)*(1-.35*nd.gaussian_filter(k[...,0],5,mode='wrap')[...,None])+sc*k);save('dirt_n',nrm(h+dt*.3,12),90)
# 石磚（柱子、橋、牆）
H=np.zeros((N,N));T=np.zeros((N,N));rows=6;rh=N/rows
yy,xx=np.mgrid[:N,:N];w1=(fbm(N,16)-.5)*18;w2=(fbm(N,16)-.5)*18
for q in range(rows):
    y0=q*rh;cuts=np.sort((np.arange(4)+rs.rand(4)*.5+q*.5)/4*N)%N;cuts=np.sort(cuts)
    m=((yy+w1)%N>=y0)&((yy+w1)%N<y0+rh);x=(xx+w2)%N;i=np.searchsorted(cuts,x)%4;lo=cuts[i-1];hi=cuts[i]
    dx=np.minimum((x-lo)%N,(hi-x)%N);dy=np.minimum((yy+w1)%N-y0,y0+rh-(yy+w1)%N);e=np.clip(np.minimum(dx,dy)/13,0,1);tn=rs.rand(4)[i]
    H=np.where(m,1-(1-e)**2,H);T=np.where(m,tn,T)
f1=fbm(N,10);chip=np.clip((fbm(N,24)-.6)*5,0,1);h=H*.8+T*.12+f1*.25-chip*.25*H
c=ramp(norm(T*.5+f1*.8+.4*fbm(N,100,3)),[(98,92,86),(140,132,120),(176,167,150),(198,188,168)])*(.35+.65*H)[...,None]
save('stone',c);save('stone_n',nrm(h,18),92)
# 通用雜訊：R 雲狀、G 細節、B 胞狀、A 不用
d1,d2,_=worley(512,10);save('noise',np.stack([norm(fbm(512,4,7)),norm(fbm(512,24,5)),np.clip(1-d1,0,1)],-1),95)
# 祭壇：同心石板＋雕紋；遮罩 R=符文發光 G=裂縫發光 B=苔
M=2048;yy,xx=np.mgrid[:M,:M];x=(xx-M/2+.5)/(M/2);y=(yy-M/2+.5)/(M/2);r=np.hypot(x,y);a=(np.arctan2(y,x)/(2*np.pi))%1
nz=lambda f,o=6:fbm(M,f,o)
rw=r+(nz(24)-.5)*.007;aw=a+(nz(24)-.5)*.0012/np.maximum(r,.08)
R=[0,.13,.24,.36,.40,.54,.68,.82,.86,1.01];C=[1,8,14,48,20,26,32,72,40]
H=np.zeros((M,M));T=np.zeros((M,M))
for i in range(9):
    m=(rw>=R[i])&(rw<R[i+1]);n=C[i];u=(aw*n+i*.37)%1;dr=np.minimum(rw-R[i],R[i+1]-rw);da=np.minimum(u,1-u)/n*6.283*r if n>1 else 9
    e=np.clip(np.minimum(dr,da)/.0065,0,1);H=np.where(m,1-(1-e)**2,H);T=np.where(m,rs.rand(n)[(np.floor(aw*n+i*.37)%n).astype(int)],T)
im=Image.new('L',(M,M),0);D=ImageDraw.Draw(im);c0=M/2;P=lambda an,rr:(c0+math.cos(an)*rr*c0,c0+math.sin(an)*rr*c0)
def ringl(rr,w):D.ellipse([c0-rr*c0]*2+[c0+rr*c0]*2,outline=255,width=w)
for rr,w in((.36,6),(.40,6),(.82,7),(.86,7),(.115,6)):ringl(rr,w)
# 中央：角與雙耳的紋章、六芒星、外圈符文
for k in range(2):D.line([P(-math.pi/2+k*math.pi/3+j*2*math.pi/3,.355) for j in range(4)],fill=255,width=8,joint='curve')
D.line([P(math.pi*.5,.05),P(-math.pi*.5,.1)],fill=255,width=10)
for s in(-1,1):D.line([(c0+s*14,c0+20),(c0+s*62,c0-60),(c0+s*40,c0-100),(c0+s*10,c0-10)],fill=255,width=8,joint='curve')
for k in range(12):
    an=k/12*2*math.pi;D.line([P(an,.41),P(an,.52)],fill=255,width=6);D.polygon([P(an-.03,.6),P(an,.565),P(an+.03,.6),P(an,.66)],outline=255,width=6);D.line([P(an+.26,.70),P(an+.26,.80)],fill=255,width=5)
gl=[[(0,0),(0,1)],[(0,0),(1,.5),(0,1)],[(1,0),(0,.4),(1,1)],[(0,1),(.5,0),(1,1)],[(0,0),(1,0),(1,1)],[(.5,0),(.5,1)],[(0,.5),(1,.5)],[(0,0),(1,1)],[(1,0),(0,1)]]
for k in range(60):
    an=k/60*2*math.pi
    for q in rs.choice(9,2,False):D.line([P(an+(px-.5)*.052,.829+py*.022) for px,py in gl[q]],fill=255,width=4)
run=np.asarray(im.filter(ImageFilter.GaussianBlur(1.6)))/255.
br=np.clip(1.25-nz(10)*1.1,0,1);runm=run*np.clip(br*1.5,0,1)
im=Image.new('L',(M,M),0);D=ImageDraw.Draw(im)
def crack(p,an,l,w):
    for _ in range(int(l)):
        q=(p[0]+math.cos(an)*24,p[1]+math.sin(an)*24);D.line([p,q],fill=255,width=max(2,int(w)));p=q;an+=rs.randn()*.36;w*=.965
        if rs.rand()<.07 and w>3:crack(p,an+rs.choice([-1,1])*(.5+rs.rand()*.6),l*.45,w*.7)
for k in range(7):crack(P(k*.9+rs.rand()*.3,.10),k*.9+rs.randn()*.15,38,13)
crk=np.asarray(im.filter(ImageFilter.GaussianBlur(1.3)))/255.;crg=np.asarray(im.filter(ImageFilter.GaussianBlur(5)))/255.
f1=nz(12);f2=nz(140,3);moss=np.clip((nz(9)+.35*(1-H)+.28*np.clip(r-.55,0,1)-.62)*5,0,1)*(.6+.4*nz(80,3))
h=H*.7+T*.12+f1*.18+f2*.06-run*.3-crk*.5
c=ramp(norm(T*.55+f1*.8+f2*.35),[(92,88,86),(134,127,118),(170,161,146),(196,187,168)])*(.32+.68*H)[...,None]*(1-.45*run-.45*crk).clip(0,1)[...,None]
c=c*(1-moss[...,None]*.85)+ramp(nz(120,3),[(44,58,24),(92,110,46)])*moss[...,None]*.85
save('arena',c,90);save('arena_n',nrm(h,24,False),92);save('arena_m',np.stack([runm,np.clip(crk+crg*.25,0,1),moss],-1),92)
# 葉叢（含透明）
L=512*2;im=Image.new('RGBA',(L,L),(70,92,34,0));D=ImageDraw.Draw(im)
pts=[]
for i in range(230):
    rr=math.sqrt(rs.rand())*.40*L;an=rs.rand()*6.283;pts.append((rr,an))
pts.sort(key=lambda t:-t[0])
for i,(rr,an) in enumerate(pts):
    x=L/2+math.cos(an)*rr;y=L/2+math.sin(an)*rr;dr=an+rs.randn()*.7;l=(.075+rs.rand()*.05)*L;w=l*.36;sh=.55+.45*(i/230)+rs.randn()*.08
    c=(int(118*sh+rs.rand()*22),int(150*sh+rs.rand()*18),int(56*sh));po=[]
    for t in np.linspace(0,1,9):po.append((t*l,math.sin(t*math.pi)**.8*w*.5))
    po+=[(a,-b) for a,b in po[::-1]];q=[(x+math.cos(dr)*a-math.sin(dr)*b,y+math.sin(dr)*a+math.cos(dr)*b) for a,b in po];D.polygon(q,fill=c+(255,))
    D.line([(x,y),(x+math.cos(dr)*l*.9,y+math.sin(dr)*l*.9)],fill=tuple(int(v*1.25) for v in c)+(255,),width=3)
im=im.resize((512,512),Image.LANCZOS);A=np.asarray(im).astype(float);al=A[...,3:]/255;rgb=np.where(al>.02,A[...,:3],np.array([92,118,44]));Image.fromarray(np.concatenate([rgb,A[...,3:]],-1).astype(np.uint8)).save(O+'leaf.webp',quality=90,method=5,exact=True)
