/**
 * Using UPI safely — five days, one week.
 *
 * The first roadmap in "Everyday skills" (migration 0038). Written for any
 * adult who already pays by UPI, including somebody whose son or daughter
 * set the app up for them. One situation a day, each one a trick people in
 * India actually lose money to, and each one ending in a habit rather than
 * a fact.
 *
 * ONE MODULE, FIVE DAYS, BELOW THE 8–12 CONVENTION ON PURPOSE. The subject
 * is finished in five sittings. Padding it to eight would mean three days
 * nobody needs in front of the one that says to call 1930.
 *
 * NO INTERVIEW QUESTIONS. Nobody is interviewed on this.
 *
 * NO SELF-CHECKING RESOURCE. No free source we could verify marks this
 * subject. The no-score quiz on each day is where a reader tries the
 * decision before seeing the reasoning; the worked example above it shows
 * the answer openly, as every `choose` step does.
 *
 * NOBODY IS EVER ASKED FOR A PIN, an OTP, or to send a real payment. Every
 * task is looking, writing down, or saying aloud. Keep it that way.
 *
 * Sourcing notes:
 * - NPCI's own Safety Shield page is the obvious anchor and is absent: the
 *   host returns 403 to our link checker, so rule 2 forbids publishing it.
 *   Same call as Metaculus and cdc.gov.
 * - RBI's BE(A)WARE booklet is linked through its press release. The PDF
 *   address answers a script with an HTML page, so a 200 there proves
 *   nothing; the release page is real text and links to the booklet.
 * - RBI's new customer-liability directions start on 1 January 2027. Day 5
 *   links the release and deliberately states no rupee figure or number of
 *   days, because those are exactly what changes. Recheck it on review.
 */
export default {
  slug: "upi-safety",
  title: "Using UPI safely",
  summary:
    "Five short days on paying by phone without being tricked: what your PIN does, how to read a payment screen, and what to do in the first minutes if money goes.",
  subjectTags: ["upi", "payments", "scams", "phone", "everyday", "safety"],
  category: "everyday",
  difficulty: "beginner",
  estimatedWeeks: 1,
  cert: "none",
  reviewCadence: "quarterly",
  licenseNote: null,

  modules: [
    {
      title: "Five habits that keep your money yours",
      weekRange: "Week 1",
      objective:
        "Recognise the common UPI tricks while they are happening, and know the first two calls to make if one works.",
      deliverable:
        "A card with your five rules, your bank's real number and 1930, kept where you can reach it without your phone.",
      estHours: 0.9,
      nodes: [
        {
          title: "Your PIN only sends money",
          summary: "Money arrives by itself. You never need a PIN or a scan to receive it.",
          learningObjectives: [
            "Say when a UPI PIN is needed and when it is not",
            "Refuse a request to scan a code to receive money",
            "Explain the rule to one other person",
          ],
          whyToday:
            "This one rule stops a whole family of tricks. If you know that receiving needs nothing from you, every message that says otherwise gives itself away.",
          principle: "To receive money, you do nothing at all.",
          commonMistake:
            "Thinking the PIN is a kind of signature that confirms money coming in. It is a key that opens your account, and it only lets money out.",
          challenge:
            "Tell one person at home the rule in your own words: I never scan or enter my PIN to receive money. Then ask them to say it back.",
          challengeMinutes: 5,
          estMinutes: 10,
          points: 25,
          difficulty: "intro",
          topics: [
            { title: "What the PIN does", detail: "It approves money leaving your account. Checking your balance also asks for it. Receiving never does." },
            { title: "What a QR code does", detail: "It fills in who you are paying, so you do not have to type it. Scanning is the first step of a payment, never of a receipt." },
            { title: "Where it gets used against you", detail: "Selling something online, a refund, a prize or a cashback. Each is a moment when you expect money and are less careful." },
          ],
          steps: [
            {
              kind: "choose",
              title: "A buyer sends you a QR code",
              factsLabel: "You are selling an old table",
              facts: [
                { label: "The buyer offers", value: "₹2,000" },
                { label: "The buyer sends", value: "a QR code" },
                { label: "The buyer says", value: "scan, then PIN" },
              ],
              promptLabel: "What to do",
              options: [
                "Scan it and enter my PIN to receive the ₹2,000",
                "Refuse. I never scan or enter a PIN to receive money",
              ],
              correctIndex: 1,
              explanation:
                "Scanning and entering your PIN would send ₹2,000 to the buyer. A real buyer needs only your UPI ID or phone number, and the money arrives without you touching anything.",
              note: "If they insist, or say their app works differently, stop the sale. The hurry is part of the trick.",
              ctaLabel: "I would refuse",
            },
            {
              kind: "turn",
              title: "Say the rule to someone",
              timeLabel: "About 5 minutes",
              body: "A rule you have said aloud is easier to remember when somebody is rushing you.",
              thenText: "Tell one person: I never scan or enter my PIN to receive money. Ask them to say it back in their own words.",
              doneWhenText: "They can tell you why a buyer never needs you to scan anything.",
              doneWhenNote: "Nobody around? Say it aloud to yourself, then send it to a family chat.",
              ctaLabel: "I said it to someone",
            },
          ],
          checks: [
            { question: "Someone wants to pay you. What do you need to do in your UPI app?", answer: "Nothing. You can share your UPI ID or number, and the money arrives by itself." },
            { question: "What happens if you scan a code and enter your PIN?", answer: "Money leaves your account. That is all scanning and a PIN can do together." },
            { question: "Why do these tricks often begin with a sale or a refund?", answer: "Because you are expecting money, so a step that seems to bring it feels normal." },
          ],
          faq: [
            { question: "Does checking my balance need the PIN?", answer: "Yes. That is safe when you open your own app and choose it yourself. It is not something to do because a caller told you to." },
            { question: "Is it safe to share my UPI ID?", answer: "It lets people pay you, and nobody can take money with the ID alone. Your PIN and any OTP are the parts to keep to yourself." },
          ],
          quiz: [
            {
              question: "A message says you won ₹5,000 cashback. It asks you to scan a code and enter your PIN to claim it. What is really happening?",
              options: ["The cashback is being added", "You are about to pay someone", "Your bank is checking who you are"],
              correctIndex: 1,
              explanation: "A scan followed by a PIN is a payment, whatever the message calls it. Real cashback arrives on its own.",
            },
            {
              question: "A shop owes you a refund. What should you have to enter?",
              options: ["Nothing", "Only the PIN", "The PIN and the OTP"],
              correctIndex: 0,
              explanation: "Refunds are money coming in, so they need nothing from you.",
            },
          ],
          resources: [
            {
              type: "read",
              title: "Avoid UPI frauds — do not fall prey",
              url: "https://www.axis.bank.in/fraud-awareness/types-of-scams/avoid-upi-frauds-do-not-fall-prey",
              sourceName: "Axis Bank",
              editorNote: "Short, and it walks through this exact trick happening to a seller. Useful whichever bank you use.",
            },
          ],
        },
        {
          title: "Read the name before you pay",
          summary: "Your app shows who will get the money. Reading that name is the last check you have.",
          learningObjectives: [
            "Find the receiver's name on a payment screen",
            "Decide what to do when the name is not the one you expected",
            "Check the amount and the name in the same look",
          ],
          whyToday:
            "Yesterday was about someone tricking you into paying. Today is about paying on purpose and still sending it to the wrong person, by a wrong digit or a swapped sticker.",
          principle: "The number can be wrong and look right. The name tells you.",
          commonMistake:
            "Reading the amount carefully and the name not at all. The amount is the part you typed, so it is the part least likely to surprise you.",
          challenge:
            "Open your UPI app and look at your last three payments. For each one, read the name and say who it is. Do not send anything.",
          challengeMinutes: 5,
          estMinutes: 10,
          points: 25,
          difficulty: "intro",
          topics: [
            { title: "Where the name appears", detail: "After you enter a number or scan a code, and before the PIN page. It is the registered name, not the one you saved." },
            { title: "Shops can look different", detail: "A shop may show the owner's name or a company name. Ask the shopkeeper what should appear, before you pay." },
            { title: "Stickers get swapped", detail: "A code on a counter can be covered by somebody else's. The name on your screen is what catches it." },
          ],
          steps: [
            {
              kind: "choose",
              title: "The name looks wrong",
              factsLabel: "You are paying your friend Meena",
              facts: [
                { label: "Amount", value: "₹850" },
                { label: "Name on screen", value: "R K Traders" },
              ],
              promptLabel: "What to do",
              options: ["Stop, call Meena and check", "Pay anyway. The number is probably right"],
              correctIndex: 0,
              explanation:
                "One wrong digit sends the money to a stranger, and getting it back is slow and uncertain. A call takes a minute.",
              note: "Sometimes there is a good reason, such as a number registered to someone else at home. Let Meena tell you that, before you pay.",
              ctaLabel: "I would call first",
            },
            {
              kind: "turn",
              title: "Read three names",
              timeLabel: "About 5 minutes",
              body: "This is only looking. Do not send any money for this lesson.",
              thenText: "Open your payment history. For your last three payments, read the name aloud and say who or what it was.",
              doneWhenText: "You have found where your app shows the receiver's name.",
              doneWhenNote: "A payment you do not recognise? Go straight to day 5.",
              ctaLabel: "I found the names",
            },
          ],
          checks: [
            { question: "When does the receiver's name appear?", answer: "After the number or code, and before the PIN page. That gap is your moment to check." },
            { question: "The name is not the one you expected. What comes first?", answer: "Stop and ask the person, using a number you already have." },
            { question: "How does reading the name protect you at a shop?", answer: "If the shop's code was covered with another one, the wrong name shows on your screen before you pay." },
          ],
          faq: [
            { question: "I sent money to the wrong person. What now?", answer: "Tell your bank and use the help option on that payment in your app straight away. Keep the reference number. Getting it back is not certain, which is why the name matters first." },
            { question: "Should I send ₹1 first to test?", answer: "For a large amount to someone new, a small payment first is sensible. Ask them to confirm it arrived before you send the rest." },
          ],
          quiz: [
            {
              question: "You scan the code at your usual vegetable stall. An unfamiliar name appears. What is the best next step?",
              options: ["Pay, since the code is on their stall", "Ask the stallholder what name should show", "Pay a smaller amount"],
              correctIndex: 1,
              explanation: "It may be the owner's registered name, or a sticker placed over theirs. Asking settles it either way.",
            },
          ],
          resources: [
            {
              type: "read",
              title: "How to stay safe from UPI fraud",
              url: "https://jupiter.money/blog/how-to-stay-safe-from-upi-fraud/",
              sourceName: "Jupiter",
              editorNote: "Read the list of common scams and the part on checking the name. It is a payment company's blog, so skip anything about its own app.",
            },
          ],
        },
        {
          title: "When a caller wants to help",
          summary: "Hurry is the warning sign. End the call, then ring your bank on a number you trust.",
          learningObjectives: [
            "Name three things a real bank will not ask for on a call",
            "End a call politely without explaining yourself",
            "Find your bank's number from a source you trust",
          ],
          whyToday:
            "The first two days were about screens. This one is about a voice, which is harder, because hanging up on somebody feels rude.",
          principle: "You can always hang up and call back.",
          commonMistake:
            "Staying on the line to prove the caller wrong. Every extra minute is time for them to find the thing that worries you.",
          challenge:
            "Find the customer care number printed on the back of your bank card. Write it on paper and save it in your phone under your bank's name.",
          challengeMinutes: 5,
          estMinutes: 12,
          points: 25,
          difficulty: "intro",
          topics: [
            { title: "What they ask for", detail: "A PIN, an OTP, your card number, or an app that shows them your screen. Any one of these is enough to end the call." },
            { title: "Why screen sharing matters", detail: "If they can see your screen, they can see what you type and the messages that arrive, including an OTP." },
            { title: "How they create hurry", detail: "Your account will close today, your electricity will be cut, a parcel is held. The aim is that you act before you think." },
            { title: "Which number to trust", detail: "The one on your card, your passbook or in your bank's own app. Numbers found by searching online can be placed there by the same people." },
          ],
          steps: [
            {
              kind: "choose",
              title: "A call from \"bank customer care\"",
              factsLabel: "The caller says",
              facts: [
                { label: "Your account", value: "blocked today" },
                { label: "The fix", value: "install an app" },
                { label: "The app", value: "shows your screen" },
              ],
              promptLabel: "What to do",
              options: [
                "Install it, because the account may be blocked",
                "Give only the OTP, not the PIN",
                "End the call and ring the number on my bank card",
              ],
              correctIndex: 2,
              explanation:
                "A screen-sharing app or a single OTP can be enough for the caller to take your money. If something really is wrong, your bank will tell you when you ring them.",
              note: "You do not owe a caller an explanation. \"I will call the bank myself\" is a complete answer.",
              ctaLabel: "I would hang up and ring",
            },
            {
              kind: "turn",
              title: "Save the real number",
              timeLabel: "About 5 minutes",
              body: "Do this now, while nobody is rushing you.",
              thenText: "Turn over your bank card and find the customer care number. Save it in your phone, and write it on paper too.",
              doneWhenText: "You could ring your bank tomorrow without searching for the number.",
              doneWhenNote: "No card? Your passbook or your bank's own app has it.",
              ctaLabel: "I saved the number",
            },
          ],
          checks: [
            { question: "Name three things to refuse on any call.", answer: "Your PIN, an OTP, and installing an app that shares your screen. Card numbers belong on the list too." },
            { question: "Why not search online for the bank's number?", answer: "Fake numbers can appear in search results. The one on your card cannot be changed by a stranger." },
            { question: "What does hurry tell you?", answer: "That someone wants you to act before you check. A real problem will still be there after you ring back." },
          ],
          faq: [
            { question: "What if it really was my bank?", answer: "Then ringing them back loses nothing. The staff there can see whether there is a problem with your account." },
            { question: "The caller knew my name and account details. Does that prove it?", answer: "No. Names, phone numbers and even part of an account number can be bought or leaked. Knowing them is not proof." },
            { question: "Can I report the call?", answer: "Yes. If you have not lost money, the government's Chakshu page takes reports of suspicious calls and messages. If you have lost money, call 1930 first." },
          ],
          quiz: [
            {
              question: "A caller says he is from the electricity office. Your power will be cut tonight unless you install an app to update your details. What do you do?",
              options: ["Install it, then remove it later", "End the call and check using the number on your bill", "Ask him to send the link by message instead"],
              correctIndex: 1,
              explanation: "It is the same trick with a different name on it. A number you already have, such as the one on your bill, settles it.",
            },
            {
              question: "The caller asks for only the OTP and says the PIN is private. Is that safer?",
              options: ["Yes, the PIN is what matters", "No, an OTP can approve something in your name"],
              correctIndex: 1,
              explanation: "Asking for less is meant to sound honest. An OTP can be all they still need.",
            },
          ],
          resources: [
            {
              type: "read",
              title: "BE(A)WARE — a booklet on how financial frauds work",
              url: "https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=53372",
              sourceName: "Reserve Bank of India",
              editorNote: "The regulator's own list of tricks. Open the booklet from this page and read only the part on screen-sharing apps today.",
            },
            {
              type: "tool",
              title: "Chakshu — report a suspicious call or message",
              url: "https://sancharsaathi.gov.in/sfc/",
              sourceName: "Sanchar Saathi, Government of India",
              editorNote: "For calls that did not cost you anything. It says plainly to use 1930 instead if money has already gone.",
            },
          ],
        },
        {
          title: "\"I sent you money by mistake\"",
          summary: "A message is not money. Your own bank app is where you find out what is true.",
          learningObjectives: [
            "Tell a bank message from the balance itself",
            "Check a claimed payment in your own app",
            "Return a real mistaken payment through your bank",
          ],
          whyToday:
            "So far the tricks used fear or greed. This one uses your good manners, which is why careful people fall for it.",
          principle: "Believe the balance, not the message.",
          commonMistake:
            "Checking the message again more carefully. A fake can be perfect. The check has to happen somewhere the sender cannot write to.",
          challenge:
            "Open your bank or UPI app yourself, from its own icon, and find the list of recent payments. Note how many taps it takes, so you can do it calmly another day.",
          challengeMinutes: 5,
          estMinutes: 10,
          points: 25,
          difficulty: "core",
          topics: [
            { title: "Messages can be typed by anyone", detail: "\"₹5,000 credited\" is only text. It can come from an ordinary number, and a sender's name can be made to look official." },
            { title: "Look in your own app", detail: "Open it from its icon, never from a link in the message. If the money came, it is in the list." },
            { title: "If the money is really there", detail: "Do not send it back yourself. Tell your bank and let them return it, so there is a record." },
          ],
          steps: [
            {
              kind: "choose",
              title: "A stranger asks for their money back",
              factsLabel: "Two messages from an unknown number",
              facts: [
                { label: "First", value: "₹5,000 credited" },
                { label: "Then", value: "sent by mistake" },
                { label: "They want it", value: "quickly" },
              ],
              promptLabel: "What to do first",
              options: ["Send it back at once, to be polite", "Check the balance in my own bank app"],
              correctIndex: 1,
              explanation:
                "If the message is fake, you would be sending ₹5,000 of your own. Your bank app shows whether anything arrived.",
              note: "Being slow is not being rude. An honest person can wait while your bank sorts it out.",
              ctaLabel: "I would check my app",
            },
            {
              kind: "turn",
              title: "Find the list of payments",
              timeLabel: "About 5 minutes",
              body: "Only looking again. Nothing is sent.",
              thenText: "Open your bank or UPI app from its own icon. Find the list of recent payments, and pick out the last money that came in.",
              doneWhenText: "You can say how much last arrived, and who sent it.",
              ctaLabel: "I found it",
            },
          ],
          checks: [
            { question: "Where do you check whether money arrived?", answer: "In your own bank or UPI app, opened from its icon. Never from the message." },
            { question: "The money really did arrive by mistake. What now?", answer: "Tell your bank and ask them to return it. Do not send it back yourself." },
            { question: "Why does this trick work on careful people?", answer: "It asks them to be kind and quick, not greedy, so it does not feel like a trick." },
          ],
          faq: [
            { question: "The message has my bank's name on it. Is it real?", answer: "Perhaps, and it does not matter. Check the app either way, and you never have to decide whether a message is real." },
            { question: "They are threatening to go to the police. What do I say?", answer: "That you have asked your bank to look into it. If the threats continue, keep the messages and report them." },
          ],
          quiz: [
            {
              question: "Your app shows that ₹3,000 really did arrive from a stranger. They ask you to send it to a different number. What do you do?",
              options: ["Send it, since the money is not mine", "Ask my bank to return it to where it came from", "Keep it and say nothing"],
              correctIndex: 1,
              explanation: "A different number is a warning sign. Your bank can return it to the account it came from and keep a record that you did.",
            },
          ],
          resources: [
            {
              type: "read",
              title: "BE(A)WARE — a booklet on how financial frauds work",
              url: "https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=53372",
              sourceName: "Reserve Bank of India",
              editorNote: "Same booklet as yesterday. Today, read the general precautions near the end, which are worth sharing with your family.",
            },
          ],
        },
        {
          title: "If money goes, act in minutes",
          summary: "Call 1930 and your bank straight away. Then report online and keep everything.",
          learningObjectives: [
            "Say the first two calls to make, in order",
            "List what to keep as evidence",
            "Make a card your whole family can use",
          ],
          whyToday:
            "Four days were about not being tricked. This one is for the day it happens anyway, to you or to somebody who calls you upset.",
          principle: "Report first. Feel bad later.",
          commonMistake:
            "Waiting until tomorrow out of embarrassment, or hoping it will reverse itself. The early minutes are when a payment is easiest to stop.",
          challenge:
            "Write a card with your five rules, your bank's number and 1930. Put it near the phone or on the fridge, and send a photo of it to your family.",
          challengeMinutes: 10,
          estMinutes: 15,
          points: 40,
          difficulty: "core",
          topics: [
            { title: "1930", detail: "India's helpline for money lost to online fraud. Call it as soon as you notice, before you try to work out what happened." },
            { title: "Your bank", detail: "Ring the number you saved on day 3. Ask them to block what needs blocking and to give you a complaint number." },
            { title: "cybercrime.gov.in", detail: "The official place to report online. Type the address yourself. It asks for details you will have if you kept everything." },
            { title: "What to keep", detail: "Screenshots, messages, phone numbers, the time, and the payment's reference number. Do not delete the chat, even if you are ashamed of it." },
          ],
          steps: [
            {
              kind: "choose",
              title: "A payment you did not make",
              factsLabel: "An alert from your bank",
              facts: [
                { label: "Money out", value: "₹4,500" },
                { label: "When", value: "two minutes ago" },
                { label: "Made by you", value: "no" },
              ],
              promptLabel: "What to do first",
              options: [
                "Wait until tomorrow and see",
                "Call 1930 and tell my bank right away",
                "Search online for a customer care number",
              ],
              correctIndex: 1,
              explanation:
                "Waiting gives the thief time to move the money on, and a number found by searching may belong to another thief. 1930 and your bank are the two calls that can help.",
              note: "Calling quickly does not mean the money will come back. It gives you the best chance there is.",
              ctaLabel: "I would call 1930",
            },
            {
              kind: "write",
              title: "Make your family's card",
              partsLabel: "A useful card has these parts",
              template: "My PIN is only for __. If money goes, I call __ and __.",
              example:
                "My PIN is only for sending money. I read the name before I pay. I never share a PIN or OTP, or install an app for a caller. I trust my bank app, not a message. If money goes, I call 1930 and my bank at once.",
              parts: [
                { label: "Your five rules", value: "one from each day" },
                { label: "Your bank's number", value: "from your card" },
                { label: "The helpline", value: "1930" },
              ],
              note: "Paper is better than a note in your phone. On the day you need it, the phone may be the problem.",
              ctaLabel: "My card is ready",
            },
          ],
          checks: [
            { question: "Which two calls come first?", answer: "1930 and your bank, as soon as you notice." },
            { question: "What should you keep?", answer: "Screenshots, messages, phone numbers, the time and the payment's reference number." },
            { question: "Someone in your family calls, upset, and has just lost money. What do you say?", answer: "Call 1930 now, then the bank. Leave the questions about how it happened for later." },
          ],
          faq: [
            { question: "Will I get my money back?", answer: "Nobody can promise that. RBI has rules on who bears the loss, and new ones start on 1 January 2027. They depend on what happened and how soon you told the bank, so ask your bank which apply to you." },
            { question: "Do I need to go to a police station?", answer: "Start with 1930 and cybercrime.gov.in. They will tell you if a visit is needed." },
            { question: "Someone online says they can recover my money for a fee. Should I pay?", answer: "No. That is often a second trick aimed at people who have just lost money." },
          ],
          quiz: [
            {
              question: "Your mother entered her PIN for a \"refund\" ten minutes ago and has lost ₹8,000. What comes first?",
              options: ["Work out exactly how it happened", "Call 1930 and her bank", "Message the thief and ask for it back"],
              correctIndex: 1,
              explanation: "The story can wait. The two calls cannot.",
            },
            {
              question: "Which of these should you delete afterwards?",
              options: ["The chat with the caller", "The payment screenshot", "Neither"],
              correctIndex: 2,
              explanation: "Both help the people looking into it. Keep everything until the complaint is closed.",
            },
          ],
          resources: [
            {
              type: "tool",
              title: "National Cyber Crime Reporting Portal",
              url: "https://cybercrime.gov.in",
              sourceName: "Ministry of Home Affairs, Government of India",
              editorNote: "Open it once today so you know what it looks like. Do not file anything unless something happened.",
            },
            {
              type: "latest",
              title: "RBI's rules on customer liability in digital transactions",
              url: "https://www.rbi.org.in/Scripts/BS_PressReleaseDisplay.aspx?prid=63011",
              sourceName: "Reserve Bank of India",
              editorNote: "Formal reading, for whoever handles the paperwork at home. The new rules take effect on 1 January 2027, so older articles may be out of date.",
            },
          ],
        },
      ],
    },
  ],
};
