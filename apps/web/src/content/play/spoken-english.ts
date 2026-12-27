import {
  asha, bag, box, bubble, cross, flameAt, label, person, ravi, room, tick,
} from "@/components/play/art";
import type { Lesson, PlayCourse } from "@/lib/play/types";

/**
 * "Introduce yourself in English", as five short stories and games.
 *
 * The teaching comes from docs/roadmaps/spoken-english.mjs. Change it there
 * first, then here. The final test is in spoken-english-bank.ts.
 */
const lessons: Lesson[] = [
{name:'Say your name',more: [
      {
        title: "Let’s Learn English, lesson 1",
        source: "VOA Learning English",
        url: "https://learningenglish.voanews.com/a/lets-learn-english-lesson-one/3111026.html",
      },
    ],
activities:[
 {kind:'film',room:room('#ffd3c4','#ef9379'),beats:[
  ['Hi, I’m Ravi.',asha(140,{})+ravi(500,{l:'wave',cls:'inr'})+bubble(430,66,190,'Hi, I’m Ravi.')],
  ['Hello, my name is Asha.',asha(140,{r:'wave'})+ravi(500)+box(300,70,330,60,'Hello, my name is Asha.')],
  ['Say your name slowly. It is new to them.',asha(140,{})+box(400,170,250,130,'A – sha',{s:56,f:'#ffb627'})],
  ['Nice to meet you!',asha(170,{l:'up'})+ravi(470,{l:'up'})+flameAt(320,230,1,'happy')+box(320,66,280,60,'Nice to meet you!')]]},
 {kind:'order',question:'Build the sentence',steps:['Hello,','my name','is Asha.'],why:'Hello, my name is Asha.'},
 {kind:'hear',calm:true,question:'What do you say back?',say:'Hi, I’m Ravi.',options:['Hi Ravi, I’m Asha.','Yes, you are Ravi.','Myself is fine.'],answer:0,why:'Use their name, then give yours.'},
 {kind:'pick',question:'Which word do you say slowest?',options:['Your name','Hello','is'],answer:0,why:'It is the one new word.'},
 { kind: "say", question: "Now you. Use your own name.", say: "Hello, my name is Asha.", why: "Slow and clear beats fast." }]},
{name:'Live or leave?',more: [
      {
        title: "It or eat",
        source: "Cambridge English",
        url: "https://www.cambridgeenglish.org/learning-english/activities-for-learners/a1p051-it-or-eat",
      },
      {
        title: "Long and short “i”",
        source: "Cambridge English",
        url: "https://www.cambridgeenglish.org/learning-english/activities-for-learners/b1s005-long-and-short-i",
      },
    ],
activities:[
 {kind:'film',room:room('#bdeaf0','#58b9ca'),beats:[
  ['I live in Pune.',asha(150,{r:'wave'})+`<g transform="translate(430 312)"><g class="pop"><path d="M-96-96L0-176 96-96z" fill="#d8431f"/><rect x="-78" y="-96" width="156" height="96" fill="#fff"/><rect x="-18" y="-62" width="36" height="62" fill="#7a4319"/>${label(0,-106,'Pune',24,'#fff')}</g></g>`],
  ['Leave means go away.',`<g class="inl">${bag(300,330)}</g>`+asha(210,{l:'wave',cls:'inl'})+box(440,120,190,80,'Bye!',{s:38})],
  ['Live is short. Leave is long.',box(190,190,190,150,'live',{s:52,f:'#ffb627'})+box(460,190,300,150,'leeeave',{s:52,cls:'pop d2'})],
  ['For your home, say live.',flameAt(180,230,1.45)+box(440,180,280,90,'I live in…',{s:44})]]},
 {kind:'hear',calm:true,question:'Which word do you hear?',say:'I live in Pune.',options:['live','leave'],answer:0,why:'Short sound. It means your home.'},
 {kind:'sort',question:'Short sound or long?',left:'Short',right:'Long',cards:[['live',0],['leave',1],['sheep',1],['ship',0]],why:'Say each pair aloud.'},
 {kind:'pick',question:'Your home is in Nagpur.',options:['I live in Nagpur.','I leave in Nagpur.','I am live Nagpur.'],answer:0,why:'“I live in”, then the place.'},
 { kind: "say", question: "Now you. Use your own place.", say: "I live in Pune.", why: "Keep “live” short." }]},
{name:'The small word',more: [
      {
        title: "Words for work and jobs",
        source: "Cambridge English",
        url: "https://www.cambridgeenglish.org/learning-english/activities-for-learners/a1v056-vocabulary-for-work-and-jobs",
      },
    ],
activities:[
 {kind:'film',room:room('#e7d6f5','#a583c9'),beats:[
  ['I am teacher. Something is missing.',asha(130,{mood:'oh'})+box(420,170,330,90,'I am ___ teacher',{s:34})],
  ['I am a teacher.',asha(130,{l:'up'})+box(420,170,330,90,'I am a teacher',{s:36,f:'#ffb627'})+tick(585,122,28,'pop d1')],
  ['Vowel sound? Say an.',ravi(520,{l:'wave'})+box(230,170,350,90,'I am an engineer',{s:36,f:'#ffb627'})],
  ['Never skip the small word.',flameAt(170,230,1.45)+box(370,180,110,120,'a',{s:70})+box(510,180,130,120,'an',{s:64,cls:'pop d1'})]]},
 {kind:'sort',question:'Is it a or an?',left:'a',right:'an',cards:[['teacher',0],['engineer',1],['electrician',1],['driver',0]],why:'Vowel sound takes “an”.'},
 {kind:'spot',question:'Tap the mistake',rows:[['Asha','I am a teacher'],['Ravi','I am electrician'],['Dada','I am retired']],answer:1,why:'I am an electrician.'},
 {kind:'pick',question:'Which one is right?',options:['I am a retired.','I am retired.','I am retire.'],answer:1,why:'Or: I am a retired teacher.'},
 { kind: "say", question: "Now you. Use your own work.", say: "I am a teacher.", why: "Keep the small word." }]},
{name:'Slow down, please',more: [
      {
        title: "Ask people to repeat",
        source: "engVid",
        url: "https://www.engvid.com/polite-english-how-to-ask-people-to-repeat-themselves/",
      },
    ],
activities:[
 {kind:'film',room:room('#c9f2da','#6cbf95'),beats:[
  ['They speak too fast.',person('dadi',140,330,1.5,{mood:'oh'})+ravi(500,{l:'wave'})+box(330,58,400,56,'blah-blah-Tuesday-blah-blah',{s:25})],
  ['Do not just nod.',person('dadi',150,330,1.5,{})+box(420,180,260,90,'Yes, yes…',{s:42})+cross(540,130,34,'pop d1')],
  ['Could you please say that again slowly?',person('dadi',140,330,1.5,{r:'wave'})+ravi(520)+box(330,50,400,82,['Could you please','say that again slowly?'],{s:25,f:'#ffb627'})],
  ['Then say it back. Tuesday at ten?',flameAt(150,235,1.35)+box(430,180,310,110,'Tuesday at ten?',{s:38})+tick(580,125,32,'pop d1')]]},
 {kind:'order',question:'Build the sentence',steps:['Could you please','say that again','slowly?'],why:'Let your voice go up at the end.'},
 {kind:'pick',question:'You just did not hear. The short way?',options:['Sorry?','What!','Yes, yes.'],answer:0,why:'With your voice going up.'},
 {kind:'pick',question:'You missed the last part.',options:['Just nod','Could you say the last part again?','Speak louder!'],answer:1,why:'It tells them exactly what you need.'},
 { kind: "say", question: "Now you, in one breath", say: "Could you please say that again slowly?", why: "Now it is ready when you need it." }]},
{name:'Put it together',more: [
      {
        title: "Let’s Learn English, lesson 2",
        source: "VOA Learning English",
        url: "https://learningenglish.voanews.com/a/lets-learn-english-lesson-2-hello/3113733.html",
      },
    ],
activities:[
 {kind:'film',room:room('#ffe3a8','#e8b04a'),beats:[
  ['Hello, my name is Asha.',asha(140,{r:'wave',cls:'inl'})+box(420,110,330,66,'My name is Asha.')],
  ['I live in Pune.',asha(140)+box(420,110,330,66,'My name is Asha.',{cls:''})+box(420,186,330,66,'I live in Pune.')],
  ['I am a teacher.',asha(140)+box(420,110,330,66,'My name is Asha.',{cls:''})+box(420,186,330,66,'I live in Pune.',{cls:''})+box(420,262,330,66,'I am a teacher.')],
  ['And you? Now say yours aloud.',flameAt(320,230,1.5,'happy')+person('dadi',110,330,1.3,{l:'up'})+person('raj',530,330,1.3,{l:'up',flip:1})]]},
 {kind:'order',question:'Tap in the order you learned',steps:['My name','Where I live','What I do','And you?'],why:'End with a question.'},
 {kind:'hear',calm:true,question:'What do they want to know?',say:'What do you do?',options:['My work','My home','My name'],answer:0,why:'Say: I am a…'},
 {kind:'pick',question:'You make a small mistake. You…',options:['Stop and say sorry','Keep going','Start again'],answer:1,why:'They understood you.'},
 { kind: "say", question: "Say all of it, as yourself", say: "Hello, my name is Asha. I live in Pune. I am a teacher. And you?", why: "Today, say it to one real person." }]}];

export const spokenEnglish: PlayCourse = {
  slug: "spoken-english",
  title: "Speak English",
  certificateTitle: "Spoken English: introduce yourself",
  description: "Five short stories and games. Learn to introduce yourself in English. Free.",
  lessons,
};
