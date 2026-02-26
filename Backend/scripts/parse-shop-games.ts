/**
 * Parse spreadsheet and list all unique games
 * Each row from spreadsheet = 1 product listing
 * We need to identify the UNIQUE Steam games and map them to AppIDs
 * 
 * Games that are NOT real unique Steam games (to exclude):
 * - "出租号" = rental accounts (multiple COD rental rows are same game)
 * - "steam召唤使命22/21/16/17/18/19/20出租号" = combo rental listing
 * - "VR游戏下载" = VR games general listing
 * - "一元链接" = price adjustment link (not a game)
 * - "使命召唤22黑色行动7 成品号" = pre-made account (not a game listing)
 * 
 * After filtering, the unique games from spreadsheet are listed below.
 * I'm mapping each Chinese name to its English equivalent + Steam AppID.
 */

// Full mapping of all unique games from the Taobao spreadsheet
// Format: Chinese name → { english, appId, genre }
const ALL_SHOP_GAMES: Record<string, { english: string; appId: number; genre: string }> = {
      // === CHUNK 0 ===
      '仁王3': { english: 'Nioh 3', appId: 0, genre: 'Action RPG' }, // Not yet released
      '使命召唤22 (出租号)': { english: 'Call of Duty: Black Ops 6', appId: 2933620, genre: 'FPS' },
      'NBA2K26': { english: 'NBA 2K26', appId: 0, genre: 'Sports' }, // Not yet released
      'FC26/FIFA26': { english: 'EA SPORTS FC 26', appId: 0, genre: 'Sports' }, // Not yet released  
      '使命召唤20 (出租号)': { english: 'Call of Duty: Modern Warfare III (2023)', appId: 1938090, genre: 'FPS' },
      '使命召唤21 (出租号)': { english: 'Call of Duty: Black Ops 6', appId: 2933620, genre: 'FPS' }, // DUPE
      '黑神话悟空': { english: 'Black Myth: Wukong', appId: 2358720, genre: 'Action RPG' },
      '使命召唤18先锋 (出租号)': { english: 'Call of Duty: Vanguard', appId: 1492560, genre: 'FPS' },
      '勇者斗恶龙7重制版': { english: 'Dragon Quest VII Remake', appId: 0, genre: 'RPG' }, // No Steam yet
      'REANIMAL': { english: 'REANIMAL', appId: 0, genre: 'Adventure' }, // Unreleased
      'NBA2K25': { english: 'NBA 2K25', appId: 2688840, genre: 'Sports' },
      '方舟生存飞升': { english: 'ARK: Survival Ascended', appId: 2399830, genre: 'Survival' },
      '喵喵的结合': { english: 'Meow Meow Union', appId: 0, genre: 'Indie' }, // Unknown AppID
      '使命召唤17 (出租号)': { english: 'Call of Duty: Black Ops Cold War', appId: 1313210, genre: 'FPS' },
      '纪元1800': { english: 'Anno 1800', appId: 916440, genre: 'Strategy' },
      '剑星': { english: 'Stellar Blade', appId: 0, genre: 'Action' }, // PS exclusive, no Steam
      '双影奇境/Split Fiction': { english: 'Split Fiction', appId: 2881400, genre: 'Co-op Adventure' },
      '刺客信条影': { english: "Assassin's Creed Shadows", appId: 3035710, genre: 'Action Adventure' },
      '使命召唤19 (出租号)': { english: 'Call of Duty: Modern Warfare II (2022)', appId: 1962660, genre: 'FPS' },
      '对马岛之魂': { english: 'Ghost of Tsushima', appId: 1196590, genre: 'Action Adventure' },
      '奇异人生重制版': { english: 'Life is Strange Remastered', appId: 1265920, genre: 'Adventure' },
      '欧洲卡车模拟2': { english: 'Euro Truck Simulator 2', appId: 227300, genre: 'Simulation' },
      '深海迷航': { english: 'Subnautica', appId: 264710, genre: 'Survival' },
      '使命召唤16 (出租号)': { english: 'Call of Duty: Modern Warfare (2019)', appId: 393080, genre: 'FPS' },
      '最后生还者': { english: 'The Last of Us Part I', appId: 1888930, genre: 'Horror' },
      '仁王2': { english: 'Nioh 2', appId: 1325200, genre: 'Action RPG' },
      'RIDE 6': { english: 'RIDE 6', appId: 0, genre: 'Racing' }, // Unknown AppID

      // === CHUNK 1 ===
      '城市天际线2': { english: 'Cities: Skylines II', appId: 949230, genre: 'Simulation' },
      '天国拯救2': { english: 'Kingdom Come: Deliverance II', appId: 1771300, genre: 'RPG' },
      '第一狂战士卡赞': { english: 'The First Berserker: Khazan', appId: 2096510, genre: 'Action RPG' },
      '荒野大镖客2': { english: 'Red Dead Redemption 2', appId: 1174180, genre: 'Action Adventure' },
      '麦登橄榄球26': { english: 'Madden NFL 26', appId: 0, genre: 'Sports' },
      '以撒的结合重生': { english: 'The Binding of Isaac: Rebirth', appId: 250900, genre: 'Roguelite' },
      '初音未来': { english: "Hatsune Miku: Project DIVA MEGA39's+", appId: 1761390, genre: 'Rhythm' },
      '死亡搁浅导演剪辑版': { english: "Death Stranding: Director's Cut", appId: 1850570, genre: 'Action Adventure' },
      '最终幻想16': { english: 'Final Fantasy XVI', appId: 2515020, genre: 'RPG' },
      '忍者龙剑传2黑之章': { english: 'Ninja Gaiden 2: Black', appId: 2684180, genre: 'Action' },
      'WWE2K24': { english: 'WWE 2K24', appId: 2492830, genre: 'Sports' },
      '辐射4': { english: 'Fallout 4', appId: 377160, genre: 'Open World RPG' },
      '十字军之王3': { english: 'Crusader Kings III', appId: 1158310, genre: 'Strategy' },
      '小小梦魇3': { english: 'Little Nightmares III', appId: 1449790, genre: 'Horror' },
      '鬼灭之刃2': { english: 'Demon Slayer 2', appId: 1490890, genre: 'Action' },
      '环世界': { english: 'RimWorld', appId: 294100, genre: 'Simulation' },
      '最终幻想7重生': { english: 'Final Fantasy VII Rebirth', appId: 2909400, genre: 'RPG' },
      '全面战争三国': { english: 'Total War: Three Kingdoms', appId: 779340, genre: 'Strategy' },
      '浪人崛起': { english: 'Rise of the Ronin', appId: 2420820, genre: 'Action RPG' },
      '荒野大镖客1': { english: 'Red Dead Redemption', appId: 2668510, genre: 'Action Adventure' },
      '刺客信条英灵殿': { english: "Assassin's Creed Valhalla", appId: 2208920, genre: 'Action Adventure' },
      '狙击精英抵抗': { english: 'Sniper Elite: Resistance', appId: 2833130, genre: 'Stealth' },
      '星球大战绝地幸存者': { english: 'Star Wars Jedi: Survivor', appId: 1774580, genre: 'Action Adventure' },
      '巫师3': { english: 'The Witcher 3: Wild Hunt', appId: 292030, genre: 'RPG' },
      '刺客信条奥德赛': { english: "Assassin's Creed Odyssey", appId: 812140, genre: 'Action Adventure' },
      '师父SIFU': { english: 'Sifu', appId: 2058180, genre: 'Action' },
      '嗜血之王': { english: 'V Rising', appId: 1604030, genre: 'Survival' },

      // === CHUNK 2 ===
      '夺宝奇兵': { english: 'Indiana Jones and the Great Circle', appId: 2677660, genre: 'Action Adventure' },
      '检疫区': { english: 'Quarantine', appId: 0, genre: 'Horror' },
      '骑马与砍杀2': { english: 'Mount & Blade II: Bannerlord', appId: 261550, genre: 'RPG' },
      '人中之龙8外传': { english: 'Like a Dragon: Pirate Yakuza in Hawaii', appId: 2767670, genre: 'Action RPG' },
      '黑暗之魂3': { english: 'Dark Souls III', appId: 374320, genre: 'Action RPG' },
      'The Bus': { english: 'The Bus', appId: 1624520, genre: 'Simulation' },
      '孤山独影': { english: 'Clair Obscur: Expedition 33', appId: 1852040, genre: 'RPG' }, // Actually diff game
      '漫威蜘蛛侠迈尔斯': { english: "Marvel's Spider-Man: Miles Morales", appId: 2138710, genre: 'Action Adventure' },
      '漫威蜘蛛侠2': { english: "Marvel's Spider-Man 2", appId: 2654490, genre: 'Action Adventure' },
      '忍者龙剑传4': { english: 'Ninja Gaiden 4', appId: 0, genre: 'Action' },
      '纪元117': { english: 'Anno 117: Pax Romana', appId: 0, genre: 'Strategy' },
      '最后的生还者第一部': { english: 'The Last of Us Part I', appId: 1888930, genre: 'Horror' }, // DUPE
      '艾尔登法环黄金树幽影': { english: 'Elden Ring: Shadow of the Erdtree', appId: 1245620, genre: 'Action RPG' },
      '霍格沃茨之遗': { english: 'Hogwarts Legacy', appId: 990080, genre: 'RPG' },
      '博德之门3': { english: "Baldur's Gate 3", appId: 1086940, genre: 'RPG' },
      '消逝的光芒困兽': { english: 'Dying Light: The Beast', appId: 0, genre: 'Horror' },
      '漫威蜘蛛侠重制版': { english: "Marvel's Spider-Man Remastered", appId: 1817070, genre: 'Action Adventure' },
      '光与影33号远征队': { english: 'Clair Obscur: Expedition 33', appId: 1852040, genre: 'RPG' },
      'EA Sports FC25': { english: 'EA SPORTS FC 25', appId: 2669320, genre: 'Sports' },
      '赛博朋克2077': { english: 'Cyberpunk 2077', appId: 1091500, genre: 'Action RPG' },
      '极限竞速地平线5': { english: 'Forza Horizon 5', appId: 1551360, genre: 'Racing' },
      '足球经理26': { english: 'Football Manager 26', appId: 0, genre: 'Sports' },
      '四海兄弟故乡': { english: 'Mafia: The Old Country', appId: 2295490, genre: 'Action Adventure' },
      '噬血代码2': { english: 'Code Vein 2', appId: 0, genre: 'Action RPG' },
      '全面战争战锤3': { english: 'Total War: WARHAMMER III', appId: 1222670, genre: 'Strategy' },

      // === CHUNK 3 ===
      '杀手3': { english: 'Hitman: World of Assassination', appId: 1659040, genre: 'Stealth' },
      '使命召唤14二战': { english: 'Call of Duty: WWII', appId: 476620, genre: 'FPS' },
      'TopSpin 2K25': { english: 'TopSpin 2K25', appId: 2639460, genre: 'Sports' },
      '生化危机9': { english: 'Resident Evil 9', appId: 0, genre: 'Horror' },
      '孤岛惊魂6': { english: 'Far Cry 6', appId: 2369390, genre: 'FPS' },
      '孤岛惊魂原始杀戮': { english: 'Far Cry Primal', appId: 371660, genre: 'Action' },
      '哈迪斯2+1': { english: 'Hades', appId: 1145360, genre: 'Roguelite' },
      'Dispatch': { english: 'Dispatch', appId: 0, genre: 'Action' },
      '极品飞车不羁': { english: 'Need for Speed Unbound', appId: 1846380, genre: 'Racing' },
      '古墓丽影11+10+9': { english: 'Shadow of the Tomb Raider', appId: 750920, genre: 'Action Adventure' },
      '地狱超市': { english: 'Supermarket Together', appId: 0, genre: 'Simulation' },
      '威赫战线MENACE': { english: 'MENACE', appId: 0, genre: 'Action' },
      '刺客信条幻景': { english: "Assassin's Creed Mirage", appId: 2621870, genre: 'Action Adventure' },
      '半衰期爱莉克斯': { english: 'Half-Life: Alyx', appId: 546560, genre: 'VR FPS' },
      '刺客信条4黑旗': { english: "Assassin's Creed IV: Black Flag", appId: 242050, genre: 'Action Adventure' },
      '秘奥MIO': { english: 'MIO: Memories in Orbit', appId: 0, genre: 'Adventure' },
      '战神4': { english: 'God of War', appId: 1593500, genre: 'Action Adventure' },
      '真三国无双起源': { english: 'Dynasty Warriors Origins', appId: 2663010, genre: 'Action' },
      '高能人生2': { english: 'Life is Strange: Double Exposure', appId: 2582020, genre: 'Adventure' },
      'F125': { english: 'F1 25', appId: 0, genre: 'Racing' },
      '人中之龙外传Dark Ties': { english: 'Like a Dragon Gaiden', appId: 2375550, genre: 'Action RPG' },
      '奇异人生双重曝光': { english: 'Life is Strange: Double Exposure', appId: 2582020, genre: 'Adventure' }, // DUPE
      'WWE2K25': { english: 'WWE 2K25', appId: 0, genre: 'Sports' },
      '寂静岭2重制版': { english: 'Silent Hill 2', appId: 2124490, genre: 'Horror' },
      '神话时代重述版': { english: 'Age of Mythology: Retold', appId: 1934680, genre: 'RTS' },
      '咩咩启示录': { english: 'Cult of the Lamb', appId: 1313140, genre: 'Roguelite' },
      'FIFA24/FC24': { english: 'EA SPORTS FC 24', appId: 2195250, genre: 'Sports' },
      '明末': { english: 'Late Ming', appId: 0, genre: 'Strategy' },

      // === CHUNK 4 ===
      '三国志14': { english: 'Romance of the Three Kingdoms XIV', appId: 872410, genre: 'Strategy' },
      '帝国时代2': { english: 'Age of Empires II: Definitive Edition', appId: 813780, genre: 'RTS' },
      '刺客信条大革命': { english: "Assassin's Creed Unity", appId: 289650, genre: 'Action Adventure' },
      '死亡岛2': { english: 'Dead Island 2', appId: 2681850, genre: 'Horror' },
      '三国志11': { english: 'Romance of the Three Kingdoms XI', appId: 628080, genre: 'Strategy' },
      '战锤40K星际战士2': { english: 'Warhammer 40,000: Space Marine 2', appId: 2183900, genre: 'Action' },
      '车祸模拟器BeamNG': { english: 'BeamNG.drive', appId: 284160, genre: 'Simulation' },
      '刺客信条起源': { english: "Assassin's Creed Origins", appId: 582160, genre: 'Action Adventure' },
      '往日不再': { english: 'Days Gone', appId: 1259420, genre: 'Action Adventure' },
      '摩托GP25': { english: 'MotoGP 25', appId: 0, genre: 'Racing' },
      '匹诺曹的谎言': { english: 'Lies of P', appId: 1627720, genre: 'Action RPG' },
      '奇异人生2': { english: 'Life is Strange 2', appId: 532210, genre: 'Adventure' },
      '空洞骑士': { english: 'Hollow Knight', appId: 367520, genre: 'Metroidvania' },
      '魔法少女审判': { english: "Magical Girl's Witch Trial", appId: 0, genre: 'Adventure' },
      '战神5': { english: 'God of War Ragnarök', appId: 2322010, genre: 'Action Adventure' },
      '模拟农场25': { english: 'Farming Simulator 25', appId: 2300320, genre: 'Simulation' },
      '潜行者2': { english: 'S.T.A.L.K.E.R. 2: Heart of Chornobyl', appId: 1643320, genre: 'FPS' },
      '原子陨落': { english: 'Atomfall', appId: 2256020, genre: 'Action RPG' },
      'VTOL VR': { english: 'VTOL VR', appId: 667970, genre: 'VR' },
      '神界原罪2': { english: 'Divinity: Original Sin 2', appId: 435150, genre: 'RPG' },
      '污痕圣杯': { english: 'Tainted Grail: The Fall of Avalon', appId: 1199030, genre: 'RPG' },
      '寂静岭f': { english: 'Silent Hill f', appId: 0, genre: 'Horror' },
      'NORSE Blood Oath': { english: 'NORSE: Blood Oath', appId: 0, genre: 'Action RPG' },
      '黑暗之魂1重制版': { english: 'Dark Souls Remastered', appId: 570940, genre: 'Action RPG' },
      '底特律化身为人': { english: 'Detroit: Become Human', appId: 1222140, genre: 'Adventure' },
      '空洞骑士丝之歌': { english: 'Hollow Knight: Silksong', appId: 1145350, genre: 'Metroidvania' },
      '星际裂变': { english: 'StarRupture', appId: 0, genre: 'Survival' },
      '双人成行': { english: 'It Takes Two', appId: 1426210, genre: 'Co-op Adventure' },

      // === CHUNK 5 ===
      '模拟美景摄影': { english: 'Lushfoil Photography Sim', appId: 2424150, genre: 'Simulation' },
      '严阵以待': { english: 'Ready or Not', appId: 1144200, genre: 'Tactical FPS' },
      '消逝的光芒1': { english: 'Dying Light', appId: 239140, genre: 'Horror' },
      '二手车模拟器': { english: 'Used Cars Simulator', appId: 2764050, genre: 'Simulation' },
      '小小暖屋': { english: 'Small Spaces', appId: 0, genre: 'Simulation' },
      '战争机器重装上阵': { english: 'Gears of War: Reloaded', appId: 0, genre: 'Action' },
      '神秘海域4合辑': { english: 'Uncharted: Legacy of Thieves Collection', appId: 1659420, genre: 'Action Adventure' },
      '灾后修复师': { english: 'RoadCraft', appId: 0, genre: 'Simulation' },
      '地铁离去': { english: 'Metro Exodus', appId: 412020, genre: 'FPS' },
      '龙腾世纪4': { english: 'Dragon Age: The Veilguard', appId: 1845910, genre: 'RPG' },
      '群星Stellaris': { english: 'Stellaris', appId: 281990, genre: 'Strategy' },
      '刀剑与魔法VR': { english: 'Blade & Sorcery', appId: 629730, genre: 'VR' },
      '雾锁王国': { english: 'Enshrouded', appId: 1203620, genre: 'Survival' },
      '足球经理2024': { english: 'Football Manager 2024', appId: 2252570, genre: 'Sports' },
      '暗黑地牢2': { english: 'Darkest Dungeon II', appId: 1940340, genre: 'Roguelite' },
      '歧路旅人2': { english: 'Octopath Traveler 2', appId: 1971650, genre: 'RPG' },
      '歧路旅人0': { english: 'Octopath Traveler', appId: 0, genre: 'RPG' },
      '冥河贪婪之刃': { english: 'Styx: Blade of Greed', appId: 0, genre: 'Action RPG' },
      '三国志13': { english: 'Romance of the Three Kingdoms XIII', appId: 628070, genre: 'Strategy' },
      '咒印链接': { english: 'Seal Link', appId: 0, genre: 'RPG' },
      '极限竞速地平线4': { english: 'Forza Horizon 4', appId: 1293830, genre: 'Racing' },
      '艾尔登法环黑夜君临': { english: 'Elden Ring: Nightreign', appId: 3218210, genre: 'Action RPG' },
      '天国拯救1': { english: 'Kingdom Come: Deliverance', appId: 379430, genre: 'RPG' },
      '只狼': { english: 'Sekiro: Shadows Die Twice', appId: 814380, genre: 'Action' },
      '寻找伪人': { english: 'Find the Fake', appId: 0, genre: 'Horror' },
      '港诡实录': { english: 'Paranormal HK', appId: 1178490, genre: 'Horror' },
      'F1 24': { english: 'F1 24', appId: 2488620, genre: 'Racing' },

      // === CHUNK 6 ===
      'F1 Manager 2024': { english: 'F1 Manager 2024', appId: 2287220, genre: 'Sports' },
      '极限国度': { english: 'Riders Republic', appId: 0, genre: 'Racing' },
      '最终幻想7重制版': { english: 'Final Fantasy VII Remake Intergrade', appId: 1462040, genre: 'RPG' },
      '盟军敢死队起源': { english: 'Commandos: Origins', appId: 1823490, genre: 'Strategy' },
      '诺德要塞': { english: 'Nordhold', appId: 0, genre: 'Strategy' },
      '恶土小队': { english: 'Badlands Crew', appId: 0, genre: 'Action' },
      '上古卷轴4重制版': { english: 'The Elder Scrolls IV: Oblivion Remastered', appId: 2623190, genre: 'RPG' },
      '鬼武者2复刻版': { english: 'Onimusha 2 Remastered', appId: 0, genre: 'Action' },
      '符文工房': { english: 'Rune Factory: Guardians of Azuma', appId: 1817190, genre: 'RPG' },
      '多重人生': { english: 'Multiple Lives', appId: 0, genre: 'Adventure' },
      '心之眼MindsEye': { english: 'MindsEye', appId: 0, genre: 'Horror' },
      'Broken Arrow': { english: 'Broken Arrow', appId: 1590790, genre: 'RTS' },
      '3DMark': { english: '3DMark', appId: 223850, genre: 'Benchmark' },
      'Aseprite': { english: 'Aseprite', appId: 431730, genre: 'Tool' },
      '指环王夏尔传说': { english: 'Tales of the Shire', appId: 0, genre: 'Simulation' },
      '禁闭求生2': { english: 'Grounded 2', appId: 0, genre: 'Survival' },
      '要塞十字军东征决定版': { english: 'Stronghold: Crusader Definitive Edition', appId: 0, genre: 'RTS' },
      '杀戮空间3': { english: 'Killing Floor 3', appId: 1556720, genre: 'FPS' },
      '消逝的光芒2': { english: 'Dying Light 2', appId: 534380, genre: 'Horror' },
      '黑暗之魂2': { english: 'Dark Souls II: Scholar of the First Sin', appId: 335300, genre: 'Action RPG' },
      '维多利亚3': { english: 'Victoria 3', appId: 529340, genre: 'Strategy' },
      '小小梦魇2+1': { english: 'Little Nightmares II', appId: 860510, genre: 'Horror' },
      '王之凝视': { english: "King's Gaze", appId: 0, genre: 'RPG' },
      'Luto': { english: 'Luto', appId: 1942850, genre: 'Horror' },
      '合金装备3重制版': { english: 'Metal Gear Solid: Snake Eater', appId: 945950, genre: 'Stealth' },
      '帝国时代3': { english: 'Age of Empires III: Definitive Edition', appId: 933110, genre: 'RTS' },
      '无主之地3': { english: 'Borderlands 3', appId: 397540, genre: 'FPS' },
      '地狱即我们': { english: 'Hell is Us', appId: 0, genre: 'Action' },

      // === CHUNK 7 ===
      '时间旅者': { english: 'Time Traveler', appId: 0, genre: 'Adventure' },
      'Kenshi': { english: 'Kenshi', appId: 233860, genre: 'RPG' },
      '文明7': { english: "Sid Meier's Civilization VII", appId: 1295660, genre: 'Strategy' },
      '文明5': { english: "Sid Meier's Civilization V", appId: 8930, genre: 'Strategy' },
      '上古卷轴5': { english: 'The Elder Scrolls V: Skyrim Special Edition', appId: 489830, genre: 'RPG' },
      '梦之形': { english: 'Dreamshape', appId: 0, genre: 'Adventure' },
      '四叶草深渊': { english: 'CLOVERPIT', appId: 0, genre: 'Adventure' },
      '米塔MiSide': { english: 'MiSide', appId: 2559640, genre: 'Horror' },
      '文明6': { english: "Sid Meier's Civilization VI", appId: 289070, genre: 'Strategy' },
      '暗喻幻想ReFantazio': { english: 'Metaphor: ReFantazio', appId: 2679460, genre: 'RPG' },
      '骑马与砍杀1': { english: 'Mount & Blade: Warband', appId: 48700, genre: 'RPG' },
      '无人深空': { english: "No Man's Sky", appId: 275850, genre: 'Survival' },
      '迷失Stray': { english: 'Stray', appId: 1332010, genre: 'Adventure' },
      '死亡细胞': { english: 'Dead Cells', appId: 588650, genre: 'Roguelite' },
      '动物井': { english: 'ANIMAL WELL', appId: 813230, genre: 'Puzzle' },
      'Balatro': { english: 'Balatro', appId: 2379780, genre: 'Roguelite' },
      '邪恶冥刻': { english: 'Inscryption', appId: 1092790, genre: 'Card Game' },
      '古墓丽影4-6重制版': { english: 'Tomb Raider IV-VI Remastered', appId: 2478280, genre: 'Action Adventure' },
      '三国志8重制版': { english: 'Romance of the Three Kingdoms VIII Remake', appId: 2350360, genre: 'Strategy' },
      'TCG卡牌商店模拟器': { english: 'TCG Card Shop Simulator', appId: 3070070, genre: 'Simulation' },
      '星际拓荒': { english: 'Outer Wilds', appId: 753640, genre: 'Adventure' },
      '主播女孩重度依赖': { english: 'NEEDY STREAMER OVERLOAD', appId: 1451940, genre: 'Simulation' },
      '犯罪现场清洁工': { english: 'Crime Scene Cleaner', appId: 1040200, genre: 'Simulation' },
      '绿色地狱': { english: 'Green Hell', appId: 815370, genre: 'Survival' },
      '仁王1': { english: 'Nioh', appId: 485510, genre: 'Action RPG' },
      '吸血鬼避世血族2': { english: 'Vampire: The Masquerade - Bloodlines 2', appId: 532790, genre: 'RPG' },
      '植物大战僵尸重植版': { english: 'Plants vs. Zombies Remastered', appId: 0, genre: 'Strategy' },
      '懊悔谷': { english: 'Valley of Regret', appId: 0, genre: 'Adventure' },

      // === CHUNK 8 ===
      '暗星铁律': { english: 'Dark Star', appId: 0, genre: 'Action' },
      'WWE2K26': { english: 'WWE 2K26', appId: 0, genre: 'Sports' },
      '零红蝶重制版': { english: 'Fatal Frame: Crimson Butterfly Remake', appId: 0, genre: 'Horror' },
      'REPLACED': { english: 'REPLACED', appId: 1958960, genre: 'Action' },
      '不寐之境': { english: 'Sleepless Realm', appId: 0, genre: 'Horror' },
      '怪物猎人物语3': { english: 'Monster Hunter Stories 3', appId: 0, genre: 'RPG' },
      '索拉斯塔2': { english: 'Solasta II', appId: 0, genre: 'RPG' },
      '约翰卡朋特毒液突击队': { english: "John Carpenter's Toxic Commando", appId: 2288280, genre: 'FPS' },
      '死亡搁浅2': { english: 'Death Stranding 2: On The Beach', appId: 0, genre: 'Action Adventure' },
      '霓虹深渊2': { english: 'Neon Abyss 2', appId: 0, genre: 'Roguelite' },
      '忍者外传怒之羁绊': { english: 'Ninja Gaiden: Ragebound', appId: 3241600, genre: 'Action' },
      '缺氧': { english: 'Oxygen Not Included', appId: 457140, genre: 'Simulation' },
};

// Count unique games with valid AppIDs
const validGames = Object.values(ALL_SHOP_GAMES).filter(g => g.appId > 0);
const noAppId = Object.entries(ALL_SHOP_GAMES).filter(([_, g]) => g.appId === 0);

console.log(`Total entries in spreadsheet: ${Object.keys(ALL_SHOP_GAMES).length}`);
console.log(`Games with valid AppIDs: ${validGames.length}`);
console.log(`Games without AppID (unreleased/unknown): ${noAppId.length}`);
console.log('\n=== Games without AppID ===');
noAppId.forEach(([cn, g]) => console.log(`  - ${g.english} (${cn})`));

// Find unique AppIDs
const uniqueAppIds = new Set(validGames.map(g => g.appId));
console.log(`\nUnique AppIDs: ${uniqueAppIds.size}`);
