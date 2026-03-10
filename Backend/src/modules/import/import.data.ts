/**
 * Default plan templates for Steam game products.
 * Standard = current price, Deluxe = current price + 20,000đ
 * Admin can adjust prices later.
 */
export const DEFAULT_GAME_PLANS = [
  {
    type: "STANDARD",
    nameVi: "Bản Thường",
    nameEn: "Standard Edition",
    priceOffset: 0,
  },
  {
    type: "DELUXE",
    nameVi: "Bản Deluxe",
    nameEn: "Deluxe Edition",
    priceOffset: 20000,
  },
];

/**
 * Full catalog of Steam games from KeyHay shop
 * Source: Taobao shop inventory (~280 games)
 * Each entry maps to Steam AppID for fetching details via Steam Store API
 * Used by importPopularSteamGames() for quick import
 */
export const POPULAR_STEAM_GAMES = [
  // ============================================
  // AAA ACTION / ADVENTURE
  // ============================================
  {
    appId: 2358720,
    name: "Black Myth: Wukong",
    genre: "Action RPG",
    description: "Action RPG based on Chinese mythology",
  },
  {
    appId: 1245620,
    name: "Elden Ring",
    genre: "Action RPG",
    description: "Open-world Souls-like RPG by FromSoftware",
  },
  {
    appId: 1091500,
    name: "Cyberpunk 2077",
    genre: "Action RPG",
    description: "Open-world action RPG",
  },
  {
    appId: 1174180,
    name: "Red Dead Redemption 2",
    genre: "Action Adventure",
    description: "Open-world western adventure",
  },
  {
    appId: 2668510,
    name: "Red Dead Redemption",
    genre: "Action Adventure",
    description: "Western action-adventure classic",
  },
  {
    appId: 1196590,
    name: "Ghost of Tsushima",
    genre: "Action Adventure",
    description: "Samurai open-world adventure",
  },
  {
    appId: 1593500,
    name: "God of War",
    genre: "Action Adventure",
    description: "Norse mythology action-adventure",
  },
  {
    appId: 2322010,
    name: "God of War Ragnarök",
    genre: "Action Adventure",
    description: "Norse mythology action sequel",
  },
  {
    appId: 1817070,
    name: "Marvel's Spider-Man Remastered",
    genre: "Action Adventure",
    description: "Open-world superhero action",
  },
  {
    appId: 2138710,
    name: "Marvel's Spider-Man: Miles Morales",
    genre: "Action Adventure",
    description: "Superhero action adventure",
  },
  {
    appId: 2654490,
    name: "Marvel's Spider-Man 2",
    genre: "Action Adventure",
    description: "Next-gen superhero action",
  },
  {
    appId: 814380,
    name: "Sekiro: Shadows Die Twice",
    genre: "Action",
    description: "Hardcore action-adventure by FromSoftware",
  },
  {
    appId: 374320,
    name: "Dark Souls III",
    genre: "Action RPG",
    description: "Dark fantasy action RPG",
  },
  {
    appId: 570940,
    name: "Dark Souls Remastered",
    genre: "Action RPG",
    description: "Dark fantasy action RPG classic",
  },
  {
    appId: 335300,
    name: "Dark Souls II: Scholar of the First Sin",
    genre: "Action RPG",
    description: "Dark fantasy action RPG",
  },
  {
    appId: 1325200,
    name: "Nioh 2",
    genre: "Action RPG",
    description: "Samurai action RPG",
  },
  {
    appId: 485510,
    name: "Nioh",
    genre: "Action RPG",
    description: "Samurai action RPG original",
  },
  {
    appId: 1888160,
    name: "Armored Core VI: Fires of Rubicon",
    genre: "Action",
    description: "Mech-based action game",
  },
  {
    appId: 601150,
    name: "Devil May Cry 5",
    genre: "Action",
    description: "Stylish action game",
  },
  {
    appId: 292030,
    name: "The Witcher 3: Wild Hunt",
    genre: "RPG",
    description: "Open-world RPG masterpiece",
  },
  {
    appId: 1086940,
    name: "Baldur's Gate 3",
    genre: "RPG",
    description: "CRPG masterpiece by Larian Studios",
  },
  {
    appId: 2058180,
    name: "Sifu",
    genre: "Action",
    description: "Kung-fu action roguelite",
  },
  {
    appId: 1627720,
    name: "Lies of P",
    genre: "Action RPG",
    description: "Soulslike based on Pinocchio",
  },
  {
    appId: 678960,
    name: "Code Vein",
    genre: "Action RPG",
    description: "Anime-style Souls-like",
  },
  {
    appId: 2663010,
    name: "Dynasty Warriors Origins",
    genre: "Action",
    description: "Musou action game",
  },
  {
    appId: 2420820,
    name: "Rise of the Ronin",
    genre: "Action RPG",
    description: "Open-world samurai action",
  },

  // ============================================
  // ASSASSIN'S CREED SERIES
  // ============================================
  {
    appId: 3035710,
    name: "Assassin's Creed Shadows",
    genre: "Action Adventure",
    description: "Feudal Japan open-world stealth",
  },
  {
    appId: 2208920,
    name: "Assassin's Creed Valhalla",
    genre: "Action Adventure",
    description: "Viking open-world RPG",
  },
  {
    appId: 812140,
    name: "Assassin's Creed Odyssey",
    genre: "Action Adventure",
    description: "Ancient Greece open-world RPG",
  },
  {
    appId: 582160,
    name: "Assassin's Creed Origins",
    genre: "Action Adventure",
    description: "Ancient Egypt open-world adventure",
  },
  {
    appId: 2621870,
    name: "Assassin's Creed Mirage",
    genre: "Action Adventure",
    description: "Return to stealth-focused AC",
  },
  {
    appId: 289650,
    name: "Assassin's Creed Unity",
    genre: "Action Adventure",
    description: "French Revolution setting",
  },
  {
    appId: 242050,
    name: "Assassin's Creed IV: Black Flag",
    genre: "Action Adventure",
    description: "Pirate-themed AC adventure",
  },

  // ============================================
  // CALL OF DUTY SERIES
  // ============================================
  {
    appId: 2933620,
    name: "Call of Duty: Black Ops 6",
    genre: "FPS",
    description: "Latest Black Ops shooter",
  },
  {
    appId: 1938090,
    name: "Call of Duty: Modern Warfare III (2023)",
    genre: "FPS",
    description: "Modern warfare shooter",
  },
  {
    appId: 1962660,
    name: "Call of Duty: Modern Warfare II (2022)",
    genre: "FPS",
    description: "Modern warfare sequel",
  },
  {
    appId: 393080,
    name: "Call of Duty: Modern Warfare (2019)",
    genre: "FPS",
    description: "Modern warfare reboot",
  },
  {
    appId: 1492560,
    name: "Call of Duty: Vanguard",
    genre: "FPS",
    description: "WW2 FPS",
  },
  {
    appId: 1313210,
    name: "Call of Duty: Black Ops Cold War",
    genre: "FPS",
    description: "Cold War era FPS",
  },
  {
    appId: 476620,
    name: "Call of Duty: WWII",
    genre: "FPS",
    description: "WW2 FPS experience",
  },

  // ============================================
  // HORROR / SURVIVAL HORROR
  // ============================================
  {
    appId: 2124490,
    name: "Silent Hill 2",
    genre: "Horror",
    description: "Psychological horror remake",
  },
  {
    appId: 2050650,
    name: "Resident Evil 4 Remake",
    genre: "Horror",
    description: "Survival horror remake",
  },
  {
    appId: 1888930,
    name: "The Last of Us Part I",
    genre: "Horror",
    description: "Post-apocalyptic story masterpiece",
  },
  {
    appId: 1449790,
    name: "Little Nightmares III",
    genre: "Horror",
    description: "Atmospheric puzzle platformer horror",
  },
  {
    appId: 424840,
    name: "Little Nightmares",
    genre: "Horror",
    description: "Original atmospheric horror",
  },
  {
    appId: 2681850,
    name: "Dead Island 2",
    genre: "Horror",
    description: "Open-world zombie action",
  },
  {
    appId: 239140,
    name: "Dying Light",
    genre: "Horror",
    description: "Open-world zombie survival",
  },
  {
    appId: 534380,
    name: "Dying Light 2",
    genre: "Horror",
    description: "Open-world zombie survival sequel",
  },
  {
    appId: 2559640,
    name: "MiSide",
    genre: "Horror",
    description: "Psychological horror game",
  },
  {
    appId: 1568590,
    name: "Lethal Company",
    genre: "Horror",
    description: "Co-op horror",
  },
  {
    appId: 381210,
    name: "Dead by Daylight",
    genre: "Horror",
    description: "Asymmetric multiplayer horror",
  },
  {
    appId: 739630,
    name: "Phasmophobia",
    genre: "Horror",
    description: "Co-op ghost hunting",
  },

  // ============================================
  // OPEN WORLD RPG
  // ============================================
  {
    appId: 377160,
    name: "Fallout 4",
    genre: "Open World RPG",
    description: "Post-apocalyptic open world",
  },
  {
    appId: 489830,
    name: "The Elder Scrolls V: Skyrim Special Edition",
    genre: "Open World RPG",
    description: "Fantasy open-world RPG",
  },
  {
    appId: 990080,
    name: "Hogwarts Legacy",
    genre: "RPG",
    description: "Wizarding world open-world RPG",
  },
  {
    appId: 1151640,
    name: "Horizon Zero Dawn",
    genre: "Action RPG",
    description: "Post-apocalyptic action RPG",
  },
  {
    appId: 2420110,
    name: "Horizon Forbidden West",
    genre: "Action RPG",
    description: "Post-apocalyptic action RPG sequel",
  },
  {
    appId: 1845910,
    name: "Dragon Age: The Veilguard",
    genre: "RPG",
    description: "BioWare fantasy RPG",
  },
  {
    appId: 1328670,
    name: "Mass Effect Legendary Edition",
    genre: "RPG",
    description: "Sci-fi RPG trilogy remaster",
  },
  {
    appId: 2679460,
    name: "Metaphor: ReFantazio",
    genre: "RPG",
    description: "Fantasy RPG by Atlus",
  },
  {
    appId: 435150,
    name: "Divinity: Original Sin 2",
    genre: "RPG",
    description: "Turn-based CRPG",
  },
  {
    appId: 233860,
    name: "Kenshi",
    genre: "RPG",
    description: "Open-world sandbox RPG",
  },
  {
    appId: 271590,
    name: "Grand Theft Auto V",
    genre: "Open World",
    description: "Open-world crime action",
  },

  // ============================================
  // KINGDOM COME / MEDIEVAL
  // ============================================
  {
    appId: 1771300,
    name: "Kingdom Come: Deliverance II",
    genre: "RPG",
    description: "Medieval open-world RPG sequel",
  },
  {
    appId: 379430,
    name: "Kingdom Come: Deliverance",
    genre: "RPG",
    description: "Medieval open-world RPG",
  },

  // ============================================
  // FINAL FANTASY SERIES
  // ============================================
  {
    appId: 2515020,
    name: "Final Fantasy XVI",
    genre: "RPG",
    description: "Action RPG by Square Enix",
  },
  {
    appId: 2909400,
    name: "Final Fantasy VII Rebirth",
    genre: "RPG",
    description: "JRPG reimagining part 2",
  },
  {
    appId: 1462040,
    name: "Final Fantasy VII Remake Intergrade",
    genre: "RPG",
    description: "JRPG reimagining part 1",
  },

  // ============================================
  // MONSTER HUNTER SERIES
  // ============================================
  {
    appId: 2246340,
    name: "Monster Hunter Wilds",
    genre: "Action RPG",
    description: "Open-world hunting RPG",
  },
  {
    appId: 582010,
    name: "Monster Hunter: World",
    genre: "Action RPG",
    description: "Hunting action RPG",
  },
  {
    appId: 1446780,
    name: "Monster Hunter Rise",
    genre: "Action RPG",
    description: "Hunting action RPG",
  },

  // ============================================
  // TOMB RAIDER SERIES
  // ============================================
  {
    appId: 750920,
    name: "Shadow of the Tomb Raider",
    genre: "Action Adventure",
    description: "Adventure in the Mayan jungle",
  },
  {
    appId: 391220,
    name: "Rise of the Tomb Raider",
    genre: "Action Adventure",
    description: "Tomb raiding adventure",
  },

  // ============================================
  // YAKUZA / LIKE A DRAGON
  // ============================================
  {
    appId: 2767670,
    name: "Like a Dragon: Pirate Yakuza in Hawaii",
    genre: "Action RPG",
    description: "Yakuza pirate action",
  },

  // ============================================
  // STEALTH / TACTICAL
  // ============================================
  {
    appId: 1659040,
    name: "Hitman: World of Assassination",
    genre: "Stealth",
    description: "Stealth assassination sandbox",
  },
  {
    appId: 945950,
    name: "Metal Gear Solid: Snake Eater",
    genre: "Stealth",
    description: "Stealth action remake",
  },
  {
    appId: 2833130,
    name: "Sniper Elite: Resistance",
    genre: "Stealth",
    description: "WW2 tactical stealth shooter",
  },

  // ============================================
  // SCI-FI / SPACE
  // ============================================
  {
    appId: 1850570,
    name: "Death Stranding: Director's Cut",
    genre: "Action Adventure",
    description: "Strand-type game by Kojima",
  },
  {
    appId: 1774580,
    name: "Star Wars Jedi: Survivor",
    genre: "Action Adventure",
    description: "Star Wars action adventure",
  },
  {
    appId: 1643320,
    name: "S.T.A.L.K.E.R. 2: Heart of Chornobyl",
    genre: "FPS",
    description: "Post-apocalyptic FPS",
  },
  {
    appId: 2183900,
    name: "Warhammer 40,000: Space Marine 2",
    genre: "Action",
    description: "Warhammer action TPS",
  },

  // ============================================
  // SURVIVAL / SANDBOX
  // ============================================
  {
    appId: 2399830,
    name: "ARK: Survival Ascended",
    genre: "Survival",
    description: "Dinosaur survival remaster",
  },
  {
    appId: 264710,
    name: "Subnautica",
    genre: "Survival",
    description: "Underwater survival exploration",
  },
  {
    appId: 1203620,
    name: "Enshrouded",
    genre: "Survival",
    description: "Survival action RPG",
  },
  {
    appId: 815370,
    name: "Green Hell",
    genre: "Survival",
    description: "Amazon rainforest survival",
  },
  {
    appId: 275850,
    name: "No Man's Sky",
    genre: "Survival",
    description: "Space exploration survival",
  },
  {
    appId: 252490,
    name: "Rust",
    genre: "Survival",
    description: "Multiplayer survival",
  },
  {
    appId: 892970,
    name: "Valheim",
    genre: "Survival",
    description: "Viking survival exploration",
  },
  {
    appId: 105600,
    name: "Terraria",
    genre: "Sandbox",
    description: "2D sandbox adventure",
  },
  {
    appId: 526870,
    name: "Satisfactory",
    genre: "Factory Building",
    description: "Factory building game",
  },
  {
    appId: 322330,
    name: "Don't Starve Together",
    genre: "Survival",
    description: "Cooperative survival",
  },

  // ============================================
  // STRATEGY / GRAND STRATEGY
  // ============================================
  {
    appId: 1158310,
    name: "Crusader Kings III",
    genre: "Strategy",
    description: "Grand strategy RPG",
  },
  {
    appId: 394360,
    name: "Hearts of Iron IV",
    genre: "Strategy",
    description: "WW2 grand strategy",
  },
  {
    appId: 236850,
    name: "Europa Universalis IV",
    genre: "Strategy",
    description: "Grand strategy",
  },
  {
    appId: 813780,
    name: "Age of Empires II: Definitive Edition",
    genre: "RTS",
    description: "Classic RTS remastered",
  },
  {
    appId: 933110,
    name: "Age of Empires III: Definitive Edition",
    genre: "RTS",
    description: "Colonial era RTS",
  },
  {
    appId: 1259420,
    name: "Age of Empires IV",
    genre: "RTS",
    description: "Real-time strategy",
  },
  {
    appId: 1222670,
    name: "Total War: WARHAMMER III",
    genre: "Strategy",
    description: "Turn-based/real-time strategy",
  },
  {
    appId: 779340,
    name: "Total War: Three Kingdoms",
    genre: "Strategy",
    description: "Total War in ancient China",
  },
  {
    appId: 529340,
    name: "Victoria 3",
    genre: "Strategy",
    description: "Victorian era grand strategy",
  },
  {
    appId: 281990,
    name: "Stellaris",
    genre: "Strategy",
    description: "Sci-fi grand strategy",
  },
  {
    appId: 916440,
    name: "Anno 1800",
    genre: "Strategy",
    description: "City-building strategy",
  },
  {
    appId: 1934680,
    name: "Age of Mythology: Retold",
    genre: "RTS",
    description: "Mythology-themed RTS remake",
  },
  {
    appId: 1590790,
    name: "Broken Arrow",
    genre: "RTS",
    description: "Modern military RTS",
  },

  // ============================================
  // ROMANCE OF THREE KINGDOMS
  // ============================================
  {
    appId: 872410,
    name: "Romance of the Three Kingdoms XIV",
    genre: "Strategy",
    description: "Historical strategy simulation",
  },
  {
    appId: 628070,
    name: "Romance of the Three Kingdoms XIII",
    genre: "Strategy",
    description: "Historical strategy simulation",
  },

  // ============================================
  // SPORTS / RACING
  // ============================================
  {
    appId: 1551360,
    name: "Forza Horizon 5",
    genre: "Racing",
    description: "Open-world racing",
  },
  {
    appId: 1293830,
    name: "Forza Horizon 4",
    genre: "Racing",
    description: "Open-world racing in UK",
  },
  {
    appId: 2669320,
    name: "EA SPORTS FC 25",
    genre: "Sports",
    description: "Football simulation",
  },
  {
    appId: 2195250,
    name: "EA SPORTS FC 24",
    genre: "Sports",
    description: "Football simulation",
  },
  {
    appId: 2688840,
    name: "NBA 2K25",
    genre: "Sports",
    description: "Basketball simulation",
  },
  {
    appId: 2252570,
    name: "Football Manager 2024",
    genre: "Sports",
    description: "Football management sim",
  },
  {
    appId: 2488620,
    name: "F1 24",
    genre: "Racing",
    description: "Formula 1 racing",
  },
  {
    appId: 1846380,
    name: "Need for Speed Unbound",
    genre: "Racing",
    description: "Street racing",
  },
  {
    appId: 227300,
    name: "Euro Truck Simulator 2",
    genre: "Simulation",
    description: "Truck driving simulation",
  },
  {
    appId: 284160,
    name: "BeamNG.drive",
    genre: "Simulation",
    description: "Soft-body physics vehicle sim",
  },
  {
    appId: 2300320,
    name: "Farming Simulator 25",
    genre: "Simulation",
    description: "Farming simulation",
  },
  {
    appId: 2492830,
    name: "WWE 2K24",
    genre: "Sports",
    description: "Wrestling simulation",
  },
  {
    appId: 2639460,
    name: "TopSpin 2K25",
    genre: "Sports",
    description: "Tennis simulation",
  },

  // ============================================
  // SIMULATION
  // ============================================
  {
    appId: 949230,
    name: "Cities: Skylines II",
    genre: "Simulation",
    description: "City-building simulation",
  },
  {
    appId: 294100,
    name: "RimWorld",
    genre: "Simulation",
    description: "Colony survival simulation",
  },
  {
    appId: 457140,
    name: "Oxygen Not Included",
    genre: "Simulation",
    description: "Space colony simulation",
  },
  {
    appId: 2424150,
    name: "Lushfoil Photography Sim",
    genre: "Simulation",
    description: "Photography simulation",
  },

  // ============================================
  // MULTIPLAYER / CO-OP
  // ============================================
  {
    appId: 1426210,
    name: "It Takes Two",
    genre: "Co-op Adventure",
    description: "Co-op adventure masterpiece",
  },
  {
    appId: 945360,
    name: "Among Us",
    genre: "Social Deduction",
    description: "Social deduction game",
  },
  {
    appId: 960090,
    name: "Fall Guys",
    genre: "Party",
    description: "Battle royale party game",
  },
  {
    appId: 548430,
    name: "Deep Rock Galactic",
    genre: "Co-op FPS",
    description: "Co-op mining FPS",
  },

  // ============================================
  // FPS / SHOOTERS
  // ============================================
  {
    appId: 730,
    name: "Counter-Strike 2",
    genre: "FPS",
    description: "Counter-Strike 2 - competitive FPS",
  },
  {
    appId: 578080,
    name: "PUBG: BATTLEGROUNDS",
    genre: "FPS",
    description: "Battle Royale shooter",
  },
  {
    appId: 1172470,
    name: "Apex Legends",
    genre: "FPS",
    description: "Free-to-play battle royale shooter",
  },
  {
    appId: 359550,
    name: "Rainbow Six Siege",
    genre: "FPS",
    description: "Tactical team FPS",
  },
  {
    appId: 1085660,
    name: "Destiny 2",
    genre: "FPS",
    description: "Online-only multiplayer FPS",
  },
  {
    appId: 546560,
    name: "Half-Life: Alyx",
    genre: "VR FPS",
    description: "VR Half-Life game",
  },
  {
    appId: 412020,
    name: "Metro Exodus",
    genre: "FPS",
    description: "Post-apocalyptic FPS",
  },
  {
    appId: 397540,
    name: "Borderlands 3",
    genre: "FPS",
    description: "Looter shooter",
  },
  {
    appId: 1144200,
    name: "Ready or Not",
    genre: "Tactical FPS",
    description: "SWAT tactical FPS",
  },

  // ============================================
  // FAR CRY SERIES
  // ============================================
  {
    appId: 2369390,
    name: "Far Cry 6",
    genre: "FPS",
    description: "Open-world FPS",
  },
  {
    appId: 371660,
    name: "Far Cry Primal",
    genre: "Action",
    description: "Prehistoric open-world",
  },

  // ============================================
  // NARRATIVE / ADVENTURE
  // ============================================
  {
    appId: 532210,
    name: "Life is Strange 2",
    genre: "Adventure",
    description: "Narrative adventure",
  },
  {
    appId: 2582020,
    name: "Life is Strange: Double Exposure",
    genre: "Adventure",
    description: "Narrative adventure sequel",
  },
  {
    appId: 1222140,
    name: "Detroit: Become Human",
    genre: "Adventure",
    description: "Narrative choice-driven adventure",
  },
  {
    appId: 1659420,
    name: "Uncharted: Legacy of Thieves Collection",
    genre: "Action Adventure",
    description: "Cinematic action adventure",
  },
  {
    appId: 2677660,
    name: "Indiana Jones and the Great Circle",
    genre: "Action Adventure",
    description: "Adventure by MachineGames",
  },

  // ============================================
  // INDIE / METROIDVANIA / ROGUELITE
  // ============================================
  {
    appId: 367520,
    name: "Hollow Knight",
    genre: "Metroidvania",
    description: "Atmospheric metroidvania",
  },
  {
    appId: 1145360,
    name: "Hades",
    genre: "Roguelite",
    description: "Greek mythology roguelite",
  },
  {
    appId: 1145350,
    name: "Hades II",
    genre: "Roguelite",
    description: "Greek mythology roguelite sequel",
  },
  {
    appId: 588650,
    name: "Dead Cells",
    genre: "Roguelite",
    description: "Roguevania action",
  },
  {
    appId: 504230,
    name: "Celeste",
    genre: "Platformer",
    description: "Precision platformer",
  },
  {
    appId: 1332010,
    name: "Stray",
    genre: "Adventure",
    description: "Cat adventure game",
  },
  {
    appId: 250900,
    name: "The Binding of Isaac: Rebirth",
    genre: "Roguelite",
    description: "Roguelite dungeon crawler",
  },
  {
    appId: 1940340,
    name: "Darkest Dungeon II",
    genre: "Roguelite",
    description: "Gothic roguelite RPG",
  },
  {
    appId: 2379780,
    name: "Balatro",
    genre: "Roguelite",
    description: "Poker roguelite",
  },
  {
    appId: 1092790,
    name: "Inscryption",
    genre: "Card Game",
    description: "Card-based horror puzzle",
  },
  {
    appId: 753640,
    name: "Outer Wilds",
    genre: "Adventure",
    description: "Space exploration puzzle",
  },
  {
    appId: 813230,
    name: "ANIMAL WELL",
    genre: "Puzzle",
    description: "Puzzle exploration game",
  },
  {
    appId: 1794680,
    name: "Vampire Survivors",
    genre: "Roguelite",
    description: "Gothic horror roguelite",
  },
  {
    appId: 1313140,
    name: "Cult of the Lamb",
    genre: "Roguelite",
    description: "Cult management roguelite",
  },
  {
    appId: 3070070,
    name: "TCG Card Shop Simulator",
    genre: "Simulation",
    description: "Card shop management sim",
  },
  {
    appId: 1040200,
    name: "Crime Scene Cleaner",
    genre: "Simulation",
    description: "Crime scene cleaning sim",
  },

  // ============================================
  // JAPANESE / ANIME GAMES
  // ============================================
  {
    appId: 1490890,
    name: "Hatsune Miku: Project DIVA MEGA39s+",
    genre: "Rhythm",
    description: "Vocaloid rhythm game",
  },

  // ============================================
  // MOUNT & BLADE
  // ============================================
  {
    appId: 261550,
    name: "Mount & Blade II: Bannerlord",
    genre: "RPG",
    description: "Medieval sandbox RPG",
  },
  {
    appId: 48700,
    name: "Mount & Blade: Warband",
    genre: "RPG",
    description: "Classic medieval sandbox RPG",
  },

  // ============================================
  // CIVILIZATION SERIES
  // ============================================
  {
    appId: 1295660,
    name: "Sid Meier's Civilization VII",
    genre: "Strategy",
    description: "4X strategy game",
  },
  {
    appId: 289070,
    name: "Sid Meier's Civilization VI",
    genre: "Strategy",
    description: "4X strategy game",
  },
  {
    appId: 8930,
    name: "Sid Meier's Civilization V",
    genre: "Strategy",
    description: "Classic 4X strategy",
  },

  // ============================================
  // MISC AAA / DAYS GONE ETC
  // ============================================
  {
    appId: 1506850,
    name: "Days Gone",
    genre: "Action Adventure",
    description: "Open-world zombie survival",
  },
  {
    appId: 413150,
    name: "Stardew Valley",
    genre: "Simulation RPG",
    description: "Farming simulation RPG",
  },
  {
    appId: 460950,
    name: "Katamari Damacy REROLL",
    genre: "Puzzle",
    description: "Roll up everything puzzle",
  },
  {
    appId: 975370,
    name: "Dwarf Fortress",
    genre: "Simulation",
    description: "Colony management simulation",
  },

  // ============================================
  // ADDITIONAL GAMES FROM SHOP CATALOG
  // ============================================
  // --- More Action/Adventure ---
  {
    appId: 1222680,
    name: "Need for Speed Heat",
    genre: "Racing",
    description: "Street racing with cops",
  },

  // --- More Horror ---
  {
    appId: 1942850,
    name: "Luto",
    genre: "Horror",
    description: "Psychological horror",
  },
  {
    appId: 1178490,
    name: "Paranormal HK",
    genre: "Horror",
    description: "Hong Kong horror adventure",
  },
  {
    appId: 860510,
    name: "Little Nightmares II",
    genre: "Horror",
    description: "Atmospheric puzzle horror sequel",
  },

  // --- More RPG ---
  {
    appId: 1817190,
    name: "Rune Factory: Guardians of Azuma",
    genre: "RPG",
    description: "Farm and adventure RPG",
  },
  {
    appId: 1199030,
    name: "Tainted Grail: The Fall of Avalon",
    genre: "RPG",
    description: "Dark fantasy RPG",
  },
  {
    appId: 532790,
    name: "Vampire: The Masquerade - Bloodlines 2",
    genre: "RPG",
    description: "Vampire RPG",
  },
  {
    appId: 1971650,
    name: "Octopath Traveler 2",
    genre: "RPG",
    description: "HD-2D JRPG",
  },
  {
    appId: 2623190,
    name: "The Elder Scrolls IV: Oblivion Remastered",
    genre: "RPG",
    description: "Classic RPG remake",
  },
  {
    appId: 2350360,
    name: "Romance of the Three Kingdoms VIII Remake",
    genre: "Strategy",
    description: "Historical strategy remake",
  },
  {
    appId: 628080,
    name: "Romance of the Three Kingdoms XI",
    genre: "Strategy",
    description: "Classic historical strategy",
  },

  // --- More Simulation ---
  {
    appId: 1624520,
    name: "The Bus",
    genre: "Simulation",
    description: "City bus simulation",
  },
  {
    appId: 2764050,
    name: "Used Cars Simulator",
    genre: "Simulation",
    description: "Used car dealer sim",
  },
  {
    appId: 1451940,
    name: "NEEDY STREAMER OVERLOAD",
    genre: "Simulation",
    description: "Internet angel raising sim",
  },
  {
    appId: 223850,
    name: "3DMark",
    genre: "Benchmark",
    description: "GPU benchmark tool",
  },
  {
    appId: 431730,
    name: "Aseprite",
    genre: "Tool",
    description: "Pixel art creation tool",
  },

  // --- More Survival ---
  {
    appId: 962130,
    name: "Grounded",
    genre: "Survival",
    description: "Backyard survival adventure",
  },
  {
    appId: 1604030,
    name: "V Rising",
    genre: "Survival",
    description: "Vampire survival crafting",
  },

  // --- Yakuza / Like a Dragon ---
  {
    appId: 2375550,
    name: "Like a Dragon Gaiden: The Man Who Erased His Name",
    genre: "Action RPG",
    description: "Yakuza side story",
  },

  // --- More Action ---
  {
    appId: 2096510,
    name: "The First Berserker: Khazan",
    genre: "Action RPG",
    description: "Dark action RPG",
  },
  {
    appId: 2881400,
    name: "Split Fiction",
    genre: "Co-op Adventure",
    description: "Co-op adventure by Hazelight",
  },
  {
    appId: 1265920,
    name: "Life is Strange Remastered",
    genre: "Adventure",
    description: "Narrative adventure remaster",
  },
  {
    appId: 2684180,
    name: "Ninja Gaiden 2: Black",
    genre: "Action",
    description: "Hardcore ninja action",
  },
  {
    appId: 3241600,
    name: "Ninja Gaiden: Ragebound",
    genre: "Action",
    description: "Side-scrolling ninja action",
  },
  {
    appId: 1852040,
    name: "Clair Obscur: Expedition 33",
    genre: "RPG",
    description: "Turn-based RPG adventure",
  },
  {
    appId: 2295490,
    name: "Mafia: The Old Country",
    genre: "Action Adventure",
    description: "Mafia origin story",
  },
  {
    appId: 1823490,
    name: "Commandos: Origins",
    genre: "Strategy",
    description: "Tactical strategy reboot",
  },
  {
    appId: 3218210,
    name: "Elden Ring: Nightreign",
    genre: "Action RPG",
    description: "Elden Ring co-op spinoff",
  },
  {
    appId: 1958960,
    name: "REPLACED",
    genre: "Action",
    description: "Retro-futuristic action platformer",
  },
  {
    appId: 2288280,
    name: "John Carpenter's Toxic Commando",
    genre: "FPS",
    description: "Horror FPS by John Carpenter",
  },
  {
    appId: 1556720,
    name: "Killing Floor 3",
    genre: "FPS",
    description: "Co-op zombie shooter",
  },

  {
    appId: 2256020,
    name: "Atomfall",
    genre: "Action RPG",
    description: "Post-apocalyptic British survival",
  },

  // --- VR Games ---
  {
    appId: 629730,
    name: "Blade & Sorcery",
    genre: "VR",
    description: "VR melee combat sandbox",
  },
  {
    appId: 667970,
    name: "VTOL VR",
    genre: "VR",
    description: "VR flight combat sim",
  },

  // --- Classic / Older AAA ---
  {
    appId: 1282730,
    name: "Doom Eternal",
    genre: "FPS",
    description: "Fast-paced demon-slaying FPS",
  },
  {
    appId: 379720,
    name: "Doom (2016)",
    genre: "FPS",
    description: "Classic FPS reboot",
  },
  {
    appId: 1174810,
    name: "Persona 5 Royal",
    genre: "RPG",
    description: "JRPG masterpiece",
  },
  {
    appId: 1113000,
    name: "Persona 3 Reload",
    genre: "RPG",
    description: "JRPG remake by Atlus",
  },
  {
    appId: 1238810,
    name: "Battlefield 2042",
    genre: "FPS",
    description: "Large-scale warfare",
  },
  {
    appId: 1172380,
    name: "Star Wars Jedi: Fallen Order",
    genre: "Action Adventure",
    description: "Star Wars Souls-like",
  },
  {
    appId: 1238080,
    name: "Atomic Heart",
    genre: "FPS",
    description: "Soviet-era FPS adventure",
  },
  {
    appId: 2552450,
    name: "Palworld",
    genre: "Survival",
    description: "Creature-collection survival",
  },
  {
    appId: 2478280,
    name: "Tomb Raider IV-VI Remastered",
    genre: "Action Adventure",
    description: "Classic Tomb Raider remasters",
  },
  {
    appId: 2287220,
    name: "F1 Manager 2024",
    genre: "Sports",
    description: "F1 management sim",
  },

  // --- Misc from catalog ---
  {
    appId: 304930,
    name: "Unturned",
    genre: "Survival",
    description: "Zombie survival",
  },
  {
    appId: 1366540,
    name: "Dyson Sphere Program",
    genre: "Factory Building",
    description: "Sci-fi factory builder",
  },
  {
    appId: 393380,
    name: "Squad",
    genre: "FPS",
    description: "Tactical 50v50 military FPS",
  },
];

/**
 * Gacha games with their top-up pricing options (in VND)
 * Used by importGachaGames() to create GameTopupService entries
 */
export const GACHA_GAMES_WITH_TOPUP = [
  // === miHoYo / HoYoverse Games ===
  {
    nameVi: "Genshin Impact",
    nameEn: "Genshin Impact",
    gameCode: "GENSHIN",
    image:
      "https://upload-os-bbs.mihoyo.com/upload/2020/11/11/73c0ce1e14b1f1a3e4c9fcee6f0b1e38_5765816326362282893.png",
    inputType: "UID_ONLY" as const,
    instructionsVi:
      "1. Đăng nhập Genshin Impact\n2. Vào menu → Settings → Account\n3. Copy UID (9 số)\n4. Chọn server đúng",
    instructionsEn:
      "1. Login to Genshin Impact\n2. Go to Menu → Settings → Account\n3. Copy UID (9 digits)\n4. Select correct server",
    pricingOptions: [
      {
        amount: 60,
        label: "60 Genesis Crystals",
        price: 25000,
        currency: "VND",
      },
      {
        amount: 300,
        label: "300 Genesis Crystals",
        price: 115000,
        currency: "VND",
      },
      {
        amount: 980,
        label: "980 Genesis Crystals",
        price: 375000,
        currency: "VND",
      },
      {
        amount: 1980,
        label: "1980 Genesis Crystals",
        price: 735000,
        currency: "VND",
      },
      {
        amount: 3280,
        label: "3280 Genesis Crystals",
        price: 1200000,
        currency: "VND",
      },
      {
        amount: 6480,
        label: "6480 Genesis Crystals",
        price: 2350000,
        currency: "VND",
      },
      {
        amount: 0,
        label: "Blessing of the Welkin Moon",
        price: 115000,
        currency: "VND",
      },
      {
        amount: 0,
        label: "Gnostic Hymn (Battle Pass)",
        price: 245000,
        currency: "VND",
      },
    ],
  },
  {
    nameVi: "Honkai: Star Rail",
    nameEn: "Honkai: Star Rail",
    gameCode: "HSR",
    image:
      "https://upload-os-bbs.mihoyo.com/upload/2023/03/20/d7e8c9fbbcef.png",
    inputType: "UID_ONLY" as const,
    instructionsVi:
      "1. Đăng nhập Honkai: Star Rail\n2. Vào menu → Settings\n3. Copy UID",
    instructionsEn:
      "1. Login to Honkai: Star Rail\n2. Go to Menu → Settings\n3. Copy UID",
    pricingOptions: [
      { amount: 60, label: "60 Oneiric Shards", price: 25000, currency: "VND" },
      {
        amount: 300,
        label: "300 Oneiric Shards",
        price: 115000,
        currency: "VND",
      },
      {
        amount: 980,
        label: "980 Oneiric Shards",
        price: 375000,
        currency: "VND",
      },
      {
        amount: 1980,
        label: "1980 Oneiric Shards",
        price: 735000,
        currency: "VND",
      },
      {
        amount: 3280,
        label: "3280 Oneiric Shards",
        price: 1200000,
        currency: "VND",
      },
      {
        amount: 6480,
        label: "6480 Oneiric Shards",
        price: 2350000,
        currency: "VND",
      },
      {
        amount: 0,
        label: "Express Supply Pass",
        price: 115000,
        currency: "VND",
      },
      {
        amount: 0,
        label: "Nameless Honor (Battle Pass)",
        price: 245000,
        currency: "VND",
      },
    ],
  },
  {
    nameVi: "Zenless Zone Zero",
    nameEn: "Zenless Zone Zero",
    gameCode: "ZZZ",
    image: "https://upload-os-bbs.mihoyo.com/upload/2023/12/zzz-icon.png",
    inputType: "UID_ONLY" as const,
    instructionsVi: "1. Đăng nhập Zenless Zone Zero\n2. Copy UID từ menu",
    instructionsEn: "1. Login to Zenless Zone Zero\n2. Copy UID from menu",
    pricingOptions: [
      { amount: 60, label: "60 Polychrome", price: 25000, currency: "VND" },
      { amount: 300, label: "300 Polychrome", price: 115000, currency: "VND" },
      { amount: 980, label: "980 Polychrome", price: 375000, currency: "VND" },
      {
        amount: 1980,
        label: "1980 Polychrome",
        price: 735000,
        currency: "VND",
      },
      {
        amount: 3280,
        label: "3280 Polychrome",
        price: 1200000,
        currency: "VND",
      },
      {
        amount: 6480,
        label: "6480 Polychrome",
        price: 2350000,
        currency: "VND",
      },
      {
        amount: 0,
        label: "Inter-Knot Membership",
        price: 115000,
        currency: "VND",
      },
    ],
  },
  {
    nameVi: "Honkai Impact 3rd",
    nameEn: "Honkai Impact 3rd",
    gameCode: "HI3",
    image: "https://upload-os-bbs.mihoyo.com/upload/2020/03/15/hi3-icon.png",
    inputType: "UID_ONLY" as const,
    instructionsVi: "1. Đăng nhập Honkai Impact 3rd\n2. Copy UID",
    instructionsEn: "1. Login to Honkai Impact 3rd\n2. Copy UID",
    pricingOptions: [
      { amount: 60, label: "60 Crystals", price: 25000, currency: "VND" },
      { amount: 330, label: "330 Crystals", price: 115000, currency: "VND" },
      { amount: 990, label: "990 Crystals", price: 375000, currency: "VND" },
      { amount: 1980, label: "1980 Crystals", price: 735000, currency: "VND" },
      { amount: 3300, label: "3300 Crystals", price: 1200000, currency: "VND" },
      { amount: 6600, label: "6600 Crystals", price: 2350000, currency: "VND" },
    ],
  },

  // === Riot Games ===
  {
    nameVi: "Liên Minh Huyền Thoại",
    nameEn: "League of Legends",
    gameCode: "LOL",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/d/d8/League_of_Legends_2019_vector.svg",
    inputType: "CREDENTIALS" as const,
    instructionsVi:
      "1. Cung cấp tên đăng nhập Riot\n2. Cung cấp mật khẩu\n3. Chọn server (VN, KR, NA...)",
    instructionsEn:
      "1. Provide Riot username\n2. Provide password\n3. Select server (VN, KR, NA...)",
    pricingOptions: [
      { amount: 580, label: "580 RP", price: 100000, currency: "VND" },
      { amount: 1380, label: "1380 RP", price: 200000, currency: "VND" },
      { amount: 2800, label: "2800 RP", price: 400000, currency: "VND" },
      { amount: 5000, label: "5000 RP", price: 700000, currency: "VND" },
      { amount: 7200, label: "7200 RP", price: 1000000, currency: "VND" },
      { amount: 15000, label: "15000 RP", price: 2000000, currency: "VND" },
    ],
  },
  {
    nameVi: "Valorant",
    nameEn: "Valorant",
    gameCode: "VALORANT",
    image:
      "https://upload.wikimedia.org/wikipedia/commons/f/fc/Valorant_logo_-_pink_color_version.svg",
    inputType: "CREDENTIALS" as const,
    instructionsVi: "1. Cung cấp tên đăng nhập Riot\n2. Cung cấp mật khẩu",
    instructionsEn: "1. Provide Riot username\n2. Provide password",
    pricingOptions: [
      { amount: 475, label: "475 VP", price: 100000, currency: "VND" },
      { amount: 1000, label: "1000 VP", price: 200000, currency: "VND" },
      { amount: 2050, label: "2050 VP", price: 400000, currency: "VND" },
      { amount: 3650, label: "3650 VP", price: 700000, currency: "VND" },
      { amount: 5350, label: "5350 VP", price: 1000000, currency: "VND" },
      { amount: 11000, label: "11000 VP", price: 2000000, currency: "VND" },
    ],
  },
  {
    nameVi: "Teamfight Tactics",
    nameEn: "Teamfight Tactics",
    gameCode: "TFT",
    image:
      "https://upload.wikimedia.org/wikipedia/en/1/18/Teamfight_Tactics.png",
    inputType: "CREDENTIALS" as const,
    instructionsVi: "1. Cung cấp tên đăng nhập Riot\n2. Cung cấp mật khẩu",
    instructionsEn: "1. Provide Riot username\n2. Provide password",
    pricingOptions: [
      { amount: 580, label: "580 RP", price: 100000, currency: "VND" },
      { amount: 1380, label: "1380 RP", price: 200000, currency: "VND" },
      { amount: 2800, label: "2800 RP", price: 400000, currency: "VND" },
      { amount: 5000, label: "5000 RP", price: 700000, currency: "VND" },
    ],
  },

  // === Mobile Gacha Games ===
  {
    nameVi: "Mobile Legends: Bang Bang",
    nameEn: "Mobile Legends: Bang Bang",
    gameCode: "MLBB",
    image:
      "https://play-lh.googleusercontent.com/pkGKw2M6hCwEmonLaZYZv_sSHDPHXlTY6IcSN7h7Y5-5tI4F-ABTMt_Kf-MnFNGaHE8",
    inputType: "UID_ONLY" as const,
    instructionsVi:
      "1. Mở game Mobile Legends\n2. Vào Profile/Hồ sơ\n3. Copy ID + Server ID",
    instructionsEn:
      "1. Open Mobile Legends\n2. Go to Profile\n3. Copy ID + Server ID",
    pricingOptions: [
      { amount: 11, label: "11 Diamonds", price: 5000, currency: "VND" },
      { amount: 22, label: "22 Diamonds", price: 10000, currency: "VND" },
      { amount: 56, label: "56 Diamonds", price: 20000, currency: "VND" },
      { amount: 112, label: "112 Diamonds", price: 40000, currency: "VND" },
      { amount: 223, label: "223 Diamonds", price: 80000, currency: "VND" },
      { amount: 336, label: "336 Diamonds", price: 120000, currency: "VND" },
      { amount: 565, label: "565 Diamonds", price: 200000, currency: "VND" },
      { amount: 1130, label: "1130 Diamonds", price: 400000, currency: "VND" },
      { amount: 2195, label: "2195 Diamonds", price: 750000, currency: "VND" },
      { amount: 0, label: "Starlight Member", price: 120000, currency: "VND" },
      {
        amount: 0,
        label: "Starlight Member Plus",
        price: 280000,
        currency: "VND",
      },
    ],
  },
  {
    nameVi: "Free Fire",
    nameEn: "Free Fire",
    gameCode: "FF",
    image:
      "https://play-lh.googleusercontent.com/dMVk6_FWzfwOdYrPwQz5ABD7A0zqGAMfVJ-XoD7jvQj0VsZCJ8fOXW3jjYcOLg0fhEU",
    inputType: "UID_ONLY" as const,
    instructionsVi: "1. Mở Free Fire\n2. Vào Hồ sơ\n3. Copy ID người chơi",
    instructionsEn: "1. Open Free Fire\n2. Go to Profile\n3. Copy Player ID",
    pricingOptions: [
      { amount: 25, label: "25 Diamonds", price: 10000, currency: "VND" },
      { amount: 50, label: "50 Diamonds", price: 20000, currency: "VND" },
      { amount: 115, label: "115 Diamonds", price: 50000, currency: "VND" },
      { amount: 240, label: "240 Diamonds", price: 100000, currency: "VND" },
      { amount: 500, label: "500 Diamonds", price: 200000, currency: "VND" },
      { amount: 1060, label: "1060 Diamonds", price: 400000, currency: "VND" },
      { amount: 2180, label: "2180 Diamonds", price: 800000, currency: "VND" },
      { amount: 5600, label: "5600 Diamonds", price: 2000000, currency: "VND" },
    ],
  },
  {
    nameVi: "Liên Quân Mobile",
    nameEn: "Arena of Valor",
    gameCode: "AOV",
    image:
      "https://play-lh.googleusercontent.com/Q-hBSi7RWAG3YOGPDvjSihL1T7W5dftaKlLfINkYXFMFhIbgGCSlVB0jMb_C-VPRBA",
    inputType: "UID_ONLY" as const,
    instructionsVi:
      "1. Mở Liên Quân Mobile\n2. Vào Cài đặt → Tài khoản\n3. Copy ID",
    instructionsEn:
      "1. Open Arena of Valor\n2. Go to Settings → Account\n3. Copy ID",
    pricingOptions: [
      { amount: 90, label: "90 Quân Huy", price: 20000, currency: "VND" },
      { amount: 230, label: "230 Quân Huy", price: 50000, currency: "VND" },
      { amount: 470, label: "470 Quân Huy", price: 100000, currency: "VND" },
      { amount: 950, label: "950 Quân Huy", price: 200000, currency: "VND" },
      { amount: 2400, label: "2400 Quân Huy", price: 500000, currency: "VND" },
      { amount: 4800, label: "4800 Quân Huy", price: 1000000, currency: "VND" },
    ],
  },
  {
    nameVi: "PUBG Mobile",
    nameEn: "PUBG Mobile",
    gameCode: "PUBGM",
    image:
      "https://play-lh.googleusercontent.com/JRd05pyBH41qjgsJuWduRJpDeZG0Hnb5pfZfnMc4MBM6WE7TFuMIqjmVB_xVJkKHng",
    inputType: "UID_ONLY" as const,
    instructionsVi: "1. Mở PUBG Mobile\n2. Vào Hồ sơ\n3. Copy ID người chơi",
    instructionsEn: "1. Open PUBG Mobile\n2. Go to Profile\n3. Copy Player ID",
    pricingOptions: [
      { amount: 60, label: "60 UC", price: 25000, currency: "VND" },
      { amount: 300, label: "300 UC", price: 115000, currency: "VND" },
      { amount: 600, label: "600 UC", price: 225000, currency: "VND" },
      { amount: 1500, label: "1500 UC", price: 550000, currency: "VND" },
      { amount: 3000, label: "3000 UC", price: 1100000, currency: "VND" },
      { amount: 6000, label: "6000 UC", price: 2100000, currency: "VND" },
      { amount: 0, label: "Royale Pass", price: 245000, currency: "VND" },
      { amount: 0, label: "Royale Pass Elite", price: 570000, currency: "VND" },
    ],
  },

  // === Roblox ===
  {
    nameVi: "Roblox",
    nameEn: "Roblox",
    gameCode: "ROBLOX",
    image:
      "https://play-lh.googleusercontent.com/WNWZaxi9RdJKe2GnbkALG-llSqWf6gbo77PEWcBFhPGaX0Hy78_bk3sljHxpZQyXFIk",
    inputType: "CREDENTIALS" as const,
    instructionsVi: "1. Cung cấp tên đăng nhập Roblox\n2. Cung cấp mật khẩu",
    instructionsEn: "1. Provide Roblox username\n2. Provide password",
    pricingOptions: [
      { amount: 80, label: "80 Robux", price: 25000, currency: "VND" },
      { amount: 400, label: "400 Robux", price: 115000, currency: "VND" },
      { amount: 800, label: "800 Robux", price: 235000, currency: "VND" },
      { amount: 1700, label: "1700 Robux", price: 475000, currency: "VND" },
      { amount: 4500, label: "4500 Robux", price: 1200000, currency: "VND" },
      { amount: 10000, label: "10000 Robux", price: 2500000, currency: "VND" },
    ],
  },

  // === Other Popular Gacha ===
  {
    nameVi: "Fate/Grand Order",
    nameEn: "Fate/Grand Order",
    gameCode: "FGO",
    image:
      "https://play-lh.googleusercontent.com/QKh0frpGYGbN7SnY0SBl2qA5eDmPo-0kFKXdGMLmKD-3KG7Y_-XsCYZy5JBTxI7YNHIV",
    inputType: "CREDENTIALS" as const,
    instructionsVi:
      "1. Cung cấp Transfer Number\n2. Cung cấp Transfer Password",
    instructionsEn: "1. Provide Transfer Number\n2. Provide Transfer Password",
    pricingOptions: [
      { amount: 1, label: "1 Saint Quartz", price: 25000, currency: "VND" },
      { amount: 4, label: "4 Saint Quartz", price: 80000, currency: "VND" },
      { amount: 12, label: "12 Saint Quartz", price: 200000, currency: "VND" },
      { amount: 25, label: "25 Saint Quartz", price: 400000, currency: "VND" },
      { amount: 42, label: "42 Saint Quartz", price: 650000, currency: "VND" },
      { amount: 86, label: "86 Saint Quartz", price: 1250000, currency: "VND" },
      {
        amount: 167,
        label: "167 Saint Quartz",
        price: 2350000,
        currency: "VND",
      },
    ],
  },
  {
    nameVi: "Blue Archive",
    nameEn: "Blue Archive",
    gameCode: "BLUEARCHIVE",
    image:
      "https://play-lh.googleusercontent.com/eMjT_S77J-jUq8V-D3y8A3pJ5cV-HbMfQOlOHf9VGTpSNBZl-z0F_Gv0EnCo_gO_pA",
    inputType: "CREDENTIALS" as const,
    instructionsVi: "1. Cung cấp tài khoản Yostar/Nexon\n2. Cung cấp mật khẩu",
    instructionsEn: "1. Provide Yostar/Nexon account\n2. Provide password",
    pricingOptions: [
      { amount: 31, label: "31 Pyroxene", price: 25000, currency: "VND" },
      { amount: 63, label: "63 Pyroxene", price: 50000, currency: "VND" },
      { amount: 194, label: "194 Pyroxene", price: 115000, currency: "VND" },
      { amount: 388, label: "388 Pyroxene", price: 235000, currency: "VND" },
      { amount: 777, label: "777 Pyroxene", price: 465000, currency: "VND" },
      { amount: 1297, label: "1297 Pyroxene", price: 750000, currency: "VND" },
      { amount: 2627, label: "2627 Pyroxene", price: 1500000, currency: "VND" },
    ],
  },
  {
    nameVi: "Arknights",
    nameEn: "Arknights",
    gameCode: "ARKNIGHTS",
    image:
      "https://play-lh.googleusercontent.com/cVh0mRPktB3Osc_y7mfz7X8RNqB3hQnRXj_LB-F-sSIjpYQZQSUExzCqNn5V1GjXMA",
    inputType: "CREDENTIALS" as const,
    instructionsVi: "1. Cung cấp tài khoản Yostar\n2. Cung cấp mật khẩu",
    instructionsEn: "1. Provide Yostar account\n2. Provide password",
    pricingOptions: [
      { amount: 1, label: "1 Originite Prime", price: 25000, currency: "VND" },
      { amount: 5, label: "5 Originite Prime", price: 115000, currency: "VND" },
      {
        amount: 13,
        label: "13 Originite Prime",
        price: 250000,
        currency: "VND",
      },
      {
        amount: 25,
        label: "25 Originite Prime",
        price: 465000,
        currency: "VND",
      },
      {
        amount: 42,
        label: "42 Originite Prime",
        price: 750000,
        currency: "VND",
      },
      {
        amount: 86,
        label: "86 Originite Prime",
        price: 1500000,
        currency: "VND",
      },
      {
        amount: 185,
        label: "185 Originite Prime",
        price: 2800000,
        currency: "VND",
      },
      { amount: 0, label: "Monthly Card", price: 115000, currency: "VND" },
    ],
  },
  {
    nameVi: "Wuthering Waves",
    nameEn: "Wuthering Waves",
    gameCode: "WW",
    image:
      "https://play-lh.googleusercontent.com/yyX6c1PGvK7nGOVUCeAFiLGsY3YHGNRRXpK1Lq7hUq8OGDpwF-rq7nEBiDOxCjQ_Cg",
    inputType: "UID_ONLY" as const,
    instructionsVi:
      "1. Đăng nhập Wuthering Waves\n2. Vào Settings\n3. Copy UID",
    instructionsEn:
      "1. Login to Wuthering Waves\n2. Go to Settings\n3. Copy UID",
    pricingOptions: [
      { amount: 60, label: "60 Lunite", price: 25000, currency: "VND" },
      { amount: 300, label: "300 Lunite", price: 115000, currency: "VND" },
      { amount: 980, label: "980 Lunite", price: 375000, currency: "VND" },
      { amount: 1980, label: "1980 Lunite", price: 735000, currency: "VND" },
      { amount: 3280, label: "3280 Lunite", price: 1200000, currency: "VND" },
      { amount: 6480, label: "6480 Lunite", price: 2350000, currency: "VND" },
    ],
  },
  {
    nameVi: "Tower of Fantasy",
    nameEn: "Tower of Fantasy",
    gameCode: "TOF",
    image:
      "https://play-lh.googleusercontent.com/QG-xk4xT12a3_6qlsJME7fLJZDH6s0g3m46mYDjk15RYcA_GJpEd0GFZ-oa4GmWbaw",
    inputType: "UID_ONLY" as const,
    instructionsVi:
      "1. Đăng nhập Tower of Fantasy\n2. Vào Settings\n3. Copy UID + chọn server",
    instructionsEn:
      "1. Login to Tower of Fantasy\n2. Go to Settings\n3. Copy UID + select server",
    pricingOptions: [
      { amount: 60, label: "60 Tanium", price: 25000, currency: "VND" },
      { amount: 300, label: "300 Tanium", price: 115000, currency: "VND" },
      { amount: 980, label: "980 Tanium", price: 375000, currency: "VND" },
      { amount: 1980, label: "1980 Tanium", price: 735000, currency: "VND" },
      { amount: 3280, label: "3280 Tanium", price: 1200000, currency: "VND" },
      { amount: 6480, label: "6480 Tanium", price: 2350000, currency: "VND" },
      { amount: 0, label: "Monthly Pass", price: 115000, currency: "VND" },
    ],
  },
  {
    nameVi: "Nikke: Goddess of Victory",
    nameEn: "Nikke: Goddess of Victory",
    gameCode: "NIKKE",
    image:
      "https://play-lh.googleusercontent.com/1kW_QxPJN4lmJPfEJuqLrqHFnz1FsY0oTFcfbIDN-gGcSqMGXpOUFQptlpmmfUTIvw",
    inputType: "CREDENTIALS" as const,
    instructionsVi:
      "1. Cung cấp tài khoản Level Infinite\n2. Cung cấp mật khẩu",
    instructionsEn: "1. Provide Level Infinite account\n2. Provide password",
    pricingOptions: [
      { amount: 60, label: "60 Gem", price: 25000, currency: "VND" },
      { amount: 330, label: "330 Gem", price: 115000, currency: "VND" },
      { amount: 990, label: "990 Gem", price: 375000, currency: "VND" },
      { amount: 2000, label: "2000 Gem", price: 735000, currency: "VND" },
      { amount: 3300, label: "3300 Gem", price: 1200000, currency: "VND" },
      { amount: 8080, label: "8080 Gem", price: 2350000, currency: "VND" },
      { amount: 0, label: "Monthly Recruit", price: 115000, currency: "VND" },
    ],
  },
  {
    nameVi: "Clash of Clans",
    nameEn: "Clash of Clans",
    gameCode: "COC",
    image:
      "https://play-lh.googleusercontent.com/LByrur1mTmPeNr0ljI-uAUcct1rzmTve5Esau1SwoAzjBXQUb4Q2mWiLrIBy9hkP8cw",
    inputType: "UID_ONLY" as const,
    instructionsVi: "1. Mở Clash of Clans\n2. Vào Settings\n3. Copy Player Tag",
    instructionsEn:
      "1. Open Clash of Clans\n2. Go to Settings\n3. Copy Player Tag",
    pricingOptions: [
      { amount: 80, label: "80 Gems", price: 25000, currency: "VND" },
      { amount: 500, label: "500 Gems", price: 115000, currency: "VND" },
      { amount: 1200, label: "1200 Gems", price: 235000, currency: "VND" },
      { amount: 2500, label: "2500 Gems", price: 475000, currency: "VND" },
      { amount: 6500, label: "6500 Gems", price: 1100000, currency: "VND" },
      { amount: 14000, label: "14000 Gems", price: 2350000, currency: "VND" },
      { amount: 0, label: "Gold Pass", price: 115000, currency: "VND" },
    ],
  },
  {
    nameVi: "Clash Royale",
    nameEn: "Clash Royale",
    gameCode: "CR",
    image:
      "https://play-lh.googleusercontent.com/rHoXoRnz0md3LBb8MoB_f_H8AH50TUqUzX0v3S6WOBd1V1c0sIZy1UJJ8W0Kt5T_ng",
    inputType: "UID_ONLY" as const,
    instructionsVi: "1. Mở Clash Royale\n2. Vào Settings → Player Tag",
    instructionsEn: "1. Open Clash Royale\n2. Go to Settings → Player Tag",
    pricingOptions: [
      { amount: 80, label: "80 Gems", price: 25000, currency: "VND" },
      { amount: 500, label: "500 Gems", price: 115000, currency: "VND" },
      { amount: 1200, label: "1200 Gems", price: 235000, currency: "VND" },
      { amount: 2500, label: "2500 Gems", price: 475000, currency: "VND" },
      { amount: 6500, label: "6500 Gems", price: 1100000, currency: "VND" },
      { amount: 14000, label: "14000 Gems", price: 2350000, currency: "VND" },
      { amount: 0, label: "Royale Pass", price: 115000, currency: "VND" },
    ],
  },
  {
    nameVi: "Brawl Stars",
    nameEn: "Brawl Stars",
    gameCode: "BRAWLSTARS",
    image:
      "https://play-lh.googleusercontent.com/fejCA1CJNJBBr1tHFAuvqrqaQqvq3QXBUF8TBFnKYTLMnYTxaGcUf8dFtJIVL3VE5Q",
    inputType: "UID_ONLY" as const,
    instructionsVi: "1. Mở Brawl Stars\n2. Vào Settings → Player Tag",
    instructionsEn: "1. Open Brawl Stars\n2. Go to Settings → Player Tag",
    pricingOptions: [
      { amount: 30, label: "30 Gems", price: 25000, currency: "VND" },
      { amount: 80, label: "80 Gems", price: 55000, currency: "VND" },
      { amount: 170, label: "170 Gems", price: 115000, currency: "VND" },
      { amount: 360, label: "360 Gems", price: 235000, currency: "VND" },
      { amount: 950, label: "950 Gems", price: 550000, currency: "VND" },
      { amount: 2000, label: "2000 Gems", price: 1100000, currency: "VND" },
      { amount: 0, label: "Brawl Pass", price: 200000, currency: "VND" },
      { amount: 0, label: "Brawl Pass Plus", price: 380000, currency: "VND" },
    ],
  },
  {
    nameVi: "Solo Leveling: Arise",
    nameEn: "Solo Leveling: Arise",
    gameCode: "SLA",
    image:
      "https://play-lh.googleusercontent.com/R0j0zDT7gZ8h8h9x3OUk9Ds-CkGfVBKW4_0Bep_tJchRMXBqfM_J4wT5a8KGWF0fQ",
    inputType: "CREDENTIALS" as const,
    instructionsVi: "1. Cung cấp tài khoản\n2. Cung cấp mật khẩu",
    instructionsEn: "1. Provide account\n2. Provide password",
    pricingOptions: [
      { amount: 60, label: "60 Essence Stones", price: 25000, currency: "VND" },
      {
        amount: 300,
        label: "300 Essence Stones",
        price: 115000,
        currency: "VND",
      },
      {
        amount: 980,
        label: "980 Essence Stones",
        price: 375000,
        currency: "VND",
      },
      {
        amount: 1980,
        label: "1980 Essence Stones",
        price: 735000,
        currency: "VND",
      },
      {
        amount: 3280,
        label: "3280 Essence Stones",
        price: 1200000,
        currency: "VND",
      },
      {
        amount: 6480,
        label: "6480 Essence Stones",
        price: 2350000,
        currency: "VND",
      },
    ],
  },
];

/**
 * Game reroll account products
 * Plans (SKU variants) to be added later with pricing
 */
export const REROLL_ACCOUNTS = [
  {
    nameEn: "Brown Dust 2 Reroll Account",
    nameVi: "Tài Khoản Reroll Brown Dust 2",
    image:
      "https://wibugem.com/genshin-impact/acc-gem-30-asia-17500-gems-genshin-impact-reroll-account-ar25.html",
    descriptionEn:
      "Brown Dust 2 reroll account with premium SSR characters and costumes. Start your tactical RPG journey with powerful heroes, skip early-game grind. Instant delivery, multiple server options available.",
    descriptionVi:
      "Tài khoản reroll Brown Dust 2 với nhân vật SSR cao cấp và trang phục. Bắt đầu hành trình RPG chiến thuật với nhiều anh hùng mạnh, bỏ qua giai đoạn đầu game. Giao hàng tức thì, nhiều server để chọn.",
  },
  {
    nameEn: "Pokemon TCG Pocket Reroll Account",
    nameVi: "Tài Khoản Reroll Pokemon TCG Pocket",
    image:
      "https://wibugem.com/genshin-impact/acc-gem-30-asia-17500-gems-genshin-impact-reroll-account-ar25.html",
    descriptionEn:
      "Pokemon TCG Pocket reroll account loaded with rare EX cards and premium packs. Build your dream deck from the start with top-tier Pokemon cards. Fast delivery, all regions supported.",
    descriptionVi:
      "Tài khoản reroll Pokemon TCG Pocket với nhiều thẻ EX hiếm và gói premium. Xây dựng bộ bài mơ ước ngay từ đầu với thẻ Pokemon hàng đầu. Giao nhanh, hỗ trợ tất cả khu vực.",
  },
  {
    nameEn: "Jujutsu Kaisen Phantom Parade Reroll Account",
    nameVi: "Tài Khoản Reroll Jujutsu Kaisen Phantom Parade",
    image:
      "https://wibugem.com/genshin-impact/acc-gem-30-asia-17500-gems-genshin-impact-reroll-account-ar25.html",
    descriptionEn:
      "Jujutsu Kaisen Phantom Parade reroll account with top SSR sorcerers like Gojo, Sukuna. Experience the anime action RPG with a stacked roster from day one. Instant delivery at KeyHay.",
    descriptionVi:
      "Tài khoản reroll Jujutsu Kaisen Phantom Parade với các SSR như Gojo, Sukuna. Trải nghiệm game hành động RPG anime với đội hình mạnh từ ngày đầu. Giao hàng tức thì tại KeyHay.",
  },
  {
    nameEn: "Project Sekai Reroll Account",
    nameVi: "Tài Khoản Reroll Project Sekai",
    image:
      "https://wibugem.com/genshin-impact/acc-gem-30-asia-17500-gems-genshin-impact-reroll-account-ar25.html",
    descriptionEn:
      "Project Sekai Colorful Stage reroll account with limited 4-star cards and crystals. Perfect start for rhythm game fans with rare Hatsune Miku and VIRTUAL SINGER cards. JP/Global server available.",
    descriptionVi:
      "Tài khoản reroll Project Sekai với thẻ 4-star giới hạn và crystal. Khởi đầu hoàn hảo cho fan nhạc với thẻ Hatsune Miku và VIRTUAL SINGER hiếm. Có server JP/Global.",
  },
  {
    nameEn: "Chaos Zero Nightmare Reroll Account",
    nameVi: "Tài Khoản Reroll Chaos Zero Nightmare",
    image:
      "https://wibugem.com/genshin-impact/acc-gem-30-asia-17500-gems-genshin-impact-reroll-account-ar25.html",
    descriptionEn:
      "Chaos Zero Nightmare reroll account with powerful SSR units and premium resources. Dive into the dark fantasy action RPG with a strong team ready for endgame content. Fast and secure delivery.",
    descriptionVi:
      "Tài khoản reroll Chaos Zero Nightmare với đội SSR mạnh và tài nguyên premium. Khám phá RPG hành động dark fantasy với đội hình sẵn sàng cho nội dung endgame. Giao hàng nhanh, an toàn.",
  },
  {
    nameEn: "SD Gundam G Generation Eternal Reroll Account",
    nameVi: "Tài Khoản Reroll SD Gundam G Generation Eternal",
    image:
      "https://wibugem.com/genshin-impact/acc-gem-30-asia-17500-gems-genshin-impact-reroll-account-ar25.html",
    descriptionEn:
      "SD Gundam G Generation Eternal reroll account with rare mobile suits and pilots. Command legendary Gundam units from the start in this strategy RPG. Multiple plans available at KeyHay.",
    descriptionVi:
      "Tài khoản reroll SD Gundam G Generation Eternal với mobile suit và phi công hiếm. Chỉ huy các đơn vị Gundam huyền thoại từ đầu trong game chiến thuật RPG. Nhiều gói tại KeyHay.",
  },
  {
    nameEn: "Blue Archive Reroll Account",
    nameVi: "Tài Khoản Reroll Blue Archive",
    image:
      "https://wibugem.com/genshin-impact/acc-gem-30-asia-17500-gems-genshin-impact-reroll-account-ar25.html",
    descriptionEn:
      "Blue Archive reroll account with limited banner 3-star students and pyroxenes. Start with top-tier students like Aru, Iori, or limited units. Global/JP server, instant delivery guaranteed.",
    descriptionVi:
      "Tài khoản reroll Blue Archive với học sinh 3-star banner giới hạn và pyroxene. Bắt đầu với học sinh top như Aru, Iori hoặc nhân vật giới hạn. Server Global/JP, giao hàng ngay.",
  },
  {
    nameEn: "Seven Knights Rebirth Reroll Account",
    nameVi: "Tài Khoản Reroll Seven Knights Rebirth",
    image:
      "https://wibugem.com/genshin-impact/acc-gem-30-asia-17500-gems-genshin-impact-reroll-account-ar25.html",
    descriptionEn:
      "Seven Knights Rebirth reroll account with legendary heroes and premium gear. Relive the classic RPG with a powerful roster from the start. Quick delivery, secure account transfer.",
    descriptionVi:
      "Tài khoản reroll Seven Knights Rebirth với anh hùng huyền thoại và trang bị premium. Trải nghiệm lại RPG kinh điển với đội hình mạnh từ đầu. Giao nhanh, chuyển tài khoản an toàn.",
  },
  {
    nameEn: "Yu-Gi-Oh Master Duel Reroll Account",
    nameVi: "Tài Khoản Reroll Yu-Gi-Oh Master Duel",
    image:
      "https://wibugem.com/genshin-impact/acc-gem-30-asia-17500-gems-genshin-impact-reroll-account-ar25.html",
    descriptionEn:
      "Yu-Gi-Oh Master Duel reroll account with meta deck staples, UR/SR cards, and gems. Build competitive decks instantly without months of grinding. All platforms supported, fast delivery.",
    descriptionVi:
      "Tài khoản reroll Yu-Gi-Oh Master Duel với thẻ UR/SR meta và gems. Xây bộ bài thi đấu ngay không cần cày tháng. Hỗ trợ mọi nền tảng, giao hàng nhanh.",
  },
  {
    nameEn: "NIKKE Goddess of Victory Reroll Account",
    nameVi: "Tài Khoản Reroll NIKKE Goddess of Victory",
    image:
      "https://wibugem.com/genshin-impact/acc-gem-30-asia-17500-gems-genshin-impact-reroll-account-ar25.html",
    descriptionEn:
      "NIKKE Goddess of Victory reroll account with SSR Nikkes and gems. Start the TPS RPG with top-tier characters like Scarlet, Modernia, or limited units. Instant delivery, KeyHay guarantee.",
    descriptionVi:
      "Tài khoản reroll NIKKE với SSR Nikke và gems. Bắt đầu TPS RPG với nhân vật top như Scarlet, Modernia hoặc nhân vật giới hạn. Giao ngay, đảm bảo bởi KeyHay.",
  },
  {
    nameEn: "Uma Musume Reroll Account",
    nameVi: "Tài Khoản Reroll Uma Musume",
    image:
      "https://wibugem.com/genshin-impact/acc-gem-30-asia-17500-gems-genshin-impact-reroll-account-ar25.html",
    descriptionEn:
      "Uma Musume Pretty Derby reroll account with 3-star Uma Musume and support cards. Train champion horse girls from the start with top-tier SSR support. JP server, secure delivery.",
    descriptionVi:
      "Tài khoản reroll Uma Musume Pretty Derby với Uma Musume 3-star và thẻ hỗ trợ. Huấn luyện ngựa vô địch ngay từ đầu với SSR support hàng đầu. Server JP, giao hàng an toàn.",
  },
  {
    nameEn: "Madoka Magica: Magia Exedra Reroll Account",
    nameVi: "Tài Khoản Reroll Madoka Magica: Magia Exedra",
    image:
      "https://wibugem.com/genshin-impact/acc-gem-30-asia-17500-gems-genshin-impact-reroll-account-ar25.html",
    descriptionEn:
      "Madoka Magica Magia Exedra reroll account with SSR magical girls and magia stones. Experience the dark magical girl RPG with powerful characters from the start. Fast delivery at KeyHay.",
    descriptionVi:
      "Tài khoản reroll Madoka Magica Magia Exedra với SSR phù thủy và magia stone. Trải nghiệm RPG phù thủy với nhân vật mạnh từ đầu. Giao nhanh tại KeyHay.",
  },
  {
    nameEn: "Cookie Run Kingdom Reroll Account",
    nameVi: "Tài Khoản Reroll Cookie Run Kingdom",
    image:
      "https://wibugem.com/genshin-impact/acc-gem-30-asia-17500-gems-genshin-impact-reroll-account-ar25.html",
    descriptionEn:
      "Cookie Run Kingdom reroll account with Ancient/Legendary cookies and crystals. Build your cookie kingdom with the strongest team from day one. Global server, instant account delivery.",
    descriptionVi:
      "Tài khoản reroll Cookie Run Kingdom với cookie Cổ Đại/Huyền Thoại và crystal. Xây dựng vương quốc cookie với đội mạnh nhất từ ngày đầu. Server Global, giao tài khoản ngay.",
  },
  {
    nameEn: "Shadowverse Worlds Beyond Reroll Account",
    nameVi: "Tài Khoản Reroll Shadowverse Worlds Beyond",
    image:
      "https://wibugem.com/genshin-impact/acc-gem-30-asia-17500-gems-genshin-impact-reroll-account-ar25.html",
    descriptionEn:
      "Shadowverse Worlds Beyond reroll account with legendary cards and vials. Jump into competitive card battles with meta decks ready to climb ranked. Quick delivery, all servers.",
    descriptionVi:
      "Tài khoản reroll Shadowverse Worlds Beyond với thẻ huyền thoại và vial. Tham gia đấu thẻ cạnh tranh với bộ bài meta sẵn sàng leo rank. Giao nhanh, mọi server.",
  },
  {
    nameEn: "Solo Leveling Arise Reroll Account",
    nameVi: "Tài Khoản Reroll Solo Leveling Arise",
    image:
      "https://wibugem.com/genshin-impact/acc-gem-30-asia-17500-gems-genshin-impact-reroll-account-ar25.html",
    descriptionEn:
      "Solo Leveling Arise reroll account with SSR hunters and essence stones. Become the strongest hunter with top-tier characters from the manhwa. Global server, verified accounts, fast delivery.",
    descriptionVi:
      "Tài khoản reroll Solo Leveling Arise với SSR thợ săn và đá tinh chất. Trở thành thợ săn mạnh nhất với nhân vật top từ manhwa. Server Global, tài khoản xác minh, giao nhanh.",
  },
  {
    nameEn: "Trickcal Reroll Account",
    nameVi: "Tài Khoản Reroll Trickcal",
    image:
      "https://wibugem.com/genshin-impact/acc-gem-30-asia-17500-gems-genshin-impact-reroll-account-ar25.html",
    descriptionEn:
      "Trickcal RE:VIVE reroll account with SSR characters and premium currency. Start the visual novel RPG with your favorite characters unlocked. Instant delivery, secure account transfer.",
    descriptionVi:
      "Tài khoản reroll Trickcal RE:VIVE với nhân vật SSR và tiền premium. Bắt đầu visual novel RPG với nhân vật yêu thích đã mở khóa. Giao ngay, chuyển tài khoản an toàn.",
  },
  {
    nameEn: "Gakuen Idolmaster Reroll Account",
    nameVi: "Tài Khoản Reroll Gakuen Idolmaster",
    image:
      "https://wibugem.com/genshin-impact/acc-gem-30-asia-17500-gems-genshin-impact-reroll-account-ar25.html",
    descriptionEn:
      "Gakuen Idolmaster reroll account with SSR idol cards and jewels. Produce your dream idol unit with top rarity cards from the start. JP server, instant delivery at KeyHay.",
    descriptionVi:
      "Tài khoản reroll Gakuen Idolmaster với thẻ SSR idol và jewel. Sản xuất nhóm idol mơ ước với thẻ hiếm nhất từ đầu. Server JP, giao ngay tại KeyHay.",
  },
  {
    nameEn: "JoJo's Bizarre Adventure Reroll Account",
    nameVi: "Tài Khoản Reroll JoJo's Bizarre Adventure",
    image:
      "https://wibugem.com/genshin-impact/acc-gem-30-asia-17500-gems-genshin-impact-reroll-account-ar25.html",
    descriptionEn:
      "JoJo's Bizarre Adventure Stardust Shooters reroll account with GR Stand users and diamonds. Unleash powerful Stands from Part 1-8 from the very start. Fast delivery, KeyHay guarantee.",
    descriptionVi:
      "Tài khoản reroll JoJo's Bizarre Adventure với người dùng Stand GR và kim cương. Giải phóng Stand mạnh từ Part 1-8 ngay từ đầu. Giao nhanh, đảm bảo bởi KeyHay.",
  },
  {
    nameEn: "Pokemon TCG Pocket Card Trading",
    nameVi: "Giao Dịch Thẻ Pokemon TCG Pocket",
    image:
      "https://wibugem.com/genshin-impact/acc-gem-30-asia-17500-gems-genshin-impact-reroll-account-ar25.html",
    descriptionEn:
      "Pokemon TCG Pocket card trading service. Buy, sell, and trade rare Pokemon cards including Crown Rare, Full Art, and EX cards. Safe middleman service with verified traders at KeyHay.",
    descriptionVi:
      "Dịch vụ giao dịch thẻ Pokemon TCG Pocket. Mua, bán và trao đổi thẻ Pokemon hiếm bao gồm Crown Rare, Full Art và EX. Dịch vụ trung gian an toàn với người giao dịch xác minh tại KeyHay.",
  },
  {
    nameEn: "Dragon Sword Reroll Account",
    nameVi: "Tài Khoản Reroll Dragon Sword",
    image:
      "https://wibugem.com/genshin-impact/acc-gem-30-asia-17500-gems-genshin-impact-reroll-account-ar25.html",
    descriptionEn:
      "Dragon Sword reroll account with SSR weapons and heroes. Begin your fantasy adventure RPG with the strongest gear and characters unlocked. Instant delivery, all servers available.",
    descriptionVi:
      "Tài khoản reroll Dragon Sword với vũ khí và anh hùng SSR. Bắt đầu game phiêu lưu fantasy RPG với trang bị và nhân vật mạnh nhất. Giao ngay, mọi server.",
  },
];
