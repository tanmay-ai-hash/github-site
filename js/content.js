/* content.js: every piece of text on the site lives here.
   Edit, save, refresh.  **word** = bold,  *word* = accent colour.
   README.md explains the rest. */

window.SITE = {
  person: {
    name: 'Tanmay Sahoo',
    first: 'Tanmay', split: ['Tan', 'may'],   // split = how a word breaks into two big lines on phones
    last: 'Sahoo',
    initials: 'TS',
    role: 'CSE student · AI/ML',
    location: 'Bengaluru, India',
    timeZone: 'Asia/Kolkata',
    status: 'Open to internships & hackathons',
  },

  contact: {
    email: 'tanmaysahoo2025@gmail.com',
    github: 'https://github.com/tanmay-ai-hash',
    linkedin: 'https://www.linkedin.com/in/tanmay-sahoo-617526378/',
    credly: 'https://www.credly.com/badges/97de0a1f-121b-4444-9376-f3ab7d7b584b',   // PCEP badge
    resumePdf: 'assets/Tanmay-Sahoo-Resume.pdf',
    site: 'https://tanmaysahoo.netlify.app',
  },

  hero: {
    short: ['CS student, Bengaluru', 'Open to internships'],   // top of the landing page
    lineA: 'I study computer science in Bengaluru and spend most of my time building web apps, machine learning projects and the occasional 3D game.',
    lineB: 'New Horizon College of Engineering, class of 2028',
  },

  about: 'I like building *real apps* from scratch. Mostly *web tools* and *games* so far, with a lot more *machine learning* on the way.',

  // the one line above the footer, different on every page (the landing page has its own contact section)
  closing: {
    projects: 'Want a closer look at one of these?',
    learning: 'Know what I should learn next?',
    resume: 'Need anything that isn’t here?',
    recruiter: 'Got a question for me?',
    devfolio: 'Curious how the résumé parser works?',
    ecobit: 'Want to know how the game rules work?',
    emberhold: 'Want to hear how six hours became a game?',
    titanic: 'Think a better model could win?',
  },

  // About on PC
  statement: 'In my third year, and I learn by building things. So far that’s two web apps, a 3D game and an ML project. Ask me anything about them.',

  // Skills on PC: every tool, and where it was used. Names must match on both sides
  skillMap: {
    groups: [['Languages', ['Python', 'SQL', 'JavaScript']], ['Back end', ['FastAPI', 'Flask', 'SQLAlchemy', 'SQLite']], ['Testing', ['pytest']], ['Machine learning', ['Regression', 'KNN', 'K-Means', 'Neural networks']], ['AI and 3D', ['Claude Code', 'Agent Skills', 'Gemini', 'Godot', 'Blender']]],
    used: [
      ['devfolio', ['Python', 'SQL', 'FastAPI', 'SQLAlchemy', 'SQLite', 'pytest']],
      ['ecobit', ['Python', 'SQL', 'JavaScript', 'Flask', 'SQLAlchemy', 'SQLite', 'pytest']],
      ['titanic', ['JavaScript', 'Regression']],
      ['edufyi', ['Python', 'Regression', 'KNN', 'K-Means', 'Neural networks'], 'Edufyi', 'Machine learning internship'],
      ['emberhold', ['Claude Code', 'Agent Skills', 'Gemini', 'Godot', 'Blender']],
    ],
    also: 'Also Java, C, HTML/CSS, HTMX and prompt engineering',
  },

  projects: [
    {
      id: 'devfolio', mark: ['25', 'tests'],
      name: 'DevFolio', split: ['Dev', 'Folio'],
      kind: 'Portfolio builder for college students',
      tag: '2026',
      type: 'Web app', scene: 'dev', hi: true, tint: '#ffd3ad',
      meta: [['Role', 'Full-stack developer'], ['Context', 'Academic project'], ['Stack', 'Python, FastAPI, SQL'], ['Tests', '25, all passing']],
      lead: 'Drop in a *PDF résumé*, tweak the parsed fields next to a live preview, pick one of four templates and export a static site.',
      why: 'Many students have good projects but *no portfolio site*. DevFolio makes one from their résumé.',
      flow: [['Upload a résumé', 'Skills, education and projects are pulled out of the PDF.'], ['Edit it live', 'The preview updates 250 ms after you stop typing.'], ['Download the site', 'One zip, ready to host anywhere.']],
      glance: [['25', 'tests, all passing'], ['21', 'API routes'], ['5', 'database tables'], ['4', 'animated templates']],
      map: {   // the drawing under "What I built": picture, gate, centre, three outputs, last line
        head: 'What I built', from: ['assets/devfolio/style-tab.webp', 'Editor', 'Live preview, GSAP, Lenis'], gate: ['lock', 'Logins', 'bcrypt, JWT'], core: ['21', 'API routes', 'FastAPI', 'Python, Pydantic'],
        to: [['sheet', 'Résumé parser', 'pdfplumber, regex'], ['grid', 'Four templates', 'Jinja2'], ['disks', 'Database', '5 tables, SQLAlchemy, SQLite']], ticks: [25, '25 tests, all passing'],
      },
      problem: 'Many students have solid projects but no portfolio site. Building one takes design and web skills, and hosted builders often keep the good motion behind paid plans.',
      mine: [
        'Wrote the FastAPI backend, REST routes and the 5-table SQLite database.',
        'Built the PDF résumé parser (pdfplumber and regex) to pull out skills, education and projects.',
        'Put together the split-screen editor, live preview and all four animated templates.',
        'Added logins, upload checks and per-user access control, backed by 25 pytest tests.',
      ],
      features: [
        ['Starts from your résumé', 'pdfplumber reads the PDF, then heading rules and regex fill in the editor fields for you.'],
        ['Live preview', 'Switch between Content, Style and Sections. The preview refreshes 250 ms after you stop typing.'],
        ['Four templates', 'Velocity, Grain, Orbit and Signal, all driven by the same profile data.'],
        ['Proper auth', 'bcrypt password hashing, a JWT in an httpOnly cookie and access checks for each user.'],
        ['Upload checks', 'Verifies file signatures instead of extensions, caps upload size and assigns random filenames.'],
        ['Zip export', 'Packages the finished site in memory so you can download and host it anywhere.'],
      ],
      numbers: [['25', 'automated tests, all passing'], ['21', 'routes'], ['5', 'database tables'], ['4', 'templates'], ['~3k', 'lines of code']],
      stack: ['Python', 'FastAPI', 'SQLAlchemy', 'SQLite', 'Pydantic', 'Jinja2', 'bcrypt', 'JWT', 'pdfplumber', 'GSAP', 'Lenis', 'pytest'],
      credits: 'Built the backend, parser, editor and templates myself.',
      resume: {
        title: 'Résumé-to-Portfolio Web App', stack: 'Python, FastAPI, SQL', tag: 'Academic Project',
        points: [
          'Designed and built a web app that turns a résumé PDF into an editable portfolio site: a Python parser (pdfplumber, regex) extracts skills, education and projects to fill any of 4 animated templates.',
          'Developed the FastAPI backend, REST APIs and 5-table relational database, with secure login and per-user access control verified by 25 automated tests (pytest).',
        ],
      },
      // The landing page shows the first five of each gallery
      gallery: [
        ['assets/devfolio/landing-page.webp', 'Landing page'],
        ['assets/devfolio/style-tab.webp', 'Editor and template picker'],
        ['assets/devfolio/template-grain.webp', 'Grain template', 1.469],
        ['assets/devfolio/template-orbit.webp', 'Orbit template', 1.469],
        ['assets/devfolio/template-signal.webp', 'Signal template', 1.469],
        ['assets/devfolio/template-velocity.webp', 'Velocity template', 1.469],
      ],
    },
    {
      id: 'ecobit', mark: ['37', 'tests'],
      name: 'EcoBit', split: ['Eco', 'Bit'],
      kind: 'Gamified environmental learning',
      tag: 'Smart India Hackathon',
      type: 'Web app', scene: 'eco', tint: '#b5e86a',
      meta: [['Role', 'Sole designer and developer'], ['Context', 'SIH, college nominee'], ['Stack', 'Python, Flask, SQL'], ['Tests', '37 automated']],
      lead: 'A daily habit app for *eco-education*: short quizzes with XP and hearts, streaks, leaderboards and real-world quests teachers can verify.',
      why: 'Environmental lessons often stop after one lecture. EcoBit makes them *five minutes a day*.',
      glance: [['37', 'automated tests'], ['11', 'database tables'], ['13', 'quiz lessons'], ['75+', 'questions']],
      map: {
        head: 'What I built', from: ['assets/ecobit/quiz-correct.webp', 'Student app', 'HTMX, GSAP, JavaScript'], gate: ['lock', 'Logins', '5-try lockout'], core: ['13', 'quiz lessons', 'Flask', 'Python, Jinja'],
        to: [['star', 'Game rules', 'XP, hearts, streaks, leagues'], ['check', 'Teacher portal', 'Approves real-world quests'], ['disks', 'Database', '11 tables, SQLAlchemy, SQLite']], ticks: [37, '37 automated tests'],
      },
      problem: 'Environmental awareness in school usually stops after a single lecture. I wanted something closer to Duolingo that takes five minutes a day and actually sticks.',
      mine: [
        'Took our college-nominated Smart India Hackathon idea and built the full platform solo.',
        'Designed the progression loop (XP, hearts, streaks, badges, leagues) and patched the exploits I found.',
        'Modelled the 11-table database and built separate student and teacher portals with role-based access.',
        'Wrote 37 automated tests covering login, game rules, quests and student pages.',
      ],
      features: [
        ['Student and teacher sides', 'Role-based portals where teachers join with an invite code.'],
        ['Guided path and quizzes', 'Units unlock in order, with instant feedback and short explanations after each answer.'],
        ['Habit mechanics', 'XP, regenerating hearts, daily streaks, levels, badges and weekly leagues.'],
        ['Quick learn', 'Nine short animated explainers that reward a heart and a bit of XP.'],
        ['Real-world quests', 'Students upload photo proof of an eco-action and teachers approve or reject it.'],
        ['Exploit fixes and security', 'Stopped XP farming on replays, added CSRF protection and locked accounts after five failed logins.'],
      ],
      numbers: [['37', 'automated tests'], ['11', 'database tables'], ['13', 'quiz lessons'], ['75+', 'questions'], ['9', 'animated clips']],
      stack: ['Python', 'Flask', 'Flask-SQLAlchemy', 'SQLite', 'Flask-Login', 'Flask-WTF', 'Jinja', 'HTMX', 'JavaScript', 'GSAP', 'pytest'],
      credits: 'Built solo: UI, animations, backend, database and tests.',
      resume: {
        title: 'Gamified Learning Platform', stack: 'Python, Flask, SQL', tag: 'College Nominee, SIH',
        points: [
          'Designed and developed a Duolingo-style environmental learning platform from a college-nominated Smart India Hackathon idea, with 13 quiz lessons, 75+ questions, streaks and leaderboards.',
          'Modelled an 11-table SQLAlchemy/SQLite database and secured student and admin portals with role-based access and login lockout, covered by 37 automated tests.',
        ],
      },
      gallery: [
        ['assets/ecobit/landing-hero.webp', 'Landing page'],
        ['assets/ecobit/quiz-correct.webp', 'Quiz'],
        ['assets/ecobit/learning-path.webp', 'Learning path'],
        ['assets/ecobit/quick-learn.webp', 'Quick-learn library', 1.544],
        ['assets/ecobit/leaderboard.webp', 'Leaderboard'],
        ['assets/ecobit/quests.webp', 'Quests'],
        ['assets/ecobit/verify-proofs.webp', 'Teacher review (sample data)'],
      ],
    },
    {
      id: 'emberhold', mark: ['~6 h', 'to playable'],
      name: 'Emberhold', split: ['Ember', 'hold'],
      kind: '3D city-survival game',
      tag: 'Dec 2026',
      type: 'Game', scene: 'ember', hi: true, tint: '#ffb066',
      meta: [['Role', 'Creator and director'], ['Context', 'Personal project'], ['Made with', 'Claude Code, Godot, Blender'], ['Status', 'Playable prototype']],
      lead: 'Keep a frozen town of eighty people running for *twenty days* around one coal furnace, passing tough laws as the temperature keeps dropping.',
      why: 'A 3D survival game, taken from rough idea to playable in about *six hours*.',
      glance: [['~6 h', 'from idea to playable 3D'], ['14', 'concept sheets'], ['11', 'agent skills'], ['2,710', 'game hours replayed']],
      play: [['22', 'laws', 'Each one shifts Hope and Unrest.'], ['31', 'technologies', 'Unlocked through research.'], ['24', 'buildings', 'Homes and workplaces each hold their own warmth.'], ['9', 'Frontier sites', 'From a whaling station to a frozen canal gate.']],
      map: {
        head: 'How I made it', from: ['assets/emberhold/concept-automaton.webp', 'My concept art', '14 sheets, with Gemini'], gate: ['eye', 'My direction', 'Scope, rules, laws'], core: ['11', 'agent skills', 'Claude Code', 'Runs the build'],
        to: [['cube', '3D models', 'Blender'], ['flame', 'The game', 'Godot'], ['bars', 'Replay tests', '2,710 game hours, all matching']], loop: 'I reviewed every pass until it matched my concepts',
      },
      problem: 'I wanted to test how far I could push an AI-assisted workflow on a real 3D game. It went from a rough idea to a playable frozen city in about *six hours*.',
      film: ['assets/emberhold/film.mp4', 'assets/emberhold/film.webp', 'The city through day, night and storm', 'assets/emberhold/film-tall.mp4', 'assets/emberhold/film-tall.webp'],   // the last two are the tall cut for phones, and its first frame
      mine: [
        'Came up with the setting, scope and what made it into the prototype.',
        'Wrote most of the survival rules and laws that trade off Hope and Unrest.',
        'Made 14 concept sheets for the buildings, machines and characters so the 3D assets had a clear target.',
        'Reviewed every art and gameplay pass and sent back anything that looked off until it matched the concepts.',
        'Coordinated the full build using Claude Code and 11 game-development agent skills.',
      ],
      features: [
        ['Manage the Furnace', 'Temperatures drop from −20° down to −110° over twenty days, and every building tracks its own heat.'],
        ['Tough laws', '22 laws across work, food, medicine and order. Every choice shifts Hope and Unrest, and losing either can end the run.'],
        ['Scout the Frontier', 'Nine sites outside the crater, including a whaling station, a colliery and a frozen canal gate.'],
        ['Automaton', 'Bring back a four-legged steam machine, study how it works and build more.'],
        ['The final storm', 'The storm starts on day 18. Make it to dawn on day 21 with people still standing and you win.'],
        ['Verified simulation', 'Replayed seven saved runs across the jump from 2D to 3D: 2,710 game hours matched without drift.'],
      ],
      // Concept beside the finished game. Numbers are positions in the gallery below, counted from 0
      story: [
        ['The Furnace', 'My first design felt too familiar, so I dropped it and designed this tower.', 10, 14],
        ['The automaton', 'From concept sheet to walking around the city in 3D.', 11, 1],
        ['The workers', 'Rebuilt from real 3D bodies after I sent the first version back.', 12, 3],
        ['2D prototype to 3D', 'The same day of the game, with the same 157 people.', 13, 5],
      ],
      rest: [2, 4, 6, 7, 8, 9],   // shown at the end of the project page
      numbers: [['~6 h', 'from idea to playable 3D'], ['22', 'laws'], ['31', 'technologies'], ['24', 'buildings'], ['9', 'Frontier sites']],
      stack: ['Claude Code', 'Agent Skills', 'Godot', 'Blender', 'Gemini (Nano Banana 3)'],
      note: 'Uses free CC0 assets from Blender Studio and Poly Haven. Inspired by Frostpunk by 11 bit studios, and not affiliated with them.',
      credits: 'Concept, rules, concept art and direction by me. Made with Claude Code, Gemini, Blender and Godot using CC0 assets from Blender Studio and Poly Haven. Inspired by Frostpunk (11 bit studios), not affiliated with them.',
      resume: {
        title: '3D Survival Game Prototype', stack: 'Claude Code, Godot, Blender', tag: 'Personal Project',
        points: [
          'Created and directed a Frostpunk-inspired city-survival game, taking it from idea to playable 3D prototype in about six hours by running an end-to-end AI workflow with Claude Code and 11 agent skills.',
          'Wrote most of the game’s rules and laws, created the concept art with Gemini (Nano Banana 3), and used automated tests to confirm gameplay stayed consistent from 2D to 3D.',
        ],
      },
      page: 10,   // how many of these the Projects page shows
      gallery: [
        ['assets/emberhold/city-dusk.webp', 'The city at dusk'],
        ['assets/emberhold/automaton.webp', 'The automaton'],
        ['assets/emberhold/furnace-crown.webp', 'The Furnace crown'],
        ['assets/emberhold/night-fire.webp', 'Warming up at night'],
        ['assets/emberhold/in-play.webp', 'In play, day 17'],
        ['assets/emberhold/city-day.webp', 'The city by day'],
        ['assets/emberhold/storm.webp', 'The storm arrives'],
        ['assets/emberhold/research.webp', 'Research'],
        ['assets/emberhold/frontier-map.webp', 'The Frontier'],
        ['assets/emberhold/automaton-work.webp', 'The automaton at work'],
        ['assets/emberhold/concept-furnace.webp', 'My concept for the Furnace', 1.333],
        ['assets/emberhold/concept-automaton.webp', 'My concept for the automaton', 1.333],
        ['assets/emberhold/concept-worker.webp', 'My concept for the workers', 1.333],
        ['assets/emberhold/first-2d.webp', 'The first version, in a browser'],
        ['assets/emberhold/frozen-falls.webp', 'The Furnace in the game'],
      ],
    },
    {
      id: 'titanic', mark: ['891', 'passengers'],
      name: 'Titanic', split: ['Tita', 'nic'],
      kind: 'Survival prediction',
      tag: '2026',
      type: 'Machine learning', scene: 'sea', hi: true, tint: '#8fd6e0',
      meta: [['Task', 'Binary classification'], ['Data', 'Kaggle Titanic'], ['Model', 'Logistic regression'], ['Result', '78.7% on unseen data']],
      lead: 'Worked through the classic Kaggle dataset from scratch to see *who survived* and whether a real model beats a one-line rule.',
      problem: 'If you only know a passenger’s sex and ticket class, how well can you predict survival? A trained model is only worth keeping if it adds something over the obvious baseline.',
      features: [
        ['Data breakdown', 'Survival split by sex, by ticket class and by both together, with raw tables alongside.'],
        ['Missing values', 'Cabin is missing for 77% of rows and age for 20%, handled separately instead of blindly dropping them.'],
        ['Simple baseline', 'Just guessing “women survive, men don’t” already gets 78.7% accuracy.'],
        ['From-scratch model', 'Logistic regression written in plain JavaScript and trained with gradient descent right in the browser.'],
        ['Evaluation', 'Five-fold cross-validation, ROC AUC and a draggable threshold slider to trade precision for recall.'],
        ['Takeaway', 'With just sex and class, accuracy ties the one-line rule. Where the model helps is giving a survival probability per passenger.'],
      ],
      numbers: [['891', 'passengers'], ['78.7%', 'accuracy on unseen passengers'], ['0.82', 'ROC AUC'], ['5', 'cross-validation folds']],
      stack: ['JavaScript', 'HTML/CSS', 'SVG'],
      note: 'Written in plain JavaScript, with no ML library. Data: summary counts from Kaggle’s Titanic training set.',
      credits: 'Personal project. Data: summary counts from Kaggle’s Titanic training set.',
      gallery: [
        ['assets/titanic/overview.webp', 'Overview'],
        ['assets/titanic/explore.webp', 'Sex and class together'],
        ['assets/titanic/model.webp', 'Baseline and model'],
        ['assets/titanic/evaluate.webp', 'Cross-validation and cut-off'],
        ['assets/titanic/predict.webp', 'Try a passenger'],
        ['assets/titanic/missing.webp', 'Missing data'],
      ],
    },
  ],

  // The big words, and what shows under each one
  skillWords: [
    ['Python', ['PCEP certified', 'pdfplumber', 'also Java, C, JavaScript']],
    ['Machine learning', ['Regression', 'KNN', 'K-Means', 'Neural networks'], ['Machine', 'learning']],
    ['Back ends', ['FastAPI', 'Flask', 'REST APIs', 'SQLAlchemy', 'SQLite']],
    ['AI workflows', ['Claude Code', 'Agent Skills', 'Prompt engineering', 'Gemini']],
    ['Testing', ['pytest', '62 automated tests so far']],
  ],

  // The monitor. Pictures are project/file from the galleries above
  reelTitle: ['Now showing', 'The 25–26 season'],
  reel: ['devfolio/landing-page', 'emberhold/city-dusk', 'ecobit/landing-hero', 'titanic/predict', 'emberhold/automaton', 'devfolio/template-orbit', 'ecobit/quiz-correct', 'devfolio/template-grain', 'titanic/overview', 'ecobit/quick-learn'],

  // Timeline on the landing page: one equal chapter per entry, in order.
  // word = the giant name, when = label under the ruler, go = project page to link to
  timeline: [
    { word: 'NHCE', when: 'Sep 2024', dates: 'Sep 2024 – 2028', org: 'New Horizon College of Engineering', title: 'B.E. Computer Science and Engineering', text: 'Class of 2028. Core coursework in data structures, OOP, discrete maths and Python.' },
    { word: 'Tata Group', when: 'Jul 2025', dates: 'Jul – Aug 2025', org: 'Tata Group, on Forage', title: 'Cybersecurity and GenAI data analytics', text: 'Two Forage simulations: built a no-code delinquency-risk model and mapped user roles for RBAC.' },
    { word: 'Edufyi', split: ['Edu', 'fyi'], when: 'Aug 2026', dates: 'Aug – Oct 2026', org: 'Edufyi Tech Solutions', title: 'Machine Learning Intern', text: 'Hands-on ML labs covering regression, KNN, K-Means and introductory neural networks.' },
    { word: 'DevFolio', when: '2026', dates: '2026, 5th semester', org: 'College mini project', title: 'Full-stack developer', text: 'Built a web app that parses a PDF résumé into an editable portfolio site.', go: 'devfolio' },
    { word: 'EcoBit', when: 'SIH', dates: 'Smart India Hackathon', org: 'College nominee', title: 'Sole designer and developer', text: 'Built a Duolingo-style eco-learning app from our college-nominated SIH idea.', go: 'ecobit' },
    { word: 'Emberhold', when: 'Dec 2026', dates: 'December 2026', org: 'Personal project', title: 'Creator and director', text: 'Directed a playable 3D city-survival prototype in about six hours using an AI toolchain.', go: 'emberhold' },
    { word: 'Your team?', when: 'Next', dates: 'Next', org: 'Open to internships', title: 'Internship', text: 'Looking for an internship. If you have an open spot, *reach out*.', mail: true },
  ],

  experience: [
    {
      dates: 'Aug – Oct 2026', org: 'Edufyi Tech Solutions', title: 'Machine Learning Intern',
      points: [
        'Applied supervised and unsupervised machine learning in Python (linear regression, KNN, K-Means, introductory neural networks) across hands-on internship labs.',
        'Evaluated model fit and bias–variance trade-offs, and studied reinforcement learning, in an AICTE- and ISO 9001:2015-certified programme.',
      ],
    },
    {
      dates: 'Jul – Aug 2025', org: 'Tata Group (Forage)', title: 'Cybersecurity Analyst & GenAI Powered Data Analytics job simulations',
      points: [
        'Prototyped a no-code delinquency-risk model and a compliant collections workflow using GenAI-assisted data analysis, and mapped user roles under role-based access control (IAM).',
      ],
    },
  ],

  education: {
    school: 'New Horizon College of Engineering',
    degree: 'Bachelor of Engineering (B.E.), Computer Science and Engineering',
    dates: 'Sep 2024 – 2028 (Expected)',
  },

  skills: [
    ['Programming languages', ['Python', 'Java', 'C', 'JavaScript', 'SQL', 'HTML/CSS']],
    ['Machine learning', ['Regression', 'Classification', 'Clustering', 'Neural Networks', 'Data Analysis (EDA)', 'GenAI']],
    ['Backend and testing', ['FastAPI', 'Flask', 'REST APIs', 'SQLAlchemy', 'SQLite', 'Jinja2', 'HTMX', 'pytest']],
    ['AI-assisted development', ['Claude Code', 'Agent Skills', 'Prompt Engineering', 'Gemini', 'basic Godot and Blender']],
    ['Computer science', ['Data Structures', 'Algorithms', 'Object-Oriented Programming', 'Databases', 'RBAC', 'IAM']],
  ],

  // Recruiter view on PC: the short version. The full list above is on the Résumé page
  coreSkills: [
    ['Languages', ['Python', 'JavaScript', 'SQL']],
    ['Machine learning', ['Regression', 'Classification', 'Neural Networks']],
    ['Backend', ['FastAPI', 'Flask', 'pytest']],
    ['AI-assisted development', ['Claude Code', 'Agent Skills', 'Prompt Engineering']],
  ],

  certifications: [
    { name: 'PCEP™ Certified Entry-Level Python Programmer (PCEP-30-02)', by: 'Python Institute', link: 'credly' },
    { name: 'Introduction to R', by: 'Infosys Springboard', link: '', offResume: true },
  ],

  // Learning page. Each log entry is [where, title, note], newest first.
  learning: {
    intro: 'Notes from what I’ve studied and built so far.',
    lead: 'What I’m learning now, and what I’ve learned so far.',
    // Learning on PC. now = what you are learning at the moment: [title, detail]
    now: ['Machine learning', 'Going past the basics from my internship, towards training my own models.'],
    // months, newest first: [when, what I learned, where, points, link (a project id, credly, or empty)]
    months: [
      ['Dec 2026', 'Directing a 3D game with AI tools', 'Emberhold', ['Concept sheets settle more than written descriptions.', 'Replaying 2,710 game hours proved the rules survived the move from 2D to 3D.'], 'emberhold'],
      ['5th semester, 2026', 'Building a full web app with FastAPI', 'DevFolio', ['Reading a PDF by splitting it at its headings.', 'Checking a file’s signature, not its extension.', 'Using one template for the preview and the download.'], 'devfolio'],
      ['Aug – Oct 2026', 'Machine learning basics', 'Internship, Edufyi Tech Solutions', ['Regression, KNN, K-Means and neural networks.', 'Reinforcement learning, and judging how well a model fits.'], ''],
      ['Jul – Aug 2025', 'Security and data analytics', 'Job simulations, Tata Group on Forage', ['Matching user roles to critical systems.', 'A no-code delinquency-risk model.'], ''],
      ['Oct 2024', 'Python, certified', 'PCEP-30-02, Python Institute', [], 'credly'],
      ['Sep 2024', 'Started computer science', 'B.E., New Horizon College of Engineering', ['Data structures, OOP, discrete maths and Python.'], ''],
    ],
    // things without a month yet. Give one a date and move it up into months
    also: [
      ['', 'Making a game people come back to', 'EcoBit, Smart India Hackathon', ['Players will farm any XP you leave lying around, so replays now pay less.', 'Swapping one question at a time with HTMX.'], 'ecobit'],
      ['', 'Testing a model against a simple rule', 'Titanic', ['“Women survive, men don’t” is right 78.7% of the time. My model only tied it.'], 'titanic'],
      ['', 'Introduction to R', 'Infosys Springboard', [], ''],
    ],
    covered: [
      ['Machine learning internship, Edufyi', 'Supervised, unsupervised and reinforcement learning. Linear regression, KNN, K-Means and neural networks in hands-on labs.'],
      ['AI-assisted development', 'Coordinating a full build with Claude Code, agent skills and Gemini, from concept sheets to a playable 3D prototype.'],
      ['Data analytics simulation, Tata Group', 'GenAI-assisted exploratory analysis and a no-code delinquency-risk model.'],
      ['Cybersecurity simulation, Tata Group', 'Role-based access control and mapping user roles to critical systems.'],
      ['Python, PCEP-30-02', 'Certified entry-level Python programmer.'],
      ['Introduction to R', 'Infosys Springboard course.'],
    ],
    log: [
      ['Emberhold, Dec 2026', 'Showing beats telling', 'Sketching the Furnace and automaton first gave every 3D review a concrete reference instead of guessing from text descriptions.'],
      ['Emberhold, Dec 2026', 'Point out the exact flaw', 'Saying “the coal pile doesn’t look half as close as the render” got further than “make it better”.'],
      ['Emberhold, Dec 2026', 'Changing engines safely', 'Replaying seven saved runs after switching from 2D to 3D confirmed all 2,710 game hours stayed identical.'],
      ['DevFolio, 2026', 'One template for preview and export', 'Rendering both the live preview and the downloaded zip from the same Jinja2 template keeps them from ever drifting apart.'],
      ['DevFolio, 2026', 'Parsing messy PDFs', 'Splitting the text by headings first, then running small rules on each section, made the parser reliable for one-column résumés.'],
      ['DevFolio, 2026', 'Check file bytes, not extensions', 'Uploads are verified by file signature, capped at 3 MB and saved under random filenames.'],
      ['EcoBit', 'Stopping XP farming', 'Replaying a lesson let players farm XP. A replay now pays 5 XP an answer instead of 15, and a verified quest can’t be sent in twice.'],
      ['EcoBit', 'Smooth quizzes without an SPA', 'HTMX swaps one question card at a time while Flask tracks lessons, XP and hearts on the server.'],
      ['Edufyi, Aug – Oct 2026', 'Bias vs variance in practice', 'Checking how well each model fits, across labs in linear regression, KNN, K-Means and neural networks.'],
      ['Forage, Jul – Aug 2025', 'Least-privilege access', 'Matching user roles to critical systems with role-based access control.'],
    ],
  },
};
