# close-up of a scupper and its plug, same style as the deck drawing
D='#4A3B35'
s=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 540" width="720" height="540">
<defs><marker id="a2" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0L10 5L0 10z" fill="#5E93A6"/></marker></defs>
<rect width="720" height="540" fill="#D9A08B"/>
<path d="M0 0H720V118L0 196Z" fill="#EFE3D3" stroke="{D}" stroke-width="4"/>
<path d="M0 0H720V26L0 78Z" fill="#C5A059" stroke="{D}" stroke-width="4"/>
<path d="M150 66L236 58L262 206L176 178Z" fill="#DCCBB6" stroke="{D}" stroke-width="4" stroke-linejoin="round"/>
<path d="M520 40L598 34L636 164L548 136Z" fill="#DCCBB6" stroke="{D}" stroke-width="4" stroke-linejoin="round"/>
<g stroke="#C98C77" stroke-width="4"><path d="M0 330L720 250"/><path d="M0 470L720 392"/></g>
<ellipse cx="282" cy="350" rx="132" ry="84" fill="#C7DCE3" stroke="#8DB1BD" stroke-width="4" opacity=".85"/>
<ellipse cx="282" cy="350" rx="92" ry="58" fill="#B9AFA6" stroke="{D}" stroke-width="6"/>
<ellipse cx="282" cy="352" rx="68" ry="41" fill="#2F2521" stroke="{D}" stroke-width="4"/>
<g stroke="#D8D0C8" stroke-width="9" stroke-linecap="round"><path d="M226 340L338 340"/><path d="M220 356L344 356"/><path d="M234 373L330 373"/><path d="M236 324L328 324"/></g>
<g stroke="#5E93A6" stroke-width="10" stroke-linecap="round" fill="none"><path d="M40 416Q110 404 158 384" marker-end="url(#a2)"/><path d="M300 508Q300 470 292 446" marker-end="url(#a2)"/><path d="M470 292Q430 300 402 318" marker-end="url(#a2)"/></g>
<g><path d="M503 350L528 428A38 14 0 0 0 602 428L627 350Z" fill="#722F37" stroke="{D}" stroke-width="5" stroke-linejoin="round"/><ellipse cx="565" cy="350" rx="62" ry="22" fill="#8E4650" stroke="{D}" stroke-width="5"/><path d="M565 350V292" stroke="{D}" stroke-width="16" stroke-linecap="round"/><path d="M565 350V292" stroke="#C5A059" stroke-width="8" stroke-linecap="round"/><path d="M526 288H604" stroke="{D}" stroke-width="22" stroke-linecap="round"/><path d="M526 288H604" stroke="#C5A059" stroke-width="13" stroke-linecap="round"/></g>
<g font-family="Arial,Helvetica,sans-serif" font-weight="700" font-size="30" fill="#722F37"><rect x="508" y="454" width="116" height="46" rx="10" fill="#FFFAF0"/><text x="566" y="487" text-anchor="middle">plug</text></g>
</svg>'''
open('scupper.svg','w').write(s)
