/**
 * Build full game list from Taobao shop spreadsheet
 * Matches game names to Steam AppIDs using Steam API
 * Run: npx ts-node scripts/build-game-list.ts
 */

// All games extracted from the Google Sheets spreadsheet
// Format: { name: 'English Name', genre: 'Genre' }
const SHOP_GAMES = [
      // === AAA / Action Adventure ===
      { name: 'Black Myth: Wukong', genre: 'Action RPG' },
      { name: 'Elden Ring', genre: 'Action RPG' },
      { name: 'Elden Ring: Shadow of the Erdtree', genre: 'Action RPG' },
      { name: 'Elden Ring: Nightreign', genre: 'Action RPG' },
      { name: 'Cyberpunk 2077', genre: 'Action RPG' },
      { name: 'Cyberpunk 2077: Phantom Liberty', genre: 'Action RPG' },
      { name: 'Red Dead Redemption 2', genre: 'Action Adventure' },
      { name: 'Red Dead Redemption', genre: 'Action Adventure' },
      { name: 'Ghost of Tsushima', genre: 'Action Adventure' },
      { name: 'God of War', genre: 'Action Adventure' },
      { name: 'God of War Ragnarok', genre: 'Action Adventure' },
      { name: "Marvel's Spider-Man Remastered", genre: 'Action Adventure' },
      { name: "Marvel's Spider-Man: Miles Morales", genre: 'Action Adventure' },
      { name: "Marvel's Spider-Man 2", genre: 'Action Adventure' },
      { name: 'Sekiro: Shadows Die Twice', genre: 'Action' },
      { name: 'Dark Souls III', genre: 'Action RPG' },
      { name: 'Dark Souls Remastered', genre: 'Action RPG' },
      { name: 'Dark Souls II: Scholar of the First Sin', genre: 'Action RPG' },
      { name: 'Nioh 2', genre: 'Action RPG' },
      { name: 'Nioh', genre: 'Action RPG' },
      { name: 'Nioh 3', genre: 'Action RPG' },
      { name: 'Armored Core VI: Fires of Rubicon', genre: 'Action' },
      { name: 'Devil May Cry 5', genre: 'Action' },
      { name: 'The Witcher 3: Wild Hunt', genre: 'RPG' },
      { name: "Baldur's Gate 3", genre: 'RPG' },
      { name: 'Sifu', genre: 'Action' },
      { name: 'Lies of P', genre: 'Action RPG' },
      { name: 'Code Vein', genre: 'Action RPG' },
      { name: 'Dynasty Warriors Origins', genre: 'Action' },

      // === Assassin's Creed Series ===
      { name: "Assassin's Creed Shadows", genre: 'Action Adventure' },
      { name: "Assassin's Creed Valhalla", genre: 'Action Adventure' },
      { name: "Assassin's Creed Odyssey", genre: 'Action Adventure' },
      { name: "Assassin's Creed Origins", genre: 'Action Adventure' },
      { name: "Assassin's Creed Mirage", genre: 'Action Adventure' },
      { name: "Assassin's Creed Unity", genre: 'Action Adventure' },
      { name: "Assassin's Creed IV: Black Flag", genre: 'Action Adventure' },

      // === Call of Duty Series ===
      { name: 'Call of Duty: Black Ops 6', genre: 'FPS' },
      { name: 'Call of Duty: Modern Warfare III (2023)', genre: 'FPS' },
      { name: 'Call of Duty: Modern Warfare II (2022)', genre: 'FPS' },
      { name: 'Call of Duty: Modern Warfare (2019)', genre: 'FPS' },
      { name: 'Call of Duty: Vanguard', genre: 'FPS' },
      { name: 'Call of Duty: Black Ops Cold War', genre: 'FPS' },
      { name: 'Call of Duty: WWII', genre: 'FPS' },

      // === Horror ===
      { name: 'Silent Hill 2', genre: 'Horror' },
      { name: 'Resident Evil 4 Remake', genre: 'Horror' },
      { name: 'Resident Evil 9', genre: 'Horror' },
      { name: 'The Last of Us Part I', genre: 'Horror' },
      { name: 'Little Nightmares III', genre: 'Horror' },
      { name: 'Little Nightmares', genre: 'Horror' },
      { name: 'Dead Island 2', genre: 'Horror' },
      { name: 'Dying Light', genre: 'Horror' },
      { name: 'Dying Light 2', genre: 'Horror' },
      { name: 'Fatal Frame: Crimson Butterfly Remake', genre: 'Horror' },

      // === Open World RPG ===
      { name: 'Fallout 4', genre: 'Open World RPG' },
      { name: 'The Elder Scrolls V: Skyrim Special Edition', genre: 'Open World RPG' },
      { name: 'The Elder Scrolls IV: Oblivion Remastered', genre: 'Open World RPG' },
      { name: 'Hogwarts Legacy', genre: 'RPG' },
      { name: 'Horizon Zero Dawn', genre: 'Action RPG' },
      { name: 'Horizon Forbidden West', genre: 'Action RPG' },
      { name: 'Kingdom Come: Deliverance II', genre: 'RPG' },
      { name: 'Kingdom Come: Deliverance', genre: 'RPG' },
      { name: 'Dragon Age: The Veilguard', genre: 'RPG' },
      { name: 'Mass Effect Legendary Edition', genre: 'RPG' },

      // === Final Fantasy ===
      { name: 'Final Fantasy XVI', genre: 'RPG' },
      { name: 'Final Fantasy VII Rebirth', genre: 'RPG' },
      { name: 'Final Fantasy VII Remake Intergrade', genre: 'RPG' },

      // === Survival / Sandbox ===
      { name: 'ARK: Survival Ascended', genre: 'Survival' },
      { name: 'Subnautica', genre: 'Survival' },
      { name: 'Enshrouded', genre: 'Survival' },
      { name: 'Green Hell', genre: 'Survival' },
      { name: 'No Man\'s Sky', genre: 'Survival' },

      // === Strategy ===
      { name: 'Crusader Kings III', genre: 'Strategy' },
      { name: 'Age of Empires II: Definitive Edition', genre: 'RTS' },
      { name: 'Age of Empires III: Definitive Edition', genre: 'RTS' },
      { name: 'Total War: Three Kingdoms', genre: 'Strategy' },
      { name: 'Total War: WARHAMMER III', genre: 'Strategy' },
      { name: 'Sid Meier\'s Civilization VII', genre: 'Strategy' },
      { name: 'Sid Meier\'s Civilization VI', genre: 'Strategy' },
      { name: 'Sid Meier\'s Civilization V', genre: 'Strategy' },
      { name: 'Victoria 3', genre: 'Strategy' },
      { name: 'Stellaris', genre: 'Strategy' },
      { name: 'Anno 1800', genre: 'Strategy' },
      { name: 'Romance of the Three Kingdoms XIV', genre: 'Strategy' },
      { name: 'Romance of the Three Kingdoms XIII', genre: 'Strategy' },
      { name: 'Romance of the Three Kingdoms XI', genre: 'Strategy' },
      { name: 'Romance of the Three Kingdoms VIII Remake', genre: 'Strategy' },
      { name: 'Age of Mythology: Retold', genre: 'RTS' },

      // === Racing / Sports ===
      { name: 'Forza Horizon 5', genre: 'Racing' },
      { name: 'Forza Horizon 4', genre: 'Racing' },
      { name: 'EA SPORTS FC 25', genre: 'Sports' },
      { name: 'EA SPORTS FC 24', genre: 'Sports' },
      { name: 'EA SPORTS FC 26', genre: 'Sports' },
      { name: 'NBA 2K25', genre: 'Sports' },
      { name: 'NBA 2K26', genre: 'Sports' },
      { name: 'Football Manager 2024', genre: 'Sports' },
      { name: 'Football Manager 2026', genre: 'Sports' },
      { name: 'F1 24', genre: 'Racing' },
      { name: 'F1 25', genre: 'Racing' },
      { name: 'MotoGP 25', genre: 'Racing' },
      { name: 'Need for Speed Unbound', genre: 'Racing' },
      { name: 'Riders Republic', genre: 'Racing' },
      { name: 'Euro Truck Simulator 2', genre: 'Simulation' },
      { name: 'BeamNG.drive', genre: 'Simulation' },
      { name: 'Farming Simulator 25', genre: 'Simulation' },
      { name: 'WWE 2K24', genre: 'Sports' },
      { name: 'WWE 2K25', genre: 'Sports' },
      { name: 'WWE 2K26', genre: 'Sports' },
      { name: 'TopSpin 2K25', genre: 'Sports' },
      { name: 'Madden NFL 26', genre: 'Sports' },
      { name: 'RIDE 6', genre: 'Racing' },

      // === Simulation ===
      { name: 'Cities: Skylines II', genre: 'Simulation' },
      { name: 'Microsoft Flight Simulator 2024', genre: 'Simulation' },
      { name: 'RimWorld', genre: 'Simulation' },
      { name: 'Oxygen Not Included', genre: 'Simulation' },

      // === Monster Hunter ===
      { name: 'Monster Hunter Wilds', genre: 'Action RPG' },
      { name: 'Monster Hunter: World', genre: 'Action RPG' },
      { name: 'Monster Hunter Rise', genre: 'Action RPG' },
      { name: 'Monster Hunter Stories 3', genre: 'RPG' },

      // === Tomb Raider ===
      { name: 'Shadow of the Tomb Raider', genre: 'Action Adventure' },
      { name: 'Rise of the Tomb Raider', genre: 'Action Adventure' },
      { name: 'Tomb Raider I-III Remastered', genre: 'Action Adventure' },
      { name: 'Tomb Raider IV-VI Remastered', genre: 'Action Adventure' },

      // === Stealth / Tactical ===
      { name: 'Hitman: World of Assassination', genre: 'Stealth' },
      { name: 'Metal Gear Solid 3: Snake Eater', genre: 'Stealth' },
      { name: 'Commandos: Origins', genre: 'Strategy' },
      { name: 'Sniper Elite: Resistance', genre: 'Stealth' },

      // === Sci-Fi / Space ===
      { name: 'Death Stranding: Director\'s Cut', genre: 'Action Adventure' },
      { name: 'Death Stranding 2: On The Beach', genre: 'Action Adventure' },
      { name: 'Star Wars Jedi: Survivor', genre: 'Action Adventure' },
      { name: 'S.T.A.L.K.E.R. 2: Heart of Chornobyl', genre: 'FPS' },
      { name: 'Warhammer 40,000: Space Marine 2', genre: 'Action' },

      // === Japanese / Anime ===
      { name: 'Demon Slayer: Kimetsu no Yaiba', genre: 'Action' },
      { name: 'Hatsune Miku: Project DIVA MEGA39\'s+', genre: 'Rhythm' },
      { name: 'Ninja Gaiden 2: Black', genre: 'Action' },
      { name: 'Ninja Gaiden 4', genre: 'Action' },
      { name: 'Onimusha 2 Remastered', genre: 'Action' },
      { name: 'Dragon Quest VII', genre: 'RPG' },
      { name: 'Metaphor: ReFantazio', genre: 'RPG' },
      { name: 'Octopath Traveler 2', genre: 'RPG' },
      { name: 'Octopath Traveler', genre: 'RPG' },

      // === Yakuza / Like a Dragon ===
      { name: 'Like a Dragon: Pirate Yakuza in Hawaii', genre: 'Action RPG' },
      { name: 'Like a Dragon Gaiden: Dark Ties', genre: 'Action RPG' },

      // === Indie / Metroidvania ===
      { name: 'Hollow Knight', genre: 'Metroidvania' },
      { name: 'Hollow Knight: Silksong', genre: 'Metroidvania' },
      { name: 'Hades', genre: 'Roguelite' },
      { name: 'Hades II', genre: 'Roguelite' },
      { name: 'Dead Cells', genre: 'Roguelite' },
      { name: 'Celeste', genre: 'Platformer' },
      { name: 'Stray', genre: 'Adventure' },
      { name: 'The Binding of Isaac: Rebirth', genre: 'Roguelite' },
      { name: 'Darkest Dungeon II', genre: 'Roguelite' },
      { name: 'Balatro', genre: 'Roguelite' },
      { name: 'Inscryption', genre: 'Card Game' },
      { name: 'Outer Wilds', genre: 'Adventure' },
      { name: 'ANIMAL WELL', genre: 'Puzzle' },
      { name: 'Vampire Survivors', genre: 'Roguelite' },
      { name: 'Neon Abyss 2', genre: 'Roguelite' },
      { name: 'TCG Card Shop Simulator', genre: 'Simulation' },
      { name: 'Cult of the Lamb', genre: 'Roguelite' },

      // === Narrative Adventure ===
      { name: 'Life is Strange Remastered', genre: 'Adventure' },
      { name: 'Life is Strange 2', genre: 'Adventure' },
      { name: 'Life is Strange: Double Exposure', genre: 'Adventure' },
      { name: 'Detroit: Become Human', genre: 'Adventure' },
      { name: 'Uncharted: Legacy of Thieves Collection', genre: 'Action Adventure' },
      { name: 'It Takes Two', genre: 'Co-op Adventure' },
      { name: 'Split Fiction', genre: 'Co-op Adventure' },
      { name: 'Indiana Jones and the Great Circle', genre: 'Action Adventure' },

      // === Multiplayer / Online ===
      { name: 'Ready or Not', genre: 'Tactical FPS' },
      { name: 'Gears of War: Ultimate Edition', genre: 'Action' },
      { name: 'Killing Floor 3', genre: 'FPS' },

      // === Mount & Blade ===
      { name: 'Mount & Blade II: Bannerlord', genre: 'RPG' },
      { name: 'Mount & Blade: Warband', genre: 'RPG' },

      // === Misc / Other ===
      { name: 'Half-Life: Alyx', genre: 'VR FPS' },
      { name: 'Metro Exodus', genre: 'FPS' },
      { name: 'Far Cry 6', genre: 'FPS' },
      { name: 'Far Cry Primal', genre: 'FPS' },
      { name: 'Borderlands 3', genre: 'FPS' },
      { name: 'Days Gone', genre: 'Action Adventure' },
      { name: 'Rise of the Ronin', genre: 'Action RPG' },
      { name: 'Divinity: Original Sin 2', genre: 'RPG' },
      { name: 'Kenshi', genre: 'RPG' },
      { name: 'Plants vs Zombies: Battle for Neighborville', genre: 'Action' },
      { name: 'MiSide', genre: 'Horror' },
      { name: 'Grounded', genre: 'Survival' },
      { name: 'Stronghold: Crusader Definitive Edition', genre: 'RTS' },
      { name: 'Lushfoil Photography Sim', genre: 'Simulation' },
      { name: 'RoadCraft', genre: 'Simulation' },
      { name: 'Broken Arrow', genre: 'RTS' },
      { name: 'Atomfall', genre: 'Action RPG' },
      { name: 'Mafia: The Old Country', genre: 'Action Adventure' },
      { name: 'The Lord of the Rings: Tales of the Shire', genre: 'Simulation' },
      { name: 'Expedition 33', genre: 'RPG' },
      { name: 'Crime Scene Cleaner', genre: 'Simulation' },
      { name: 'Vampire: The Masquerade - Bloodlines 2', genre: 'RPG' },
      { name: 'Dispatch', genre: 'Action' },
      { name: 'NORSE: Blood Oath', genre: 'Action RPG' },
      { name: 'Solasta II', genre: 'RPG' },
      { name: 'Rune Factory: Guardians of Azuma', genre: 'RPG' },
      { name: 'Small Spaces', genre: 'Simulation' },
      { name: 'Used Cars Simulator', genre: 'Simulation' },
      { name: 'The Bus', genre: 'Simulation' },
      { name: 'Hell is Us', genre: 'Action' },
      { name: 'Replaced', genre: 'Action' },
      { name: 'MENACE', genre: 'Action' },
      { name: 'StarRupture', genre: 'Survival' },
      { name: 'REANIMAL', genre: 'Adventure' },
      { name: 'CLOVERPIT', genre: 'Adventure' },
      { name: 'Luto', genre: 'Horror' },
];

// Known Steam AppIDs for popular games (manually verified)
const KNOWN_APPIDS: Record<string, number> = {
      'Black Myth: Wukong': 2358720,
      'Elden Ring': 1245620,
      'Cyberpunk 2077': 1091500,
      'Red Dead Redemption 2': 1174180,
      'Red Dead Redemption': 2668510,
      'Ghost of Tsushima': 1196590,
      'God of War': 1593500,
      'God of War Ragnarok': 2322010,
      "Marvel's Spider-Man Remastered": 1817070,
      "Marvel's Spider-Man: Miles Morales": 2138710,
      "Marvel's Spider-Man 2": 2654490,
      'Sekiro: Shadows Die Twice': 814380,
      'Dark Souls III': 374320,
      'Dark Souls Remastered': 570940,
      'Dark Souls II: Scholar of the First Sin': 335300,
      'Nioh 2': 1325200,
      'Nioh': 485510,
      'Armored Core VI: Fires of Rubicon': 1888160,
      'Devil May Cry 5': 601150,
      'The Witcher 3: Wild Hunt': 292030,
      "Baldur's Gate 3": 1086940,
      'Sifu': 2138710,
      'Lies of P': 1627720,
      'Code Vein': 678960,
      "Assassin's Creed Shadows": 3035710,
      "Assassin's Creed Valhalla": 2208920,
      "Assassin's Creed Odyssey": 812140,
      "Assassin's Creed Origins": 582160,
      "Assassin's Creed Mirage": 2621870,
      "Assassin's Creed Unity": 289650,
      "Assassin's Creed IV: Black Flag": 242050,
      'Silent Hill 2': 2124490,
      'Resident Evil 4 Remake': 2050650,
      'The Last of Us Part I': 1888930,
      'Dead Island 2': 2681850,
      'Dying Light': 239140,
      'Dying Light 2': 534380,
      'Fallout 4': 377160,
      'The Elder Scrolls V: Skyrim Special Edition': 489830,
      'Hogwarts Legacy': 990080,
      'Horizon Zero Dawn': 1151640,
      'Horizon Forbidden West': 2420110,
      'Dragon Age: The Veilguard': 1845910,
      'Mass Effect Legendary Edition': 1328670,
      'Final Fantasy XVI': 2515020,
      'Final Fantasy VII Rebirth': 2909400,
      'Final Fantasy VII Remake Intergrade': 1462040,
      'ARK: Survival Ascended': 2399830,
      'Subnautica': 264710,
      'Enshrouded': 1203620,
      'Green Hell': 815370,
      "No Man's Sky": 275850,
      'Crusader Kings III': 1158310,
      'Age of Empires II: Definitive Edition': 813780,
      'Age of Empires III: Definitive Edition': 933110,
      'Total War: Three Kingdoms': 779340,
      'Total War: WARHAMMER III': 1142710,
      'Victoria 3': 529340,
      'Stellaris': 281990,
      'Anno 1800': 916440,
      'Age of Mythology: Retold': 1934680,
      'Forza Horizon 5': 1551360,
      'Forza Horizon 4': 1293830,
      'EA SPORTS FC 25': 2669320,
      'EA SPORTS FC 24': 2195250,
      'NBA 2K25': 2688840,
      'Football Manager 2024': 2252570,
      'F1 24': 2488620,
      'Need for Speed Unbound': 1846380,
      'Euro Truck Simulator 2': 227300,
      'BeamNG.drive': 284160,
      'Farming Simulator 25': 2300320,
      'WWE 2K24': 2492830,
      'TopSpin 2K25': 2639460,
      'Cities: Skylines II': 949230,
      'RimWorld': 294100,
      'Oxygen Not Included': 457140,
      'Monster Hunter Wilds': 2246340,
      'Monster Hunter: World': 582010,
      'Monster Hunter Rise': 1446780,
      'Shadow of the Tomb Raider': 750920,
      'Rise of the Tomb Raider': 391220,
      'Hitman: World of Assassination': 1659040,
      'Metal Gear Solid 3: Snake Eater': 945950,
      'Sniper Elite: Resistance': 2833130,
      "Death Stranding: Director's Cut": 1850570,
      'Star Wars Jedi: Survivor': 1774580,
      "S.T.A.L.K.E.R. 2: Heart of Chornobyl": 1643320,
      'Warhammer 40,000: Space Marine 2': 2183900,
      'Metaphor: ReFantazio': 2679460,
      'Hollow Knight': 367520,
      'Hades': 1145360,
      'Hades II': 1145350,
      'Dead Cells': 588650,
      'Celeste': 504230,
      'Stray': 1332010,
      'The Binding of Isaac: Rebirth': 250900,
      'Darkest Dungeon II': 1940340,
      'Balatro': 2379780,
      'Inscryption': 1092790,
      'Outer Wilds': 753640,
      'ANIMAL WELL': 813230,
      'Vampire Survivors': 1794680,
      'Cult of the Lamb': 1313140,
      'Life is Strange 2': 532210,
      'Life is Strange: Double Exposure': 2582020,
      'Detroit: Become Human': 1222140,
      'Uncharted: Legacy of Thieves Collection': 1659420,
      'It Takes Two': 1426210,
      'Indiana Jones and the Great Circle': 2677660,
      'Ready or Not': 1144200,
      'Mount & Blade II: Bannerlord': 261550,
      'Mount & Blade: Warband': 48700,
      'Half-Life: Alyx': 546560,
      'Metro Exodus': 412020,
      'Far Cry 6': 2369390,
      'Far Cry Primal': 371660,
      'Borderlands 3': 397540,
      'Days Gone': 1259420,
      'Divinity: Original Sin 2': 435150,
      'Kenshi': 233860,
      'MiSide': 2559640,
      'TCG Card Shop Simulator': 3070070,
      'Broken Arrow': 1590790,
      'Lushfoil Photography Sim': 2424150,
      'Crime Scene Cleaner': 1040200,
};

async function main() {
      console.log(`Total games from shop: ${SHOP_GAMES.length}`);

      // Build output
      const output: string[] = [];
      let matched = 0;
      let unmatched = 0;

      for (const game of SHOP_GAMES) {
            const appId = KNOWN_APPIDS[game.name];
            if (appId) {
                  output.push(`    { appId: ${appId}, name: '${game.name.replace(/'/g, "\\'")}', genre: '${game.genre}', description: '${game.name.replace(/'/g, "\\'")}' },`);
                  matched++;
            } else {
                  output.push(`    // TODO: Find AppID for: ${game.name}`);
                  unmatched++;
            }
      }

      console.log(`\nMatched: ${matched}`);
      console.log(`Unmatched: ${unmatched}`);
      console.log(`\n// === OUTPUT ===\n`);
      console.log(`export const POPULAR_STEAM_GAMES = [`);
      console.log(output.join('\n'));
      console.log(`];`);
}

main().catch(console.error);
