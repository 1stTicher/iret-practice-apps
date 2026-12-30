# number: (marker x,y, leader end x,y or None, spot cx,cy,rx,ry,rot)
M={1:(88,425,(150,490),(135,515,185,50,-45)),
2:(468,158,None,(620,160,226,128,3)),
3:(412,362,(372,322),(382,322,152,44,-55)),
4:(752,232,(738,192),(713,205,92,30,-37)),
5:(338,482,None,(212,462,42,40,0)),
6:(238,548,(206,558),(186,561,34,24,0)),
7:(420,527,None,(418,500,92,112,0)),
8:(318,612,(362,572),(414,560,84,46,8)),
9:(604,208,(570,208),(545,210,44,56,0)),
10:(905,318,(880,368),(862,382,112,56,17)),
11:(196,696,(196,654),(195,620,84,62,0)),
12:(30,528,(58,562),(70,580,38,44,0)),
13:(702,706,(657,694),(608,682,66,74,0)),
14:(888,520,(846,530),(820,520,46,86,0)),
15:(886,668,(884,612),(872,628,112,52,-10)),
16:(520,494,(518,456),(535,441,52,30,0)),
17:(757,312,(722,348),(687,362,70,66,0)),
18:(582,512,(606,512),(588,522,72,84,0)),
19:(549,352,(484,352),(494,384,76,26,64)),
20:(611,402,(586,409),(575,415,38,23,-52))}
W="#722F37"
def markers():
    o=[]
    for n,(x,y,l,_) in M.items():
        if l: o.append(f'<line x1="{x}" y1="{y}" x2="{l[0]}" y2="{l[1]}" stroke="#FFFAF0" stroke-width="7" stroke-linecap="round"/><line x1="{x}" y1="{y}" x2="{l[0]}" y2="{l[1]}" stroke="{W}" stroke-width="4" stroke-linecap="round"/>')
    for n,(x,y,l,_) in M.items():
        o.append(f'<g class="mk" data-n="{n}"><circle cx="{x}" cy="{y}" r="23" fill="{W}" stroke="#FFFAF0" stroke-width="4"/><text x="{x}" y="{y+9.5}" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="27" fill="#FFFAF0">{n}</text></g>')
    return ''.join(o)
if __name__=='__main__':
    inner=open('deck_inner.svg').read()
    open('deck_marks.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 800">{inner}{markers()}</svg>')
    spots=''.join(f'<ellipse cx="{s[0]}" cy="{s[1]}" rx="{s[2]}" ry="{s[3]}" transform="rotate({s[4]} {s[0]} {s[1]})" fill="none" stroke="#722F37" stroke-width="5"/>' for *_,s in M.values())
    open('deck_spots.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 800">{inner}{spots}</svg>')
