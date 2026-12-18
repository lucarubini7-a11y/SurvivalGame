/* =====================================================================
   THE LAST COLLEAGUE – CONFIGURATION
   ---------------------------------------------------------------------
   Everything you may want to personalise lives in this file:
   name, avatar, stats, texts, jokes, items, obstacles and the ending.
   All texts are real text (Anton / Space Grotesk / IBM Plex Mono):
   write them as you like, accents included. Headlines are shown in caps.
   Tip: you can also override the name from the URL: index.html?name=Marco
   ===================================================================== */
window.GAME_CONFIG = {

  /* ---------------- The unlucky protagonist ---------------- */
  player: {
    name: "ALEX",

    // Optional photo of the colleague. It is cropped to a square
    // (upper part of the image, where faces usually are) and turned into
    // pixel art automatically. Put the file in /assets and write its path,
    // e.g. "assets/colleague.jpg". Leave "" to use the pixel avatar below.
    // You can also test a photo by dragging it onto the game window:
    // it stays in your browser and is never uploaded anywhere.
    avatarPhoto: "",

    // Pixel avatar, used when there is no photo.
    // hairStyle: "short" | "spiky" | "long" | "bun" | "curly" | "bald"
    look: {
      skin: "#f4b98a", skinShade: "#d08159",
      hair: "#5a3a22", hairStyle: "spiky",
      shirt: "#ffffff", shirtShade: "#b9b2a3",
      tie: "#ff2a1f", pants: "#2a2a2a", shoes: "#0d0d0d",
      glasses: false
    },

    survivalRating: "CRITICALLY LOW",

    // value: 0-10 shows an animated bar. Use "text" instead of "value"
    // to show a sentence instead of a bar.
    stats: [
      { label: "SURVIVAL SKILLS",  value: 1 },
      { label: "RUNNING SPEED",    value: 3 },
      { label: "COURAGE",          value: 2 },
      { label: "PANIC MANAGEMENT", value: 0 },
      { label: "LUCK",             text: "HOPEFULLY ENOUGH." }
    ]
  },

  /* ---------------- Screens ---------------- */
  text: {
    title1: "THE LAST",
    title2: "COLLEAGUE",
    subtitle: "ZOMBIE APOCALYPSE SURVIVAL TEST",
    intro: "The world is in chaos. Zombies have invaded the office. Your mission is simple: survive.",
    startButton: "START SURVIVAL TEST",
    startHint: "Click, tap or press Space to start",
    titleStamp: "CRITICALLY UNPREPARED",
    titleSticker: "100% doomed",

    profileHeader: "SUBJECT PROFILE",
    profileEotm: "Employee of the month?",
    profileEotmAnswer: "NO.",
    profileAnalyzing: "Analyzing subject…",
    readyButton: "I'm ready (not really)",

    controlsHint: "Space or tap to jump · again in the air to double jump",
    ready: "READY?",
    go: "RUN!",

    gameOverTitle: "GAME OVER",
    survivalChances: "SURVIVAL CHANCES:",
    gameOverQuote: "You didn't make it. But honestly, we saw it coming.",

    transmissionWait: "WAIT...",
    transmissionTitle: "INCOMING TRANSMISSION",
    transmissionLines: [
      "The team has received your distress call.",
      "We've organized a special mission to bring you supplies."
    ],

    vanLabel: "SUPPLIES",
    rescueBanner: "SUPPLY DROP INCOMING!",

    missionTitle: "MISSION COMPLETED",
    missionSubtitle: "YOU ARE NOT ALONE.",
    finalMessage: "We don't know how long you'll last out there. But you'll be first on our supply delivery list.",
    signature: "— Your team",
    playAgain: "PLAY AGAIN",
    startOver: "START OVER",

    meetingBanner: "! SURPRISE MEETING !",
    hordeBanner: "! THE HORDE IS COMING !",
    allHandsWarning: "WARNING: ALL-HANDS MEETING AHEAD",
    allHandsQuip: "Nobody escapes the all-hands meeting.",
    shieldBanner: "WORK FROM HOME SHIELD!",
    paused: "Paused · tap to continue"
  },

  /* ---------------- Jokes shown while running ---------------- */
  quips: [
    "Your survival skills are questionable.",
    "Even the zombies are faster.",
    "Coffee won't save you this time.",
    "Have you tried turning the apocalypse off and on again?",
    "Per my last email: RUN.",
    "This could have been an email.",
    "Remember: you only need to outrun HR.",
    "Out of office: forever."
  ],
  hitQuips: [
    "Ouch. That one is going in your review.",
    "Even the zombies are faster.",
    "Your survival skills are questionable.",
    "Walk it off. Quickly. Please."
  ],
  meetingQuip: "RUN! For once, don't join the meeting!",
  coffeeQuip: "Coffee won't save you this time.",

  /* ---------------- Bonus items ---------------- */
  // weight = how often it appears. shieldSeconds only for the laptop.
  collectibles: {
    coffee: { label: "COFFEE",       points: 10, weight: 5 },
    pizza:  { label: "PIZZA",        points: 20, weight: 3 },
    energy: { label: "ENERGY DRINK", points: 30, weight: 2 },
    laptop: { label: "LAPTOP",       points: 50, weight: 0.7, shieldSeconds: 5 }
  },

  /* ---------------- Obstacles ---------------- */
  // from = seconds after which it starts to appear. label = cause of death.
  obstacles: {
    zombie:  { weight: 4, from: 0,  label: "A ZOMBIE (OBVIOUSLY)" },
    chair:   { weight: 3, from: 0,  label: "A ROLLING OFFICE CHAIR" },
    box:     { weight: 3, from: 0,  label: "A CARDBOARD BOX" },
    cables:  { weight: 2, from: 4,  label: "TANGLED CABLES" },
    desk:    { weight: 2, from: 9,  label: "A DESK" },
    meeting: { weight: 1.3, from: 16, label: "A SURPRISE MEETING" }
  },

  /* ---------------- The rescue team (ending) ---------------- */
  // Up to 4 colleagues arrive with the van. "name" is optional:
  // if you fill the names they are shown in the final credits.
  rescueTeam: [
    { name: "", look: { skin: "#f4b98a", skinShade: "#d08159", hair: "#e4a672", hairStyle: "long",  shirt: "#ff2a1f", shirtShade: "#a8140c", pants: "#2a2a2a", shoes: "#0d0d0d" } },
    { name: "", look: { skin: "#c58a5c", skinShade: "#94603b", hair: "#0d0d0d", hairStyle: "curly", shirt: "#c6ff1a", shirtShade: "#8fc400", pants: "#141414", shoes: "#0d0d0d" } },
    { name: "", look: { skin: "#f4b98a", skinShade: "#d08159", hair: "#8a867d", hairStyle: "bald",  shirt: "#f1ede4", shirtShade: "#b9b2a3", pants: "#2a2a2a", shoes: "#0d0d0d", glasses: true } },
    { name: "", look: { skin: "#8f563b", skinShade: "#663931", hair: "#3e2731", hairStyle: "bun",   shirt: "#3a3a3a", shirtShade: "#1f1f1f", pants: "#141414", shoes: "#0d0d0d" } }
  ],

  /* ---------------- Difficulty & pacing ---------------- */
  // The run is designed to end within ~60 s: speed ramps up, a zombie horde
  // shows up, and finally the unbeatable ALL-HANDS MEETING. Set allHandsAt
  // to 0 to disable it (the game then continues until lives run out).
  difficulty: {
    lives: 3,
    doubleJump: true,
    startSpeed: 115,     // pixels per second
    maxSpeed: 215,
    rampSeconds: 50,
    hordeAt: 40,
    allHandsAt: 57,
    invulnSeconds: 1.6,
    quipEverySeconds: 8
  }
};
