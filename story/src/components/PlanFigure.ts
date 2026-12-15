// 영화관의 공간 구성(멀티플렉스 평면 예시) 그림. claude.ai 화면에서 추가된 그림을 소스로 옮긴 것(SVG 문자열을 만든다).
// @ts-nocheck — 화면에서 만든 코드를 그대로 옮겨 형식 검사는 하지 않는다
const PT = 96 / 72
export function planSvg(s: any, l: number, p: number): string {
const ko=s.lang!=="en",v=s.fs*PT,C=s.color;
const T=(a,b)=>ko?a:b;
const HALL=C?"#d4ebe8":"#f2f2f2",AUD=C?"#d8deea":"#d6d6d6",SUP=C?"#f6d6cf":"#a8a8a8",SUPL=C?"#e8917f":"#777",ROW=C?"#8a9cc2":"#8a8a8a",HAT="#c8c8c8";
const BC={1:C?"#2a9d8f":"#222",2:C?"#666666":"#666",3:C?"#3d5a98":"#222",4:C?"#e06c55":"#222"};
const tw=t=>[...String(t)].reduce((a,c)=>a+(/[가-힣]/.test(c)?.98:/[A-Z]/.test(c)?.66:.52),0)*v;
const leg=[["sw",HALL,"1",T("홀(Hall)","Hall")],["hat",null,"2",T("통로(Corridor)","Corridor")],["sw",AUD,"3",T("상영관(Auditorium)","Auditorium")],["sw",SUP,"4",T("지원공간(Support Space)","Support space")],["scr",null,"",T("스크린(Screen)","Screen")],["row",null,"",T("객석 열(Seat Row)","Seat row")],["door",null,"",T("출입구(Entrance)","Entrance")],["route",null,"",T("관객 동선(Audience Route)","Audience route")]];
let lx=0,ly=0;const sym=v*1.9,gap=v*1.4,rowH=v*1.9,pos=[];
leg.forEach(it=>{const w=sym+(it[2]?v*1.3:0)+tw(it[3]);if(lx>0&&lx+w>l){lx=0;ly+=rowH}pos.push([lx,ly]);lx+=w+gap});
const legH=ly+rowH,ttl=s.title?v*2.3:0,nts=v*1.4,avail=p-ttl-legH-nts-v*.8;
const k=Math.min(l/1200,avail/860),ox=(l-1200*k)/2,oy=ttl+v*.3;
const u=x=>(x/k).toFixed(2),fsn=v/k*(s.width===84?.75:1),o=[];const A=x=>o.push(x);
const ST=`stroke="#3f3f3f" stroke-width="${u(.75)}"`;
A(`<defs><pattern id="pl-hatch" width="${u(3.2)}" height="${u(3.2)}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="${u(3.2)}" height="${u(3.2)}" fill="#fff"/><line x1="0" y1="0" x2="0" y2="${u(3.2)}" stroke="${HAT}" stroke-width="${u(.6)}"/></pattern><marker id="pl-ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#222"/></marker></defs>`);
A(`<g transform="translate(${ox.toFixed(2)} ${oy.toFixed(2)}) scale(${k.toFixed(5)})">`);
A(`<rect x="160" y="10" width="780" height="135" fill="${SUP}" ${ST}/>`);
[250,360,470,590,700,810].forEach(x=>A(`<line x1="${x}" y1="10" x2="${x}" y2="145" stroke="${SUPL}" stroke-width="${u(.5)}"/>`));
A(`<rect x="155" y="752" width="220" height="88" fill="${SUP}" ${ST}/>`);

A(`<rect x="215" y="380" width="905" height="50" fill="${HALL}" ${ST}/>`);
A(`<path d="M375,485 L530,485 L530,690 L720,690 L720,840 L375,840 Z" fill="${HALL}" ${ST}/>`);
A(`<rect x="155" y="680" width="220" height="72" fill="${C?"#ebebeb":"#fff"}" ${ST}/>`);
A(`<rect x="70" y="430" width="1050" height="55" fill="url(#pl-hatch)" ${ST}/>`);
A(`<path d="M720,690 L1100,690 L1100,730 L1050,730 L1050,785 L815,785 L815,730 L720,730 Z" fill="url(#pl-hatch)" ${ST}/>`);
A(`<rect x="830" y="790" width="205" height="55" fill="#fff" ${ST}/>`);
for(let x=840;x<1030;x+=12)A(`<line x1="${x}" y1="797" x2="${x}" y2="838" stroke="#777" stroke-width="${u(.4)}"/>`);
A(`<line x1="830" y1="817" x2="1035" y2="817" stroke="#3f3f3f" stroke-width="${u(.5)}"/>`);
const scr=`fill="none" stroke="#222" stroke-width="${u(1.8)}"`,row=`stroke="${ROW}" stroke-width="${u(.8)}"`;
const door=(x,y)=>A(`<rect x="${x-9}" y="${y}" width="18" height="14" fill="#fff" stroke="#3f3f3f" stroke-width="${u(.5)}"/>`);
[[225,182],[415,172],[592,166],[762,178],[948,170]].forEach(([x0,w])=>{A(`<rect x="${x0}" y="150" width="${w}" height="230" fill="${AUD}" ${ST}/>`);A(`<path d="M${x0+22},190 Q${x0+w/2},176 ${x0+w-22},190" ${scr}/>`);for(let y=222;y<368;y+=17)A(`<line x1="${x0+20}" y1="${y}" x2="${x0+w-20}" y2="${y}" ${row}/>`);door(x0+14,373);door(x0+w-14,373)});
[[70,305,"L"],[530,235,"R"],[775,325,"R"]].forEach(([x0,w,sd])=>{A(`<rect x="${x0}" y="485" width="${w}" height="195" fill="${AUD}" ${ST}/>`);let a,b;if(sd==="L"){const sx=x0+30;A(`<path d="M${sx},507 Q${sx-12},582 ${sx},658" ${scr}/>`);a=x0+80;b=x0+w-20}else{const sx=x0+w-30;A(`<path d="M${sx},507 Q${sx+12},582 ${sx},658" ${scr}/>`);a=w<300?x0+20:x0+90;b=x0+w-75}for(let x=a;x<b;x+=17)A(`<line x1="${x}" y1="505" x2="${x}" y2="660" ${row}/>`);door(x0+16,478);door(x0+w-16,478)});
A(`<rect x="415" y="760" width="275" height="46" fill="#fff" stroke="#3f3f3f" stroke-width="${u(.6)}"/>`);

const dash=`stroke-dasharray="${u(3)} ${u(2)}"`;
["M930,786 L930,712 L705,712 L610,668 L455,668 L455,470","M455,458 L320,458 L320,392","M455,458 L610,458 L606,392","M455,458 L1000,458 L1000,392","M455,458 L230,458 L182,488"].forEach(d=>A(`<path d="${d}" fill="none" stroke="#222" stroke-width="${u(.9)}" ${dash} marker-end="url(#pl-ah)"/>`));
const t=(x,y,str,sz=.95,anc="middle",fill="#222",wt=400)=>A(`<text x="${x}" y="${y}" font-size="${(fsn*sz).toFixed(2)}" font-weight="${wt}" fill="${fill}" text-anchor="${anc}">${str}</text>`);
const R=fsn*.85;
const bd=(x,y,n)=>{A(`<circle cx="${x}" cy="${y}" r="${R.toFixed(2)}" fill="${BC[n]}"/>`);t(x,y+fsn*.3,n,.85,"middle","#fff",700)};

bd(410,610,1);t(552,790,T("매표·매점","Tickets/concession"));
bd(851,405,1);t(851+R+fsn*.4,405+fsn*.33,T("대기","Waiting"),.95,"start");
t(265,722,T("화장실","Restrooms"),.9);
bd(1080,458,2);bd(316,300,3);bd(222,600,3);bd(548,78,4);bd(265,796,4);
t(1043,817-fsn*.5,T("코어","Core"),.9,"start");t(1043,817+fsn*.6,T("(에스컬레이터)","(escalator)"),.9,"start");
A(`</g>`);
const by=oy+860*k+v*1.2;
A(`<g transform="translate(0 ${by.toFixed(2)})">`);
leg.forEach((it,i)=>{const [x,y]=pos[i],cy=y+v*.6;let tx=x+sym;
 if(it[0]==="sw"||it[0]==="hat")A(`<rect x="${x}" y="${(cy-v*.55).toFixed(2)}" width="${(v*1.4).toFixed(2)}" height="${(v*1.1).toFixed(2)}" fill="${it[0]==="hat"?"url(#pl-hatch2)":it[1]}" stroke="#3f3f3f" stroke-width=".6"/>`);

 if(it[0]==="scr")A(`<path d="M${x},${(cy+v*.3).toFixed(2)} Q${(x+v*.7).toFixed(2)},${(cy-v*.25).toFixed(2)} ${(x+v*1.4).toFixed(2)},${(cy+v*.3).toFixed(2)}" fill="none" stroke="#222" stroke-width="1.8"/>`);
 if(it[0]==="row")A(`<line x1="${x}" y1="${cy}" x2="${(x+v*1.4).toFixed(2)}" y2="${cy}" stroke="${ROW}" stroke-width="1.2"/>`);
 if(it[0]==="door")A(`<rect x="${(x+v*.3).toFixed(2)}" y="${(cy-v*.4).toFixed(2)}" width="${(v*.8).toFixed(2)}" height="${(v*.7).toFixed(2)}" fill="#fff" stroke="#3f3f3f" stroke-width=".6"/>`);
 if(it[0]==="route")A(`<path d="M${x},${cy} L${(x+v*1.3).toFixed(2)},${cy}" stroke="#222" stroke-width=".9" stroke-dasharray="3 2" marker-end="url(#pl-ah2)"/>`);
 if(it[2]){A(`<circle cx="${(tx+v*.45).toFixed(2)}" cy="${cy.toFixed(2)}" r="${(v*.5).toFixed(2)}" fill="${BC[it[2]]}"/><text x="${(tx+v*.45).toFixed(2)}" y="${(cy+v*.3).toFixed(2)}" font-size="${(v*.65).toFixed(2)}" font-weight="700" fill="#fff" text-anchor="middle">${it[2]}</text>`);tx+=v*1.3}
 A(`<text x="${tx.toFixed(2)}" y="${(cy+v*.35).toFixed(2)}">${it[3]}</text>`)});
A(`<defs><pattern id="pl-hatch2" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="3.2" height="3.2" fill="#fff"/><line x1="0" y1="0" x2="0" y2="3.2" stroke="${HAT}" stroke-width=".6"/></pattern><marker id="pl-ah2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#222"/></marker></defs>`);
A(`<text x="${l}" y="${(legH+nts*.75).toFixed(2)}" text-anchor="end" fill="#666" font-size="${(v*.85).toFixed(2)}">${T("축척 없음(N.T.S.)","Not to scale")}</text>`);
A(`</g>`);
return o.join("")
}
