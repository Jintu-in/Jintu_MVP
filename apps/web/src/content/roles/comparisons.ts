import type { Comparison } from "./types";

/**
 * The confusion pages.
 *
 * These answer the question people actually type, which is almost never
 * "what should I learn" and very often "what is the difference between X
 * and Y". Every row links onward to a role page where one exists, and every
 * page ends in the catalogue.
 */
const comparisons: Comparison[] = [
  {
    slug: "product-roles",
    title: "Product manager vs program manager vs TPM vs project manager vs product owner",
    domain: "product",
    standfirst: "Five titles, constantly conflated — including by people who hold them.",
    shortAnswer:
      "A product manager owns what gets built and why. A program manager owns whether several teams ship it together. A TPM is a program manager for engineering work. A project manager owns scope, timeline and budget for one defined piece of work. A product owner is a seat in a Scrum ceremony, not a career.",
    rows: [
      {
        role: "product-manager",
        label: "Product manager",
        owns: "What gets built, and why. The problem, the priority and the outcome.",
        doesNotOwn: "The schedule across teams. The people. The ceremony.",
        tell: "Asks 'should we build this at all?'",
      },
      {
        role: "program-manager",
        label: "Program manager",
        owns: "Whether several teams deliver something together. Dependencies, risk, and an honest status.",
        doesNotOwn: "What is worth building. That is the PM's call.",
        tell: "Asks 'who is blocked, and on what?'",
      },
      {
        role: "technical-program-manager",
        label: "Technical program manager",
        owns: "The same as a PgM, for engineering work — migrations, platform changes, launches with hard technical sequencing.",
        doesNotOwn: "The product decision, and usually not the code either.",
        tell: "Can read the architecture diagram and argue with the estimate.",
      },
      {
        role: "project-manager",
        label: "Project manager",
        owns: "Scope, timeline and budget for one defined project with an end.",
        doesNotOwn: "Whether the project should exist. Ongoing product direction.",
        tell: "Has a plan with a finish date on it.",
      },
      {
        role: "product-owner",
        label: "Product owner",
        owns: "The backlog, in a Scrum team. A role in a framework.",
        doesNotOwn: "Nothing inherently — it depends entirely who is wearing it.",
        tell: "It is a hat, not a job. Ask what they do when there is no ceremony on.",
      },
    ],
    nuance: [
      "The cleanest way to separate the first two: a PM owns *what* and *why*, a PgM owns *whether it lands*. If somebody is accountable for a launch date across four teams but cannot decide to cut a feature, they are doing programme management whatever their card says. If somebody decides what is worth building but nobody expects them to chase other teams' dependencies, that is product management.",
      "Product owner is the one worth being blunt about. It is a role defined inside Scrum, and in practice it is either a product manager doing PM work with a ceremony attached, or a business analyst writing tickets. Neither is a career path in itself, and treating it as one is how people end up three years in with a title that does not translate to another company.",
      "In smaller Indian firms one person frequently does all five, and the title is assigned by whoever wrote the advert. When you are evaluating a role, ignore the header and ask two questions: what decision am I allowed to make alone, and what am I accountable for when it goes wrong? The answers separate these five faster than any definition.",
    ],
  },

  {
    slug: "analyst-roles",
    title: "Data analyst vs business analyst vs product analyst vs analytics engineer",
    domain: "data",
    standfirst: "One degree, one set of job adverts, four genuinely different jobs.",
    shortAnswer:
      "A data analyst answers questions with data that exists. A business analyst works out what the business needs and writes it down — often with no SQL at all. A product analyst is a data analyst embedded in one product, owning its metrics. An analytics engineer builds the tested, documented models the other three query.",
    rows: [
      {
        role: "data-analyst",
        label: "Data analyst",
        owns: "Answering questions. The number, and the caveats around it.",
        doesNotOwn: "The pipeline, the model, or usually the decision.",
        tell: "Lives in SQL and a spreadsheet.",
      },
      {
        role: "business-analyst",
        label: "Business analyst",
        owns: "Requirements, process and stakeholder agreement.",
        doesNotOwn: "Frequently, any data at all. Many BA roles involve no SQL.",
        tell: "Lives in documents and meetings.",
      },
      {
        role: "product-analyst",
        label: "Product analyst",
        owns: "One product's metrics, funnels, retention and experiments.",
        doesNotOwn: "What to build. That is the PM's.",
        tell: "Is the one who says the experiment was not significant.",
      },
      {
        role: "analytics-engineer",
        label: "Analytics engineer",
        owns: "The transformation layer: models, definitions, tests, documentation.",
        doesNotOwn: "The analysis itself, and not the ingestion either.",
        tell: "Writes SQL that other people's dashboards depend on.",
      },
      {
        role: "data-engineer",
        label: "Data engineer",
        owns: "Getting data in and keeping it flowing. Pipelines, orchestration, reliability.",
        doesNotOwn: "What the numbers mean. Rarely does analysis.",
        tell: "Gets paged when a job fails at 3am.",
      },
      {
        role: "data-scientist",
        label: "Data scientist",
        owns: "Statistical modelling and inference, sometimes production models.",
        doesNotOwn: "Reporting, in a well-staffed team. In India the title often means 'analyst with Python'.",
        tell: "Read the responsibilities, not the header.",
      },
    ],
    nuance: [
      "The business analyst is the odd one out and the source of most disappointment. Candidates apply expecting to work with data and find the job is interviews, process maps and requirements. That is a good job — but it is a different one, and the overlap in title costs people years. If the advert does not mention SQL, assume there is none.",
      "Analytics engineer is the role with the highest demand and the lowest awareness, which makes it unusually reachable. It is not a promotion from analyst: it is a sideways move into building the layer rather than using it, and plenty of excellent analysts dislike it. The tell for whether you would enjoy it is whether you have ever been annoyed enough by an inconsistent definition to want to own it permanently.",
      "Between data engineer and analytics engineer, the split is roughly: getting the data to land is engineering, making it mean something is analytics engineering. Companies without either end up with analysts quietly doing both, badly, in a folder of untested queries — which is exactly how the analytics engineering role came to exist.",
    ],
  },

  {
    slug: "infra-roles",
    title: "DevOps vs SRE vs platform engineer",
    domain: "software",
    standfirst: "Three titles drifting fast, and most of the material explaining them is vendor marketing.",
    shortAnswer:
      "DevOps started as a practice and became a job title, increasingly a legacy one. SRE is Google-originated and reliability-focused, usually with a higher coding bar. Platform engineering is the current evolution: building internal tooling that other engineers use.",
    rows: [
      {
        role: "devops-engineer",
        label: "DevOps engineer",
        owns: "CI/CD, infrastructure automation, deployment. In practice, whatever the company means by it.",
        doesNotOwn: "Nothing consistently — the title's scope varies more than any other in this list.",
        tell: "Ask what they actually did last week. The answers vary enormously.",
      },
      {
        role: "site-reliability-engineer",
        label: "Site reliability engineer",
        owns: "Reliability as an engineering problem: SLOs, error budgets, incident response, and automating away toil.",
        doesNotOwn: "Shipping product features.",
        tell: "Talks in error budgets, and usually codes at the level of a backend engineer.",
      },
      {
        role: "platform-engineer",
        label: "Platform engineer",
        owns: "Internal tooling as a product, with other engineers as the users.",
        doesNotOwn: "Being the ticket queue for deployments. If it is that, it is not platform engineering.",
        tell: "Has users, a roadmap, and cares whether the paved path is adopted.",
      },
    ],
    nuance: [
      "The honest summary is that DevOps as a job title is fading. It was coined to describe a way of working — developers and operations sharing responsibility — and then hired for as a person, which was always slightly contradictory. Many roles advertised as DevOps in India today are operations roles with automation attached, and some are excellent; the point is that the title tells you very little, so ask.",
      "SRE is the most clearly defined of the three because Google wrote it down. The defining ideas are that reliability is a feature with a target rather than an aspiration, that an error budget makes the trade-off explicit, and that manual toil is a bug. The coding bar is usually the highest of the three, which surprises people moving across from operations.",
      "Platform engineering is where the field is heading, and the distinguishing test is whether internal engineers are treated as users. A platform team with a roadmap, adoption metrics and a paved path is doing platform engineering. A platform team that exists to approve deployment tickets has a new name for an old job.",
    ],
  },

  {
    slug: "engineering-leadership",
    title: "Tech lead vs engineering manager vs architect",
    domain: "software",
    standfirst: "The individual-contributor versus management fork, which nobody explains early enough.",
    shortAnswer:
      "A tech lead leads technically and has no reports — it is individual-contributor leadership. An engineering manager owns people and delivery, and usually stops coding. An architect owns technical design across systems, generally with no reports either.",
    rows: [
      {
        role: "tech-lead",
        label: "Tech lead",
        owns: "The technical direction of one team's work, and usually the hardest parts of it.",
        doesNotOwn: "Performance reviews, hiring decisions, compensation. No reports.",
        tell: "Still writes code, and is the one the team asks before deciding.",
      },
      {
        role: "engineering-manager",
        label: "Engineering manager",
        owns: "The people and the delivery — growth, performance, hiring, and whether the team ships.",
        doesNotOwn: "The code, mostly. Managers who keep the critical path become the bottleneck.",
        tell: "Has one-to-ones in the calendar and a hiring loop to run.",
      },
      {
        // Deliberately links the solutions-architect page even though this
        // row describes the internal variant: it is the nearest page we
        // have, and its own "what it is not" separates the two.
        role: "solutions-architect",
        label: "Architect",
        owns: "Design across systems and teams; the standards and the significant technical decisions. The customer-facing variant is the solutions architect.",
        doesNotOwn: "Day-to-day delivery, and usually no reports.",
        tell: "Is consulted before a system is built rather than after it breaks.",
      },
    ],
    nuance: [
      "The most useful thing to know early is that tech lead is not a step toward management. It is the first rung of the individual-contributor leadership ladder, and it continues into staff and principal engineering — which are scope changes rather than skill changes. Plenty of people move to management, discover they miss the work, and find the way back harder than the way in.",
      "Management is a career change, not a promotion, and the parts that make it hard are not technical. It is hiring, giving feedback that lands, and being accountable for outcomes you produce through other people. The best engineer on a team is frequently a poor choice for it, and taking it for the money or the title is the most common way people end up unhappy in engineering.",
      "Architect is the least consistent of the three. In some organisations it is a senior technical role with real influence; in others it is a title for people who make diagrams and are not present when the trade-offs are made. The question to ask is whether the architect is accountable for the systems working, or only for the design document.",
    ],
  },

  {
    slug: "gtm-roles",
    title: "SDR vs account executive vs account manager vs customer success",
    domain: "gtm",
    standfirst: "The whole go-to-market ladder, which is invisible from outside the industry.",
    shortAnswer:
      "An SDR finds and qualifies prospects and books the meeting. An account executive closes the deal. An account manager grows an existing account. A customer success manager keeps customers getting value — and is not support.",
    rows: [
      {
        role: "sdr",
        label: "SDR / BDR",
        owns: "Prospecting and qualification. Meetings booked that actually progress.",
        doesNotOwn: "The deal, the pricing, the close.",
        tell: "The standard entry point, and one with no degree requirement.",
      },
      {
        role: "account-executive",
        label: "Account executive",
        owns: "The deal end to end: discovery, demo, negotiation, close. Carries a quota.",
        doesNotOwn: "The account after it closes, in most companies.",
        tell: "The usual promotion from SDR.",
      },
      {
        role: "account-manager",
        label: "Account manager",
        owns: "Growing and renewing existing accounts.",
        doesNotOwn: "Net-new logos.",
        tell: "A different skill from closing — relationships over months, not weeks.",
      },
      {
        role: "customer-success-manager",
        label: "Customer success manager",
        owns: "Whether customers get value, and therefore retention and expansion.",
        doesNotOwn: "The support queue. CSM is proactive; support is reactive.",
        tell: "Is measured on renewal, not on tickets closed.",
      },
      {
        role: "solutions-consultant",
        label: "Solutions consultant",
        owns: "The technical side of the sale — demos, proofs of concept, the honest 'no, it does not do that'.",
        doesNotOwn: "The quota or the negotiation.",
        tell: "Paired with an AE, and usually from an engineering background.",
      },
    ],
    nuance: [
      "The ladder is genuinely a ladder, and SDR to AE is the standard progression rather than a hope. What is less obvious is that the sideways moves are just as normal and not failures: SDRs move into RevOps, marketing and customer success routinely, and each of those uses the same understanding of the funnel from a different seat.",
      "Customer success being mistaken for support is the most expensive confusion here, for the person taking the job. Support is reactive and measured on tickets; CS is proactive and measured on renewal and expansion. If you take a CSM role and find you are running a queue, the company has hired a support person and given them a growth title — which is common enough to be worth asking about directly in the interview.",
      "For anyone technical who does not want to write code all day, solutions consulting is the least-known good option on this list. It pays well, it uses the technical depth, and the credibility comes precisely from being the person allowed to say the product cannot do something.",
    ],
  },

  {
    slug: "design-roles",
    title: "UX vs UI vs product designer vs UX researcher",
    domain: "design",
    standfirst: "Conflated constantly, and especially in Indian job adverts, where one advert often wants all four.",
    shortAnswer:
      "UX design is flows, structure and behaviour. UI design is visual craft. Product designer covers both plus product thinking, and is the dominant title now. UX research is a separate discipline, not a junior designer.",
    rows: [
      {
        role: "ux-designer",
        label: "UX designer",
        owns: "Information architecture, flows, interaction — how it works.",
        doesNotOwn: "The visual system, in a team large enough to split them.",
        tell: "Argues about the order of steps, not the shade of the button.",
      },
      {
        role: "ui-designer",
        label: "UI designer",
        owns: "Visual craft: type, colour, spacing, components, the design system.",
        doesNotOwn: "The flow, in a split team.",
        tell: "Owns the component library and cares about the eight-pixel grid.",
      },
      {
        role: "product-designer",
        label: "Product designer",
        owns: "Both of the above, plus the product judgement about what is worth designing.",
        doesNotOwn: "The roadmap, though they influence it heavily.",
        tell: "The dominant title, and the one most job adverts now mean.",
      },
      {
        role: "ux-researcher",
        label: "UX researcher",
        owns: "Finding out what users actually do and need, rigorously.",
        doesNotOwn: "The design itself.",
        tell: "A distinct discipline with its own methods — not a step on the way to designing.",
      },
    ],
    nuance: [
      "In most Indian job adverts 'UI/UX designer' means one person doing all of it, usually with the visual half emphasised because it is the half that is visible in a portfolio. That is a real job and often a good first one, but be clear-eyed: the flow work is the part that compounds into product design, and the visual work is the part that is easiest to hire around later.",
      "Researcher being treated as a junior designer is the damaging mistake here. Research is a methods discipline — recruiting, study design, avoiding leading questions, analysing qualitative data honestly — and someone good at it is not a designer who has not learned Figma. Teams that conflate them get research that confirms whatever the designer already believed.",
      "We have no design roadmap yet, and we would rather say so than pad this page. If you want one, the request box on the catalogue is the signal we build from.",
    ],
  },

  {
    slug: "investing-roles",
    title: "Investment banking vs VC vs private equity vs equity research vs transaction advisory",
    domain: "finance",
    standfirst: "Five desks that all sound like 'working with investments', and share almost nothing day to day.",
    shortAnswer:
      "Bankers advise on transactions and earn fees. VCs buy minority stakes in young companies and underwrite growth. PE buys control of profitable companies and underwrites cash flows. Equity research publishes a public view with a target price. Transaction advisory does the diligence a buyer prices from. Only the fund seats take the risk; everyone else advises.",
    rows: [
      {
        role: "investment-banking-analyst",
        label: "Investment banking",
        owns: "The transaction — models, books, process. Paid in fees at completion.",
        doesNotOwn: "The investment outcome. The deal closing is the finish line.",
        tell: "The hours are the reputation, and the comment sheet arrives at 1am.",
      },
      {
        role: "venture-capital-analyst",
        label: "Venture capital",
        owns: "Minority bets on young companies — judgement over modelling.",
        doesNotOwn: "Control of the companies, or feedback on any reasonable timescale.",
        tell: "Wrong most of the time by design; the winners pay for everything.",
      },
      {
        role: "private-equity-analyst",
        label: "Private equity",
        owns: "Control of profitable businesses, bought with leverage and improved.",
        doesNotOwn: "An entry-level door. The route runs through banking or TAS first.",
        tell: "Talks in LBO models and quality of earnings.",
      },
      {
        role: "equity-research-analyst",
        label: "Equity research",
        owns: "A public, dated view with a target price on covered companies.",
        doesNotOwn: "The capital. Research recommends; the fund manager takes the risk.",
        tell: "Being wrong is visible — the note is timestamped.",
      },
      {
        role: "transaction-advisory-analyst",
        label: "Transaction advisory",
        owns: "The financial diligence a buyer prices from — quality of earnings.",
        doesNotOwn: "The deal decision, or the price. The findings move both.",
        tell: "Asks what the earnings are actually worth, not whether they are fairly stated.",
      },
      {
        role: "investment-manager",
        label: "Portfolio management",
        owns: "The risk. Positions, sizing and the outcome against a benchmark.",
        doesNotOwn: "An excuse — performance is public and continuous.",
        tell: "The only seat here that decides rather than advises.",
      },
    ],
    nuance: [
      "The cleanest cut through all six: who takes the risk, and when do they find out they were wrong? Bankers and advisers are paid for the transaction and never own the outcome. Research owns a view but not the capital. The fund seats — VC, PE, portfolio management — own outcomes, on timescales from quarters (public markets) to a decade (venture). Choosing among these desks is substantially choosing a feedback loop, and people who need fast, clear feedback are reliably unhappy in the slow seats.",
      "For a PGDM Finance graduate the honest routing matters more than the ranking: IB and TAS hire at entry and teach transferable craft; equity research hires at entry through the KPO route; VC hires on evidence of judgement more than credentials; PE almost never hires at entry at all. The common mistake is spending application seasons on the glamorous closed doors while the open ones — TAS especially — teach the exact skills the closed doors later hire for.",
      "The desks also read the same company differently, which is why the vocabulary diverges. A banker sees a fee and a process; a VC sees a retention curve and a founder; PE sees debt capacity and adjustable EBITDA; research sees a variance from consensus; diligence sees the add-back nobody can defend. Learning startup finance end to end is partly learning to switch between these readings on demand — the adviser who can do all five is the one every side wants in the room.",
    ],
  },

  {
    slug: "analyst-vs-finance",
    title: "Data analyst vs business analyst vs financial analyst vs FP&A analyst",
    domain: "data",
    standfirst: "Four 'analyst' titles that recruit from the same campuses and spend their weeks in very different tools.",
    shortAnswer:
      "A data analyst answers operational and product questions with SQL and datasets. A business analyst writes requirements and untangles processes, often without SQL. A financial analyst models historical statements and company performance. An FP&A analyst turns those numbers into forward-looking budgets, forecasts and variance explanations for leadership.",
    rows: [
      {
        role: "data-analyst",
        label: "Data analyst",
        owns: "Querying raw data, cleaning it, defining metrics honestly, and building recurring reports or dashboards.",
        doesNotOwn: "Accounting close, budget ownership, or executive sign-off on spend.",
        tell: "Opens SQL and a notebook before opening a slide deck.",
      },
      {
        role: "business-analyst",
        label: "Business analyst",
        owns: "Turning messy stakeholder requests into clear requirements, process maps and acceptance criteria.",
        doesNotOwn: "The database, the financial model, or usually any forecasting.",
        tell: "Runs the meeting where everyone finally agrees on what 'done' means.",
      },
      {
        role: "financial-analyst",
        label: "Financial analyst",
        owns: "Three-statement analysis, historical performance, ratios, and decision memos grounded in financial statements.",
        doesNotOwn: "Raw event pipelines or product experimentation metrics.",
        tell: "Cares whether cash flow agrees with the profit line.",
      },
      {
        role: "fpa-analyst",
        label: "FP&A analyst",
        owns: "Annual operating plans, rolling forecasts, budget-versus-actual variance, and business-unit unit economics.",
        doesNotOwn: "Statutory audit or bookkeeping entries from past months.",
        tell: "Lives in the forecast sheet right before the monthly business review.",
      },
    ],
    nuance: [
      "The word *analyst* hides two completely different starting points: operational data versus financial statements. If you enjoy joining messy event tables and checking sample biases, the data analyst track fits far better than finance. If you enjoy reading a P&L, questioning why gross margin slipped, and building clean driver trees in Excel, financial analysis and FP&A fit better.",
      "The common campus trap is applying blindly to every 'analyst' role because the title sounds interchangeable. Business analyst roles in Indian IT services often involve *no* SQL or Excel modelling at all, while FP&A roles expect fluent spreadsheet discipline and solid accounting fundamentals from day one.",
      "Whichever one you pick, Excel fluency pays off immediately across all four. Pair Excel with SQL if you want the widest door into tech, GCC and e-commerce analytics; pair it with three-statement modelling if you want corporate finance, banking or startup finance.",
    ],
  },

  {
    slug: "healthcare-non-clinical",
    title: "Medical coder vs clinical research coordinator vs pharmacovigilance vs medical billing",
    domain: "health",
    standfirst: "Four non-clinical careers for life-science and pharmacy graduates that institutes routinely blur together.",
    shortAnswer:
      "A medical coder translates clinical notes into standardised diagnosis and procedure codes. A medical billing or RCM specialist turns those codes into paid claims and resolves denials. A clinical research coordinator runs day-to-day trial logistics at a hospital or site. A pharmacovigilance associate tracks, assesses and reports adverse drug reactions after a medicine is studied or sold.",
    rows: [
      {
        role: "medical-coder",
        label: "Medical coder",
        owns: "Reading patient charts and assigning accurate ICD-10-CM, CPT and HCPCS codes according to coding guidelines.",
        doesNotOwn: "Chasing insurance payments or running patient trials.",
        tell: "Spends the day inside medical charts, index lookups and specificity rules.",
      },
      {
        role: "clinical-research-coordinator",
        label: "Clinical research coordinator",
        owns: "Site-level trial execution: screening participants, informed consent, study visits, source docs and investigator coordination.",
        doesNotOwn: "Sponsor-wide drug safety databases or billing codes.",
        tell: "Works close to hospital doctors, ethics committees and trial protocols.",
      },
      {
        label: "Pharmacovigilance associate",
        owns: "Collecting, coding, documenting and escalating adverse drug reaction (ADR) reports for regulatory compliance.",
        doesNotOwn: "Clinical trial enrolment at the hospital bedside, or hospital billing.",
        tell: "Thinks in MedDRA terms, case narratives and strict reporting timelines.",
      },
      {
        label: "Medical billing / RCM specialist",
        owns: "Submitting claims, tracking accounts receivable, investigating denials and reconciling payer remittances.",
        doesNotOwn: "Assigning primary clinical codes from scratch, though they flag code mismatches.",
        tell: "Measures the week in clean-claim rate, denial codes and AR ageing.",
      },
    ],
    nuance: [
      "Life-science, pharmacy and nursing graduates in India face a crowded pitch ecosystem promising rapid entry into 'healthcare IT'. Separating *revenue cycle* work (coding and billing) from *drug development and safety* work (clinical research and pharmacovigilance) saves months of paying for the wrong diploma.",
      "Medical coding rewards precision, rulebooks and comfort working independently on high-volume charts; medical billing is closer to structured operations and payer follow-up. Clinical research and pharmacovigilance lean harder on pharmacology, Good Clinical Practice (GCP), and strict regulatory documentation.",
      "Before paying for any private institute diploma, read the free official guidance and test whether you enjoy the actual day-to-day material. Coding and RCM often value hands-on accuracy and recognised exams like AAPC or AHIMA; trial and safety tracks care deeply about GCP literacy, scientific writing and attention to protocol detail.",
    ],
  },

  {
    slug: "banking-tracks",
    title: "Banking operations vs credit / risk analyst vs treasury analyst vs investment banking",
    domain: "finance",
    standfirst: "Working in a bank covers everything from clearing KYC files to advising on acquisitions — the days look nothing alike.",
    shortAnswer:
      "Banking operations executes everyday transactions, KYC/AML checks and reconciliations accurately. A credit or risk analyst decides whether a borrower can repay and under what terms. A treasury analyst manages a firm's own cash, liquidity, funding and FX exposure. An investment banking analyst advises clients on raising capital or buying and selling businesses.",
    rows: [
      {
        label: "Retail & corporate banking operations",
        owns: "Account onboarding, KYC/AML verification, payment clearing, trade documentation, settlements and reconciliation.",
        doesNotOwn: "Pricing corporate loans, investing the balance sheet, or pitching M&A deals.",
        tell: "Runs on accuracy checklists, cut-off times and regulatory exception queues.",
      },
      {
        role: "credit-risk-analyst",
        label: "Credit / risk analyst",
        owns: "Underwriting borrower health: financial ratios, working capital, cash-flow coverage, collateral and covenant monitoring.",
        doesNotOwn: "Advisory fees or day-to-day customer service counters.",
        tell: "Asks what happens to repayment when revenue drops unexpectedly.",
      },
      {
        role: "treasury-analyst",
        label: "Treasury analyst",
        owns: "Daily cash positioning, liquidity forecasting, bank relationships, debt compliance and hedging interest-rate or FX risk.",
        doesNotOwn: "External client deals or individual retail loan approvals.",
        tell: "Watches cash balances across accounts and upcoming maturity dates.",
      },
      {
        role: "investment-banking-analyst",
        label: "Investment banking analyst",
        owns: "Transaction execution: valuation models, pitch decks, data rooms and buyer or investor outreach.",
        doesNotOwn: "Lending balance sheet discipline or ongoing post-deal cash operations.",
        tell: "Measures output in closed deals, tight models and late-night revisions.",
      },
    ],
    nuance: [
      "Fresh graduates often treat 'banking' as a single career ladder. In practice, moving from branch sales or back-office KYC operations into credit underwriting or investment banking is not automatic — it takes deliberate skill-building in accounting, financial statements and Excel modelling.",
      "Operations and credit analysis represent far more entry-level openings across Indian private banks, NBFCs and global capability centres (GCCs) than investment banking ever will. Operations rewards process reliability and regulatory discipline; credit rewards *scepticism* and the ability to read footnotes that hide stretched cash flows.",
      "If you are starting out without a premier finance campus pipeline, credit analysis and corporate treasury are often underrated seats that teach real balance-sheet judgement while keeping hours far more sustainable than deal advisory.",
    ],
  },

  {
    slug: "accounting-tracks",
    title: "Bookkeeping & GST accountant vs FP&A analyst vs transaction advisory vs startup CFO",
    domain: "finance",
    standfirst: "Four ways to work with a company's books — separated by whether you look backward, forward, or across the whole business.",
    shortAnswer:
      "A bookkeeping and GST accountant records transactions cleanly, reconciles ledgers and files statutory returns. An FP&A analyst looks forward, building budgets and forecasts. A transaction advisory analyst audits the quality of earnings inside a deal. A startup CFO or finance lead owns cash runway, controls, fundraising prep and strategic trade-offs end to end.",
    rows: [
      {
        label: "Bookkeeping, Tally & GST accountant",
        owns: "Day-to-day vouchers, bank reconciliation, accounts payable and receivable, TDS, GST returns and audit-ready books.",
        doesNotOwn: "Investor narratives, product pricing strategy, or M&A valuation.",
        tell: "Makes sure every invoice matches the bank statement and the return portal.",
      },
      {
        role: "fpa-analyst",
        label: "FP&A analyst",
        owns: "Forecasts, driver-based budgets, monthly variance analysis and unit-economics reporting for operators.",
        doesNotOwn: "Filing GST/TDS returns or signing statutory accounts.",
        tell: "Asks why actuals missed plan and what needs to change next quarter.",
      },
      {
        role: "transaction-advisory-analyst",
        label: "Transaction advisory analyst",
        owns: "Financial due diligence, normalised EBITDA adjustments, working-capital trends and debt-like items for deals.",
        doesNotOwn: "Running the client's accounting team after the transaction closes.",
        tell: "Treats one-off income and owner expenses with healthy suspicion.",
      },
      {
        role: "startup-cfo",
        label: "Startup finance lead / CFO",
        owns: "Runway, burn, fundraising models, board reporting, internal controls and hiring the right accountants or auditors.",
        doesNotOwn: "Pure manual voucher entry once the team scales past the earliest stage.",
        tell: "Switches between cash survival, pricing maths and investor questions in one afternoon.",
      },
    ],
    nuance: [
      "Every finance role sits somewhere along the *accuracy-to-judgement* spectrum. Bookkeeping and GST compliance live on exactness and statutory deadlines — miss a reconciliation and real penalties follow. FP&A and startup finance live on forward-looking judgement, where being directionally right early beats being exact too late.",
      "People who master clean bookkeeping *first* often transition smoothly into FP&A or startup finance, because they actually trust—or spot flaws in—the underlying trial balance. The reverse is harder: analysts who never learned how GST, accruals or working capital hit cash routinely get blindsided by real company numbers.",
      "For Indian commerce graduates starting at SMEs or CA practices, learning both ledger software like TallyPrime *and* structured Excel modelling creates a clear bridge from compliance execution into higher-leverage business partnering.",
    ],
  },

  {
    slug: "marketing-roles",
    title: "Performance marketer vs SEO specialist vs content marketer vs growth marketer vs brand manager",
    domain: "marketing",
    standfirst: "Five jobs lumped under 'digital marketing' that measure completely different clocks and skills.",
    shortAnswer:
      "A performance marketer buys paid attention and optimises measurable return on ad spend. An SEO specialist earns organic search demand through technical hygiene, intent matching and content structure. A content marketer creates assets that educate and build trust. A growth marketer runs experiments across acquisition, activation and retention. A brand manager shapes how a company is remembered over years.",
    rows: [
      {
        role: "performance-marketer",
        label: "Performance marketer",
        owns: "Paid campaigns across search, social and retail media, bidding, creative testing, CAC and ROAS tracking.",
        doesNotOwn: "Organic search authority or long-term brand positioning alone.",
        tell: "Checks spend, click-through rate and conversion cost before morning coffee.",
      },
      {
        role: "seo-specialist",
        label: "SEO specialist",
        owns: "Search intent mapping, crawlability, site architecture, on-page structure, internal linking and organic traffic quality.",
        doesNotOwn: "Paid auction budgets or instant same-day lead spikes.",
        tell: "Plans work that compounds over months, not afternoon ad tweaks.",
      },
      {
        role: "content-marketer",
        label: "Content marketer",
        owns: "Editorial strategy, writing, video or carousel narratives, distribution and turning reader trust into demand.",
        doesNotOwn: "Server-side tracking pixels or bid strategies.",
        tell: "Rewrites the opening line five times so a busy reader actually keeps going.",
      },
      {
        role: "growth-marketer",
        label: "Growth marketer",
        owns: "Cross-funnel experiments across acquisition, onboarding, activation, referrals and retention loops.",
        doesNotOwn: "Pure awareness campaigns detached from measurable product behaviour.",
        tell: "Runs structured tests with a clear hypothesis and kill criterion.",
      },
      {
        role: "brand-manager",
        label: "Brand manager",
        owns: "Positioning, visual and verbal consistency, category perception, launches and audience research over longer cycles.",
        doesNotOwn: "Only last-click attribution — forcing every brand choice through short-term clicks breaks it.",
        tell: "Asks whether people remember what the company stands for without the logo.",
      },
    ],
    nuance: [
      "Agency and institute courses bundle all five into a single 'digital marketing' label, leaving freshers surprised when real teams split them by *time horizon*. Performance marketing gives feedback in hours; SEO and content compound over quarters; brand shows up in pricing power and recall over years.",
      "Pick based on what you actually like doing daily. If you enjoy spreadsheets, creative A/B testing and hard budget accountability, performance marketing (including retail media like Amazon Ads) fits cleanly. If you enjoy writing clearly and researching how real people phrase problems, SEO and content fit better.",
      "In early-stage Indian startups and D2C brands, one marketer often handles two or three of these at once. Even then, knowing which lever you are pulling — buying attention, earning search, building trust or fixing retention — stops you from blaming the wrong channel when growth stalls.",
    ],
  },

  {
    slug: "qa-roles",
    title: "Manual QA tester vs SDET vs frontend engineer vs backend engineer",
    domain: "software",
    standfirst: "Four engineering-adjacent tracks with very different coding bars and career ceilings.",
    shortAnswer:
      "A manual QA tester verifies software by executing test plans and reporting reproducible bugs as a user would. An SDET writes code to automate testing, CI checks and API/browser reliability. A frontend engineer builds the interface users interact with in the browser or app. A backend engineer builds APIs, databases, business logic and server reliability behind the scenes.",
    rows: [
      {
        label: "Manual QA tester",
        owns: "Exploratory testing, test cases, edge-case reproduction, regression checklists and clear bug reports.",
        doesNotOwn: "Shipping production application code or maintaining large automation frameworks.",
        tell: "Finds the one awkward sequence of taps that breaks checkout.",
      },
      {
        role: "sdet",
        label: "SDET (Test automation engineer)",
        owns: "Automated UI and API test suites, CI pipelines, test data fixtures, flaky-test triage and release confidence.",
        doesNotOwn: "Product feature design or business-logic ownership, though they review both.",
        tell: "Reads pull requests like an engineer and thinks like a sceptical user.",
      },
      {
        role: "frontend-engineer",
        label: "Frontend engineer",
        owns: "User interfaces, accessibility, state, performance, responsive layouts and client-side API integration.",
        doesNotOwn: "Database schema governance or server infrastructure scaling.",
        tell: "Cares about layout shift, keyboard focus and how a slow phone renders the page.",
      },
      {
        role: "backend-engineer",
        label: "Backend engineer",
        owns: "APIs, data models, auth, queues, background jobs, observability and safe deployments.",
        doesNotOwn: "Pixel-level visual craft or user-research synthesis.",
        tell: "Worries about race conditions, retries and what fails under load.",
      },
    ],
    nuance: [
      "The biggest misconception among freshers is treating manual QA as a permanent shortcut to avoid coding. Pure manual testing still exists on smaller teams and regulated domains, but the ceiling narrows quickly unless you add API testing, SQL checks and real test automation (moving toward SDET).",
      "SDET is genuinely an engineering role — not 'testing with a fancier label'. Good SDETs write maintainable code in Java, Python or TypeScript, understand HTTP, databases and CI pipelines, and keep deployments honest.",
      "If you are deciding between frontend, backend and SDET as a beginner, notice what satisfies you most: seeing immediate visual interaction (frontend), modelling data and rules cleanly (backend), or breaking assumptions systematically before users hit them (SDET).",
    ],
  },

  {
    slug: "startup-ops",
    title: "Founder vs business operations vs product manager vs management consultant",
    domain: "operations",
    standfirst: "Four generalist-friendly tracks that all attract 'I want to solve business problems' candidates.",
    shortAnswer:
      "A founder owns the entire company — survival, product, customers and capital. Business operations keeps a growing business executing cleanly across processes, metrics and cross-team bottlenecks. A product manager owns what gets built for users and why. A management consultant diagnoses problems and builds structured recommendations for client leaders without running the aftermath.",
    rows: [
      {
        role: "founder",
        label: "Founder",
        owns: "Everything: talking to customers, shipping something people use, staying solvent, hiring and absorbing every failure.",
        doesNotOwn: "Predictable scope, clear direction or a safety net when assumptions fail.",
        tell: "Does whatever unglamorous job stands between the company and next month.",
      },
      {
        role: "business-operations",
        label: "Business operations (BizOps)",
        owns: "Operating cadence, cross-functional projects, vendor/city execution, reporting hygiene and turning strategy into working systems.",
        doesNotOwn: "Product engineering architecture or pure client-side slide delivery.",
        tell: "Fixes the broken handoff between sales, finance and fulfilment before it escalates.",
      },
      {
        role: "product-manager",
        label: "Product manager",
        owns: "Discovering user problems, prioritising the roadmap, defining success metrics and working with design and engineering to ship.",
        doesNotOwn: "Manual operations queues, sales targets or running client advisory engagements.",
        tell: "Decides what *not* to build so the team solves the problem that matters.",
      },
      {
        role: "management-consultant",
        label: "Management consultant",
        owns: "Rapidly structuring ambiguous problems, interviewing experts, analysing markets and persuading executives with recommendations.",
        doesNotOwn: "Usually, living with the execution six months later.",
        tell: "Frames the issue tree cleanly before anyone argues about solutions.",
      },
    ],
    nuance: [
      "Indian startups frequently advertise generalist roles as 'Founder's Office' or 'Chief of Staff'. In practice, most of those seats are *business operations* with faster context-switching — a brilliant training ground if the founder delegates real ownership, and a frustrating catch-all if the job is just chasing calendar reminders.",
      "Compare the feedback loop carefully: consultants learn to frame problems sharply across industries but rarely own implementation; PMs own product choices through shipping and user behaviour; BizOps owns measurable operational outcomes; founders own the whole scoreboard, cash included.",
      "None of these tracks replaces learning one hard craft early. Generalists who bring genuine SQL, Excel/financial modelling or customer-interview skill win far more trust in their first role than candidates selling only 'strategy and problem solving'.",
    ],
  },

  {
    slug: "ecommerce-ops",
    title: "Marketplace & quick-commerce ops vs business operations vs performance marketer vs data analyst",
    domain: "operations",
    standfirst: "Running an online store or dark-store network splits into four distinct jobs that share one dashboard.",
    shortAnswer:
      "Marketplace and quick-commerce ops owns catalogue hygiene, pricing checks, inventory availability, dispatch SLAs and seller compliance. Business operations designs the wider processes, capacity and vendor economics across teams. A performance marketer buys traffic and retail-media visibility to drive orders. A data analyst uncovers why conversion, cancellations or margins moved.",
    rows: [
      {
        label: "Marketplace & quick-commerce ops",
        owns: "Listing accuracy, stockouts, replenishment triggers, seller panels, SLA breaches, returns and order reconciliation.",
        doesNotOwn: "Building software tools, paid ad creatives or company-wide strategy alone.",
        tell: "Checks live availability, fill rate and delayed-order queues every morning.",
      },
      {
        role: "business-operations",
        label: "Business operations",
        owns: "Cross-city playbooks, supplier negotiations, capacity planning, cost-per-order tracking and process rollouts.",
        doesNotOwn: "Individual SKU copywriting or paid-ad bidding inside seller dashboards.",
        tell: "Turns a messy local workaround into a repeatable weekly operating rhythm.",
      },
      {
        role: "performance-marketer",
        label: "Performance marketer",
        owns: "Marketplace ads (such as Amazon Ads), search/social campaigns, keyword bids, conversion funnels and return on ad spend.",
        doesNotOwn: "Warehouse staffing or supplier stockouts — though running ads on out-of-stock SKUs wastes spend.",
        tell: "Watches ad spend, organic lift and net contribution margin together.",
      },
      {
        role: "data-analyst",
        label: "Data analyst",
        owns: "Demand forecasting inputs, cohort retention, cancellation root causes, pricing elasticity and clean margin dashboards.",
        doesNotOwn: "Packing orders, raising supplier POs or running daily seller tickets.",
        tell: "Separates a real demand drop from a stockout or delivery-SLA spike.",
      },
    ],
    nuance: [
      "With India's shift toward marketplaces, D2C brands and quick-commerce platforms, thousands of freshers enter e-commerce operations without seeing how the adjacent seats fit together. Ops keeps the shelf full and the promise intact; marketing brings eyeballs; analytics diagnoses the leaks.",
      "The biggest career jump from entry-level catalogue or panel operations happens when you move from *clicking buttons* to *explaining economics*: understanding contribution margin after commissions, shipping, returns and ads rather than chasing gross order volume.",
      "Strong Excel skills combined with basic SQL and retail-media literacy give an e-commerce operator a rare, practical edge across marketplaces, D2C brands and consumer startups.",
    ],
  },
];

export default comparisons;
