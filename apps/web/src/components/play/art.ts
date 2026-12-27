/**
 * Jintu's own drawings: the flame character, people of every age, and the
 * props the stories need. Each function returns the inside of an <svg> as a
 * string, so a story beat is one cheap value rather than a component tree.
 *
 * Everything here is first-party and takes only our own constants. Nothing a
 * visitor types may ever be passed in: these strings are set as raw markup
 * by <Art>.
 *
 * Colours are literal because they are picture colours (skin, cloth, wood),
 * not interface colours. Interface colours are tokens, in play.css.
 */
export type Mood = "" | "happy" | "sad" | "talk";
export type PersonKey = "meena" | "raj" | "dadi" | "dada" | "kid" | "girl" | "crook";
type Arm = "down" | "up" | "hold" | "wave";
type Look = {
  skin: string; top: string; low: string; hair: string;
  style: "bun" | "short" | "long" | "cap";
  long?: number; specs?: number; mo?: number; mask?: number;
};
type Pose = { l?: Arm; r?: Arm; mood?: "smile" | "sad" | "oh"; flip?: number; cls?: string; extra?: string };

export const FLAME_PATH='M-1.12 0A1.12 1.12 0 0 0 1.12 0C1.16-1.05.95-1.75 1.05-2.6C.5-2.38.08-2.08-.1-1.62C-.24-1.8-.44-1.92-.7-2.02C-1-1.5-1.12-.75-1.12 0Z';
export const flame=(mood:Mood='')=>{const id='jp-flame-clip',up=mood==='happy',sad=mood==='sad';return `<g class="all"><g stroke="#c96f00" stroke-width="8" stroke-linecap="round" fill="none"><path d="M-17 40v24h-8M17 40v24h8"/><path d="${up?'M-42-4Q-66-20-62-44':sad?'M-42 6Q-58 22-54 38':'M-42 4Q-64 10-66 28'}"/><path d="${up?'M42-4Q66-20 62-44':sad?'M42 6Q58 22 54 38':'M42 4Q66-4 68-24'}"/></g><g class="tip"><clipPath id="${id}"><path transform="scale(42)" d="${FLAME_PATH}"/></clipPath><path transform="scale(42)" d="${FLAME_PATH}" fill="#ffb627"/><path clip-path="url(#${id})" d="M22-120h50V60H-10Q60 30 22-120z" fill="#f29d00"/></g><circle cy="5" r="33" fill="#fff1d1"/><g fill="#0c2a30"><g class="eye"><ellipse cx="-12" cy="-2" rx="5" ry="7"/><ellipse cx="12" cy="-2" rx="5" ry="7"/></g><circle cx="-10" cy="-4.500" r="1.800" fill="#fff"/><circle cx="14" cy="-4.500" r="1.800" fill="#fff"/></g>${sad?'<path d="M-8 20Q0 12 8 20" fill="none" stroke="#0c2a30" stroke-width="3.500" stroke-linecap="round"/>':`<path class="mth" d="M-10 12Q0 ${up?32:26} 10 12Z" fill="#a8321a" stroke="#0c2a30" stroke-width="2.500" stroke-linejoin="round"/>`}<g fill="#ff7d5c" opacity=".6"><circle cx="-23" cy="11" r="5"/><circle cx="23" cy="11" r="5"/></g></g>`};

/** A person: feet at 0,0 and about 145 units tall. */
const P:Record<PersonKey,Look>={
 meena:{skin:'#a8683f',top:'#d6456b',low:'#8f2648',hair:'#2a1a17',style:'bun',long:1},
 raj:{skin:'#8a5534',top:'#3b7fd4',low:'#1f3558',hair:'#17100e',style:'short'},
 dadi:{skin:'#bd8259',top:'#8d5bbd',low:'#5c3587',hair:'#e9ecec',style:'bun',long:1,specs:1},
 dada:{skin:'#9c6238',top:'#fff',low:'#d9d3c4',hair:'#e9ecec',style:'short',specs:1,mo:1},
 kid:{skin:'#b97a50',top:'#ff7d5c',low:'#0a3b46',hair:'#17100e',style:'short'},
 girl:{skin:'#8f5a3a',top:'#ffb627',low:'#1f3558',hair:'#17100e',style:'long'},
 crook:{skin:'#c98d63',top:'#38424f',low:'#20262f',hair:'#20262f',style:'cap',mask:1}};
export const person=(k:PersonKey,x:number,y:number,s=1,o:Pose={})=>{const p=P[k],m=o.mood||'smile',A:Record<Arm,[string,string]>={down:['M-19-86Q-32-66-27-46','-27 -44'],up:['M-19-86Q-40-104-36-128','-36 -130'],hold:['M-19-86Q-34-62-12-60','-10 -60'],wave:['M-19-86Q-44-92-46-118','-46 -120']};
const arm=(a:Arm,f:number)=>`<g transform="scale(${f} 1)"><path d="${A[a][0]}" fill="none" stroke="${p.top==='#fff'?'#ece6d8':p.top}" stroke-width="12" stroke-linecap="round"/><circle cx="${A[a][1].split(' ')[0]}" cy="${A[a][1].split(' ')[1]}" r="6.500" fill="${p.skin}"/></g>`;
return `<g transform="translate(${x} ${y})"><g class="${o.cls||''}"><g transform="scale(${(o.flip?-1:1)*s} ${s})"><ellipse rx="34" ry="6" fill="#0c2a30" opacity=".22"/>
${p.style==='long'?`<path d="M-22-122Q-26-80-20-78H20Q26-80 22-122Z" fill="${p.hair}"/>`:''}
${p.long?`<path d="M-21-60L-29-6Q0 2 29-6L21-60Z" fill="${p.low}"/><path d="M4-60L10-2 29-6 21-60Z" fill="#000" opacity=".15"/><path d="M-14-2h10M6-2h10" stroke="#3a1c12" stroke-width="6" stroke-linecap="round"/>`:`<path d="M-10-54V-6M10-54V-6" stroke="${p.low}" stroke-width="16"/><path d="M-15-3h12M7-3h12" stroke="#0c2a30" stroke-width="8" stroke-linecap="round"/>`}
${arm(o.r||'down',-1)}<path d="M-22-50Q-28-98 0-100Q28-98 22-50Q0-44-22-50Z" fill="${p.top}"/><path d="M6-100Q28-96 22-50Q14-47 6-47Q14-74 6-100Z" fill="#000" opacity=".13"/>
${p.long?`<path d="M-16-98Q4-70 22-54L20-66Q8-80 2-100Z" fill="#fff" opacity=".35"/>`:''}
<path d="M-7-106h14v10Q0-90-7-96z" fill="${p.skin}"/><circle cy="-122" r="20" fill="${p.skin}"/>
${p.style==='bun'?`<circle cx="0" cy="-146" r="9" fill="${p.hair}"/>`:''}
${p.style==='cap'?`<path d="M-21-126Q-20-146 0-146Q20-146 21-126Z" fill="${p.hair}"/><path d="M-30-126H6" stroke="#0c1118" stroke-width="5" stroke-linecap="round"/>`:`<path d="M-21-120Q-22-145 0-145Q22-145 21-120Q15-134 0-135Q-15-134-21-120Z" fill="${p.hair}"/>`}
<g fill="#160e0b"><circle cx="-7" cy="-121" r="2.600"/><circle cx="7" cy="-121" r="2.600"/></g>${p.specs?'<g fill="none" stroke="#0c2a30" stroke-width="2"><circle cx="-7" cy="-121" r="6"/><circle cx="7" cy="-121" r="6"/></g>':''}
${p.mo?'<path d="M-9-113Q0-118 9-113" stroke="#e9ecec" stroke-width="5" stroke-linecap="round" fill="none"/>':p.mask?'<path d="M-19-116Q0-110 19-116Q14-101 0-101Q-14-101-19-116Z" fill="#20262f"/>':`<path d="${m==='sad'?'M-6-107Q0-113 6-107':m==='oh'?'M-3-109a3 4 0 1 0 6 0a3 4 0 1 0-6 0':'M-7-112Q0-104 7-112'}" fill="none" stroke="#160e0b" stroke-width="2.500" stroke-linecap="round"/>`}
${arm(o.l||'down',1)}${o.extra||''}</g></g></g>`};

export const label=(x:number,y:number,t:string,s=22,c='#0c2a30')=>`<text x="${x}" y="${y}" font-family="var(--font-play),sans-serif" font-weight="700" font-size="${s}" fill="${c}" text-anchor="middle">${t}</text>`;
export const qrCode=(x:number,y:number,s:number)=>{let r='';const f=(a:number,b:number)=>`<path d="M${a} ${b}h3v3h-3z" fill="none" stroke="#0c2a30"/><path d="M${a+1} ${b+1}h1v1h-1z"/>`;for(let i=0;i<81;i++){const a=i%9,b=i/9|0;if((a<4&&b<4)||(a>4&&b<4)||(a<4&&b>4))continue;if((i*7+b*5)%3)r+=`<path d="M${a} ${b}h1v1h-1z"/>`}return `<g transform="translate(${x} ${y}) scale(${s/9})" fill="#0c2a30">${f(.5,.5)}${f(5.5,.5)}${f(.5,5.5)}${r}</g>`};
export const phone=(x:number,y:number,inner:string,cls='',s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="${cls}"><rect x="-58" y="-100" width="116" height="200" rx="18" fill="#0c2a30"/><rect x="-50" y="-90" width="100" height="180" rx="11" fill="#fff"/>${inner}</g></g>`;
export const rupeeNote=(x:number,y:number,cls='')=>`<g transform="translate(${x} ${y})"><g class="${cls}"><rect x="-32" y="-17" width="64" height="34" rx="5" fill="#ffb627"/><rect x="-27" y="-12" width="54" height="24" rx="3" fill="none" stroke="#a65f00" stroke-width="2"/>${label(0,8,'₹',22,'#6b3d00')}</g></g>`;
export const bubble=(x:number,y:number,w:number,t:string,cls='pop',fill='#fff')=>`<g transform="translate(${x} ${y})"><g class="${cls}"><path d="M${w/2-16} 22L${w/2-24} 48L${w/2-50} 22z" fill="${fill}"/><rect x="${-w/2}" y="-26" width="${w}" height="52" rx="20" fill="${fill}"/>${label(0,8,t,22)}</g></g>`;
export const cross=(x:number,y:number,r:number,cls='pop')=>`<g transform="translate(${x} ${y})"><g class="${cls}"><circle r="${r}" fill="#d8431f"/><path d="M${-r*.4} ${-r*.4}L${r*.4} ${r*.4}M${r*.4} ${-r*.4}L${-r*.4} ${r*.4}" stroke="#fff" stroke-width="${r*.22}" stroke-linecap="round"/></g></g>`;
export const tick=(x:number,y:number,r:number,cls='pop')=>`<g transform="translate(${x} ${y})"><g class="${cls}"><circle r="${r}" fill="#14855a"/><path d="M${-r*.45} 0L${-r*.1} ${r*.38}L${r*.48} ${-r*.36}" fill="none" stroke="#fff" stroke-width="${r*.22}" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
export const pinDots=(x:number,y:number,c='#0c2a30')=>[0,1,2,3].map(i=>`<circle cx="${x-30+i*20}" cy="${y}" r="7" fill="${c}" class="pop ${['','d1','d2','d3'][i]}"/>`).join('');
export const room=(a:string,b:string,outdoors=false)=>`<rect width="640" height="360" fill="${a}"/><path d="M0 282H640V360H0z" fill="${b}"/>${outdoors?'<circle cx="400" cy="70" r="38" fill="#fff" opacity=".7"/>':`<rect x="250" y="40" width="140" height="110" rx="12" fill="#fff" opacity=".55"/><path d="M320 40v110M250 95h140" stroke="${a}" stroke-width="6"/>`}`;
export const flameAt=(x:number,y:number,s:number,m:Mood='talk')=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="jo ${m}">${flame(m==='happy'?'happy':'')}</g></g>`;
export const table=`<g transform="translate(260 326)"><path d="M-52-46h10v44h-10zM42-46h10v44H42z" fill="#7a4319"/><rect x="-66" y="-58" width="132" height="16" rx="5" fill="#b56a2c"/>${label(0,-70,'₹2,000',22)}</g>`;
export const stall=`<g transform="translate(180 330)"><path d="M-116-190h232v24h-232z" fill="#fff"/>${[0,1,2,3,4].map(i=>`<path d="M${-116+i*52}-190h26v30q-13 14-26 0z" fill="#ff7d5c"/>`).join('')}<path d="M-108-166v166M108-166v166" stroke="#7a4319" stroke-width="9"/><rect x="-116" y="-64" width="232" height="64" rx="6" fill="#b56a2c"/>${[-88,-56,-24,8,40,72].map((x,i)=>`<circle cx="${x+8}" cy="-72" r="17" fill="${['#d8431f','#3f8f3a','#f29d00'][i%3]}"/>`).join('')}</g>`;
export const incomingCall=(who:string)=>`<rect x="-50" y="-90" width="100" height="180" rx="11" fill="#0a3b46"/><circle cy="-36" r="24" fill="#58c4d6"/>${label(0,-28,'?',30)}${label(0,16,who,17,'#fff')}<circle cx="-24" cy="58" r="17" fill="#d8431f"/><circle cx="24" cy="58" r="17" fill="#14855a"/>`;
/** An oil lamp. View box -56 -62 112 100. */
export const lamp=(lit:boolean,now=false)=>`${lit?`<circle cy="-18" r="44" fill="#ffb627" opacity=".28"/><g class="jo"><g class="tip"><path transform="translate(0 -14) scale(14)" d="${FLAME_PATH}" fill="#ffb627"/><circle cy="-13" r="9" fill="#fff1d1"/></g></g>`:`<path d="M0-2v-12" stroke="#fff1d1" stroke-width="5" stroke-linecap="round"/>`}<path d="M-50 0Q0 16 50 0Q46 36 0 36Q-46 36-50 0z" fill="${lit||now?'#d8653a':'#5c8089'}"/><path d="M50 0Q46 36 0 36Q34 26 30 6z" fill="#000" opacity=".2"/><ellipse rx="50" ry="8" fill="${lit||now?'#8f3a1c':'#33565f'}"/><path d="M-26 22q6-8 12 0t12 0t12 0t12 0" fill="none" stroke="#fff1d1" stroke-width="3" stroke-linecap="round"/>`;
/** The certificate seal. View box -60 -60 120 130. */
export const seal=`<path d="M-26 30L-34 68-14 56-4 68V30zM26 30L34 68 14 56 4 68V30z" fill="#d8431f"/><circle r="50" fill="#0a3b46"/><circle r="42" fill="none" stroke="#ffb627" stroke-width="3" stroke-dasharray="5 4"/><path transform="translate(0 14) scale(17)" d="${FLAME_PATH}" fill="#ffb627"/><circle cy="16" r="12" fill="#fff1d1"/>`;
/** A padlock. View box 0 0 100 110. */
export const padlock=`<path d="M26 50V34a24 24 0 0 1 48 0v16" fill="none" stroke="#fff" stroke-width="11"/><rect x="10" y="46" width="80" height="60" rx="16" fill="#ffb627"/><path d="M58 46h16a16 16 0 0 1 16 16v28a16 16 0 0 1-16 16H52Q78 80 58 46z" fill="#f29d00"/><circle cx="50" cy="70" r="8" fill="#0c2a30"/><path d="M50 72v16" stroke="#0c2a30" stroke-width="7" stroke-linecap="round"/>`;

/* ── props for the other courses ─────────────────────────────────────────── */
type BoxStyle={s?:number;f?:string;c?:string;r?:number;cls?:string};
export const box=(x:number,y:number,w:number,h:number,t:string|string[],o:BoxStyle={})=>{const a=([] as string[]).concat(t),s=o.s||26;return `<g transform="translate(${x} ${y})"><g class="${o.cls??'pop'}"><rect x="${-w/2}" y="${-h/2}" width="${w}" height="${h}" rx="${o.r||18}" fill="${o.f||'#fff'}"/>${a.map((q,i)=>label(0,(i-(a.length-1)/2)*s*1.25+s*.33,q,s,o.c||'#0c2a30')).join('')}</g></g>`};
/** A terminal window: each line is its text and, if not white, its colour. */
export const terminal=(x:number,y:number,ls:[string,string?][],cls='pop')=>`<g transform="translate(${x} ${y})"><g class="${cls}"><rect x="-150" y="-90" width="300" height="180" rx="16" fill="#0c2a30"/><path d="M-150-58v-16a16 16 0 0 1 16-16h268a16 16 0 0 1 16 16v16z" fill="#0f5a69"/><circle cx="-130" cy="-74" r="6" fill="#ff7d5c"/><circle cx="-112" cy="-74" r="6" fill="#ffb627"/>${ls.map((l,i)=>`<text x="-130" y="${-22+i*38}" font-family="ui-monospace,Menlo,monospace" font-weight="700" font-size="23" fill="${l[1]||'#fff'}" xml:space="preserve">${l[0]}</text>`).join('')}</g></g>`;
/** A two-column spreadsheet. `hot` names the cells to light up, as "row-column". */
export const sheet=(x:number,y:number,rows:[string,string][],hot:string[]=[])=>`<g transform="translate(${x} ${y})"><g class="pop"><rect x="-150" y="-95" width="300" height="190" rx="12" fill="#fff"/><path d="M-150-65v-18a12 12 0 0 1 12-12h276a12 12 0 0 1 12 12v18z" fill="#14855a"/>${rows.map((r,i)=>r.map((c,j)=>{const w=j?180:120,cx=j?60:-90,cy=-42+i*46;return `<rect x="${cx-w/2+3}" y="${cy-20}" width="${w-6}" height="40" rx="6" fill="${hot.includes(i+'-'+j)?'#ffb627':'#e3f6f9'}"/>${label(cx,cy+8,c,21)}`}).join('')).join('')}</g></g>`;
export const arrow=(x:number,y:number,cls='pop d1')=>`<g transform="translate(${x} ${y})"><path class="${cls}" d="M-26 0H16M2-16L20 0 2 16" fill="none" stroke="#0c2a30" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g>`;
export const bottle=(x:number,y:number,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-10" y="-62" width="20" height="16" rx="4" fill="#0c2a30"/><rect x="-20" y="-48" width="40" height="92" rx="12" fill="#2f9cb0"/><path d="M6-48h2a12 12 0 0 1 12 12v68a12 12 0 0 1-12 12H2Q10 0 6-48z" fill="#000" opacity=".18"/></g>`;
export const bag=(x:number,y:number)=>`<g transform="translate(${x} ${y})"><path d="M-14-54v-14h28v14" fill="none" stroke="#0c2a30" stroke-width="6"/><rect x="-36" y="-54" width="72" height="54" rx="9" fill="#d8653a"/><path d="M-36-34h72" stroke="#8f3a1c" stroke-width="5"/></g>`;
export const paper=(x:number,y:number,t:string,cls='pop')=>`<g transform="translate(${x} ${y})"><g class="${cls}"><rect x="-70" y="-95" width="140" height="190" rx="10" fill="#fff"/>${label(0,-58,t,22)}<path d="M-46-28H46M-46-4H46M-46 20H30M-46 44H46M-46 68H10" stroke="#58c4d6" stroke-width="8" stroke-linecap="round"/></g></g>`;
export const asha=(x:number,o:Pose={})=>person('meena',x,330,1.5,o);
export const ravi=(x:number,o:Pose={})=>person('raj',x,330,1.5,{flip:1,...o});
