window.COAT = {
  meta: {
    title: "The Coat",
    subtitle: "A style I’m tailoring, one borrowed piece at a time.",
    course: "Influence · Make It Your Own · Fall 2026",
    publishedOn: "2026-12-10"
  },

  // ---- TODO: student fills these in. Leave "" to hide the element. ----
  owner: {
    myLine: "",            // TODO: the one ethical line I won't cross (from the Class 4 post-class survey)
    nextPocket: "allocentrism", // TODO: confirm. The strategy I picked in the Leverage Inventory action-plan survey
    fellowTraveler: "",    // TODO: initials or first name only of the classmate/friend who'll check in quarterly
    newJobStartDate: "",   // TODO: "YYYY-MM-DD" first day of my post-MBA job
    birthday: ""           // TODO: "YYYY-MM-DD" (any year), used as a yearly fresh-start date
  },

  nav: [
    { label: "Fitting",  href: "#fitting" },
    { label: "Coat",     href: "#coat" },
    { label: "Mirror",   href: "#mirror" },
    { label: "Rack",     href: "#rack" },
    { label: "Fittings", href: "#fittings" },
    { label: "Label",    href: "#label" }
  ],

  hero: {
    eyebrow: "Influence · Make It Your Own · Fall 2026",
    title: "I’ve been wearing a coat that’s all shoulders.",
    lede: "Strong structure. Not much warmth. Not many pockets. This is the coat I’m tailoring instead, stitched together from pieces I took from people in this course.",
    quote: { text: "You steal the best-designed sleeves, pockets, buttons, and lapels you see.", by: "Col. David Hackworth, About Face (Class 11)" },
    cta: "Start the fitting"
  },

  today: {
    kicker: "Today’s thread",
    intro: "Every time I open this, it hands me one thing to wear today.",
    button: "Pull another thread"
  },

  fitting: {
    heading: "The fitting",
    intro: "Before a tailor cuts anything, they measure. These are my measurements, taken as honestly as I can.",
    measurements: [
      {
        label: "Leverage Inventory",
        value: "Might runs high",
        body: "My raters saw me reach for might more than almost anything else. My profile looks a lot like what the class calls the Hammer: mostly hard power. Only 7.9% of the sample lands there." // CHECK: keep “Hammer” only if your report put you there or close to it
      },
      {
        label: "VITA video",
        value: "Competent before warm",
        body: "People who watched my intro video read me as competent first and warm second. Warmth is the one people notice first."
      },
      {
        label: "Career",
        value: "Four seats, one habit",
        body: "Founding team at a healthtech startup for people with neurodegenerative diseases. My own startup helping game streamers make streaming a living. Head of product at a Series B AI company. Growth investing across Southeast Asia. In every one of those seats, being right and being fast got rewarded, so I got very good at being right and fast." // CHECK
      }
    ],
    diagnosis: [
      "Put those together and you get a coat that’s all shoulders. It holds its shape and it gets taken seriously. From across the room it also looks a little stiff, and it doesn’t have many pockets.",
      "The class data shows where that leads. Hammers do fine. The people who use all three kinds of power do a lot better.",
      "I’m not throwing the coat out. Ibarra’s argument is that growing doesn’t take a personality makeover, just small changes in how you carry yourself. So I’m recutting the shoulders and sewing on what’s missing, one borrowed piece at a time."
    ],
    annotation: "this is me"
  },

  coatIntro: {
    heading: "The coat",
    intro: "Eight pieces, each one borrowed from someone we studied. Tap a piece to see who I took it from, why I need it, and how I’m going to make myself wear it."
  },

  pieces: [
    {
      id: "lining",
      name: "The Lining",
      part: "What nobody sees",
      kicker: "Class 4 · Ethics",
      rule: "Hold the line every time. It’s easier than holding it most of the time.",
      borrowedFrom: ["Machiavelli", "Clayton Christensen", "Asuka Nakahara", "Banaji, Bazerman & Chugh"],
      story: [
        "Machiavelli’s line stuck with me more than I wanted it to. People judge mostly by what they can see. The rest of this coat is the part they see. The lining is what I actually am when nobody’s checking.",
        "Christensen’s point is that it’s easier to hold a principle all of the time than almost all of the time. The last 2% is where you start negotiating with yourself."
      ],
      quote: { text: "Every one sees what you appear to be, few really know what you are.", by: "Machiavelli, The Prince" },
      demo: "lining-flip",
      demoCaption: "Look inside the coat.",
      whyMe: [
        "Someone who’s comfortable with might needs a lining more than most. Pressure works, and it works fast, which is exactly why I need to decide ahead of time where I stop.",
        "The Bismarck exercise was a useful slap. Our class averaged about 6 expedient choices out of 10. A representative sample of U.S. adults averaged under 4. I don’t get to assume I’m the exception just because I think I’m a decent person. Banaji and her coauthors make the same point: good intentions don’t protect you from your own biases."
      ],
      myMoment: "", // TODO (optional): a time I felt the pull to bend a rule or push harder than was fair. What did I do?
      prescription: {
        ifThen: [
          "If I’m about to use pressure to get a yes, then I run Nakahara’s four questions first: Would I be fine seeing it on the front page? How would it feel from the other side? Would I make the same call 100 more times? Is it better or worse in the long run?"
        ],
        commitment: [
          "The four questions are pinned at the top of my notes app.",
          "Before any decision I’d hesitate to explain, I talk it through with one person whose background is very different from mine. The more different, the better the check."
        ],
        fitSignal: "I could explain every hard call I made this quarter to the person it was made against."
      }
    },

    {
      id: "shoulders",
      name: "The Shoulders",
      part: "Structure, not padding",
      kicker: "Classes 2, 10 & 12 · Might",
      rule: "Might is a dial, not a switch.",
      borrowedFrom: ["French & Raven", "Robert Axelrod", "Anatol Rapoport", "Donna Dubinsky"],
      story: [
        "The Influence class showed me how most people picture might: one sledgehammer. Then how we should picture it: a rack of different hammers, a dial, an anvil. Same tool, a lot more settings.",
        "Axelrod’s tournament was won by tit-for-tat. Start nice, hit back when crossed, forgive fast, stay easy to read. Years later Axelrod said its one flaw was hitting back too quickly when signals are noisy, and that a little generosity fixes it. Tit for two tats.",
        "And from the Dubinsky case: there’s a time and a place for might, and it lands far better when you’re fighting for the organization than for yourself."
      ],
      quote: { text: "Use the minimum might necessary.", by: "Class 10" },
      demo: "might-dial",
      demoCaption: "Turn the dial. Each setting has a rule.",
      whyMe: [
        "This is my strongest piece, which makes it the one most likely to wear out the rest of the coat. In the pre-course survey, 47% of MBAs said might was the tactic they were least comfortable using. I’m not in that 47%, and that’s exactly the risk.",
        "French and Raven said it back in Class 2: using power creates resistance, and coercive power most of all. I don’t want to lose the structure. I want to stop adding padding."
      ],
      myMoment: "", // TODO (optional): a time my might worked, or backfired.
      prescription: {
        ifThen: [
          "If I’m about to push, then I answer two questions first: Is this for the company or for me? What’s the smallest amount of force that gets it done?",
          "If someone crosses me once, then I assume it was noise and give it a second chance. If it happens twice, I respond clearly, and I go back to cooperating the moment they do.",
          "If I’m about to criticize someone’s idea, then I first restate it so well they’d sign it, name where we agree, and say what I learned from them. Only then do I push back."
        ],
        commitment: [
          "Every time I escalate, I write one line in my ledger: what I asked for, how hard I pushed, and what happened.",
          "On the first Monday of each month I reread those lines and circle the times I turned the dial further than I needed to."
        ],
        fitSignal: "People push back on me early and in the room, instead of quietly working around me."
      }
    },

    {
      id: "collar",
      name: "The Collar",
      part: "Closest to the face",
      kicker: "Class 8 · Warmth & Competence",
      rule: "Let them see the person before the pitch.",
      borrowedFrom: ["Susan Fiske", "The VITA exercise", "Herminia Ibarra"],
      story: [
        "Fiske’s research says we read warmth first, and that we quietly assume warmth and competence trade off. If someone seems very competent, we guess they’re a bit cold.",
        "Our VITA data had a surprise in it. The behaviors most tied to warmth weren’t about words at all. Facial expression and energy tracked warmth far more than they tracked competence."
      ],
      quote: { text: "Small changes … often make a world of difference.", by: "Herminia Ibarra, The Authenticity Paradox" },
      demo: "warmth-quadrant",
      demoCaption: "Where I read now, and where I’m tailoring toward.",
      whyMe: [
        "I read as competent first. That’s useful in an investment committee and costly in a first meeting with a founder who’s deciding whether to trust me with their company.",
        "The part that worries me is the hierarchy effect. When people size up someone senior, they assume the competence and judge the warmth. So the higher I go, the less my strongest measurement counts and the more my weakest one does.",
        "The good news is that this doesn’t take a personality transplant. Class 8’s point was that showing the second dimension, even at a different moment, is enough to break the one-note read."
      ],
      myMoment: "", // TODO (optional): a time someone saw a warmer side of me and it changed things. The healthtech years, working around patients and families, might be where this lives.
      prescription: {
        ifThen: [
          "If a meeting is starting, then the first 30 seconds are about them, not the agenda. One real question, and I actually listen to the answer.",
          "If I’m on camera, then I start with energy and a real expression, not a neutral face while the slides load.",
          "If something from my life comes up naturally, then I let it into the room instead of cropping it out."
        ],
        commitment: [
          "Before important calls, I pick the one personal question I’m going to ask.",
          "In six months I’ll record another two-minute intro video and compare it with the first one."
        ],
        fitSignal: "People tell me things I didn’t ask about."
      }
    },

    {
      id: "sleeves",
      name: "The Sleeves",
      part: "Rolled up, close to the work",
      kicker: "Classes 1 & 2 · Be valuable, be trustworthy",
      rule: "If the picture isn’t good enough, I’m not close enough.",
      borrowedFrom: ["Sergio Vieira de Mello", "Robert Capa", "Alec Scheiner", "“Mitch,” Analytics Ablaze"],
      story: [
        "The day after a 24-hour trip to East Timor, de Mello took a two-hour drive up unpaved mountain roads to sit with the guerrilla leader. He learned Tetum. He took down the barbed wire around the UN compound.",
        "Alec Scheiner’s first analytics hire at an NFL team wore team t-shirts every day, so the coaches and scouts stopped treating him like a foreigner. Scheiner’s line was that if people don’t trust you, they’re not going to listen to you."
      ],
      quote: { text: "If your pictures aren’t good enough, you’re not close enough.", by: "Robert Capa" },
      demo: "closer",
      demoCaption: "Slide closer.",
      whyMe: [
        "Investors and product people both live a step away from the actual work. The model is right there, and it’s tempting to lead with it. The class asked whether Mitch’s fight over fire analytics was intellectual or cultural. My instinct is always to treat it as intellectual and go build a better model.", // CHECK
        "De Mello’s lesson is that legitimacy comes from performance on the ground, not from a title handed down from somewhere far away. The first day of Influence came down to two lines: be valuable, be trustworthy. And the people I want to influence are the ones who get to decide whether I am."
      ],
      myMoment: "", // TODO (optional): a time I won the argument and still lost the room, or a time getting close to the work changed my mind.
      prescription: {
        ifThen: [
          "If I’m about to send a recommendation to a team I’ve never sat with, then I go sit with them first.",
          "If I start a new role, then in the first weeks I ask people for their three biggest problems and fix the smallest one. I stole this from a classmate’s internship story."
        ],
        commitment: [
          "One “jungle trip” a week for my first 30 days in a new job, on the calendar before day one."
        ],
        fitSignal: "People bring me problems before they’ve polished them."
      }
    },

    {
      id: "lapels",
      name: "The Lapels",
      part: "What they notice when I talk",
      kicker: "Classes 7 & 8 · Persuasion",
      rule: "One story. Half as long. Take one thing off.",
      borrowedFrom: ["Aristotle", "Chip & Dan Heath", "Coco Chanel", "Robert Moses’s diorama"],
      story: [
        "In the Heaths’ classroom study, 63% of listeners remembered a story from a one-minute speech. Only 5% remembered a statistic.",
        "Robert Moses’s assistant said you could talk at a man for hours and get nowhere, then bring in a scale model of the bridge with the water painted blue and watch his eyes light up.",
        "The class taught me a rule for persuasive emails that came from A River Runs Through It: half as long. Then again, half as long."
      ],
      quote: { text: "Before you leave the house, look in the mirror and take one thing off.", by: "Coco Chanel" },
      demo: "half-as-long",
      demoCaption: "Press the button. Then press it again.",
      whyMe: [
        "Investment memos and product specs trained me to win with logos. The class taught me that most audiences grade logic pass or fail. Make the case and move on. The fundamental speaker error is trying to present too much, and knowing a lot makes it worse.",
        "My other habit is leading with credentials. People find you more persuasive when they know your credentials, and they mostly don’t want to hear you list them. That’s what a hype person is for."
      ],
      myMoment: "", // TODO (optional): a pitch where a story beat the data.
      prescription: {
        ifThen: [
          "If I’m writing a pitch, memo or important email, then I lead with my best card, include one story or one picture, and cut a third before I send it.",
          "If I’m arguing for something, then I name the strongest point against it before they do.",
          "If I’m being introduced, then I ask someone else to say the impressive part."
        ],
        commitment: [
          "The Chanel pass is the last step before anything important goes out: reread it once and take one thing off."
        ],
        fitSignal: "Someone repeats my story back to me a week later."
      }
    },

    {
      id: "buttons",
      name: "The Buttons",
      part: "Small, many, holding it all together",
      kicker: "Classes 5 & 6 · Networks",
      rule: "Invest in people more than feels convenient.",
      borrowedFrom: ["Heidi Roizen", "Fred Rogers", "Ernest Shackleton", "Granovetter & Burt"],
      story: [
        "On the march back from the far south, Shackleton quietly forced one of his own rationed biscuits on Frank Wild. Wild hadn’t started the expedition as a fan. He never forgot it.",
        "Heidi Roizen emails new contacts the day after she meets them, and likes dinners where she only knows half the table. Fred Rogers kept files on his friends: the names of their dogs, a niece who was going through something hard.",
        "The class boiled the most common networking mistakes down to a short list: not investing enough, spending too much time with people like you, and waiting until you need something."
      ],
      quote: { text: "Thousands of pounds would not have bought that one biscuit.", by: "Frank Wild, on Shackleton" },
      demo: "decay-curve",
      demoCaption: "Let the weeks run. Then send a note.",
      whyMe: [
        "Growth investing across Southeast Asia is a network business. Burt’s research says the value sits in the gaps between groups, and the region is full of gaps: countries, languages, founder scenes that don’t talk to each other.",
        "I also just moved from Singapore to Philadelphia. Distance and a big life change are the two things that make relationships fade fastest, so most of my network is on that curve right now.",
        "And I treat relationships like a task with a deadline, which is the third mistake on that list." // CHECK
      ],
      myMoment: "", // TODO (optional): a relationship I let fade, or one a small note kept alive.
      prescription: {
        ifThen: [
          "If it’s Friday afternoon, then I send three short notes to people I thought of that week. No ask.",
          "If I meet someone new, then they get a short email within 24 hours and a line in my contacts about something that matters to them.",
          "If I’m choosing between two events, then I pick the one where I know fewer people."
        ],
        commitment: [
          "A recurring Friday 4pm slot in my calendar (it’s in the calendar file below). Each note takes under five minutes, so “too busy” doesn’t count.",
          "Once a month, one small favor nobody asked for. A favor that costs me something, comes out of nowhere and is hard to repay is the kind that turns into loyalty."
        ],
        fitSignal: "People reach out to me when they don’t need anything either."
      }
    },

    {
      id: "seams",
      name: "The Seams",
      part: "What joins separate pieces into one garment",
      kicker: "Classes 9 & 12 · Coalitions",
      rule: "Have the meeting before the meeting.",
      borrowedFrom: ["The Parties to the Nauru Agreement", "Jane Jacobs", "Abraham Lincoln", "Jeffrey Pfeffer"],
      story: [
        "For years, big fishing nations played eight Pacific island states off against each other. Then the islands started bargaining as one bloc. Together they held close to half the world’s skipjack tuna, and suddenly the fleets were the ones bidding against each other.",
        "Robert Moses dismissed the people fighting him over Washington Square Park as “a bunch of mothers.” Jane Jacobs’s coalition included Eleanor Roosevelt.",
        "Lincoln had one of the most just causes in history and still had to go get the votes for the 13th Amendment one at a time."
      ],
      quote: { text: "Failures of implementation are almost invariably failures to build successful coalitions.", by: "Jeffrey Pfeffer" },
      demo: "coalition-stitch",
      demoCaption: "Stitch the islands together.",
      whyMe: [
        "Startups, boards, syndicates and product launches all need several groups to say yes at the same time. Being right and pushing hard won’t get me there. That’s the coat I already have.",
        "The two biggest rules the class taught me here were simple: be valuable, and live so that you have friends at the table before you need them."
      ],
      myMoment: "", // TODO (optional): a deal, board decision or launch that lived or died on who was talked to beforehand.
      prescription: {
        ifThen: [
          "If a decision needs more than one group to say yes, then I map who decides and what each of them wants, and I talk to each of them before the formal meeting.",
          "If I don’t know the count, then I don’t walk into the room yet."
        ],
        commitment: [
          "A one-page count sheet I fill out before every board meeting or big cross-team decision: who decides, what they want, where they stand, and who I still need to see."
        ],
        fitSignal: "The formal meeting is boring, because the real conversations already happened."
      }
    },

    {
      id: "pockets",
      name: "The Pockets",
      part: "More places to reach",
      kicker: "Class 10 · Leverage Inventory",
      rule: "Sew one new pocket at a time.",
      borrowedFrom: ["Seiji Ozawa", "The Leverage Inventory", "Pablo Casals"],
      story: [
        "The Leverage Inventory splits influence into twelve pockets under hard, soft and smart power. In the class data, the people who reach into all three kinds were rated far more influential than everyone else. Only about one in ten MBAs land there.",
        "Pablo Casals kept practicing at 77, long after he stopped touring, because he said he was still making progress."
      ],
      quote: { text: "An outstanding musician will have a bunch of pockets to draw from.", by: "Seiji Ozawa" },
      demo: "pockets",
      demoCaption: "Twelve pockets. One overstuffed. One being sewn.",
      whyMe: [
        "My might pocket is overstuffed and my soft-power pockets are thin. The class’s advice for changing was specific: one thing at a time, as narrow and concrete as possible. Keep the world-class skill you can rely on, and fix the gap that keeps tripping you up."
      ],
      myMoment: "", // TODO (optional): why I picked this pocket in the action-plan survey.
      prescription: {
        ifThen: [
          "For the next 90 days, the only new pocket I’m sewing is {nextPocket}. When I notice myself reaching for might, I try that pocket first."
        ],
        commitment: [
          "In six months I’ll ask five people who work with me the same Leverage Inventory questions, then pick the next pocket."
        ],
        fitSignal: "My raters can’t guess my go-to move anymore."
      }
    }
  ],

  mirror: {
    heading: "The fitting-room mirror",
    rule: "Watch how funny your jokes get.",
    story: [
      "One of the leaders in the Class 11 slides got a piece of advice when he took over as president: watch how funny your jokes get. He says he thinks about it three or four times a week.",
      "Power bends what you see. We pay more attention to the people above us than the people below us. We get used to good things fast. And the feedback we get grows more flattering the higher we go. Kramer calls where that road ends “genius to folly.” He found that the people most sure success won’t change them are the ones it changes most."
    ],
    whyMe: [
      "Investors sit in one of the most flattering chairs in business. Founders laugh at our jokes partly because we hold the money. That’s biased feedback in its purest form, and a bigger title only makes it worse."
    ],
    prescription: {
      ifThen: [
        "If a week ends, then one line goes into my foibles log: a mistake I made. Once a month I reread the whole thing.",
        "If someone tells me I’m wrong, then I thank them, every time. One person has standing permission to do it.",
        "If a quarter goes by, then I spend real time in a circle that doesn’t care about my title.",
        "If someone can’t do anything for me, then they get exactly the same respect as someone who can."
      ],
      fitSignal: "The person with permission to tell me I’m wrong still uses it."
    },
    footnote: "A Wharton alum’s old manager kept a log of his own mistakes and had his assistant email him a random one every day. Mine is weekly. I’m working up to it.",
    quote: { text: "The clearest view of a man is from below.", by: "Christopher Nolan’s The Odyssey" }
  },

  rack: {
    heading: "Left on the rack",
    intro: "The class told us not to list every idea from six weeks. These are good pieces. They’re just not for this coat, this year.",
    items: [
      { name: "Moses’s bond contracts", tag: "Structure & process · Class 3", reason: "Writing your power into the rules is the most impressive move in the course. I’m not running a public authority, so it stays here for now." },
      { name: "Just world vs. rough world", tag: "Pragmatism · Class 2", reason: "I already believe the world is rough. Honestly, that belief is part of how the shoulders got this big." },
      { name: "Situation awareness", tag: "Smart power · Class 9", reason: "Not dropped, just not its own piece. The mirror and the seams do most of that work." },
      { name: "The 20-slot punch card", tag: "Intentionality · Class 2", reason: "This rack is my punch card. Eight slots used." },
      { name: "Optimal differentiation", tag: "Person perception · Class 3", reason: "I kept the useful part, that people flatten you to one dimension and showing the second one breaks it. It’s sewn into the collar." },
      { name: "Agency", tag: "The ninth piece", reason: "There was a ninth piece: shaping the situation instead of accepting it. I took it off before leaving the house. Founders have plenty.", takenOff: true }
    ]
  },

  fittings: {
    heading: "Fittings",
    intro: "A coat only fits if you keep wearing it. Wendy Wood’s research says about 43% of what we do every day is habit, done on autopilot in the same setting. So I’m not counting on remembering. These go in my calendar.",
    events: [
      { slug: "buttons-weekly",  type: "weekly",    title: "Buttons: three little notes, no ask", piece: "buttons" },
      { slug: "ledger-monthly",  type: "monthly",   title: "The ledger: might log, foibles log, count sheets (20 min)", piece: "shoulders" },
      { slug: "traveler-quarterly", type: "quarterly", title: "Fellow traveler check-in: which pocket am I sewing?", piece: "pockets" },
      { slug: "reread-1w",   type: "offset", days: 7,   title: "Reread the coat (1 week)" },
      { slug: "reread-1m",   type: "offset", days: 30,  title: "Reread the coat (1 month)" },
      { slug: "reread-3m",   type: "offset", days: 90,  title: "Reread the coat (3 months)" },
      { slug: "retake-6m",   type: "offset", days: 182, title: "Retake: ask five raters the Leverage Inventory questions, record a new two-minute intro video" },
      { slug: "reread-1y",   type: "offset", days: 365, title: "One year in: reread everything and pick the next pocket" },
      { slug: "fresh-2027",  type: "fixed", date: "2027-01-01", title: "Fresh start: reread the whole coat" },
      { slug: "day-one",     type: "owner-date", field: "newJobStartDate", title: "Day one: the sleeves. Book the jungle trips." },
      { slug: "birthday",    type: "owner-date", field: "birthday", yearly: true, title: "Birthday fresh start: which piece fits now, which doesn’t?" }
    ],
    note: "The rereads get further apart on purpose. Spacing reviews out works better than cramming. The fresh-start dates are there because a new year, a birthday or a first day makes old failures feel like they belonged to someone else.",
    button: "Add my fittings to my calendar",
    buttonNote: "Downloads a calendar file. Works with Google, Apple and Outlook calendars.",
    letter: {
      heading: "To me, a year from now",
      body: [
        "You’re probably busy, and you’re probably reaching for the shoulders again because they work. I know.",
        "Pick one piece today and wear it on purpose. Send the three notes. Ask the personal question first. Notice who laughs at your jokes a little too hard, then go find someone who won’t.",
        "You don’t have to become someone else. You just have to keep sewing."
      ],
      signoff: "Me, December 2026"
    },
    fellowTraveler: "I’m sending this to {fellowTraveler}, who agreed to ask me every quarter which pocket I’m sewing.",
    signature: {
      heading: "Sign the work order",
      slip: "Order no. MIYO-2026 · Garment: one coat, made to grow into",
      label: "Initials",
      button: "Sign the order",
      note: "Initials stay in this browser. Nothing is sent anywhere.",
      stamp: "Ordered"
    }
  },

  cut: {
    heading: "How this coat is cut",
    intro: "I’m the audience for this, so I tried to use what the course taught about influence on myself.",
    notes: [
      { title: "Audience first", body: "The reader is me in a year: busy, a bit skeptical, reading on a phone. So every piece is short. The class rule: half as long, then half again." },
      { title: "One simple rule per piece", body: "I’ll remember a rule. I won’t remember a paragraph." },
      { title: "A coat, not a list", body: "I can picture a coat. Concrete beats abstract every time, which is why Moses brought the diorama." },
      { title: "Stories before stats", body: "Every piece opens with a person. 63% remembered the story, 5% the statistic." },
      { title: "Show, don’t tell", body: "Turn the dial. Watch the laugh track. A demonstration is in the pathos portfolio for a reason." },
      { title: "If-then, not someday", body: "Every prescription is tied to a specific moment, because a plan with a trigger is much more likely to happen than a good intention." },
      { title: "Calendar, not memory", body: "About 43% of what I do is habit. The fittings put the habits where I’ll actually see them." },
      { title: "A letter and a signature", body: "Writing to my future self makes him harder to ignore. Signing the order is a small, voluntary commitment, and those are the ones that tend to hold." }
    ]
  },

  close: {
    quote: { text: "Mastering others is strength; mastering yourself is true power.", by: "Lao Tzu, Tao Te Ching, ch. 33 (Class 12)" }
  },

  label: {
    heading: "The label",
    lines: [
      "Fabric: my results, my career, my choices",
      "Pattern: the Influence class, Fall 2026",
      "Tailoring assistance: AI (Claude, by Anthropic)",
      "Made to grow into"
    ],
    care: [
      "Reread quarterly",
      "Press the shoulders gently",
      "Do not bleach the lining",
      "Keep away from flattery"
    ],
    disclosureHeading: "How I used AI",
    disclosure: [
      "I used details from my Leverage Inventory and VITA results, my career history, and which lessons stuck with me. I read every line.",
      "Building the site. Claude Code wrote the code.",
      "What’s mine: all the ideas and content, including the measurements, the choice of what to sew on and what to leave on the rack, and the commitments. I’m the one who has to wear it."
    ]
  },

  footer: "Made for Influence, Fall 2026. No name on purpose.",

  // ---- Copy for the interactive figures ----
  demos: {
    mightDial: {
      settings: [
        { label: "Ask", note: "The default. Most things get done here if I’ve been valuable." },
        { label: "Explain why", note: "Logos, briefly. Make the case and move on." },
        { label: "Insist, with a reason", note: "Fine if it’s for the organization. Say what’s at stake for them, not for me." },
        { label: "Set a deadline", note: "Clear and easy to read. Say what happens next, then let them choose." },
        { label: "Escalate, in the open", note: "Only after the lower settings. Tell them before I go over their head." },
        { label: "Walk away", note: "The anvil. Real only if I’d actually do it, and rare enough to mean something." }
      ],
      fightingFor: { me: "Me", org: "The organization", barLabel: "Chance it works", caption: "After the class’s “Using might” slide." },
      outcomes: {
        typicalTitle: "What I usually forecast",
        typical: [ { label: "Get my way", w: 0.45 }, { label: "Make the other side mad", w: 0.9 } ],
        betterTitle: "A better forecast",
        better: [ { label: "Get my way", w: 0.6 }, { label: "Make the other side mad", w: 0.5 }, { label: "Give valuable feedback", w: 0.85 }, { label: "Find alternatives", w: 0.55 }, { label: "Earn respect", w: 0.85 } ],
        caption: "After a chart shown in Class 10."
      }
    },

    warmth: {
      quadrants: { topLeft: "Respected, resented", topRight: "Admired", bottomLeft: "Dismissed", bottomRight: "Liked, underestimated" },
      now: "Me, now",
      target: "Me, tailored",
      barsTitle: "What reads as warm vs. competent (Class 8, VITA data)",
      bars: [
        { label: "Facial expressions", warmth: 0.80, competence: 0.32 },
        { label: "Energetic", warmth: 0.75, competence: 0.17 },
        { label: "Flow", warmth: 0.19, competence: 0.56 },
        { label: "Avoids fillers", warmth: 0.08, competence: 0.41 }
      ],
      caption: "Correlations of rated speaking behaviors with perceived warmth and competence, Wharton MBAs, April 2024."
    },

    closer: {
      far: "Far (the memo)",
      near: "Close (the floor)",
      annotations: ["what they actually fight about", "the workaround nobody mentions", "who everyone asks"]
    },

    halfAsLong: {
      versions: [
        "Hi Maya, I hope this finds you well. I wanted to reach out because, as you may know, our team has been doing a significant amount of work over the past several months on the pricing analysis, and based on all of the data we have gathered, which I’m happy to walk through in detail, I believe there is a strong case that we should consider moving our larger customers to annual contracts.",
        "Hi Maya, after months of pricing analysis, I believe we should move our larger customers to annual contracts. Happy to walk through the data.",
        "Maya, let’s move larger customers to annual contracts. Data attached."
      ],
      buttons: ["Half as long", "Again, half as long", "Start over"]
    },

    pathos: [
      { name: "Image", use: "One picture per deck that carries the argument without me." },
      { name: "Music", use: "For team moments, not pitches. The right song at an offsite beats a slide." },
      { name: "Example", use: "One real company, named, instead of a market category." },
      { name: "Demonstration", use: "Show the product doing the thing. Don’t describe it." },
      { name: "Puzzle", use: "Open with the question the data answers." },
      { name: "Analogy", use: "Translate the unit economics into something they already understand." },
      { name: "Eyewitness", use: "Bring the person who saw it, the analyst or the customer, into the room." },
      { name: "Surprise", use: "Lead with the number that breaks their assumption." },
      { name: "Emotion", use: "Say why it matters to a person, not just to the P&L." },
      { name: "Story", use: "One founder, one moment. That’s the part people remember." }
    ],

    decay: {
      yLabel: "Relationship strength",
      xLabel: "Weeks",
      note: "Send a little note",
      reset: "Reset",
      baseline: "No notes",
      caption: "Relationships fade like memory does (Class 6). Distance and big life changes speed it up."
    },

    coalition: {
      islands: ["Micronesia", "Kiribati", "Nauru", "Marshall Islands", "Palau", "Solomon Islands", "Papua New Guinea", "Tuvalu"],
      before: "Each island negotiates alone.",
      after: "Now the fleets bid against each other.",
      chalk: "≈ half the world’s skipjack tuna",
      toggleOn: "Stitch them together",
      toggleOff: "Unpick the seam",
      caption: "The Parties to the Nauru Agreement, Class 9 reading."
    },

    laughMeter: {
      joke: "So I told the founder, “Well, at least the burn rate is consistent.”",
      titles: ["Intern", "Associate", "Vice President", "Principal", "Partner", "Managing Partner"],
      reactions: ["Polite silence.", "A small smile.", "A few chuckles.", "Real laughter.", "Big laughs.", "Someone is wiping away tears."],
      fixedLine: "The joke didn’t change."
    },

    pockets: {
      groups: ["Hard power", "Soft power", "Smart power"],
      strategies: [
        { id: "might",          name: "Might",               group: "Hard power",  def: "Willing to use coercive power and tolerate conflict.", emphasis: "heavy", score: null },
        { id: "ethos",          name: "Ethos",               group: "Hard power",  def: "Establishes credibility through credentials and character.", score: null },
        { id: "pathos",         name: "Pathos",              group: "Soft power",  def: "Conveys a message with emotional resonance.", score: null },
        { id: "networks",       name: "Networks",            group: "Soft power",  def: "Cultivates a broad, varied set of informal relationships.", score: null },
        { id: "coalitions",     name: "Coalitions",          group: "Soft power",  def: "Identifies and wins key supporters, especially across the aisle.", score: null },
        { id: "team",           name: "Team-building",       group: "Soft power",  def: "Builds groups and prioritizes cohesion.", score: null },
        { id: "allocentrism",   name: "Allocentrism",        group: "Soft power",  def: "Seeks to understand others and their preferences.", score: null },
        { id: "exchange",       name: "Exchange",            group: "Soft power",  def: "Asks for and accepts quid pro quo and reciprocity.", score: null },
        { id: "logos",          name: "Logos",               group: "Smart power", def: "Uses logical reasoning, expertise and data.", score: null },
        { id: "agency",         name: "Agency",              group: "Smart power", def: "Shapes situations and challenges the status quo.", score: null },
        { id: "intentionality", name: "Intentionality",      group: "Smart power", def: "Sharply focused on reaching the most important goals.", score: null },
        { id: "sa",             name: "Situation awareness", group: "Smart power", def: "Sensitive to critical factors and changes in the environment.", score: null }
      ],
      sewingTag: "Sewing next",
      caption: "Leverage Inventory: twelve strategies, three kinds of power (Class 10)."
    }
  }
};

/* ---------------------------------------------------------------------------
   Interface labels. These are the small UI words the build brief itself names
   (buttons, figure titles, slip labels). They are not part of the copy above,
   and they live here so every string on the page comes from this one file.
   --------------------------------------------------------------------------- */
window.COAT_UI = {
  noscript: "JavaScript is needed to show this page and its interactive parts.",
  menu: "Menu",
  closeMenu: "Close",
  ctaArrow: "↓",
  skip: "skip",
  sections: { top: "Top", fitting: "Fitting", coat: "Coat", mirror: "Mirror", rack: "Rack", fittings: "Fittings", cut: "Cut", close: "Close", label: "Label" },
  todayFrom: "From",
  piece: "Piece",
  borrowedFrom: "Borrowed from",
  whyMe: "Why this piece is for me",
  myMoment: "My moment",
  ticket: { ifThen: "If / Then", commitment: "How I’ll hold myself to it", fitSignal: "How I’ll know it fits" },
  patternLabels: { sleeves: "Sleeve · Cut 2", collar: "Collar · Cut 1", lining: "Lining · Cut 1 in silk", pockets: "Pocket · Cut 3" },
  lining: { front: "What they see", back: "What’s actually there", open: "Look inside", close: "Close the coat" },
  might: { fightingTitle: "Who am I fighting for?", outcomesTitle: "Likely outcomes from using might" },
  decay: { week: "Week", noteSent: "note sent", notesSent: "notes sent", strength: "strength" },
  laugh: { meter: "Laughter" },
  warmth: { x: "Warmth", y: "Competence", low: "low", high: "high" },
  email: { words: "words" },
  pathos: { caption: "The pathos portfolio, Class 7." },
  rack: { takenOff: "taken off" },
  signature: { clear: "Clear" },
  repeat: {
    weekly: "Every Friday · 4:00–4:30 pm",
    monthly: "First Monday of each month · 9:00–9:20 am",
    quarterly: "Every three months · 10:00–10:30 am",
    yearly: "Every year",
    allDay: "All day"
  }
};
