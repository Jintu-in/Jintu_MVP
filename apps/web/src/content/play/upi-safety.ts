import {
  bubble, cross, flameAt, incomingCall, label, person, phone, pinDots, qrCode, room, rupeeNote, stall, table, tick,
} from "@/components/play/art";
import type { Lesson, PlayCourse } from "@/lib/play/types";

/**
 * "Pay safely with UPI", as five short stories and games.
 *
 * The facts come from docs/roadmaps/upi-safety.mjs, where each one is tied to
 * a checked source. Change a fact there first, then here. The final test's
 * questions live apart, in upi-safety-bank.ts: a lesson is sent to the
 * browser with its answers, and the test's answers must never be.
 */
const lessons: Lesson[] = [
{name:'PIN sends money',more:[{title:'Avoid UPI frauds',source:'Axis Bank',url:'https://www.axis.bank.in/fraud-awareness/types-of-scams/avoid-upi-frauds-do-not-fall-prey'}],
activities:[
 {kind:'film',room:room('#bdeaf0','#58b9ca'),beats:[
  ['Meena is selling her table.',table+person('meena',130,330,1.5,{l:'wave',cls:'inl'})],
  ['A buyer sends her a code.',person('meena',130,330,1.5,{r:'hold'})+person('crook',540,330,1.5,{flip:1,cls:'inr'})+phone(330,190,qrCode(-36,-50,72)+label(0,60,'Scan me',18),'pop d1',1.15)],
  ['“Enter your PIN to get paid.”',person('crook',540,330,1.5,{flip:1,l:'wave'})+person('meena',130,330,1.5,{r:'hold',mood:'oh'})+phone(330,200,label(0,-30,'PIN',28)+pinDots(0,10),'',1.15)+bubble(480,70,210,'Quick, quick!')],
  ['Her money goes out. Not in.',person('meena',110,330,1.5,{mood:'sad',r:'up',l:'up'})+person('crook',540,330,1.5,{flip:1,l:'up',r:'up'})+rupeeNote(200,200,'flyl')+rupeeNote(200,240,'flyl d1')+rupeeNote(200,170,'flyl d2')],
  ['Getting money needs no PIN.',flameAt(170,230,1.45)+phone(420,190,label(0,-34,'PIN',30)+pinDots(0,8),'',1.3)+cross(480,90,42,'pop d2')]]},
 {kind:'sort',question:'Does it need your PIN?',left:'No PIN',right:'PIN',cards:[['Pay a shop',1],['Get a refund',0],['Send money to Amma',1],['Get a prize',0]],why:'Getting money never needs your PIN.'},
 {kind:'hear',question:'What will really happen?',say:'Hello! Your two thousand rupees are ready. Just scan the code and enter your PIN.',options:['I get ₹2,000','I lose ₹2,000'],answer:1,why:'Scan plus PIN means you pay.'},
 {kind:'pick',question:'A friend wants to pay you. You do…',options:['Nothing','Enter my PIN','Scan their code'],answer:0,why:'Money comes in by itself.'}]},
{name:'Read the name',more:[{title:'Stay safe from UPI fraud',source:'Jupiter',url:'https://jupiter.money/blog/how-to-stay-safe-from-upi-fraud/'}],
activities:[
 {kind:'film',room:room('#ffe3a8','#e8b04a',true),beats:[
  ['Raj buys vegetables from Sita.',person('dadi',180,322,1.02)+stall+person('raj',470,330,1.5,{flip:1,l:'wave',cls:'inr'})],
  ['Someone put a new code on her stall.',stall+`<g transform="translate(140 262)"><g class="pop d1"><rect x="0" y="0" width="70" height="66" rx="6" fill="#fff"/>${qrCode(8,6,54)}</g></g>`+person('crook',500,330,1.5,{cls:'inl'})],
  ['His phone shows a strange name.',person('raj',130,330,1.5,{r:'hold',mood:'oh'})+phone(400,185,label(0,-50,'Paying',17)+`<rect x="-46" y="-36" width="92" height="42" rx="8" fill="#ffdcd0" class="pop d1"/>`+label(0,-8,'KUMAR',23)+label(0,50,'₹120',30),'',1.45)],
  ['Read the name. Then pay.',flameAt(170,230,1.45)+phone(420,190,label(0,-40,'Paying',17)+label(0,-8,'SITA',28),'',1.3)+tick(502,70,36,'pop d1')]]},
 {kind:'spot',question:'You are at Sita’s stall. Tap the problem.',rows:[['Paying','KUMAR'],['Amount','₹120'],['From','My bank']],answer:0,why:'The name should be Sita’s.'},
 {kind:'pick',question:'The name looks wrong. Now what?',options:['Pay anyway','Ask Sita','Pay half'],answer:1,why:'One question clears it up.'},
 {kind:'order',question:'Tap in the right order',steps:['Scan','Read the name','Check the amount','Enter PIN'],why:'PIN always comes last.'}]},
{name:'Hang up, call back',more:[{title:'Report a suspicious call',source:'Government of India',url:'https://sancharsaathi.gov.in/sfc/'},{title:'How frauds work',source:'Reserve Bank of India',url:'https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=53372'}],
activities:[
 {kind:'film',room:room('#e7d6f5','#a583c9'),beats:[
  ['Dadi’s phone rings.',person('dadi',150,330,1.5,{cls:'inl'})+phone(420,190,incomingCall('Unknown'),'ringing',1.35)],
  ['“I am from your bank. Hurry!”',person('dadi',130,330,1.5,{r:'hold',mood:'oh'})+person('crook',510,330,1.5,{flip:1,l:'wave',cls:'inr'})+bubble(440,64,270,'Tell me the OTP!')],
  ['Hurry is the warning sign.',person('dadi',130,330,1.5,{r:'hold'})+`<g transform="translate(420 180)"><g class="pop"><path d="M0-110L125 100H-125z" fill="#ffb627" stroke="#0c2a30" stroke-width="10" stroke-linejoin="round"/><path d="M0-40v66" stroke="#0c2a30" stroke-width="18" stroke-linecap="round"/><circle cy="62" r="11" fill="#0c2a30"/></g></g>`],
  ['Hang up. Call the number on your card.',flameAt(140,235,1.35)+`<g transform="translate(415 190)"><g class="inr"><rect x="-150" y="-92" width="300" height="184" rx="20" fill="#0a3b46"/><path d="M-150-58h300v36h-300z" fill="#0c2a30"/><rect x="-124" y="12" width="248" height="48" rx="10" fill="#ffb627"/>${label(0,45,'Call your bank',25)}</g></g>`]]},
 {kind:'hear',question:'What do you do?',say:'Madam, your account will be blocked tonight. Tell me the OTP now, please hurry.',options:['Tell the OTP','Hang up','Ask for time'],answer:1,why:'You can always call back.'},
 {kind:'sort',question:'Would you tell a caller?',left:'Never',right:'Fine',cards:[['My PIN',0],['“I will call you back”',1],['My OTP',0],['My card number',0]],why:'PIN, OTP and card number stay with you.'},
 {kind:'pick',question:'Where is your bank’s real number?',options:['In the caller’s SMS','First search result','On my card'],answer:2,why:'Strangers cannot change your card.'}]},
{name:'Check your balance',more:[{title:'How frauds work',source:'Reserve Bank of India',url:'https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=53372'}],
activities:[
 {kind:'film',room:room('#ffd3c4','#ef9379'),beats:[
  ['A message comes to Dada.',person('dada',140,330,1.5,{r:'hold',cls:'inl'})+phone(420,190,`<rect x="-44" y="-60" width="88" height="56" rx="10" fill="#c9f2da" class="pop d1"/>`+label(0,-36,'You got',16)+label(0,-14,'₹5,000',21),'',1.4)],
  ['“Sent by mistake! Send it back!”',person('dada',130,330,1.5,{r:'hold'})+person('crook',510,330,1.5,{flip:1,l:'up',r:'up',cls:'inr'})+bubble(440,64,250,'Send it back!')],
  ['But his balance is the same.',person('dada',130,330,1.5,{r:'hold'})+phone(420,190,label(0,-44,'My bank',18)+label(0,-4,'₹8,200',28)+label(0,40,'No new money',13),'',1.4)],
  ['A message is not money. Open your bank app.',flameAt(160,230,1.45)+phone(420,190,label(0,-44,'My bank',18)+`<rect x="-42" y="-30" width="84" height="46" rx="10" fill="#c9f2da"/>`+label(0,2,'Balance',20),'',1.3)+tick(502,70,36,'pop d1')]]},
 {kind:'pick',question:'Where do you check?',options:['The message','My bank app','I ask the sender'],answer:1,why:'Your own app tells the truth.'},
 {kind:'spot',question:'Tap the biggest warning sign',rows:[['Message','You got ₹5,000'],['Message','Sent by mistake'],['Message','Send it back NOW']],answer:2,why:'Hurry is the trick.'},
 {kind:'pick',question:'The money really came. Now?',options:['Send it to a new number','Ask my bank to return it','Keep quiet'],answer:1,why:'Your bank sends it back safely.'}]},
{name:'Act in minutes',more:[{title:'Report a cyber crime',source:'Government of India',url:'https://cybercrime.gov.in'},{title:'Your rights if money is lost',source:'Reserve Bank of India',url:'https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=63011'}],
activities:[
 {kind:'film',room:room('#bdeaf0','#4faabb'),beats:[
  ['Oh no. The money is gone.',person('meena',200,330,1.6,{mood:'sad',l:'up',r:'up'})+rupeeNote(330,190,'flyl')+rupeeNote(330,230,'flyl d1')],
  ['Call 1930. Right away.',person('meena',130,330,1.5,{r:'hold'})+`<g transform="translate(420 180)"><g class="pop"><circle r="112" fill="#ffb627"/>${label(0,26,'1930',84)}</g></g>`],
  ['Then ring your bank.',person('meena',130,330,1.5,{r:'hold'})+`<g transform="translate(430 290)"><g class="inr"><path d="M-120-130L0-200 120-130z" fill="#0a3b46"/><path d="M-120-130h240v18h-240z" fill="#0c2a30"/>${[-90,-36,18,72].map(x=>`<rect x="${x}" y="-112" width="20" height="92" fill="#fff"/>`).join('')}<path d="M-130-20h260V8h-260z" fill="#0a3b46"/>${label(0,-142,'BANK',30,'#fff')}</g></g>`],
  ['Save every message and photo.',flameAt(150,230,1.45)+[0,1,2].map(i=>`<g transform="translate(${340+i*96} ${180+(i%2)*30}) rotate(${i*8-8})"><g class="pop d${i+1}"><rect x="-44" y="-70" width="88" height="140" rx="12" fill="#fff"/><rect x="-32" y="-52" width="56" height="20" rx="7" fill="#58c4d6"/><rect x="-22" y="-22" width="56" height="20" rx="7" fill="#ffb627"/><rect x="-32" y="8" width="50" height="20" rx="7" fill="#58c4d6"/></g></g>`).join('')]]},
 {kind:'order',question:'Money gone! Tap in order',steps:['Call 1930','Ring my bank','Report online'],lastOnly:true,why:'Two calls first. Then cybercrime.gov.in.'},
 {kind:'pick',question:'Delete the chat?',options:['Yes, it hurts to see','No, keep it all'],answer:1,why:'It helps the people looking into it.'},
 {kind:'hear',question:'Do you pay?',say:'I can get your lost money back. Just pay a small fee of five hundred rupees.',options:['Yes','No'],answer:1,why:'That is often a second trick.'}]}];

export const upiSafety: PlayCourse = {
  slug: "upi-safety",
  title: "Pay safely with UPI",
  certificateTitle: "Using UPI safely",
  description: "Five short stories and games about paying safely with UPI. Free.",
  lessons,
};
