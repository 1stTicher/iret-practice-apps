# Original drawing of a supply-vessel main deck, projected from simple 3D shapes.
import math
W,H=1000,1000
cam=(6.4,-15.0,16.5); look=(0.42,8.6,0.0); fov=50.5
def sub(a,b): return tuple(x-y for x,y in zip(a,b))
def dot(a,b): return sum(x*y for x,y in zip(a,b))
def cross(a,b): return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def norm(a):
    l=math.sqrt(dot(a,a)); return tuple(x/l for x in a)
f=norm(sub(look,cam)); r=norm(cross(f,(0,0,1))); u=cross(r,f)
s=(W/2)/math.tan(math.radians(fov/2))
def P(x,y,z):
    d=sub((x,y,z),cam); dz=dot(d,f)
    dz=max(dz,0.05)
    return (W/2+s*dot(d,r)/dz, H*0.50-s*dot(d,u)/dz)
out=[]
def poly(pts,fill,stroke='#4A3B35',sw=2,op=1,extra=''):
    p=' '.join(f'{a:.1f},{b:.1f}' for a,b in [P(*q) for q in pts])
    out.append(f'<polygon points="{p}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round" opacity="{op}" {extra}/>')
def line(pts,stroke,sw,extra=''):
    p=' '.join(f'{a:.1f},{b:.1f}' for a,b in [P(*q) for q in pts])
    out.append(f'<polyline points="{p}" fill="none" stroke="{stroke}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" {extra}/>')
def scale(x,y,z):   # pixels per metre at a point
    d=sub((x,y,z),cam); return s/dot(d,f)
def cyl(x,y,z0,z1,rad,fill,top,stroke='#4A3B35',n=20,sw=2):
    a=[P(x+rad*math.cos(t),y+rad*math.sin(t),z0) for t in [2*math.pi*i/n for i in range(n)]]
    b=[P(x+rad*math.cos(t),y+rad*math.sin(t),z1) for t in [2*math.pi*i/n for i in range(n)]]
    pts=a+b
    # hull of both rings
    pts=sorted(set((round(p[0],1),round(p[1],1)) for p in pts))
    def half(ps):
        h=[]
        for p in ps:
            while len(h)>=2 and (h[-1][0]-h[-2][0])*(p[1]-h[-2][1])-(h[-1][1]-h[-2][1])*(p[0]-h[-2][0])<=0: h.pop()
            h.append(p)
        return h
    lo=half(pts); up=half(pts[::-1]); hull=lo[:-1]+up[:-1]
    out.append(f'<polygon points="{" ".join(f"{a},{b}" for a,b in hull)}" fill="{fill}" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"/>')
    out.append(f'<polygon points="{" ".join(f"{p[0]:.1f},{p[1]:.1f}" for p in b)}" fill="{top}" stroke="{stroke}" stroke-width="{sw}"/>')
def box(x0,x1,y0,y1,z0,z1,front,side_l,top,stroke='#4A3B35',sw=2,left=True):
    # camera is aft and slightly to starboard: visible faces are aft (y0), top, and starboard (x1) or port (x0)
    if cam[0]>x1: poly([(x1,y0,z0),(x1,y1,z0),(x1,y1,z1),(x1,y0,z1)],side_l,stroke,sw)
    if cam[0]<x0: poly([(x0,y0,z0),(x0,y1,z0),(x0,y1,z1),(x0,y0,z1)],side_l,stroke,sw)
    poly([(x0,y1,z1),(x1,y1,z1),(x1,y0,z1),(x0,y0,z1)],top,stroke,sw)
    poly([(x0,y0,z0),(x1,y0,z0),(x1,y0,z1),(x0,y0,z1)],front,stroke,sw)
marks={}
def mark(n,x,y,z,dx=0,dy=0):
    a,b=P(x,y,z); marks[n]=(a+dx,b+dy,a,b)

HB=8.0; L=27.0; BH=2.3   # half beam, deck length, bulwark height
DECK='#D9A08B'; DECK2='#C98C77'; WALL='#EFE3D3'; WALL2='#DCCBB6'; STEEL='#B9AFA6'; GOLD='#C5A059'; WINE='#722F37'; ORANGE='#E07B39'; DARK='#4A3B35'
# sky and sea
out.append(f'<rect width="{W}" height="{H}" fill="#FFFAF0"/>')
hz=P(0,4000,0)[1]
out.append(f'<rect x="0" y="{hz:.0f}" width="{W}" height="{H-hz:.0f}" fill="#BFD3DA"/>')
for i,(x,y,w) in enumerate([(40,120,70),(170,240,60),(40,350,60),(250,70,60)]):
    out.append(f'<path d="M{x} {y} q{w/4} -10 {w/2} 0 t{w/2} 0" fill="none" stroke="#FFFAF0" stroke-width="4" stroke-linecap="round"/>')
# quay (jetty) on the starboard side
QX=9.7
poly([(QX,-6,-2.5),(QX,40,-2.5),(QX,40,0.9),(QX,-6,0.9)],'#A9A29B',DARK,3)
poly([(QX,-6,0.9),(QX+14,-6,0.9),(QX+14,40,0.9),(QX,40,0.9)],'#D5CEC5',DARK,3)
# deck
poly([(-HB,-6,0),(HB,-6,0),(HB,L,0),(-HB,L,0)],DECK,DARK,3)
for y in range(-3,27,3): line([(-HB,y,0),(HB,y,0)],DECK2,2)
# accommodation: the bulkhead at the forward end of the deck
poly([(-HB,L,0),(HB,L,0),(HB,L,8.2),(-HB,L,8.2)],WALL,DARK,3)
line([(-HB,L,4.1),(HB,L,4.1)],WALL2,4)
for x in (-5.6,-2.8,0.0,2.8,5.6):
    poly([(x-0.75,L,5.4),(x+0.75,L,5.4),(x+0.75,L,6.9),(x-0.75,L,6.9)],'#8FA9B3',DARK,2.5)
# watertight door
poly([(-3.1,L-.05,0.35),(-1.5,L-.05,0.35),(-1.5,L-.05,3.4),(-3.1,L-.05,3.4)],'#C9BBAA',DARK,3)
for z in (0.9,1.9,2.9):
    line([(-3.35,L-.1,z),(-2.95,L-.1,z)],DARK,4); line([(-1.65,L-.1,z),(-1.25,L-.1,z)],DARK,4)
a=P(-2.3,L-.1,1.9); out.append(f'<circle cx="{a[0]:.1f}" cy="{a[1]:.1f}" r="8" fill="none" stroke="{DARK}" stroke-width="3"/>')
# stairs with handrail on the bulkhead (starboard side)
sx0,sx1=2.2,6.6
for i in range(9):
    x=sx0+(sx1-sx0)*i/8.0; z=4.1*i/8.0
    line([(x,L-.3,z),(x,L-1.3,z)],DARK,4)
line([(sx0,L-1.3,0),(sx1,L-1.3,4.1)],DARK,5); line([(sx0,L-.3,0),(sx1,L-.3,4.1)],DARK,4)
for i in (0,2,4,6,8):
    x=sx0+(sx1-sx0)*i/8.0; z=4.1*i/8.0
    line([(x,L-1.3,z),(x,L-1.3,z+1.1)],WINE,4)
line([(sx0,L-1.3,1.1),(sx1,L-1.3,5.2)],WINE,7)
# starboard bulwark (far edge on the right)
poly([(HB,-6,0),(HB,L,0),(HB,L,BH),(HB,-6,BH)],WALL2,DARK,3)
line([(HB,-6,BH),(HB,L,BH)],GOLD,7)
# gangway from the deck to the jetty (drawn later)
# port bulwark
poly([(-HB,-6,0),(-HB,L,0),(-HB,L,BH),(-HB,-6,BH)],WALL,DARK,3)
for y in range(-4,27,2):
    poly([(-HB,y,BH),(-HB,y,0),(-HB+0.7,y,0)],WALL2,DARK,2)
line([(-HB,-6,BH),(-HB,L,BH)],GOLD,9)
# freeing ports: long openings at the foot of the bulwark
for y0 in (6.4,12.2,18.2):
    poly([(-HB,y0,0.02),(-HB,y0+1.9,0.02),(-HB,y0+1.9,0.62),(-HB,y0,0.62)],'#8DB1BD',DARK,3)
# water running to the freeing port
for dy in (0.35,0.95,1.55):
    a=P(-HB+2.6,6.4+dy,0.02); b=P(-HB+0.45,6.4+dy,0.02)
    out.append(f'<line x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{b[0]:.1f}" y2="{b[1]:.1f}" stroke="#5E93A6" stroke-width="5" stroke-linecap="round" marker-end="url(#ar)"/>')
# fairlead: oval opening in the bulwark, with the line through it
fy=1.3
pts=[P(-HB,fy+0.62*math.cos(t),1.15+0.42*math.sin(t)) for t in [2*math.pi*i/24 for i in range(24)]]
out.append(f'<polygon points="{" ".join(f"{p[0]:.1f},{p[1]:.1f}" for p in pts)}" fill="#8DB1BD" stroke="{DARK}" stroke-width="9"/>')
# scupper: round drain in the deck, near the bulwark
sc=(-HB+1.35,3.9)
pts=[P(sc[0]+0.34*math.cos(t),sc[1]+0.34*math.sin(t),0.01) for t in [2*math.pi*i/24 for i in range(24)]]
out.append(f'<polygon points="{" ".join(f"{p[0]:.1f},{p[1]:.1f}" for p in pts)}" fill="#4A3B35" stroke="#FFFAF0" stroke-width="5"/>')
# bitts on the port side with the line made fast
def rope(pts,sw=8):
    line(pts,DARK,sw+4); line(pts,'#F2E3BE',sw)
bx=-5.0
box(bx-1.3,bx+1.3,0.75,1.85,0,0.18,STEEL,STEEL,'#CFC6BD')
rope([(-HB,fy,1.15),(bx-0.75,1.3,0.75)],7)
for x in (bx-0.75,bx+0.75):
    cyl(x,1.3,0.18,1.45,0.32,STEEL,'#D8D0C8')
for z in (0.45,0.62,0.79):
    rope([(bx-1.08,1.02,z),(bx+1.08,1.02,z+0.05)],6)
# crash rail: heavy pipes on posts, inboard of the bulwark
cx=-HB+2.55
for y in (9.0,12.2,15.4,18.6,21.8,25.0):
    line([(cx,y,0),(cx,y,2.9)],DARK,scale(cx,y,1)*0.30+4); line([(cx,y,0),(cx,y,2.9)],ORANGE,scale(cx,y,1)*0.30)
for z in (1.55,2.75):
    a0=P(cx,8.8,z); a1=P(cx,25.4,z); w0=scale(cx,8.8,z)*0.17; w1=scale(cx,25.4,z)*0.17
    out.append(f'<polygon points="{a0[0]:.1f},{a0[1]-w0:.1f} {a1[0]:.1f},{a1[1]-w1:.1f} {a1[0]:.1f},{a1[1]+w1:.1f} {a0[0]:.1f},{a0[1]+w0:.1f}" fill="{ORANGE}" stroke="{DARK}" stroke-width="3" stroke-linejoin="round"/>')
# hatch with coaming and open cover
hx0,hx1,hy0,hy1,hz1=-2.4,0.4,4.4,6.8,0.85
box(hx0,hx1,hy0,hy1,0,hz1,'#EFE3D3','#DCCBB6','#4A3B35',DARK,3)
poly([(hx0+.18,hy1-.18,hz1),(hx1-.18,hy1-.18,hz1),(hx1-.18,hy0+.18,hz1),(hx0+.18,hy0+.18,hz1)],'#3A2E2A',DARK,2)
poly([(hx0,hy1,hz1),(hx1,hy1,hz1),(hx1,hy1+.5,hz1+2.3),(hx0,hy1+.5,hz1+2.3)],'#C9BBAA',DARK,3)
a=P((hx0+hx1)/2,hy1+.25,hz1+1.15); out.append(f'<circle cx="{a[0]:.1f}" cy="{a[1]:.1f}" r="13" fill="none" stroke="{DARK}" stroke-width="4"/>')
# cargo container
kx0,kx1,ky0,ky1,kz1=-1.7,3.3,13.2,19.0,2.9
box(kx0,kx1,ky0,ky1,0,kz1,'#9FB0A6','#8A9C92','#B6C4BB',DARK,3)
for i in range(1,8):
    x=kx0+(kx1-kx0)*i/8; line([(x,ky0,0.15),(x,ky0,kz1-0.15)],'#8A9C92',4)
# pad eyes, lashings and turnbuckles at the aft face of the container
def lash(x0,xp):
    yb=ky0-1.9
    top=(x0,ky0,kz1-0.1); eye=(xp,yb,0.42)
    line([top,eye],DARK,9); line([top,eye],'#D8D0C8',4)
    t=lambda k: tuple(a+(b-a)*k for a,b in zip(top,eye))
    line([t(.60),t(.86)],DARK,19); line([t(.62),t(.84)],GOLD,12); 
    a=P(xp,yb,0); k=scale(xp,yb,0)
    out.append(f'<path d="M{a[0]-0.42*k:.1f} {a[1]:.1f} L{a[0]-0.30*k:.1f} {a[1]-0.45*k:.1f} A{0.30*k:.1f} {0.30*k:.1f} 0 0 1 {a[0]+0.30*k:.1f} {a[1]-0.45*k:.1f} L{a[0]+0.42*k:.1f} {a[1]:.1f} Z" fill="{WINE}" stroke="{DARK}" stroke-width="3"/><circle cx="{a[0]:.1f}" cy="{a[1]-0.42*k:.1f}" r="{0.13*k:.1f}" fill="#FFFAF0" stroke="{DARK}" stroke-width="2"/>')
lash(kx0+0.1,kx0+2.0); lash(kx1-0.1,kx1-2.0)
# capstan on the starboard side
qx,qy=4.6,1.6
cyl(qx,qy,0,0.22,1.0,STEEL,'#CFC6BD'); cyl(qx,qy,0.22,1.25,0.52,STEEL,'#CFC6BD'); cyl(qx,qy,1.25,1.45,0.82,STEEL,'#D8D0C8')
for z in (0.55,0.72,0.89):
    k=scale(qx,qy,z); a=P(qx,qy-0.52,z); out.append(f'<path d="M{a[0]-0.58*k:.1f} {a[1]-0.16*k:.1f} Q{a[0]:.1f} {a[1]+0.16*k:.1f} {a[0]+0.58*k:.1f} {a[1]-0.16*k:.1f}" fill="none" stroke="{DARK}" stroke-width="11" stroke-linecap="round"/><path d="M{a[0]-0.58*k:.1f} {a[1]-0.16*k:.1f} Q{a[0]:.1f} {a[1]+0.16*k:.1f} {a[0]+0.58*k:.1f} {a[1]-0.16*k:.1f}" fill="none" stroke="#F2E3BE" stroke-width="7" stroke-linecap="round"/>')
# fenders between the ship and the jetty
for y in (6.6,9.4):
    a=P(HB+0.85,y,1.05); k=scale(HB+0.85,y,1.05); t=P(HB,y,BH)
    out.append(f'<line x1="{t[0]:.1f}" y1="{t[1]:.1f}" x2="{a[0]:.1f}" y2="{a[1]-0.55*k:.1f}" stroke="{DARK}" stroke-width="4"/>')
    out.append(f'<ellipse cx="{a[0]:.1f}" cy="{a[1]:.1f}" rx="{0.62*k:.1f}" ry="{0.72*k:.1f}" fill="#E0622F" stroke="{DARK}" stroke-width="3"/><path d="M{a[0]-0.3*k:.1f} {a[1]-0.62*k:.1f} L{a[0]:.1f} {a[1]-1.02*k:.1f} L{a[0]+0.3*k:.1f} {a[1]-0.62*k:.1f} Z" fill="{DARK}"/>')
# gangway: plank with side rails, from the ship's side to the jetty
gy0,gy1=13.2,14.8
poly([(HB-0.7,gy0,BH+0.1),(QX+2.6,gy0,0.95),(QX+2.6,gy1,0.95),(HB-0.7,gy1,BH+0.1)],'#C9BBAA',DARK,3)
for i in range(1,7):
    t=i/7; x=HB-0.7+(QX+2.6-HB+0.7)*t; z=BH+0.1+(0.95-BH-0.1)*t; line([(x,gy0,z),(x,gy1,z)],DARK,2)
for gy in (gy1,gy0):
    for t in (0.05,0.5,0.95):
        x=HB-0.7+(QX+2.6-HB+0.7)*t; z=BH+0.1+(0.95-BH-0.1)*t; line([(x,gy,z),(x,gy,z+1.05)],WINE,4)
    line([(HB-0.7+(QX+3.3-HB)*0.05,gy,BH+1.1),(QX+2.45,gy,2.0)],WINE,6)
# man on the jetty and the heaving line thrown from the ship
def person(x,y,z,suit,hat,arms=False):
    k=scale(x,y,z+0.9); a=P(x,y,z)
    R=lambda dx,dy,w,h,rx,fill: f'<rect x="{a[0]+dx*k:.1f}" y="{a[1]-(dy+h)*k:.1f}" width="{w*k:.1f}" height="{h*k:.1f}" rx="{rx*k:.1f}" fill="{fill}" stroke="{DARK}" stroke-width="2"/>'
    g=R(-.22,0,.2,.85,.06,suit)+R(.02,0,.2,.85,.06,suit)
    if arms:
        g+=f'<path d="M{a[0]-.2*k:.1f} {a[1]-1.35*k:.1f} L{a[0]-.62*k:.1f} {a[1]-1.85*k:.1f} M{a[0]+.2*k:.1f} {a[1]-1.35*k:.1f} L{a[0]+.45*k:.1f} {a[1]-1.95*k:.1f}" stroke="{DARK}" stroke-width="{.2*k:.1f}" stroke-linecap="round"/><path d="M{a[0]-.2*k:.1f} {a[1]-1.35*k:.1f} L{a[0]-.62*k:.1f} {a[1]-1.85*k:.1f} M{a[0]+.2*k:.1f} {a[1]-1.35*k:.1f} L{a[0]+.45*k:.1f} {a[1]-1.95*k:.1f}" stroke="{suit}" stroke-width="{.12*k:.1f}" stroke-linecap="round"/>'
    g+=R(-.27,.8,.54,.68,.12,suit)+f'<circle cx="{a[0]:.1f}" cy="{a[1]-1.66*k:.1f}" r="{.17*k:.1f}" fill="#E9C3A0" stroke="{DARK}" stroke-width="2"/>'+f'<path d="M{a[0]-.22*k:.1f} {a[1]-1.70*k:.1f} a{.22*k:.1f} {.22*k:.1f} 0 0 1 {.44*k:.1f} 0 Z" fill="{hat}" stroke="{DARK}" stroke-width="2"/>'
    out.append(g)
person(12.0,2.6,0.9,'#5C7480','#FFFAF0',True)
p0=P(HB,1.2,BH); p1=P(11.35,2.6,2.9); mx,my=(p0[0]+p1[0])/2,min(p0[1],p1[1])-46
for c,w in ((DARK,8),('#F2E3BE',4)):
    out.append(f'<path d="M{p0[0]:.1f} {p0[1]:.1f} Q{mx:.1f} {my:.1f} {p1[0]:.1f} {p1[1]:.1f}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>')
out.append(f'<circle cx="{p1[0]:.1f}" cy="{p1[1]:.1f}" r="9" fill="#F2E3BE" stroke="{DARK}" stroke-width="3"/>')
HL=(mx,my+24)
# load on the crane: hook, sling and tag line
lx0,lx1,ly0,ly1,lz0,lz1=4.1,6.3,7.4,9.0,2.7,4.0
poly([(lx0,ly0,0.01),(lx1,ly0,0.01),(lx1,ly1,0.01),(lx0,ly1,0.01)],'#B97C68','none',0,0.55)
box(lx0,lx1,ly0,ly1,lz0,lz1,'#8AA7B2','#78949F','#C2D2D8',DARK,3)
hook=((lx0+lx1)/2,(ly0+ly1)/2,6.3); hp=P(*hook)
out.append(f'<line x1="{hp[0]:.1f}" y1="-40" x2="{hp[0]:.1f}" y2="{hp[1]-26:.1f}" stroke="{DARK}" stroke-width="6"/>')
for c in ((lx0,ly1,lz1),(lx1,ly1,lz1),(lx0,ly0,lz1),(lx1,ly0,lz1)):
    line([hook,c],DARK,8); line([hook,c],GOLD,4)
out.append(f'<path d="M{hp[0]:.1f} {hp[1]-28:.1f} v14 a13 13 0 1 1 -13 13" fill="none" stroke="{DARK}" stroke-width="9" stroke-linecap="round"/><path d="M{hp[0]:.1f} {hp[1]-28:.1f} v14 a13 13 0 1 1 -13 13" fill="none" stroke="#E0622F" stroke-width="4" stroke-linecap="round"/>')
t0=P(lx0,ly0,lz0); t1=P(3.0,5.6,0.05)
for c,w in ((DARK,8),('#F2E3BE',4)):
    out.append(f'<path d="M{t0[0]:.1f} {t0[1]:.1f} C{t0[0]-4:.1f} {t0[1]+50:.1f} {t1[0]+30:.1f} {t1[1]-40:.1f} {t1[0]:.1f} {t1[1]:.1f} q-14 12 -34 6" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>')
TL=((t0[0]+t1[0])/2,(t0[1]+t1[1])/2)
# crew member standing safely behind the crash rail (between bulwark and crash rail)
px,py=-HB+1.45,10.6
k=scale(px,py,0.9); a=P(px,py,0)
def R(x,y,w,h,rx,fill): return f'<rect x="{a[0]+x*k:.1f}" y="{a[1]-(y+h)*k:.1f}" width="{w*k:.1f}" height="{h*k:.1f}" rx="{rx*k:.1f}" fill="{fill}" stroke="{DARK}" stroke-width="2"/>'
out.append(R(-.22,0,.2,.85,.06,'#C75B2A')+R(.02,0,.2,.85,.06,'#C75B2A')+R(-.27,.8,.54,.68,.12,'#C75B2A')+f'<circle cx="{a[0]:.1f}" cy="{a[1]-1.66*k:.1f}" r="{.17*k:.1f}" fill="#E9C3A0" stroke="{DARK}" stroke-width="2"/>'+f'<path d="M{a[0]-.22*k:.1f} {a[1]-1.70*k:.1f} a{.22*k:.1f} {.22*k:.1f} 0 0 1 {.44*k:.1f} 0 Z" fill="#FFFAF0" stroke="{DARK}" stroke-width="2"/>')
if __name__=='__main__':
    inner='<defs><marker id="ar" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#5E93A6"/></marker></defs>'+'\n'.join(out)
    open('deck_inner.svg','w').write(inner)
    open('deck_raw.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}"><defs><marker id="ar" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.4" markerHeight="3.4" orient="auto"><path d="M0 0L10 5L0 10z" fill="#5E93A6"/></marker></defs>'+'\n'.join(out)+'</svg>')
    print(len(out))
