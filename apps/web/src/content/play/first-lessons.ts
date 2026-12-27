import {
  arrow, asha, bottle, box, bubble, cross, flameAt, label, paper, person, phone, room, rupeeNote, sheet, terminal, tick,
} from "@/components/play/art";
import type { Activity, Beat, PlayCourse } from "@/lib/play/types";

/**
 * One playable first lesson for each roadmap that is otherwise read.
 *
 * The facts are shortened from the opening days of docs/roadmaps/<slug>.mjs.
 * These courses have no final test: their self-checks have written answers
 * and no options, so nothing can mark them. Until a bank of questions is
 * written and checked for one, it must not offer a certificate.
 */
const sort = (question: string, left: string, right: string, cards: [string, number][], why: string): Activity =>
  ({ kind: "sort", question, left, right, cards, why });
const pick = (question: string, options: string[], answer: number, why: string): Activity =>
  ({ kind: "pick", question, options, answer, why });
const order = (question: string, steps: string[], why: string): Activity =>
  ({ kind: "order", question, steps, why });
const spot = (question: string, rows: [string, string][], answer: number, why: string): Activity =>
  ({ kind: "spot", question, rows, answer, why });

const course = (
  slug: string, title: string, days: number, name: string, scenery: string, beats: Beat[], ...games: Activity[]
): PlayCourse => ({
  slug,
  title,
  description: `${title}: play the first lesson. A short story and quick games. Free.`,
  roadmapDays: days,
  lessons: [{ name, more: [], activities: [{ kind: "film", room: scenery, beats }, ...games] }],
});

export const FIRST_LESSONS: PlayCourse[] = [
course('excel-at-work','Excel at work',20,'One number, one home',room('#c9f2da','#6cbf95'),[
 ['Raj types 18% into every formula.',person('raj',120,330,1.5,{r:'hold'})+sheet(410,180,[['Pen','=10*0.18'],['Book','=90*0.18'],['Bag','=500*0.18']],['0-1','1-1','2-1'])],
 ['Then the rate changes.',person('raj',120,330,1.5,{mood:'oh'})+box(420,180,290,130,'18%  →  12%',{s:46,f:'#ffb627'})],
 ['Now he must fix every one.',person('raj',120,330,1.5,{mood:'sad',l:'up',r:'up'})+sheet(410,180,[['Pen','=10*0.18'],['Book','=90*0.12'],['Bag','=500*0.18']],['0-1','2-1'])],
 ['Give the rate one cell. Change it once.',flameAt(130,235,1.35)+sheet(410,180,[['Rate','12%'],['Pen','=10*Rate'],['Book','=90*Rate']],['0-1'])]],
 spot('Tap the formula that will cause trouble',[['Cell C2','=A2*0.18'],['Cell C3','=A3*TaxRate'],['Cell C4','=A4*$B$1']],0,'The rate is hidden inside it.'),
 sort('Is it good for a table?','Bad','Good',[['One row per order',1],['Blank rows',0],['Merged cells',0],['One column per detail',1]],'Then you can sort and filter it.'),
 pick('Copy =A1*$B$1 one row down. You get…',['=A2*$B$1','=A2*$B$2','=A1*$B$1'],0,'The $ keeps B1 in place.')),
course('data-analyst','Data analyst',91,'Ask a clear question',room('#bdeaf0','#58b9ca'),[
 ['The boss asks: why are sales down?',person('dada',500,330,1.5,{flip:1,l:'wave'})+asha(140,{mood:'oh'})+bubble(420,64,290,'Why are sales down?')],
 ['Which sales? Where? When?',asha(130,{r:'wave'})+box(330,110,150,70,'What?',{s:32})+box(460,190,170,70,'Where?',{s:32,cls:'pop d1'})+box(340,270,160,70,'When?',{s:32,cls:'pop d2'})],
 ['Online orders. Pune. Last month.',asha(130)+box(420,110,280,64,'Online orders',{f:'#ffb627',s:30})+box(420,184,280,64,'Pune',{f:'#ffb627',s:30,cls:'pop d1'})+box(420,258,280,64,'Last month',{f:'#ffb627',s:30,cls:'pop d2'})],
 ['A clear question can be answered.',flameAt(150,235,1.35)+`<g transform="translate(430 290)"><rect x="-150" y="-220" width="300" height="230" rx="18" fill="#fff"/>${[150,120,130,70].map((h,i)=>`<rect class="pop d${i}" x="${-118+i*62}" y="${-h-10}" width="44" height="${h}" rx="7" fill="${i===3?'#d8431f':'#2f9cb0'}"/>`).join('')}</g>`]],
 sort('Can data answer it?','Too vague','Clear',[['Orders in Pune in May',1],['Is business good?',0],['Why are sales down?',0],['New users last week',1]],'Say what, who and when.'),
 pick('Which tool is in nearly every analyst job?',['SQL','Python','Photoshop'],0,'Learn SQL and a spreadsheet first.'),
 pick('Two jobs, same title. What do you read?',['The duties','The title again','The logo'],0,'Titles get mixed up. Duties don’t.')),
course('git-and-github','Git and GitHub',12,'Save with a reason',room('#ffd3c4','#ef9379'),[
 ['Asha changes her code all day.',asha(120,{r:'hold'})+terminal(420,180,[['fix login','#ffb627'],['new button','#8fdce8'],['delete old file','#ff9d82']])],
 ['She saves it all as “work”.',asha(120)+terminal(420,180,[['git commit'],['  "work"','#ffb627']])],
 ['Later, a bug. Which change did it?',asha(120,{mood:'sad',l:'up',r:'up'})+box(330,190,110,90,'work',{s:30})+box(450,190,110,90,'work',{s:30,cls:'pop d1'})+box(570,190,110,90,'work',{s:30,cls:'pop d2'})],
 ['Small saves. Clear notes.',flameAt(130,235,1.35)+box(430,110,320,62,'Fix login error',{s:28})+box(430,186,320,62,'Add pay button',{s:28,cls:'pop d1'})+box(430,262,320,62,'Remove old file',{s:28,cls:'pop d2'})]],
 order('Save one change',['Edit the file','git add','git commit'],'Edit, stage, commit.'),
 pick('Edit, git add, then edit again. git status shows…',['Only the first edit','The file in both lists','Nothing'],1,'One part is staged. The new edit is not.'),
 pick('Which one stages only part of a file?',['git add -p','git status -p','git diff -p'],0,'It asks you about each piece.'),
 pick('What puts a new file in your next commit?',['git add','git log','git status'],0,'The others only look.')),
course('linux-command-line','Linux',15,'Talk to the computer',room('#e7d6f5','#a583c9'),[
 ['This is the shell. You type, it acts.',person('raj',120,330,1.5,{r:'hold'})+terminal(420,180,[['$ _']])],
 ['The first word is the program.',person('raj',120,330,1.5)+terminal(420,180,[['$ ls','#ffb627'],['photos  notes.txt']])],
 ['Flags change how it works.',person('raj',120,330,1.5,{r:'wave'})+terminal(420,180,[['$ ls -la','#ffb627'],['photos'],['notes.txt']])],
 ['See a #? That is full power. Careful!',flameAt(130,235,1.35)+terminal(420,180,[['root@pc #','#ff9d82']])]],
 pick('What does -la mean?',['Two flags: -l and -a','One flag','A file name'],0,'Short flags can join up.'),
 spot('Tap the one with full power',[['Prompt','asha ~ $'],['Prompt','root ~ #'],['Prompt','ravi ~ $']],1,'# usually means you are root.'),
 sort('Where does this path start?','Right here','The very top',[['/etc',1],['notes.txt',0],['../photos',0],['/home/asha',1]],'A path that begins with / starts at the top.')),
course('java-spring-boot','Java and Spring Boot',38,'How Java runs',room('#ffe3a8','#e8b04a'),[
 ['You write Java.',asha(120,{r:'hold'})+terminal(420,180,[['class Hello {','#ffb627'],['  ...'],['}','#ffb627']])],
 ['javac turns it into bytecode.',box(160,180,200,110,'Hello.java',{s:32})+arrow(320,180)+box(480,180,210,110,'Hello.class',{s:32,f:'#ffb627',cls:'pop d2'})],
 ['The JVM runs it.',box(150,180,200,110,'Hello.class',{s:32,f:'#ffb627'})+arrow(300,180)+`<g transform="translate(460 180)"><g class="pop d2"><circle r="92" fill="#0a3b46"/>${label(0,18,'JVM',52,'#fff')}</g></g>`],
 ['Busy parts get faster as it runs.',flameAt(150,235,1.35)+box(440,180,300,120,['JIT makes','busy code fast'],{s:34})]],
 order('Tap in order',['Write the code','javac makes bytecode','The JVM runs it','JIT speeds up busy parts'],'Three stages after you write it.'),
 pick('Is Java compiled or interpreted?',['Both','Only compiled','Only interpreted'],0,'Compiled, run, then compiled again.'),
 pick('Which Java do you pick for this course?',['17 or 21','8','The oldest'],0,'They get long support.')),
course('medical-coding','Medical coding',40,'Code what is written',room('#bdeaf0','#58b9ca'),[
 ['A patient sees the doctor.',person('dadi',150,330,1.5,{r:'hold'})+person('dada',480,330,1.5,{flip:1,extra:'<path d="M-14-94Q-16-66 0-64Q16-66 14-94" fill="none" stroke="#0c2a30" stroke-width="4"/><circle cy="-62" r="6" fill="#58c4d6" stroke="#0c2a30" stroke-width="3"/>'})],
 ['The doctor writes a note.',person('dada',150,330,1.5,{r:'hold',extra:'<path d="M-14-94Q-16-66 0-64Q16-66 14-94" fill="none" stroke="#0c2a30" stroke-width="4"/>'})+paper(430,180,'Fever')],
 ['You turn the note into codes.',paper(170,180,'Fever','')+arrow(320,180)+box(490,180,180,110,'R50.9',{s:42,f:'#ffb627',cls:'pop d2'})],
 ['Not in the note? Do not code it.',flameAt(150,235,1.35)+paper(420,180,'?')+cross(500,95,36,'pop d1')]],
 sort('Which kind of code?','Why they came','What was done',[['Fever',0],['Blood test',1],['X-ray',1],['Broken arm',0]],'A claim needs both.'),
 pick('You feel sure, but the note doesn’t say it.',['Leave it out','Code it anyway','Guess'],0,'If it isn’t written, you can’t code it.'),
 pick('A site offers a free full CPT list. You…',['Don’t use it','Download it','Share it'],0,'The AMA owns CPT. Copies are often old.')),
course('startup-finance','Startup finance',48,'Who pays, and when',room('#c9f2da','#6cbf95'),[
 ['Raj has an idea.',person('raj',200,330,1.5,{l:'up'})+`<g transform="translate(400 160)"><g class="pop"><circle r="62" fill="#ffb627"/><rect x="-24" y="56" width="48" height="34" rx="8" fill="#0c2a30"/><path d="M-18 6L0 26 18 6M0 26v30" fill="none" stroke="#a65f00" stroke-width="7" stroke-linecap="round"/></g></g>`],
 ['An angel backs the person.',person('raj',150,330,1.5)+person('dadi',500,330,1.5,{flip:1,cls:'inr'})+rupeeNote(330,190,'flyr')],
 ['A Series A fund backs the numbers.',person('dada',500,330,1.5,{flip:1})+`<g transform="translate(230 290)">${[50,85,125,180].map((h,i)=>`<rect class="pop d${i}" x="${-130+i*66}" y="${-h}" width="48" height="${h}" rx="7" fill="#0a3b46"/>`).join('')}</g>`],
 ['Each stage asks a new question.',flameAt(140,235,1.35)+box(430,125,300,80,'Who are you?',{s:34})+box(430,235,300,80,'Does it grow?',{s:34,f:'#ffb627',cls:'pop d1'})]],
 order('Tap from first to last',['Own savings','Angel','Seed','Series A'],'Each round is bigger, with more checks.'),
 pick('No product yet. An angel mostly looks at…',['The founder','A five-year profit plan','The office'],0,'There are no numbers to check yet.'),
 pick('A fund is near the end of its life. It wants…',['Its money back soon','To wait ten years','A new logo'],0,'Always ask how old the fund is.')),
course('amazon-ads','Amazon ads',27,'Who gets the sale?',room('#ffd3c4','#ef9379'),[
 ['Asha pays for an ad.',asha(130,{r:'wave'})+phone(420,185,bottle(0,0,.95)+label(0,72,'Ad',20),'',1.4)],
 ['A buyer taps it.',person('raj',130,330,1.5,{r:'hold'})+phone(420,185,bottle(0,-22,.8)+`<rect x="-42" y="36" width="84" height="32" rx="10" fill="#ffb627"/>`+label(0,58,'Buy now',17),'',1.4)],
 ['But another seller has the Buy button.',asha(130,{mood:'oh'})+phone(400,185,bottle(0,-22,.8)+`<rect x="-42" y="36" width="84" height="32" rx="10" fill="#ff7d5c"/>`+label(0,58,'Seller B',17),'',1.4)],
 ['Win the button first. Then advertise.',flameAt(150,235,1.35)+box(430,180,280,110,'Buy now',{s:52,f:'#ffb627'})+tick(560,125,34,'pop d1')]],
 sort('Does it help you win the button?','No','Yes',[['A better price',1],['A bigger ad budget',0],['Stock near the buyer',1],['Fast delivery',1]],'Price, delivery, seller score and stock.'),
 pick('Ads cost more per sale. Ads didn’t change. Check first…',['Who has the button','Raise the bids','A new photo'],0,'Someone else may be getting your sales.'),
 pick('Many visits, few buyers. Fix…',['The page','The ads','The bids'],0,'Ads bring people. The page sells.')),
course('thinking-under-uncertainty','Think clearly',24,'The map is not the place',room('#e7d6f5','#a583c9'),[
 ['Raj follows his map.',person('raj',150,330,1.5,{r:'hold',cls:'inl'})+`<g transform="translate(420 180)"><g class="pop"><path d="M-130-80L-44-100 44-80 130-100V80L44 100-44 80-130 100z" fill="#fff1d1"/><path d="M-44-100V80M44-80V100" stroke="#d8b878" stroke-width="4"/><path d="M-110 60Q-40-60 20 10T110-60" fill="none" stroke="#d8431f" stroke-width="9" stroke-dasharray="18 13"/></g></g>`],
 ['The map shows a road. He sees a river.',`<path d="M350 282Q420 300 380 360H640V282z" fill="#2f9cb0"/><path d="M430 312h50M520 330h50M560 300h40" stroke="#bdeaf0" stroke-width="6" stroke-linecap="round"/>`+person('raj',180,330,1.5,{mood:'oh',r:'up',l:'up'})],
 ['Believe the river, not the map.',person('raj',150,330,1.5,{r:'hold'})+box(420,130,240,80,'My map',{s:38})+cross(540,95,30,'pop d1')+box(420,240,240,80,'What I see',{s:38,f:'#ffb627',cls:'pop d1'})],
 ['Surprised? Check your map.',flameAt(320,230,1.55)]],
 sort('A measure, or the real thing?','A measure','Real thing',[['Exam marks',0],['Understanding',1],['5-star rating',0],['Good quality',1]],'A score only points at the real thing.'),
 pick('Something surprises you. First doubt…',['Your idea of it','The world','Nobody'],0,'The world is never wrong. Ideas can be.'),
 pick('You really know a topic when you can…',['Predict what happens','Talk about it well','Explain it afterwards'],0,'Explaining later is much easier.'))
];
