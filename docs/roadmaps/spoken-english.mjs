/**
 * Spoken English: introduce yourself — five days, one week.
 *
 * The second roadmap in "Everyday skills" (migration 0038). For an adult who
 * can read some English and rarely says any of it aloud. It teaches one
 * outcome — a short introduction, said to a real person — instead of
 * starting a grammar course nobody finishes.
 *
 * ONE MODULE, FIVE DAYS, BELOW THE 8–12 CONVENTION ON PURPOSE. Four
 * sentences and a day to join them is the whole subject. "Spoken English"
 * at large is a later roadmap, and the title says which part this is.
 *
 * NOTHING HERE LISTENS TO THE READER, and no line may imply it does. They
 * hear a linked source, say the sentence, and judge for themselves.
 *
 * NO INTERVIEW QUESTIONS, and no claim that this helps anyone get work.
 *
 * SELF-CHECKING: the engVid lesson on day 4 ends in a marked quiz.
 *
 * Sourcing notes:
 * - British Council's LearnEnglish is the obvious anchor and is absent. The
 *   host drops our link checker's connection, so rule 2 forbids it.
 * - VOA's accent is American. Said in the editor note, because a reader who
 *   notices the difference should not conclude that theirs is wrong.
 */
export default {
  slug: "spoken-english",
  title: "Spoken English: introduce yourself",
  summary:
    "Five short days to one real result: saying your name, where you live and what you do in English, aloud, to another person.",
  subjectTags: ["english", "speaking", "pronunciation", "conversation", "everyday"],
  category: "everyday",
  difficulty: "beginner",
  estimatedWeeks: 1,
  cert: "none",
  reviewCadence: "annual",
  licenseNote: null,

  modules: [
    {
      title: "Your first introduction",
      weekRange: "Week 1",
      objective: "Introduce yourself in three clear sentences, and ask someone to slow down when you need it.",
      deliverable: "An introduction you have said, aloud and from memory, to at least one person.",
      estHours: 1,
      nodes: [
        {
          title: "Say hello and your name",
          summary: "One sentence, said smoothly: Hello, my name is Asha.",
          learningObjectives: [
            "Say your name in a full English sentence",
            "Join \"name\" and \"is\" into one smooth sound",
            "Answer when someone tells you their name",
          ],
          whyToday:
            "Your name is the one English word you will never forget, so the first sentence is built around it. All your attention can go to the sound.",
          principle: "Slow and clear beats fast and perfect.",
          commonMistake:
            "Rushing your own name because you know it so well. It is the one part the other person has never heard, so it needs the most time.",
          challenge: "Say \"Hello, my name is\" and your name, aloud, ten times. Stand up for the last three.",
          challengeMinutes: 5,
          estMinutes: 10,
          points: 25,
          difficulty: "intro",
          topics: [
            { title: "The sentence", detail: "Hello, my name is Asha. In conversation you will also hear: Hi, I'm Asha. Both are correct." },
            { title: "Join the middle", detail: "Say \"name is\" as one sound, close to \"naym-iz\". Then pause for a moment before your name." },
            { title: "What comes back", detail: "The other person says their name. You answer: Nice to meet you." },
          ],
          steps: [
            {
              kind: "write",
              title: "Write your first sentence",
              template: "Hello, my name is __.",
              example: "Hello, my name is Asha.",
              partsLabel: "Say it in these parts",
              parts: [
                { label: "Hello", value: "then a short pause" },
                { label: "my name is", value: "my naym-iz" },
                { label: "Your name", value: "slowly" },
              ],
              note: "Put your own name in. Write it down first if that helps, then look away from the paper to say it.",
              ctaLabel: "I wrote mine",
            },
            {
              kind: "turn",
              title: "Say it ten times",
              timeLabel: "About 5 minutes",
              body: "Aloud, not in your head. Your mouth needs the practice more than your memory does.",
              thenText: "Say your sentence ten times. Leave a small gap before your name every time.",
              doneWhenText: "You can say it without looking, and your name is the clearest word.",
              doneWhenNote: "If you can, record it on your phone and listen once. Everyone dislikes their own voice at first.",
              ctaLabel: "I said it ten times",
            },
          ],
          checks: [
            { question: "Which part of the sentence should be slowest?", answer: "Your name. It is new to the person listening." },
            { question: "What do you say after they tell you their name?", answer: "Nice to meet you." },
            { question: "What is the shorter way to say \"my name is Asha\"?", answer: "I'm Asha. It is just as polite." },
          ],
          faq: [
            { question: "Should I try to sound British or American?", answer: "No. An Indian accent is a normal way to speak English. The aim is that people understand you the first time." },
            { question: "Is \"Myself Asha\" correct?", answer: "Many people in India say it and you will be understood. \"I'm Asha\" or \"My name is Asha\" is understood everywhere." },
          ],
          quiz: [
            {
              question: "Someone says: \"Hi, I'm Ravi.\" What is a good reply?",
              options: ["Yes, you are Ravi.", "Hi Ravi, I'm Asha. Nice to meet you.", "Myself is fine."],
              correctIndex: 1,
              explanation: "Say their name, give yours, and add \"Nice to meet you\". Using their name also helps you remember it.",
            },
          ],
          resources: [
            {
              type: "read",
              title: "Let's Learn English, lesson 1: Welcome!",
              url: "https://learningenglish.voanews.com/a/lets-learn-english-lesson-one/3111026.html",
              sourceName: "VOA Learning English",
              editorNote: "Listen to the short conversation where two people meet, then stop. The page lists the size of each video. The accents are American and yours does not need to be.",
            },
          ],
        },
        {
          title: "Say where you live",
          summary: "I live in Pune. One short sound decides whether you live there or leave there.",
          learningObjectives: [
            "Say where you live in a full sentence",
            "Hear and say the difference between \"live\" and \"leave\"",
            "Use \"in\" before a city, town or village",
          ],
          whyToday:
            "\"Where do you live?\" is often the next question after your name. The answer is short, but it holds a sound that can change what you mean.",
          principle: "Short sound, short word: live.",
          commonMistake:
            "Stretching \"live\" until it becomes \"leave\". \"I leave in Pune\" makes the listener stop and work out what you meant.",
          challenge: "Say \"I live in\" and your town five times, then say \"live, leave, live, leave\" five times slowly.",
          challengeMinutes: 5,
          estMinutes: 12,
          points: 25,
          difficulty: "intro",
          topics: [
            { title: "The sentence", detail: "I live in Pune. If people may not know the place, add where it is: I live in Satara, near Pune." },
            { title: "Live is short", detail: "Close to \"liv\". Your mouth stays relaxed and the sound ends quickly." },
            { title: "Leave is long", detail: "Close to \"leev\". Your lips spread a little, as if starting to smile. It means to go away." },
          ],
          steps: [
            {
              kind: "choose",
              title: "Which one did you mean?",
              factsLabel: "Say both aloud",
              facts: [
                { label: "live", value: "short: liv" },
                { label: "leave", value: "long: leev" },
              ],
              promptLabel: "Your home is in Nagpur",
              options: ["I leave in Nagpur.", "I live in Nagpur.", "I am live Nagpur."],
              correctIndex: 1,
              explanation: "\"I live in\" and then the place. The short sound says that it is your home, and \"in\" goes before a city, town or village.",
              note: "The same pair of sounds is in \"it\" and \"eat\", and in \"ship\" and \"sheep\". Practise one pair and the others get easier.",
              ctaLabel: "I can hear the difference",
            },
            {
              kind: "turn",
              title: "Join two sentences",
              timeLabel: "About 5 minutes",
              body: "Yesterday's sentence and today's, with a breath in between.",
              thenText: "Say it five times: Hello, my name is Asha. I live in Pune. Use your own name and place.",
              doneWhenText: "\"Live\" comes out short every time, even when you speak a little faster.",
              ctaLabel: "I joined them",
            },
          ],
          checks: [
            { question: "Which word is short, \"live\" or \"leave\"?", answer: "Live. Leave is long, and it means to go away." },
            { question: "Which small word goes before your city?", answer: "In. I live in Pune." },
            { question: "People may not know your village. What can you add?", answer: "A bigger place close to it: I live in Satara, near Pune." },
          ],
          faq: [
            { question: "Can I say \"I stay in Pune\"?", answer: "People in India will understand it as your home. Elsewhere, \"stay\" sounds temporary, like a hotel, so \"live\" is safer." },
            { question: "What about \"I am from Pune\"?", answer: "That says where you come from, which may not be where you live now. You can use both: I am from Patna, but I live in Pune." },
          ],
          quiz: [
            {
              question: "You grew up in Patna and your home is now in Pune. Someone asks: \"Where do you live?\"",
              options: ["I live in Pune.", "I leave in Pune.", "I live in Patna."],
              correctIndex: 0,
              explanation: "They asked about now. You can add \"I am from Patna\" if you would like to tell them more.",
            },
          ],
          resources: [
            {
              type: "tool",
              title: "It or eat",
              url: "https://www.cambridgeenglish.org/learning-english/activities-for-learners/a1p051-it-or-eat",
              sourceName: "Cambridge English",
              editorNote: "A few minutes on the same two sounds as live and leave, at beginner level. Do it with the sound on.",
            },
            {
              type: "tool",
              title: "Long and short 'i'",
              url: "https://www.cambridgeenglish.org/learning-english/activities-for-learners/b1s005-long-and-short-i",
              sourceName: "Cambridge English",
              editorNote: "The harder version. Skip it if the first one was enough for today.",
            },
          ],
        },
        {
          title: "Say what you do",
          summary: "I am a teacher. The small word in the middle is the one people drop.",
          learningObjectives: [
            "Say your work or your role in one sentence",
            "Choose between \"a\" and \"an\"",
            "Describe being retired, studying or running a home",
          ],
          whyToday:
            "This is the sentence that starts a conversation, because people can ask you about it. It also has the smallest word in the course, and the easiest one to lose.",
          principle: "Never skip the small word.",
          commonMistake:
            "Saying \"I am teacher\". Hindi and many other Indian languages need no word there, so leaving it out feels natural. English needs it.",
          challenge: "Write one sentence about what you do and one about what you did before, or hope to do. Say both aloud five times.",
          challengeMinutes: 5,
          estMinutes: 12,
          points: 25,
          difficulty: "intro",
          topics: [
            { title: "The sentence", detail: "I am a teacher. I am a student. I am a homemaker. I am a retired bank officer." },
            { title: "A or an", detail: "Use \"an\" before a vowel sound: an electrician, an accountant. Use \"a\" before the others: a driver, a nurse." },
            { title: "If one word does not fit", detail: "Say what you do instead: I run a small shop. I look after my grandchildren." },
          ],
          steps: [
            {
              kind: "choose",
              title: "Find the correct sentence",
              factsLabel: "Listen for the first sound",
              facts: [
                { label: "teacher", value: "a teacher" },
                { label: "engineer", value: "an engineer" },
              ],
              promptLabel: "Pick one",
              options: ["I am electrician.", "I am a electrician.", "I am an electrician."],
              correctIndex: 2,
              explanation: "\"Electrician\" starts with a vowel sound, so it takes \"an\". The first sentence has lost the small word completely.",
              note: "It is the sound that decides, not the letter. \"An hour\", because the h is silent.",
              ctaLabel: "I see why",
            },
            {
              kind: "write",
              title: "Write your own",
              template: "I am a __. / I am an __.",
              example: "I am a retired teacher.",
              partsLabel: "Check these parts",
              parts: [
                { label: "I am", value: "or I'm" },
                { label: "The small word", value: "a / an" },
                { label: "What you do", value: "your words" },
              ],
              note: "Say all three sentences together now: your name, where you live, what you do.",
              ctaLabel: "I wrote mine",
            },
          ],
          checks: [
            { question: "Correct this: I am teacher.", answer: "I am a teacher." },
            { question: "Is it \"a accountant\" or \"an accountant\"?", answer: "An accountant, because it starts with a vowel sound." },
            { question: "You run a small shop. How can you say it?", answer: "I run a small shop. You do not need a job title." },
          ],
          faq: [
            { question: "I do not have a job. What do I say?", answer: "Say what fills your day: I am a student, I look after my family, I am learning English. All of these are good answers." },
            { question: "Is it \"I am a retired\"?", answer: "No. Say \"I am retired\", or \"I am a retired teacher\". The small word needs a thing or a person after it." },
          ],
          quiz: [
            {
              question: "Which sentence is right for a retired person?",
              options: ["I am a retired.", "I am retired.", "I am retire."],
              correctIndex: 1,
              explanation: "\"Retired\" describes you, so it needs no \"a\". Add a person after it and the small word comes back: I am a retired nurse.",
            },
          ],
          resources: [
            {
              type: "tool",
              title: "Vocabulary for work and jobs",
              url: "https://www.cambridgeenglish.org/learning-english/activities-for-learners/a1v056-vocabulary-for-work-and-jobs",
              sourceName: "Cambridge English",
              editorNote: "Useful if you are not sure of the English word for your work. Look for yours and two others you hear often.",
            },
          ],
        },
        {
          title: "Ask someone to slow down",
          summary: "Could you please say that again slowly? The sentence that saves a conversation.",
          learningObjectives: [
            "Ask someone politely to repeat what they said",
            "Ask for slower speech without apologising for your English",
            "Let your voice rise a little at the end of a request",
          ],
          whyToday:
            "You can now say three things. The other person will answer, perhaps too fast. This sentence means that you never have to pretend you understood.",
          principle: "Asking is better than nodding.",
          commonMistake:
            "Saying \"my English is weak\" instead of asking. It gives the other person nothing to do. A request tells them exactly how to help.",
          challenge: "Play a minute of any English video. Each time you miss something, pause it and say the full request aloud.",
          challengeMinutes: 5,
          estMinutes: 14,
          points: 25,
          difficulty: "core",
          topics: [
            { title: "The sentence", detail: "Could you please say that again slowly? Say it in two halves: \"could you please\", then \"say that again slowly\"." },
            { title: "The short one", detail: "\"Sorry?\" with your voice going up. It is polite, and it is what most people use when they did not hear." },
            { title: "Your voice at the end", detail: "Let it rise a little. A flat ending can sound like an order." },
          ],
          steps: [
            {
              kind: "choose",
              title: "You missed what they said",
              factsLabel: "At a clinic",
              facts: [
                { label: "They speak", value: "too fast" },
                { label: "You caught", value: "\"Tuesday\"" },
              ],
              promptLabel: "What to say",
              options: ["Yes, yes, thank you.", "My English is very weak.", "Could you please say that again slowly?"],
              correctIndex: 2,
              explanation: "It tells them exactly what you need. Saying yes could mean missing your appointment.",
              note: "Then check what you heard: \"Tuesday at ten?\" Repeating it back is a normal thing to do in any language.",
              ctaLabel: "I would ask",
            },
            {
              kind: "turn",
              title: "Practise the request",
              timeLabel: "About 5 minutes",
              body: "You want this one ready before you need it.",
              thenText: "Say the sentence in two halves, five times. Then join the halves and say it five more times, with your voice rising at the end.",
              doneWhenText: "You can say it in one breath without stopping to think.",
              ctaLabel: "I can say it",
            },
          ],
          checks: [
            { question: "What is the full, polite request?", answer: "Could you please say that again slowly?" },
            { question: "What can you say when you simply did not hear?", answer: "Sorry? With your voice going up at the end." },
            { question: "How do you make sure you understood?", answer: "Say it back: Tuesday at ten?" },
          ],
          faq: [
            { question: "What if I still do not understand the second time?", answer: "Ask for it in another form: Could you write it down, please? Or: Could you show me?" },
            { question: "Will people be annoyed?", answer: "Most will not. People repeat themselves all day in every language, and a clear request is easy to answer." },
          ],
          quiz: [
            {
              question: "Someone gives you directions and you did not follow the last part. What is most useful?",
              options: ["Nod, and ask another person later", "Sorry, could you say the last part again slowly?", "Speak louder, please?"],
              correctIndex: 1,
              explanation: "It says which part you missed, so they do not need to start again. \"Louder\" helps only if the problem was the volume.",
            },
          ],
          resources: [
            {
              type: "read",
              title: "Polite English: how to ask people to repeat themselves",
              url: "https://www.engvid.com/polite-english-how-to-ask-people-to-repeat-themselves/",
              sourceName: "engVid",
              editorNote: "A free video lesson with a short marked quiz under it. If you are saving data, skip the video and do the quiz.",
              selfCheck: true,
            },
          ],
        },
        {
          title: "Introduce yourself to someone",
          summary: "All three sentences, joined, from memory, to a real person.",
          learningObjectives: [
            "Say your whole introduction without reading it",
            "Use it with one real person",
            "Carry on calmly after a mistake",
          ],
          whyToday:
            "Four days of parts. Today they become something you can use, and using it once with a person teaches more than another twenty times alone.",
          principle: "Say it to a person. That is the real lesson.",
          commonMistake:
            "Waiting until it is perfect. It will not feel ready, and the other person is listening to you, not marking you.",
          challenge: "Introduce yourself in English to one person today, in person or on a call: your name, where you live and what you do.",
          challengeMinutes: 10,
          estMinutes: 15,
          points: 40,
          difficulty: "core",
          topics: [
            { title: "All together", detail: "Hello, my name is Asha. I live in Pune. I am a teacher. Take a breath at every full stop." },
            { title: "Give it back", detail: "Finish with a question so that they can speak too: And you? Or: What do you do?" },
            { title: "If you make a mistake", detail: "Keep going. Most mistakes pass unnoticed, and stopping to apologise is what people remember." },
          ],
          steps: [
            {
              kind: "write",
              title: "Put it together",
              template: "Hello, my name is __. I live in __. I am a/an __. And you?",
              example: "Hello, my name is Asha. I live in Pune. I am a teacher. And you?",
              partsLabel: "Four parts to remember",
              parts: [
                { label: "Your name", value: "slowly" },
                { label: "Where you live", value: "short \"live\"" },
                { label: "What you do", value: "a / an" },
                { label: "A question back", value: "And you?" },
              ],
              note: "Read it twice, then turn the paper over.",
              ctaLabel: "Mine is ready",
            },
            {
              kind: "turn",
              title: "Your turn, without looking",
              timeLabel: "About 10 minutes",
              body: "Say it three times alone first. Then choose one person: someone at home, a friend on a call, a neighbour.",
              thenText: "Tell them what you are practising, and introduce yourself as if you had never met.",
              doneWhenText: "You have said the whole introduction to one person.",
              doneWhenNote: "It counts even if you forgot a line and started again.",
              ctaLabel: "I said it to someone",
            },
          ],
          checks: [
            { question: "What are the parts of your introduction?", answer: "Your name, where you live, what you do, and a question back." },
            { question: "What do you do after a small mistake?", answer: "Keep going. Fix it only if the meaning changed." },
            { question: "They answer too fast. What do you say?", answer: "Could you please say that again slowly?" },
          ],
          faq: [
            { question: "I have nobody to practise with. What can I do?", answer: "Record yourself on your phone as a voice message, listen to it, and record it once more. Then use it with the next person you meet." },
            { question: "What should I learn next?", answer: "Keep these sentences alive by using them each week. After that, learn to ask the questions you have been answering: What is your name? Where do you live? What do you do?" },
          ],
          quiz: [
            {
              question: "You say \"I am teacher\" by mistake, in the middle of your introduction. What is best?",
              options: ["Stop and apologise for your English", "Carry on, and say \"a teacher\" next time", "Start again from hello"],
              correctIndex: 1,
              explanation: "They understood you. Carrying on keeps the conversation going, which is the point of speaking.",
            },
          ],
          resources: [
            {
              type: "read",
              title: "Let's Learn English, lesson 2: Hello, I'm Anna!",
              url: "https://learningenglish.voanews.com/a/lets-learn-english-lesson-2-hello/3113733.html",
              sourceName: "VOA Learning English",
              editorNote: "Another short meeting, to listen to after you have said your own. Notice how little they say, and that it is enough.",
            },
          ],
        },
      ],
    },
  ],
};
