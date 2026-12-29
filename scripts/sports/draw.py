"""The people of the sports scenes, one drawing at a time: `draw` (a person in a pose), `moto`, `cyclist`, `crawler`.

A figure is about 100 tall, its feet on y=0, looking to the right."""
import json
import math
import re

import people as PE

F,blend,G,limb,nightc=PE.F,PE.blend,PE._grad,PE._limb,PE.nightc
LEAN={'grab':58,'grip':12,'seoi':48,"run":9,"kick":-9,"hit":8,"swing":3,"skate":24,"catch":7,"crouch":24,"push":14,"sit":3,"ski":36,"guard":7,"punch":14,"bat":4,"surf":12,"hurdle":20,"toss":8,"type":8,"rider":20,"set":4,"sprint":18}
def leg(hip,kn,ft,o,skin,dark,far,out_=False):
    sh=lambda c: blend(c,"#000000",.2) if far else c
    line=lambda c:f'stroke="{blend(c,"#000000",.42)}" stroke-width=".35" stroke-linejoin="round"'
    sk,shc,soc=sh(nightc(skin,dark,.18)),sh(nightc(o['shorts'],dark)),sh(nightc(o['socks'],dark))
    mid=lambda a,b,t:(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
    out=''
    if o['trousers']:
        out+=f'<path d="{limb([hip,kn,ft],[5,3.3,2.5])}" fill="url(#{G(shc)})" {line(shc)}/><path d="M{F(hip[0])} {F(hip[1]+6)}Q{F(kn[0]+.8)} {F(kn[1])} {F(ft[0])} {F(ft[1]-3)}M{F(kn[0]-2)} {F(kn[1]-.5)}q2 1.4 4 .2" stroke="{blend(shc,"#000000",.3)}" stroke-width=".35" fill="none"/>'
    else:
        out+=f'<path d="{limb([hip,kn,ft],[4.7,2.9,1.7])}" fill="url(#{PE.skin_grad(sk)})" {line(sk)}/><path d="M{F(kn[0]-1.3)} {F(kn[1]+.6)}q1.3 1.2 2.6 0" stroke="{blend(sk,"#000000",.35)}" stroke-width=".35" fill="none"/>'
        c1=mid(kn,ft,.24)
        out+=f'<path d="{limb([c1,mid(kn,ft,.5),ft],[3,3.1,2])}" fill="url(#{G(soc)})" {line(soc)}/><path d="{limb([c1,mid(kn,ft,.33)],[3.1,3.2])}" fill="{sh(nightc(o["trim"],dark))}"/>'
        e=mid(hip,kn,.68)
        out+=f'<path d="{limb([hip,e],[5.2,5])}" fill="url(#{G(shc)})" {line(shc)}/><path d="{limb([mid(hip,kn,.6),e],[5.1,5])}" fill="{sh(nightc(o["trim"],dark))}" opacity=".85"/>'
    a=math.degrees(math.atan2(ft[1]-kn[1],ft[0]-kn[0]))-90
    a=max(-75,min(75,a))
    sc=nightc(o['shoes'],dark,.1)
    return out+f'<g transform="translate({F(ft[0])} {F(ft[1])}) rotate({F(a)}){" scale(-1 1)" if out_ else ""}"><path d="M-2.6 -4.2L2 -4.2C4 -3.6 7.6 -2.8 7.8 -.8V0H-2.8Q-3.2 -2.4 -2.6 -4.2z" fill="{sc}" stroke="{blend(sc,"#000000",.4)}" stroke-width=".3"/><path d="M-2.8 -.3H7.8" stroke="{blend(sc,"#ffffff",.5)}" stroke-width=".9"/><path d="M1 -3.8l1 1.6m.8 -1.2l1 1.5" stroke="#fff" stroke-width=".5" opacity=".7"/></g>'
def draw(spec):
    q,o,dark,flip=spec['q'],spec['o'],spec['dark'],spec['flip']; pose=spec['pose']
    PE._DEFS.clear()
    lean=math.radians(LEAN.get(pose,0)); bx,by=q['b']
    seat=-48; ty=by-seat
    def local(p):
        X,Y=p[0]-bx,p[1]-by
        return (X*math.cos(-lean)-Y*math.sin(-lean), X*math.sin(-lean)+Y*math.cos(-lean)+seat)
    hs=sorted([local(q['hf']),local(q['hb'])],key=lambda p:-p[0])
    def clamp(p,sg):
        sx,sy=sg*9,-76.3; dx,dy=p[0]-sx,p[1]-sy; d=math.hypot(dx,dy) or 1; m=33.5
        return p if d<=m else (sx+dx/d*m,sy+dy/d*m)
    hs=[clamp(hs[0],1),clamp(hs[1],-1)]
    front=pose in('stand','signal') and o['trousers']
    legs=None
    if not front:
        up=1 if pose not in ('sit','type') else 0
        legs=''.join(leg((bx+s,by+up),q[k],(q[f][0],q[f][1]),o,o['skin'],dark,far,far and pose in ('stand','signal','keep','block','dive')) for s,k,f,far in ((-3.6,'kb','fb',True),(3.6,'kf','ff',False)))
        c=nightc(o['shorts'],dark); legs+=f'<path d="M{F(bx-8.6)} {F(by-3)}Q{F(bx)} {F(by-1)} {F(bx+8.6)} {F(by-3)}L{F(bx+8.4)} {F(by+3.6)}Q{F(bx)} {F(by+7)} {F(bx-8.4)} {F(by+3.6)}z" fill="url(#{G(c)})"/>'
    hat={'hair':None,'cap':'cap'}.get(o['head'],o['head'])
    kw=dict(hair_style=o['style'],beard=o.get('beard') or None,shoes=o['shoes'],dark=dark,cast=False,trim=o['trim'],number=o['number'],hands_at=hs,hat=hat,hat_color=o['trim'] if o['head']!='hockey' else o['trim'],accent=o['shirt'],gloves=o.get('gloves'),sleeves=None if o['sleeves'] else 'bare',cap_sleeve=pose not in ('shoot','block') and not o.get('vest'),smile=o['smile'],seed=spec['seed'],collar=o.get('collar'))
    if front:
        body=PE.figure(0,0,100,o['shirt'],o['shorts'],o['skin'],o['hair'],**kw)
    else:
        up=PE.figure(0,0,100,o['shirt'],o['shorts'],o['skin'],o['hair'],legs='',**kw)
        body=(legs if pose not in ('sit','type') else '')+f'<g transform="translate({F(bx)} {F(ty)}) rotate({F(math.degrees(lean))} 0 {seat})">{up}</g>'+(legs if pose in ('sit','type') else '')
    body=body.replace('@FLIP@',' transform="scale(-1 1)"' if flip<0 else '')
    if not o['sleeves']: body=body  # short sleeves are drawn by bare()
    return finish(body)
def cyclist(spec):
    dark=spec['dark']; PE._DEFS.clear(); sh,sk=nightc(spec['shirt'],dark),nightc(spec['skin'],dark,.18)
    ink=nightc('#1b2433',dark,.1); far=lambda c:blend(c,'#000000',.24); ln=lambda c:f'stroke="{blend(c,"#000000",.42)}" stroke-width=".35" stroke-linejoin="round"'
    L=lambda p,w,c,g=None:f'<path d="{limb(p,w)}" fill="url(#{g or G(c)})" {ln(c)}/>'
    fs,ns=PE.skin_grad(far(sk)),PE.skin_grad(sk)
    shoe=lambda x,y,c:f'<path d="M{x+6.4} {y-4.4}C{x+7.4} {y-3} {x+7.4} {y-1} {x+7} {y}H{x-6.4}C{x-7.2} {y-2} {x-5} {y-3} {x-2.4} {y-3.6}L{x+.6} {y-5}z" fill="{c}" stroke="#7b8797" stroke-width=".4" stroke-linejoin="round"/><path d="M{x-6.6} {y-.4}H{x+7}" stroke="#1b2433" stroke-width=".9"/><path d="M{x-2} {y-3.4}l1.4 1.8M{x+.2} {y-4.2}l1.4 1.8" stroke="{sh}" stroke-width=".8"/>'
    glove=lambda x,y,c:f'<path d="M{x+2.6} {y-2.8}C{x} {y-4} {x-3.4} {y-3} {x-3.8} {y-.4}C{x-4} {y+2} {x-1.6} {y+3.2} {x+.6} {y+2.6}C{x+2.6} {y+2} {x+3.8} {y+.4} {x+3.6} {y-1.4}z" fill="{c}" stroke="{blend(c,"#ffffff",.35)}" stroke-width=".35"/><path d="M{x-3.4} {y-.6}l2.4 .5M{x-3} {y+1}l2.2 0" stroke="{blend(c,"#ffffff",.4)}" stroke-width=".4"/>'
    # far side
    o=L([(38,-52),(29,-46),(51,-31.4)],[4,3.2,1.9],far(sk),fs)+L([(43,-56),(33.4,-49.4)],[4.4,4.2],far(ink))+L([(46.4,-34.4),(51.2,-31.2)],[2.4,2.1],'#d5dbe3')+shoe(47.6,-26.8,'#d5dbe3')
    o+=L([(24,-74),(12,-61),(2,-50.4)],[2.9,2.3,1.6],far(sk),fs)+glove(1.6,-49.4,far(ink))
    # near leg, then the bib shorts, cut in one piece from the waist to the thigh
    o+=L([(36,-46),(27,-36),(36.4,-13)],[3.8,3.5,2],sk,ns)+f'<path d="M25.6 -34.6q1.4 1.8 3.4 1.4M31.6 -31.4q2 3.4 2.6 6.6" stroke="{blend(sk,"#000000",.3)}" stroke-width=".4" fill="none"/>'
    o+=L([(32.6,-22.4),(36.5,-12.6)],[2.6,2.1],'#f4f5f7')+f'<path d="{limb([(32.6,-22.4),(33.1,-21.1)],[2.7,2.7])}" fill="{sh}"/>'+shoe(33.4,-8.8,'#f4f5f7')
    o+=f'<path d="M50 -76C56 -72.4 60.4 -66 59 -60C57.6 -55 51.6 -55 47.6 -51.4C44.4 -48.4 41 -44.6 37.6 -40.2Q32.4 -43 29 -48.4C32.4 -52.6 36 -55.6 39 -58z" fill="url(#{G(ink)})" {ln(ink)}/><path d="M37.6 -40.2Q32.4 -43 29 -48.4L30.6 -50.2Q34.6 -44.6 39.4 -42.4z" fill="{sh}"/><path d="M53.6 -70C55.8 -66 55.4 -61.6 52 -59.4M41 -56Q45 -56.6 47 -59" stroke="{blend(ink,"#ffffff",.3)}" stroke-width=".45" fill="none"/>'
    # jersey
    o+=f'<path d="M17.4 -78C14.8 -74.6 16.4 -69.8 20 -68.2C27.6 -65 34 -61.4 39.6 -56.8Q47.4 -64.4 51.4 -75C46.4 -80.8 38 -84.8 29 -84.4C24.4 -83.6 20 -81 17.4 -78z" fill="url(#{G(sh)})" {ln(sh)}/>'
    o+=f'<path d="M31 -83.2C38.4 -83 45 -79.6 49.6 -74.6" stroke="#fff" stroke-width="1.1" fill="none" opacity=".6"/><path d="M39.6 -56.8Q47.4 -64.4 51.4 -75L49.8 -76.4Q45.8 -66 37.8 -58.2z" fill="#fff" opacity=".85"/><path d="M27.6 -80Q30.6 -75 28.4 -66.4M22 -67.4Q28 -66.4 33 -62.6" stroke="{blend(sh,"#000000",.3)}" stroke-width=".4" fill="none"/>'
    o+=f'<g transform="rotate(28 39 -72.6)"><rect x="33.6" y="-77" width="10.4" height="8.6" rx="1" fill="#fff" stroke="#c9d0db" stroke-width=".3"/><text x="38.8" y="-70.2" font-size="6.8" font-weight="800" fill="#1b2433" text-anchor="middle" font-family="inherit">{spec["n"]}</text></g>'
    # neck: slim, leaning forward from the collar to under the skull, its throat in the shade of the jaw
    o+=f'<path d="M27.4 -83.6C25 -85.4 22.8 -87.8 21.4 -90.6L14.6 -85.6C16 -83.6 17.2 -81.4 18.2 -78.4Q23.6 -79.6 27.4 -83.6z" fill="url(#{ns})" {ln(sk)}/><path d="M14.6 -85.6C16 -83.6 17.2 -81.4 18.2 -78.4L20.8 -79.4C20.4 -82.4 19.6 -85 18.4 -87z" fill="#000" opacity=".22"/>'
    o+=f'<path d="M28.4 -84.8C25.6 -81.4 21.6 -79.2 17 -78.6" stroke="{blend(sh,"#000000",.42)}" stroke-width="2.3" fill="none" stroke-linecap="round"/><path d="M28.4 -84.8C25.6 -81.4 21.6 -79.2 17 -78.6" stroke="{blend(sh,"#ffffff",.12)}" stroke-width="1.7" fill="none" stroke-linecap="round"/>'
    # near arm and sleeve
    o+=L([(22.4,-75),(13,-59.6),(-.6,-49.4)],[3.4,2.5,1.7],sk,ns)+f'<path d="M12.6 -58.2q1.6 .4 2.6 -.8" stroke="{blend(sk,"#000000",.3)}" stroke-width=".4" fill="none"/>'
    o+=f'<path d="M26.4 -76.4C26.4 -80 21.6 -80.8 19.2 -77.6C17.4 -74.6 15.4 -71 13.4 -67.2Q16.6 -63.8 21 -63.4C23.4 -67.8 25.6 -72 26.4 -76.4z" fill="url(#{G(sh)})" {ln(sh)}/><path d="M13.4 -67.2Q16.6 -63.8 21 -63.4L21.7 -64.8Q17.4 -65.4 14.2 -68.6z" fill="#fff" opacity=".9"/>'+glove(-1.4,-48.6,ink)
    hd=PE.figure(0,0,100,spec['shirt'],'#1b2433',spec['skin'],spec['hair'],dark=dark,cast=False,hat='bike',hat_color=spec['shirt'],accent=spec['shirt'],head_only=True,seed=spec['seed'],beard=spec.get('beard'))
    o+=f'<g transform="translate(18.6 7) rotate(-6 0 -92)">{hd}</g>'
    return finish(o)
def moto(spec):
    dark=spec['dark']; PE._DEFS.clear(); nc=lambda c:nightc(c,dark,.12)
    A,B=nc(spec['paint']),nc(spec['trim']); suit=nc(spec['suit']); ink=nc('#1b2433')
    ln=lambda c:f'stroke="{blend(c,"#000000",.45)}" stroke-width=".9" stroke-linejoin="round"'
    P=lambda d,c,g='h':f'<path d="{d}" fill="url(#{G(c,g)})" {ln(c)}/>'
    L=lambda p,w,c:f'<path d="{limb(p,w)}" fill="url(#{G(c)})" {ln(c)}/>'
    def wheel(x,r,disc):
        sp=''.join(f'<path d="M{F(x+4*math.cos(a))} {F(-30+4*math.sin(a))}L{F(x+20*math.cos(a+.16))} {F(-30+20*math.sin(a+.16))}" stroke="{A}" stroke-width="3.4"/>' for a in [k*2*math.pi/5 for k in range(5)])
        return (f'<circle cx="{x}" cy="-30" r="30" fill="#15171b"/><circle cx="{x}" cy="-30" r="25.6" fill="none" stroke="#33373f" stroke-width="1"/><circle cx="{x}" cy="-30" r="21" fill="#0c0d10" stroke="{B}" stroke-width="2.4"/>{sp}<circle cx="{x}" cy="-30" r="{disc}" fill="none" stroke="#b9c1cc" stroke-width="3"/><circle cx="{x}" cy="-30" r="{disc}" fill="none" stroke="#5c687a" stroke-width="1" stroke-dasharray="1.4 2.4"/><circle cx="{x}" cy="-30" r="4.4" fill="#8c97a6"/>'
                f'<path d="M{x-24} -44A28 28 0 0 1 {x-4} -57.6" stroke="#fff" stroke-width="1.6" fill="none" opacity=".3"/>')
    o='<ellipse cx="70" cy="1" rx="102" ry="4" fill="#05080d" opacity=".35"/>'+wheel(140,30,9)+wheel(0,30,13)
    o+=L([(84,-40),(140,-30)],[6,4],'#aeb8c5')+f'<path d="M96 -34Q120 -22 140 -24M96 -46Q120 -40 140 -36" stroke="{ink}" stroke-width="1.8" stroke-dasharray="2 1" fill="none"/>'
    o+='<path d="M27 -84L4 -30" stroke="#c98d12" stroke-width="6" stroke-linecap="round"/><path d="M29 -84L6 -32" stroke="#ffe08a" stroke-width="1.4"/><path d="M-2 -40l10 4 0 9 -9 2z" fill="#39424f"/>'
    o+=L([(76,-14),(108,-22),(152,-44)],[4,5,6.4],'#8c97a6')+'<path d="M148 -50l9 5" stroke="#15171b" stroke-width="5"/><path d="M100 -23L140 -40" stroke="#fff" stroke-width="1.4" opacity=".6"/>'
    o+=f'<path d="M30 -62L92 -58L100 -30L84 -14H44L28 -34z" fill="#2b313b"/><path d="M44 -52h36m-36 6h38m-38 6h40" stroke="#5c687a" stroke-width="1.8"/>'
    # tail, seat, tank
    o+=P('M92 -74L122 -76L170 -98L176 -92L160 -80L126 -62L96 -62z',A)+P('M130 -76L170 -96L160 -82L132 -70z',B)+f'<path d="M94 -76Q108 -84 124 -77L122 -73L96 -72z" fill="#15171b"/><path d="M168 -88l6 14" stroke="#15171b" stroke-width="2"/><rect x="166" y="-84" width="5" height="4" rx="1" fill="#ff3b30"/>'
    # rider behind the fairing: far arm and leg
    o+=L([(66,-108),(50,-88),(36,-94)],[5.4,4.4,3.2],blend(suit,'#000000',.3))
    # belly pan and side fairing
    o+=P('M22 -74L88 -66L98 -36L104 -18L94 -10H46L26 -36L16 -60z',A)+f'<path d="M20 -66L62 -60L98 -34L100 -22L58 -40L24 -46z" fill="{B}"/><path d="M34 -30L70 -16M44 -44l22 8" stroke="#0b0c0f" stroke-width="2.4" opacity=".5"/>'
    o+=f'<text x="72" y="-20" font-size="12" font-weight="800" font-style="italic" fill="#fff" text-anchor="middle" font-family="inherit">SPORT</text>'
    o+=P('M-14 -80Q-6 -92 14 -98L42 -100L62 -82L56 -64L22 -58L-8 -68z',A)+f'<path d="M-14 -80Q-10 -70 -8 -68L22 -58L34 -60L4 -78z" fill="{B}"/><path d="M-13 -80L2 -86L6 -80L-8 -74z" fill="#141a26"/><path d="M-10 -80l9 -3.4" stroke="#fff9df" stroke-width="1.8"/>'
    o+=f'<path d="M8 -96Q18 -118 40 -112L42 -98L16 -94z" fill="#8fc7ff" opacity=".55" stroke="#1b2433" stroke-width=".9"/><ellipse cx="22" cy="-77" rx="11" ry="9.4" fill="#fff" stroke="{ink}" stroke-width=".8"/><text x="22" y="-72" font-size="14" font-weight="800" font-style="italic" fill="{ink}" text-anchor="middle" font-family="inherit">{spec["n"]}</text>'
    o+=P('M48 -82Q58 -100 84 -96Q96 -92 100 -74L92 -66L56 -70z',A)+f'<path d="M54 -84Q64 -96 82 -93" stroke="#fff" stroke-width="2" opacity=".6" fill="none"/>'
    o+=P('M-26 -52Q-14 -66 8 -62L20 -50Q2 -56 -22 -46z',B)
    # rider: seat, folded leg, back, near arm, hump, helmet
    o+=L([(116,-88),(74,-72),(102,-46)],[11,8,5],suit)+f'<path d="M78 -78Q70 -76 67 -68" stroke="{B}" stroke-width="3.4" fill="none"/>'
    BT=nc('#eef1f5'); o+='<path d="M96 -46L108 -30M86 -28.4h11" stroke="#8c97a6" stroke-width="3" stroke-linecap="round"/>'
    o+=P('M84.8 -53.4L93.6 -44.6C91.4 -41.6 88 -39.6 84.6 -37.4C80.6 -34.6 81 -30 85.4 -29.6L91 -30.2L101.4 -35.2L104.4 -34.6L112.6 -39.4C114.4 -43 113.4 -46.6 111 -50L95 -63.4Q88.6 -60 84.8 -53.4z',BT)
    o+=f'<path d="M84.8 -53.4Q88.6 -60 95 -63.4L98.6 -60.4Q91.6 -56.6 88 -50.2z" fill="{A}"/><path d="M97.6 -55.4L107 -46.8L103.4 -42.6L94.6 -50.8z" fill="{ink}"/><path d="M93.6 -44.6Q97.6 -44 100 -39.6M88.4 -40Q91.6 -38.4 92.4 -34.6" stroke="{ink}" stroke-width="1" fill="none"/><path d="M108.4 -46Q111 -43 110 -39.4" stroke="{A}" stroke-width="2.4" fill="none"/><path d="M82.4 -30.8Q83.4 -29.4 85.4 -29.2L91 -29.8L101.4 -34.8L104.4 -34.2L112.6 -39" stroke="{ink}" stroke-width="2" fill="none" stroke-linejoin="round"/>'
    o+=P('M58 -112Q66 -128 86 -124Q112 -118 128 -96Q130 -82 118 -80Q104 -82 92 -92Q74 -98 62 -100z',suit)+f'<path d="M70 -122Q98 -122 120 -96L112 -92Q94 -112 66 -112z" fill="{B}"/><path d="M96 -112Q112 -104 122 -88" stroke="#fff" stroke-width="1.6" opacity=".45" fill="none"/>'
    o+=f'<path d="M72 -121Q80 -133 97 -117Q84 -122 72 -121z" fill="{suit}" {ln(suit)}/>'
    # neck and collar, then the helmet clear of the shoulders, chin over the tank, eyes above the screen
    o+=L([(76,-110),(56,-117)],[9.4,7.4],suit)+f'<path d="{limb([(63.4,-114.4),(59.6,-115.8)],[8,7.6])}" fill="{B}"/>'
    H=nc(spec['helmet']); hd=blend(H,'#000000',.45)
    o+='<g transform="translate(47 -127) rotate(-5)">'+P('M15 -10L23 -11.5L19.5 -2z',H)+P('M-16.6 -3C-15 -13 -7 -18 3 -18C13.6 -18 19.4 -10.4 19 -1.4C18.8 5 16.4 9.4 12.4 12.4C6 14.6 -3 15.4 -10.6 14.8C-16 14.4 -19.6 11.6 -19.4 7.4C-19.2 4.4 -17.6 1.6 -16.6 -3z',H)
    o+=f'<path d="M-9.4 -14.6Q2 -19.4 11.4 -13Q18 -7.6 18.8 0L14 1.6Q12.6 -7 5.6 -10.6Q-1 -13.8 -9.4 -14.6z" fill="{B}" stroke="{hd}" stroke-width=".5"/><path d="M-1 13.6Q8 10.6 17.4 4.6L16 8.4Q14.6 11 12.4 12.4Q6 14.4 -1 14.9z" fill="{B}"/>'
    o+=f'<path d="M-16.9 -3.6Q-8 -8.8 3.4 -6.4Q6 -5.6 5.6 -2.6L4.6 2Q4 4 1.4 3.8Q-9 2.6 -18.2 3.8Q-17.4 .6 -16.9 -3.6z" fill="#141a26" stroke="{hd}" stroke-width=".8"/><path d="M-15.4 -2.6Q-8 -6 1 -4.6" stroke="#8fc7ff" stroke-width="1.8" stroke-linecap="round" fill="none"/><circle cx="6" cy="-1" r="1.9" fill="#c9d0db" stroke="{hd}" stroke-width=".6"/>'
    o+=f'<path d="M-17 9l6 .6M-16 11.6l5 .4" stroke="{ink}" stroke-width="1.3" stroke-linecap="round"/><path d="M-6 -15.6Q0 -17.2 5 -16.2" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".7" fill="none"/></g>'
    # clip-on bar in its recess, then the near arm reaching it, the fist closed on the grip and two fingers on the lever
    o+=f'<path d="M31 -99L52 -99L56 -88Q44 -82 32 -86z" fill="#0c0d10" opacity=".75"/><path d="M36 -94L25 -93.4Q21.4 -92 22.4 -87.6" stroke="#c9d0db" stroke-width="1.7" fill="none" stroke-linecap="round"/>'
    o+=L([(70,-109),(61,-84.6),(41,-91)],[8,6,4],suit)+f'<circle cx="70" cy="-109" r="7.7" fill="{suit}"/><path d="M63.4 -113.4Q69 -119.4 75.4 -114.6" stroke="{blend(suit,"#ffffff",.25)}" stroke-width="1" fill="none"/><path d="{limb([(67.4,-102),(65,-95.4)],[7.6,7.2])}" fill="{B}"/>'
    o+=f'<path d="{limb([(49.6,-88.2),(42.4,-90.6)],[5.6,5])}" fill="{BT}" stroke="{ink}" stroke-width=".8"/><path d="M42.6 -96.2C38.6 -98.6 32.8 -98 31 -94.6C29.6 -91.4 31 -87.4 34.4 -86.4C37.6 -85.6 41 -86.2 42.4 -87.2z" fill="{ink}" stroke="#77849a" stroke-width=".8" stroke-linejoin="round"/><path d="M31.4 -94.4L27.6 -93.4M31 -91.6L27.4 -90.8" stroke="{ink}" stroke-width="3" stroke-linecap="round"/><path d="M34.6 -97.2Q33 -94 34.6 -91" stroke="#77849a" stroke-width=".8" fill="none"/><circle cx="37" cy="-91.4" r="2.3" fill="#c9d0db" stroke="#0c0d10" stroke-width=".7"/>'
    return finish(o)
def crawler(spec):
    """Front crawl seen from the pool side, breathing towards the viewer; y=0 is the surface."""
    dark=spec['dark']; PE._DEFS.clear(); sk,cap,w=nightc(spec['skin'],dark,.18),nightc(spec['cap'],dark),spec['water']
    g=PE.skin_grad(sk); ln=lambda c:f'stroke="{blend(c,"#000000",.4)}" stroke-width=".4" stroke-linejoin="round"'
    L=lambda p,wd,c,gr=None:f'<path d="{limb(p,wd)}" fill="{("url(#"+gr+")") if gr else c}" {ln(c)}/>'
    deep=blend(sk,w,.62); dcap=blend(cap,w,.5)
    # under the surface: far arm reaching, chest, legs kicking, all tinted by the water
    o='<g opacity=".8">'+L([(12,3),(-8,6.4),(-27,4.4)],[2.9,2.2,1.4],deep)+L([(50,4),(68,7.6),(85,8)],[4.2,2.9,1.7],blend(deep,'#000000',.12))+L([(50,3),(68,2.6),(86,1)],[4.6,3.1,1.8],deep)
    o+=f'<path d="M6 0C8 7 20 9.4 32 8.4C42 8 50 8 56 6.6L56 0z" fill="{deep}"/><path d="M41 0L42 8.2Q50 8.4 58 6.4L58 0z" fill="{dcap}"/></g>'
    # shoulders, back and trunks breaking the surface
    o+=f'<path d="M4 1C6 -5.4 12 -8.6 18 -8C28 -7 38 -4.4 46 -3.4L58 1z" fill="url(#{g})" {ln(sk)}/><path d="M22 -5Q32 -3.8 40 -1.6M14 -6.4Q18 -3.4 17 0" stroke="{blend(sk,"#000000",.28)}" stroke-width=".5" fill="none"/><path d="M41 -4C47 -4.2 54 -2.4 59 1H40.4z" fill="{cap}" {ln(cap)}/><path d="M43 -3Q50 -2.6 55 -.6" stroke="#fff" stroke-width=".8" opacity=".7" fill="none"/>'
    hd=PE.figure(0,0,100,spec['cap'],'#1b2433',spec['skin'],spec['hair'],dark=dark,cast=False,hat='swim',hat_color=spec['cap'],accent=spec['cap'],head_only=True,seed=spec['seed'],smile=False)
    o+=f'<path d="{limb([(10,-3),(3,-3)],[4.4,3.4])}" fill="url(#{g})"/><g transform="translate(-3 89) rotate(-72 0 -92)">{hd}</g>'
    # the surface laps over the cheek, the bow wave runs back along the ribs
    o+=f'<path d="M-15 1.2Q-9 -1.4 -3 .4T10 0T26 -.6T44 .2T62 .6V4H-15z" fill="{w}" opacity=".9"/><path d="M-16 1Q-9 -1.6 -3 .3T10 -.1T26 -.8T44 0T66 .6" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".95"/><path d="M-4 4.6q8 -2 16 0t16 0M24 8.6q7 -1.6 14 0" stroke="#fff" stroke-width=".7" fill="none" opacity=".5"/>'
    # recovering arm, elbow high, fingers entering ahead of the head
    o+=L([(14,-5),(4,-18.4),(-14,-8.4)],[4.2,2.8,1.8],sk,g)+f'<path d="M-12.6 -10.6C-16 -9.6 -20 -6.6 -23 -2.2C-23.6 -1 -22.4 -.6 -21.4 -1.4L-13.4 -6.4z" fill="url(#{g})" {ln(sk)}/><path d="M9 -8.4Q12.6 -9 16 -6.4" stroke="{blend(sk,"#000000",.28)}" stroke-width=".5" fill="none"/>'
    dr=lambda pts,op=1:f'<g fill="#fff" opacity="{op}">'+''.join(f'<circle cx="{x}" cy="{y}" r="{r}"/>' for x,y,r in pts)+'</g>'
    foam=nightc('#dff3fa',dark,.2)
    o+=f'<path d="M-32 1.6Q-29 -2.6 -26.4 -1.8Q-25 -5.4 -22.4 -2.8Q-20 -4.4 -18.4 -1.4Q-15 -1.6 -13 1.6z" fill="{foam}"/><path d="M76 3Q77 -4 80 -3.4Q81 -10 84.4 -6.6Q86.6 -11 88.6 -5.6Q92.4 -7 92.6 -2.4Q96 -2 97 3z" fill="{foam}"/><path d="M78 3Q80 -1.4 83 -.8Q85 -4.4 87.6 -1.4Q91 -1.6 92.6 3z" fill="#fff"/>'
    o+=dr([(-29,-4.6,.8),(-25.4,-7.4,.7),(-20,-6.6,.6),(-31.6,-1.8,.7),(79,-7.4,.8),(83.4,-11.6,.9),(88,-13,.7),(92,-9.6,.9),(96,-5.6,.7),(75.4,-3.4,.7),(98,-1.4,.8)])
    return finish(o)
def finish(body):
    # gradients named by content so figures can share one <defs>; own prefix to stay clear of the header's
    defs=''.join(PE._DEFS.values())
    s=(f'<defs>{defs}</defs>' if defs else '')+body
    return re.sub(r'id="(\w+)"',r'id="pp-\1"',s).replace('url(#','url(#pp-')


def drawing(spec):
    """The SVG of one entry of people.json."""
    kinds = {"moto": moto, "crawl": crawler, "cyc": cyclist}
    return next((fn for kind, fn in kinds.items() if spec.get(kind)), draw)(spec)
