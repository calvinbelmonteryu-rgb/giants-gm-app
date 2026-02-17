// ============================================================
// NY GIANTS GM APP - GAME DATA
// Based on ACTUAL 2026 cap data (verified via Spotrac)
// NFL League Cap: ~$303.6M
// 2026 Active Roster Cap — reflects post-2025 contract expirations
// Key departures: Wilson, Wan'Dale Robinson, Eluemunor, Evan Neal, Flott, etc.
// ============================================================

const SALARY_CAP = 303600000; // 2026 NFL salary cap (~$303.6M)

// ============================================================
// NY GIANTS 2026 ROSTER (53 players per Spotrac active roster data)
// Post-2025 season: all expiring 2025 contracts removed
// Retained: Thibodeaux (5th-yr option $14.75M), Banks (Year 4 rookie deal)
// Key cap hits: Burns $36.6M (restructure effect), Thomas $24.3M, Adebo $24.3M
// New depth: Bernard-Converse, Gipson, Leal, Tuipulotu, Brade, Collins, etc.
// ============================================================
const INITIAL_ROSTER = [
    // QUARTERBACKS
    { name: "Jameis Winston", pos: "QB", age: 32, capHit: 5000000, baseSalary: 3950000, signingBonus: 500000, deadCap: 550000, yearsLeft: 1, totalContract: 8000000, ovr: 71, note: "2yr/$8M ($5.25M gtd). Final year. Cap jumps to $5M. UFA after 2026." },
    { name: "Jaxson Dart", pos: "QB", age: 23, capHit: 3858620, baseSalary: 1611724, signingBonus: 2246896, deadCap: 13891013, yearsLeft: 3, totalContract: 16977942, ovr: 72, note: "2025 1st-round pick #25. Starting QB. 4yr/$17M fully guaranteed. Year 2 of 4." },

    // RUNNING BACKS
    { name: "Devin Singletary", pos: "RB", age: 29, capHit: 6500000, baseSalary: 5000000, signingBonus: 1250000, deadCap: 1250000, yearsLeft: 1, totalContract: 16500000, ovr: 77, note: "3yr/$16.5M ($9.5M gtd). Final year. UFA after 2026." },
    { name: "Cam Skattebo", pos: "RB", age: 24, capHit: 1273260, baseSalary: 1005000, signingBonus: 268260, deadCap: 536520, yearsLeft: 3, totalContract: 5273040, ovr: 73, note: "2025 4th-round pick #105. Arizona State. Physical runner. Year 2 of 4." },
    { name: "Eric Gray", pos: "RB", age: 27, capHit: 1206244, baseSalary: 1145000, signingBonus: 61244, deadCap: 0, yearsLeft: 1, totalContract: 4084980, ovr: 69, note: "2023 5th-round pick. Final year. UFA after 2026." },
    { name: "Tyrone Tracy Jr.", pos: "RB", age: 27, capHit: 1146588, baseSalary: 1075000, signingBonus: 71588, deadCap: 71588, yearsLeft: 2, totalContract: 4306352, ovr: 76, note: "2024 5th-round pick. Year 3 of 4." },
    { name: "Dante Miller", pos: "RB", age: 27, capHit: 1075000, baseSalary: 1075000, signingBonus: 0, deadCap: 0, yearsLeft: 1, totalContract: 1075000, ovr: 65, note: "Depth RB on veteran minimum. Special teams contributor." },

    // WIDE RECEIVERS
    { name: "Darius Slayton", pos: "WR", age: 29, capHit: 16000005, baseSalary: 12250005, signingBonus: 3000000, deadCap: 13750005, yearsLeft: 2, totalContract: 36000000, ovr: 78, note: "3yr/$36M ($22M gtd). Cap hit jumps in Year 2. WR1 with Wan'Dale gone." },
    { name: "Malik Nabers", pos: "WR", age: 23, capHit: 7965750, baseSalary: 1075000, signingBonus: 4515500, deadCap: 17259125, yearsLeft: 2, totalContract: 29207750, ovr: 89, note: "2024 1st-round pick #6. Star WR. Year 2 of 4. Extension-eligible soon." },
    { name: "Jalin Hyatt", pos: "WR", age: 25, capHit: 1789872, baseSalary: 1517087, signingBonus: 272785, deadCap: 272785, yearsLeft: 1, totalContract: 5625316, ovr: 71, note: "2023 3rd-round pick. Final year of rookie deal. UFA after 2026." },
    { name: "Xavier Gipson", pos: "WR", age: 25, capHit: 1145000, baseSalary: 1145000, signingBonus: 0, deadCap: 0, yearsLeft: 1, totalContract: 1145000, ovr: 66, note: "Veteran minimum signing. Return specialist and depth WR." },
    { name: "Tanner Conner", pos: "WR", age: 26, capHit: 1075000, baseSalary: 1075000, signingBonus: 0, deadCap: 0, yearsLeft: 1, totalContract: 1075000, ovr: 64, note: "Depth WR on minimum deal." },
    { name: "Beaux Collins", pos: "WR", age: 24, capHit: 1017000, baseSalary: 1005000, signingBonus: 12000, deadCap: 0, yearsLeft: 1, totalContract: 1017000, ovr: 65, note: "Young depth WR." },
    { name: "Dalen Cambre", pos: "WR", age: 25, capHit: 1005000, baseSalary: 1005000, signingBonus: 0, deadCap: 0, yearsLeft: 1, totalContract: 1005000, ovr: 63, note: "Depth WR on minimum deal." },

    // TIGHT ENDS
    { name: "Theo Johnson", pos: "TE", age: 25, capHit: 1282859, baseSalary: 1075000, signingBonus: 207859, deadCap: 415718, yearsLeft: 2, totalContract: 4851436, ovr: 74, note: "2024 4th-round pick. Starting TE after Bellinger departed. Year 3 of 4." },
    { name: "Thomas Fidone II", pos: "TE", age: 24, capHit: 1042379, baseSalary: 1005000, signingBonus: 37379, deadCap: 74758, yearsLeft: 3, totalContract: 4349516, ovr: 67, note: "2025 7th-round pick #219. Receiving TE. Year 2 of 4." },

    // OFFENSIVE LINE
    { name: "Andrew Thomas", pos: "OL", age: 27, capHit: 24281000, baseSalary: 15000000, signingBonus: 6423000, deadCap: 36093236, yearsLeft: 3, totalContract: 117500000, ovr: 86, note: "Franchise LT. 5yr/$117.5M ($67M gtd). 2025 restructure pushes cap hit to $24.3M. Year 3 of 5." },
    { name: "Jon Runyan Jr.", pos: "OL", age: 29, capHit: 11750000, baseSalary: 9000000, signingBonus: 2500000, deadCap: 2500000, yearsLeft: 1, totalContract: 30000000, ovr: 76, note: "3yr/$30M ($17M gtd). Final year. Starting LG. UFA after 2026." },
    { name: "James Hudson", pos: "OL", age: 27, capHit: 7805000, baseSalary: 5010000, signingBonus: 2305000, deadCap: 2305000, yearsLeft: 1, totalContract: 12000000, ovr: 71, note: "2yr/$12M ($6M gtd). Final year. Includes $340K PGRS. UFA after 2026." },
    { name: "John Michael Schmitz", pos: "OL", age: 27, capHit: 4370788, baseSalary: 3912000, signingBonus: 408788, deadCap: 408788, yearsLeft: 1, totalContract: 6373334, ovr: 73, note: "2023 2nd-round pick #57. Final year of rookie deal. Starting C. UFA after 2026." },
    { name: "Marcus Mbow", pos: "OL", age: 23, capHit: 1109596, baseSalary: 1005000, signingBonus: 104596, deadCap: 313788, yearsLeft: 3, totalContract: 4618384, ovr: 68, note: "2025 5th-round pick #154. Purdue. Versatile interior OL. Year 2 of 4." },
    { name: "Swayze Bozeman", pos: "OL", age: 26, capHit: 1075000, baseSalary: 1075000, signingBonus: 0, deadCap: 0, yearsLeft: 1, totalContract: 1075000, ovr: 64, note: "Depth interior OL on minimum deal." },
    { name: "Bryan Hudson", pos: "OL", age: 25, capHit: 1005000, baseSalary: 1005000, signingBonus: 0, deadCap: 0, yearsLeft: 1, totalContract: 1005000, ovr: 63, note: "Depth center on minimum deal." },
    { name: "Jake Kubas", pos: "OL", age: 26, capHit: 1005000, baseSalary: 1005000, signingBonus: 0, deadCap: 0, yearsLeft: 1, totalContract: 1005000, ovr: 63, note: "Depth guard on minimum deal." },

    // DEFENSIVE LINE
    { name: "Dexter Lawrence", pos: "DL", age: 29, capHit: 26958130, baseSalary: 18500000, signingBonus: 4223530, deadCap: 13916260, yearsLeft: 2, totalContract: 90000000, ovr: 96, note: "All-Pro DT. 4yr/$90M ($60M gtd). Year 3 of 4. Includes $1M workout + $1M PGRS." },
    { name: "Roy Robertson-Harris", pos: "DL", age: 33, capHit: 5750000, baseSalary: 3500000, signingBonus: 1400000, deadCap: 850000, yearsLeft: 1, totalContract: 9000000, ovr: 69, note: "2yr/$9M ($5.3M gtd). Final year. Run-stuffing DT. UFA after 2026." },
    { name: "Darius Alexander", pos: "DL", age: 25, capHit: 1536834, baseSalary: 1097834, signingBonus: 389000, deadCap: 1168401, yearsLeft: 3, totalContract: 6762000, ovr: 72, note: "2025 3rd-round pick #65. Toledo. Interior disruptor. Year 2 of 4." },
    { name: "Marlon Tuipulotu", pos: "DL", age: 26, capHit: 1075000, baseSalary: 1075000, signingBonus: 0, deadCap: 0, yearsLeft: 1, totalContract: 1075000, ovr: 66, note: "Rotational DT on minimum deal." },
    { name: "Elijah Chatman", pos: "DL", age: 26, capHit: 1075000, baseSalary: 1075000, signingBonus: 0, deadCap: 0, yearsLeft: 1, totalContract: 1075000, ovr: 65, note: "Rotational DT on minimum deal." },

    // EDGE RUSHERS
    { name: "Brian Burns", pos: "EDGE", age: 28, capHit: 36550000, baseSalary: 24050000, signingBonus: 7000000, deadCap: 43750000, yearsLeft: 3, totalContract: 141000000, ovr: 89, note: "Elite pass rusher. 5yr/$141M ($87.5M gtd). 2025 restructure creates $36.6M cap hit. Year 2 of 5." },
    { name: "Kayvon Thibodeaux", pos: "EDGE", age: 25, capHit: 14751000, baseSalary: 14751000, signingBonus: 0, deadCap: 14751000, yearsLeft: 1, totalContract: 14751000, ovr: 77, note: "2022 1st-round pick. 5th-year option exercised at $14.75M fully guaranteed. UFA after 2026." },
    { name: "Abdul Carter", pos: "EDGE", age: 22, capHit: 10285267, baseSalary: 7388212, signingBonus: 1892055, deadCap: 37026968, yearsLeft: 3, totalContract: 45255180, ovr: 84, note: "2025 Draft #3 overall. Penn State. 4yr/$45.3M fully guaranteed. Year 2 of 4." },
    { name: "Chauncey Golston", pos: "EDGE", age: 28, capHit: 7000000, baseSalary: 5000000, signingBonus: 1500000, deadCap: 8250000, yearsLeft: 1, totalContract: 18000000, ovr: 70, note: "3yr/$18M ($12M gtd). Final year. Rotational pass rusher. UFA after 2026." },
    { name: "DeMarvin Leal", pos: "EDGE", age: 26, capHit: 1075000, baseSalary: 1075000, signingBonus: 0, deadCap: 0, yearsLeft: 1, totalContract: 1075000, ovr: 66, note: "Former 2022 3rd-round pick (HOU). Depth edge on minimum deal." },
    { name: "Trace Ford", pos: "EDGE", age: 25, capHit: 885000, baseSalary: 885000, signingBonus: 0, deadCap: 0, yearsLeft: 1, totalContract: 885000, ovr: 64, note: "Depth edge rusher. Special teams contributor." },

    // LINEBACKERS
    { name: "Bobby Okereke", pos: "LB", age: 30, capHit: 14463333, baseSalary: 5800000, signingBonus: 5463333, deadCap: 5463333, yearsLeft: 1, totalContract: 40000000, ovr: 82, note: "4yr/$40M ($21.8M gtd). Final year. $3M roster bonus. Cut saves $9M. UFA after 2026." },
    { name: "Chris Board", pos: "LB", age: 31, capHit: 3350000, baseSalary: 2600000, signingBonus: 750000, deadCap: 0, yearsLeft: 1, totalContract: 5700000, ovr: 68, note: "2yr/$5.7M ($4.05M gtd). Final year. ST ace. UFA after 2026." },
    { name: "Darius Muasau", pos: "LB", age: 25, capHit: 1125228, baseSalary: 1075000, signingBonus: 50228, deadCap: 100456, yearsLeft: 2, totalContract: 4220912, ovr: 68, note: "2024 6th-round pick #183. Year 3 of 4. Returning from ankle injury." },

    // CORNERBACKS
    { name: "Paulson Adebo", pos: "CB", age: 27, capHit: 24317037, baseSalary: 17250000, signingBonus: 5500000, deadCap: 26134074, yearsLeft: 2, totalContract: 54000000, ovr: 84, note: "3yr/$54M ($34.75M gtd) from NO. CB1. 2025 restructure pushes cap to $24.3M. Year 2 of 3." },
    { name: "Deonte Banks", pos: "CB", age: 25, capHit: 4320716, baseSalary: 2601716, signingBonus: 1719000, deadCap: 4320716, yearsLeft: 1, totalContract: 13579404, ovr: 74, note: "2023 1st-round pick. Year 4 of 4 (final rookie year). 5th-yr option decision looms for 2027." },
    { name: "Andru Phillips", pos: "CB", age: 24, capHit: 1635257, baseSalary: 1290086, signingBonus: 295171, deadCap: 295171, yearsLeft: 1, totalContract: 5995942, ovr: 73, note: "2024 draft pick. Versatile slot corner. Year 3 of 4." },
    { name: "Jarrick Bernard-Converse", pos: "CB", age: 26, capHit: 1145000, baseSalary: 1145000, signingBonus: 0, deadCap: 0, yearsLeft: 1, totalContract: 1145000, ovr: 66, note: "Veteran minimum CB. Outside corner depth." },
    { name: "Anthony Johnson Jr.", pos: "CB", age: 27, capHit: 1145000, baseSalary: 1145000, signingBonus: 0, deadCap: 0, yearsLeft: 1, totalContract: 1145000, ovr: 66, note: "Veteran minimum CB. Experienced depth." },
    { name: "Rico Payton", pos: "CB", age: 24, capHit: 1075000, baseSalary: 1075000, signingBonus: 0, deadCap: 0, yearsLeft: 1, totalContract: 1075000, ovr: 63, note: "Developmental CB on minimum deal." },
    { name: "Korie Black", pos: "CB", age: 24, capHit: 1005000, baseSalary: 1005000, signingBonus: 0, deadCap: 0, yearsLeft: 3, totalContract: 1845000, ovr: 65, note: "2025 7th-round pick #246. Developmental corner. Year 2 of 4." },

    // SAFETIES
    { name: "Jevon Holland", pos: "S", age: 26, capHit: 18599666, baseSalary: 12900000, signingBonus: 4000000, deadCap: 20193334, yearsLeft: 1, totalContract: 45300000, ovr: 85, note: "3yr/$45.3M ($30.3M gtd) from MIA. FS. 2025 restructure balloons cap hit. Final year." },
    { name: "Tyler Nubin", pos: "S", age: 23, capHit: 2230014, baseSalary: 1488338, signingBonus: 691676, deadCap: 1383352, yearsLeft: 2, totalContract: 8176718, ovr: 75, note: "2024 2nd-round pick. Starting SS. Year 3 of 4." },
    { name: "Raheem Layne", pos: "S", age: 27, capHit: 1145000, baseSalary: 1145000, signingBonus: 0, deadCap: 0, yearsLeft: 1, totalContract: 1145000, ovr: 65, note: "Veteran minimum safety. Depth and special teams." },
    { name: "Beau Brade", pos: "S", age: 24, capHit: 1075000, baseSalary: 1075000, signingBonus: 0, deadCap: 0, yearsLeft: 1, totalContract: 1075000, ovr: 65, note: "Young safety depth on minimum deal." },
    { name: "Patrick McMorris", pos: "S", age: 25, capHit: 1005000, baseSalary: 1005000, signingBonus: 0, deadCap: 0, yearsLeft: 1, totalContract: 1005000, ovr: 64, note: "Safety depth on minimum deal." },

    // SPECIALISTS
    { name: "Graham Gano", pos: "K", age: 39, capHit: 5750000, baseSalary: 4500000, signingBonus: 1250000, deadCap: 0, yearsLeft: 1, totalContract: 16500000, ovr: 79, note: "3yr/$16.5M ext. Final year. If cut, saves $5.75M. Aging kicker — replacement needed?" },
    { name: "Jamie Gillan", pos: "P", age: 29, capHit: 3316666, baseSalary: 2350000, signingBonus: 666666, deadCap: 666666, yearsLeft: 2, totalContract: 9000000, ovr: 74, note: "3yr/$9M ($4M gtd). Year 2 of 3. Includes $200K PGRS + $100K workout." },
    { name: "Ben Sauls", pos: "K", age: 25, capHit: 1005000, baseSalary: 1005000, signingBonus: 0, deadCap: 0, yearsLeft: 1, totalContract: 1005000, ovr: 65, note: "Backup/competition kicker on minimum deal." },
];

// Dead money from players no longer on roster (small residual charges from 2025 cuts/waivers)
const DEAD_MONEY = 216988; // Korie Black ($78K), Tre Hawkins III ($37K), Jordon Riley ($21K), + others per Spotrac

// ============================================================
// 2026 NFL FREE AGENTS - TOP 100
// Players whose contracts expire after the 2025 season
// Predicted AAV based on market analysis (PFF, ESPN, Spotrac, CBS)
// Sorted by predicted AAV (highest to lowest)
// NOTE: Players currently on Giants roster are excluded
// ============================================================
const INITIAL_FREE_AGENTS = [
    // === ELITE TIER ($20M+ AAV) ===
    { name: "George Pickens", pos: "WR", age: 25, prevTeam: "DAL", predictedAAV: 31000000, predictedYears: 4, predictedTotal: 124000000, ovr: 92, description: "Elite deep threat who posted career highs of 93 rec, 1,429 yds, 9 TDs in 2025 after trade from PIT. Second-team All-Pro." },
    { name: "Malik Willis", pos: "QB", age: 27, prevTeam: "GB", predictedAAV: 30000000, predictedYears: 3, predictedTotal: 90000000, ovr: 82, description: "Rebuilt career as Jordan Love's backup in Green Bay. Most coveted QB in free agency with mobility and improved accuracy." },
    { name: "Daniel Jones", pos: "QB", age: 28, prevTeam: "IND", predictedAAV: 28000000, predictedYears: 3, predictedTotal: 84000000, ovr: 80, description: "Breakout year with Colts, 68% comp, 3,101 yds, 19 TDs before season-ending Achilles tear. Expected cleared for 2026 camp." },
    { name: "Tyler Linderbaum", pos: "OL", age: 26, prevTeam: "BAL", predictedAAV: 20000000, predictedYears: 4, predictedTotal: 80000000, ovr: 93, description: "Elite center and Pro Bowler who anchored Baltimore's dominant OL. Could become highest-paid center in NFL history." },
    { name: "Trey Hendrickson", pos: "EDGE", age: 32, prevTeam: "CIN", predictedAAV: 21000000, predictedYears: 2, predictedTotal: 42000000, ovr: 89, description: "Four-time Pro Bowl pass rusher. Limited to 7 games/4 sacks in 2025 after core surgery, but remains elite edge rusher." },
    { name: "Rasheed Walker", pos: "OL", age: 26, prevTeam: "GB", predictedAAV: 21000000, predictedYears: 4, predictedTotal: 84000000, ovr: 85, description: "Emerged as one of the top young OTs protecting Jordan Love's blind side. PFF projects him as highest-paid tackle in class." },
    { name: "Odafe Oweh", pos: "EDGE", age: 27, prevTeam: "LAC", predictedAAV: 20000000, predictedYears: 3, predictedTotal: 60000000, ovr: 86, description: "Dynamic pass rusher with 7.5 sacks in 12 games after trade to Chargers. Former 1st-round pick with explosive athleticism." },

    // === HIGH TIER ($15M-$19.9M AAV) ===
    { name: "Kyle Pitts", pos: "TE", age: 25, prevTeam: "ATL", predictedAAV: 17000000, predictedYears: 4, predictedTotal: 68000000, ovr: 87, description: "Former #4 pick ranked 2nd among TEs in targets, rec, and yards in 2025. Poised to reset the tight end market." },
    { name: "Jamel Dean", pos: "CB", age: 30, prevTeam: "TB", predictedAAV: 18000000, predictedYears: 3, predictedTotal: 54000000, ovr: 88, description: "Shutdown corner with best passer rating in coverage in NFL in 2025 (34.4). Allowed just 1 TD with 4 INTs over two seasons." },
    { name: "Jaelan Phillips", pos: "EDGE", age: 27, prevTeam: "PHI", predictedAAV: 18000000, predictedYears: 3, predictedTotal: 54000000, ovr: 84, description: "Came into his own after trade to Eagles, finishing with 73 QB pressures (9th most in NFL). Elite burst off the edge." },
    { name: "Devin Lloyd", pos: "LB", age: 27, prevTeam: "JAX", predictedAAV: 17000000, predictedYears: 4, predictedTotal: 68000000, ovr: 88, description: "Breakout star with 5 INTs including a 99-yard pick-six vs Chiefs. Expected to be paid as a top-5 linebacker." },
    { name: "Jauan Jennings", pos: "WR", age: 28, prevTeam: "SF", predictedAAV: 17000000, predictedYears: 3, predictedTotal: 51000000, ovr: 84, description: "Physical receiver who emerged as reliable target in SF offense. PFF projects ~$16.6M AAV, ranking 29th among all WRs." },
    { name: "Jaylen Watson", pos: "CB", age: 26, prevTeam: "KC", predictedAAV: 16000000, predictedYears: 4, predictedTotal: 64000000, ovr: 86, description: "Premier CB who allowed zero TDs on 478 coverage snaps and 64 targets in 2025. Picked off 2 passes." },
    { name: "Mike Evans", pos: "WR", age: 33, prevTeam: "TB", predictedAAV: 16000000, predictedYears: 2, predictedTotal: 32000000, ovr: 85, description: "Future Hall of Famer and one of the most consistent WRs in NFL history. Could still command $15-22M per year." },
    { name: "Wan'Dale Robinson", pos: "WR", age: 25, prevTeam: "NYG", predictedAAV: 15000000, predictedYears: 3, predictedTotal: 45000000, ovr: 82, description: "Put together impressive 2025 with 1,000 receiving yards for first time. Versatile slot receiver entering FA at perfect time." },
    { name: "John Franklin-Myers", pos: "DL", age: 30, prevTeam: "DEN", predictedAAV: 15000000, predictedYears: 3, predictedTotal: 45000000, ovr: 83, description: "Versatile DL projected as highest-paid interior defender in class. Consistent pressure from the interior." },
    { name: "Jermaine Eluemunor", pos: "OL", age: 30, prevTeam: "NYG", predictedAAV: 18000000, predictedYears: 3, predictedTotal: 54000000, ovr: 82, description: "Bright spot on Giants' OL in 2025, helping NYG rank 5th in PFF pass-blocking grade. Versatile tackle projected at $18-20M AAV." },
    { name: "Braden Smith", pos: "OL", age: 30, prevTeam: "IND", predictedAAV: 15000000, predictedYears: 3, predictedTotal: 45000000, ovr: 81, description: "Reliable RT with years of starting experience, likely to earn north of $15M/yr. Consistent pass protector." },

    // === SOLID TIER ($12M-$14.9M AAV) ===
    { name: "Kamren Curl", pos: "S", age: 27, prevTeam: "LAR", predictedAAV: 14000000, predictedYears: 3, predictedTotal: 42000000, ovr: 84, description: "Ranked 1st among all safeties in snaps played (1,112) in 2025. Physical safety who excels in run support and slot coverage." },
    { name: "Deebo Samuel", pos: "WR", age: 30, prevTeam: "WAS", predictedAAV: 14000000, predictedYears: 2, predictedTotal: 28000000, ovr: 82, description: "Versatile offensive weapon with 72 rec, 727 yds, 6 total scores in 16 games with Washington. Contract voided." },
    { name: "Tariq Woolen", pos: "CB", age: 27, prevTeam: "SEA", predictedAAV: 14000000, predictedYears: 3, predictedTotal: 42000000, ovr: 79, description: "Physical corner with rare 6-4 frame who co-led NFL with 6 INTs as a rookie. Size, speed, and upside drive interest." },
    { name: "Alontae Taylor", pos: "CB", age: 27, prevTeam: "NO", predictedAAV: 12000000, predictedYears: 3, predictedTotal: 36000000, ovr: 80, description: "Starting outside corner who emerged as quality starter in New Orleans. Consistent coverage metrics and boundary presence." },
    { name: "Kenneth Walker III", pos: "RB", age: 25, prevTeam: "SEA", predictedAAV: 13500000, predictedYears: 3, predictedTotal: 40500000, ovr: 87, description: "Dynamic runner who projects as 5th-highest paid back in NFL. Should command ~$13.5M/yr based on production and age." },
    { name: "Breece Hall", pos: "RB", age: 25, prevTeam: "NYJ", predictedAAV: 13000000, predictedYears: 3, predictedTotal: 39000000, ovr: 86, description: "Young workhorse who surpassed 1,000 rushing yards for first time. Jets' franchise tag would guarantee $13.6M." },
    { name: "Boye Mafe", pos: "EDGE", age: 27, prevTeam: "SEA", predictedAAV: 13000000, predictedYears: 3, predictedTotal: 39000000, ovr: 78, description: "Former 2nd-round pick with 20 career sacks and 24 TFLs. Athletic profile will attract interest despite rotational 2025." },
    { name: "Romeo Doubs", pos: "WR", age: 25, prevTeam: "GB", predictedAAV: 13000000, predictedYears: 3, predictedTotal: 39000000, ovr: 80, description: "Led Packers in receiving in 2025 with career-high 724 yds and 6 TDs. Projects as solid value entering age-25 season." },
    { name: "Alec Pierce", pos: "WR", age: 26, prevTeam: "IND", predictedAAV: 22000000, predictedYears: 4, predictedTotal: 88000000, ovr: 83, description: "Breakout 2025 with 47 rec, 1,003 yds, 6 TDs, averaging elite 21.3 YPC. Deep threat with legitimate big-play ability. PFF projects 4yr/$96M." },
    { name: "Joel Bitonio", pos: "OL", age: 34, prevTeam: "CLE", predictedAAV: 12000000, predictedYears: 2, predictedTotal: 24000000, ovr: 82, description: "Nine straight seasons with 1,000+ snaps. Eight produced PFF grade of 68.0+. Model of consistency and durability." },
    { name: "Leo Chenal", pos: "LB", age: 25, prevTeam: "KC", predictedAAV: 12000000, predictedYears: 3, predictedTotal: 36000000, ovr: 82, description: "Young versatile LB with PFF grades above 70.0 in each of four NFL seasons. 48 total pressures since 2022 as blitz threat." },
    { name: "Bryan Cook", pos: "S", age: 27, prevTeam: "KC", predictedAAV: 12000000, predictedYears: 3, predictedTotal: 36000000, ovr: 83, description: "Key piece of KC's championship defense. PFF projects him as highest-paid safety in this FA class at $12M AAV." },
    { name: "Dallas Goedert", pos: "TE", age: 31, prevTeam: "PHI", predictedAAV: 12000000, predictedYears: 2, predictedTotal: 24000000, ovr: 83, description: "Career-high 11 TDs in 2025, ranked 10th among TEs in EPA as receiver. Reliable red-zone target and Philly staple." },
    { name: "Isaac Seumalo", pos: "OL", age: 30, prevTeam: "PIT", predictedAAV: 12000000, predictedYears: 3, predictedTotal: 36000000, ovr: 80, description: "Steady veteran guard and reliable starter in Pittsburgh. Brings consistency and experience to any OL." },
    { name: "Dre'Mont Jones", pos: "EDGE", age: 29, prevTeam: "SEA", predictedAAV: 12000000, predictedYears: 3, predictedTotal: 36000000, ovr: 80, description: "Career highs in sacks (8) and pressures (51) in 2025. Versatile defender who can rush from inside and outside." },
    { name: "DJ Reader", pos: "DL", age: 32, prevTeam: "DET", predictedAAV: 12000000, predictedYears: 2, predictedTotal: 24000000, ovr: 79, description: "Run-stuffing interior DL who anchored Detroit's front. May need to accept a pay cut but still a quality starter." },
    { name: "Alijah Vera-Tucker", pos: "OL", age: 27, prevTeam: "NYJ", predictedAAV: 12000000, predictedYears: 3, predictedTotal: 36000000, ovr: 78, description: "Former 1st-round pick derailed by injuries. When healthy, earned career-best 77.7 PFF grade (9th among guards)." },
    { name: "Joey Bosa", pos: "EDGE", age: 31, prevTeam: "BUF", predictedAAV: 12000000, predictedYears: 2, predictedTotal: 24000000, ovr: 79, description: "Generated 47 pressures and 5.0 sacks in 15 games with Bills in 2025. Former DROY whose pass-rushing remains effective." },
    { name: "Travis Kelce", pos: "TE", age: 36, prevTeam: "KC", predictedAAV: 12000000, predictedYears: 1, predictedTotal: 12000000, ovr: 84, description: "Future first-ballot Hall of Famer still performing at high level with 82.7 TEi grade. Almost certainly returns to KC." },

    // === MID TIER ($9M-$11.9M AAV) ===
    { name: "Jaquan Brisker", pos: "S", age: 27, prevTeam: "CHI", predictedAAV: 11500000, predictedYears: 3, predictedTotal: 34500000, ovr: 80, description: "Former 2nd-round pick and solid starter for Bears defense. Spotrac projects just over $11M/yr on next deal." },
    { name: "David Edwards", pos: "OL", age: 28, prevTeam: "BUF", predictedAAV: 11000000, predictedYears: 3, predictedTotal: 33000000, ovr: 79, description: "Versatile OL who has started at both guard and tackle. Key role on Bills' offensive line in 2025." },
    { name: "Rico Dowdle", pos: "RB", age: 27, prevTeam: "CAR", predictedAAV: 10000000, predictedYears: 3, predictedTotal: 30000000, ovr: 81, description: "Went to Carolina on a prove-it deal after being slighted by Cowboys and earned a significant raise." },
    { name: "Travis Etienne Jr.", pos: "RB", age: 27, prevTeam: "JAX", predictedAAV: 10000000, predictedYears: 3, predictedTotal: 30000000, ovr: 80, description: "Talented all-purpose back in line for a 3yr deal averaging ~$10M/yr. Proven as both a runner and receiver." },
    { name: "Arnold Ebiketie", pos: "EDGE", age: 27, prevTeam: "ATL", predictedAAV: 10000000, predictedYears: 3, predictedTotal: 30000000, ovr: 78, description: "Former 2nd-round pick with 2.0-6.0 sacks in each of four NFL seasons. Steady edge defender with room to grow." },
    { name: "Kevin Zeitler", pos: "OL", age: 36, prevTeam: "TEN", predictedAAV: 10000000, predictedYears: 1, predictedTotal: 10000000, ovr: 81, description: "Veteran guard who continues to provide reliable play well into his 30s. Wealth of experience and leadership." },
    { name: "Braxton Jones", pos: "OL", age: 26, prevTeam: "CHI", predictedAAV: 10000000, predictedYears: 3, predictedTotal: 30000000, ovr: 77, description: "Young tackle who developed into a solid starter for the Bears' OL. Physical tools and age profile to keep improving." },
    { name: "Asante Samuel Jr.", pos: "CB", age: 26, prevTeam: "PIT", predictedAAV: 10000000, predictedYears: 2, predictedTotal: 20000000, ovr: 77, description: "Talented corner who has battled injuries. Good tape in 2025 but likely lands a prove-it deal first." },
    { name: "Nakobe Dean", pos: "LB", age: 25, prevTeam: "PHI", predictedAAV: 10000000, predictedYears: 2, predictedTotal: 20000000, ovr: 78, description: "Athletic LB whose injuries remain a concern after missing time in each of three seasons. Three-down player when healthy." },
    { name: "Rashid Shaheed", pos: "WR", age: 27, prevTeam: "SEA", predictedAAV: 10000000, predictedYears: 3, predictedTotal: 30000000, ovr: 80, description: "Electric playmaker — only NFL player with both a punt return and kickoff return TD in 2025. Added another in playoffs." },
    { name: "David Njoku", pos: "TE", age: 30, prevTeam: "CLE", predictedAAV: 10000000, predictedYears: 2, predictedTotal: 20000000, ovr: 79, description: "After nine seasons in Cleveland, testing free agency for first time. 33 rec, 293 yds, 4 TDs in 2025." },
    { name: "Isaiah Likely", pos: "TE", age: 26, prevTeam: "BAL", predictedAAV: 10000000, predictedYears: 3, predictedTotal: 30000000, ovr: 79, description: "Athletic TE who showed big-play flashes in Baltimore's offense. At 26, his upside and versatility are intriguing." },
    { name: "Aaron Rodgers", pos: "QB", age: 42, prevTeam: "PIT", predictedAAV: 10000000, predictedYears: 1, predictedTotal: 10000000, ovr: 74, description: "Four-time MVP who spent 2025 with Steelers. Future uncertain as he weighs retirement, but arm and IQ remain sharp." },
    { name: "Wyatt Teller", pos: "OL", age: 32, prevTeam: "CLE", predictedAAV: 10000000, predictedYears: 2, predictedTotal: 20000000, ovr: 79, description: "Former Pro Bowl guard whose calf issues are a concern. When healthy, one of the most powerful run-blocking guards in NFL." },

    // === VALUE TIER ($7M-$8.9M AAV) ===
    { name: "Devin Bush", pos: "LB", age: 27, prevTeam: "CLE", predictedAAV: 9000000, predictedYears: 3, predictedTotal: 27000000, ovr: 78, description: "Revived career in Cleveland after disappointing Pittsburgh tenure. Former 1st-round pick effective in right system." },
    { name: "Quay Walker", pos: "LB", age: 26, prevTeam: "GB", predictedAAV: 9000000, predictedYears: 3, predictedTotal: 27000000, ovr: 77, description: "Former 1st-round pick with 57 starts, 469 tackles, 29 TFLs, 9.0 sacks. Reliable run stopper still developing in coverage." },
    { name: "Kwity Paye", pos: "EDGE", age: 27, prevTeam: "IND", predictedAAV: 9000000, predictedYears: 3, predictedTotal: 27000000, ovr: 76, description: "Former 1st-round pick with 170 career pressures, 28.5 sacks, 47 QB hits. Ranks 10th in Run Stop Win Rate." },
    { name: "Zion Johnson", pos: "OL", age: 26, prevTeam: "LAC", predictedAAV: 9000000, predictedYears: 3, predictedTotal: 27000000, ovr: 76, description: "Former 1st-round pick with 4 years starting experience. Fewest sacks (3) and pressures (26) of career in 2025." },
    { name: "Rob Havenstein", pos: "OL", age: 32, prevTeam: "LAR", predictedAAV: 9000000, predictedYears: 2, predictedTotal: 18000000, ovr: 77, description: "Injury-plagued 2025 (461 snaps), but posted 73.0+ PFF grades in five straight prior seasons." },
    { name: "Rasul Douglas", pos: "CB", age: 31, prevTeam: "MIA", predictedAAV: 9000000, predictedYears: 2, predictedTotal: 18000000, ovr: 78, description: "Bounced back with strong 2025, ranking 20th among CBs in PFF coverage grade (73.6). Experienced outside corner." },
    { name: "Bobby Wagner", pos: "LB", age: 36, prevTeam: "WAS", predictedAAV: 8500000, predictedYears: 1, predictedTotal: 8500000, ovr: 85, description: "Future Hall of Famer — only LB to earn 90.0+ PFF grades in run D, pass rush, and tackling in 2025. Still elite." },
    { name: "Kaden Elliss", pos: "LB", age: 29, prevTeam: "ATL", predictedAAV: 8000000, predictedYears: 2, predictedTotal: 16000000, ovr: 78, description: "Productive LB who emerged as solid starter in Atlanta. Three-down versatility with rush and coverage ability." },
    { name: "CJ Gardner-Johnson", pos: "S", age: 28, prevTeam: "CHI", predictedAAV: 8000000, predictedYears: 2, predictedTotal: 16000000, ovr: 77, description: "Ball-hawking safety with 6 INTs each in 2022 and 2024 during Super Bowl seasons. Inconsistent 2025 makes valuation tricky." },
    { name: "Cameron Jordan", pos: "EDGE", age: 36, prevTeam: "NO", predictedAAV: 8000000, predictedYears: 1, predictedTotal: 8000000, ovr: 80, description: "Bounced back with 10.5-sack season in 2025. Seven-time Pro Bowler and Saints legend, still an impact player." },
    { name: "Trevon Diggs", pos: "CB", age: 27, prevTeam: "DAL", predictedAAV: 8000000, predictedYears: 1, predictedTotal: 8000000, ovr: 73, description: "Former All-Pro who led NFL with 11 INTs in 2021 but plagued by injuries. Released by Packers after trade from Dallas." },
    { name: "Najee Harris", pos: "RB", age: 28, prevTeam: "LAC", predictedAAV: 8000000, predictedYears: 2, predictedTotal: 16000000, ovr: 77, description: "Working his way back from torn Achilles. Four productive seasons with Steelers will have to suffice for evaluation." },
    { name: "Chigoziem Okonkwo", pos: "TE", age: 26, prevTeam: "TEN", predictedAAV: 8000000, predictedYears: 3, predictedTotal: 24000000, ovr: 77, description: "Athletic TE with 56 rec, 560 yds, 2 TDs in 2025. Enters market at age where teams will pay for upside." },
    { name: "Reed Blankenship", pos: "S", age: 27, prevTeam: "PHI", predictedAAV: 8000000, predictedYears: 3, predictedTotal: 24000000, ovr: 79, description: "Three-year starter and key piece on Eagles' 2024 Super Bowl championship team. 7 INTs in 2023-24." },
    { name: "Kyle Dugger", pos: "S", age: 30, prevTeam: "PIT", predictedAAV: 8000000, predictedYears: 2, predictedTotal: 16000000, ovr: 78, description: "Former 2nd-round pick traded from Patriots to Steelers. Voided last 2 years of $58M deal. Physical box safety." },
    { name: "Matt Milano", pos: "LB", age: 31, prevTeam: "BUF", predictedAAV: 8000000, predictedYears: 2, predictedTotal: 16000000, ovr: 80, description: "When healthy, one of the best all-around LBs in the NFL. Injuries limited availability but talent is undeniable." },
    { name: "Christian Kirk", pos: "WR", age: 30, prevTeam: "HOU", predictedAAV: 8000000, predictedYears: 2, predictedTotal: 16000000, ovr: 76, description: "Missed 9 games in 2024. Only 28 rec in 2025 regular season. Massive playoff game: 8 rec, 144 yds, 1 TD." },
    { name: "Keenan Allen", pos: "WR", age: 34, prevTeam: "CHI", predictedAAV: 8000000, predictedYears: 1, predictedTotal: 8000000, ovr: 76, description: "Six-time Pro Bowler with 81 rec, 777 yds, 4 TDs in 2025. Veteran route-runner who still produces at a high level." },
    { name: "Coby Bryant", pos: "CB", age: 26, prevTeam: "SEA", predictedAAV: 8000000, predictedYears: 3, predictedTotal: 24000000, ovr: 77, description: "Versatile DB who can play both safety and cornerback. Key piece of Seattle's secondary entering FA at prime age." },
    { name: "Nahshon Wright", pos: "CB", age: 27, prevTeam: "CHI", predictedAAV: 8000000, predictedYears: 3, predictedTotal: 24000000, ovr: 77, description: "Career-best 5 INTs in 2025 including a pick-six. Physical corner at 6-4 with rare length and improved instincts." },
    { name: "Khalil Mack", pos: "EDGE", age: 35, prevTeam: "LAC", predictedAAV: 8000000, predictedYears: 1, predictedTotal: 8000000, ovr: 80, description: "Future Hall of Famer good for ~50 QB pressures and 8 sacks per season even at 35. Reportedly considering retirement." },

    // === DEPTH/BARGAIN TIER ($4M-$6.9M AAV) ===
    { name: "Dalton Risner", pos: "OL", age: 30, prevTeam: "CIN", predictedAAV: 7000000, predictedYears: 2, predictedTotal: 14000000, ovr: 76, description: "Former Pro Bowl guard with physical presence in the run game. Consistent interior OL." },
    { name: "Jalen Thompson", pos: "S", age: 28, prevTeam: "ARI", predictedAAV: 7500000, predictedYears: 3, predictedTotal: 22500000, ovr: 78, description: "Reliable safety and steady presence in Arizona's secondary. Versatile — plays both deep and in the box." },
    { name: "Jabrill Peppers", pos: "S", age: 31, prevTeam: "PIT", predictedAAV: 7000000, predictedYears: 2, predictedTotal: 14000000, ovr: 77, description: "Versatile safety with experience in the box and in coverage. Provides veteran leadership and solid all-around play." },
    { name: "Rachaad White", pos: "RB", age: 27, prevTeam: "TB", predictedAAV: 7000000, predictedYears: 2, predictedTotal: 14000000, ovr: 76, description: "Workhorse back who handled heavy workload for Bucs. Dual-threat as runner and receiver." },
    { name: "Kevin Byard", pos: "S", age: 33, prevTeam: "CHI", predictedAAV: 7000000, predictedYears: 1, predictedTotal: 7000000, ovr: 77, description: "Former All-Pro safety and ball-hawking force. Brings experience and leadership to any secondary." },
    { name: "Tyler Allgeier", pos: "RB", age: 25, prevTeam: "ATL", predictedAAV: 7000000, predictedYears: 3, predictedTotal: 21000000, ovr: 77, description: "Reliable and physical runner who has been productive in Falcons' backfield. Young enough for multi-year deal." },
    { name: "Javonte Williams", pos: "RB", age: 26, prevTeam: "DAL", predictedAAV: 7000000, predictedYears: 2, predictedTotal: 14000000, ovr: 76, description: "Never fully recaptured pre-injury form. Flashed in 2025 with Cowboys the ability that made him a 2nd-round pick." },
    { name: "Isiah Pacheco", pos: "RB", age: 26, prevTeam: "KC", predictedAAV: 7000000, predictedYears: 2, predictedTotal: 14000000, ovr: 76, description: "Never fully recovered from 2024 leg fracture, averaging 4.0 YPC in last two seasons vs 4.7 prior." },
    { name: "DaQuan Jones", pos: "DL", age: 34, prevTeam: "BUF", predictedAAV: 7000000, predictedYears: 2, predictedTotal: 14000000, ovr: 77, description: "Veteran run-stuffing DT with reliable interior presence. Stability and experience along the defensive front." },
    { name: "David Onyemata", pos: "DL", age: 33, prevTeam: "ATL", predictedAAV: 7000000, predictedYears: 2, predictedTotal: 14000000, ovr: 77, description: "Solid interior DL, consistent contributor in Atlanta. Pass-rush ability from interior and stout vs the run." },
    { name: "Alex Anzalone", pos: "LB", age: 31, prevTeam: "DET", predictedAAV: 7000000, predictedYears: 2, predictedTotal: 14000000, ovr: 77, description: "Veteran LB, leader and starter in Detroit's defense. Experience and reliability in the middle." },
    { name: "Teven Jenkins", pos: "OL", age: 27, prevTeam: "CLE", predictedAAV: 7000000, predictedYears: 2, predictedTotal: 14000000, ovr: 75, description: "Former 2nd-round pick who played well in December after signing as Cleveland backup. Starter talent when healthy." },
    { name: "Mike Hilton", pos: "CB", age: 32, prevTeam: "IND", predictedAAV: 7000000, predictedYears: 2, predictedTotal: 14000000, ovr: 78, description: "Reliable slot CB and consistent performer throughout career. Physicality and blitzing ability from the nickel." },
    { name: "Germaine Pratt", pos: "LB", age: 29, prevTeam: "IND", predictedAAV: 7000000, predictedYears: 2, predictedTotal: 14000000, ovr: 76, description: "Steady LB and reliable starter for the Colts. Run-stopping ability and experience as a three-down player." },
    { name: "Roger McCreary", pos: "CB", age: 27, prevTeam: "LAR", predictedAAV: 7000000, predictedYears: 3, predictedTotal: 21000000, ovr: 76, description: "Slot specialist acquired by Rams at trade deadline. Young corner with starting experience in various schemes." },
    { name: "Connor McGovern", pos: "OL", age: 30, prevTeam: "BUF", predictedAAV: 7000000, predictedYears: 2, predictedTotal: 14000000, ovr: 76, description: "Reliable center who anchored Bills' OL. Versatile with ability to play multiple interior positions." },
    { name: "Cobie Durant", pos: "CB", age: 28, prevTeam: "LAR", predictedAAV: 7000000, predictedYears: 2, predictedTotal: 14000000, ovr: 76, description: "Decent 2025 after a down 2024 campaign. Versatile corner who can play outside and in the slot." },
    { name: "J.K. Dobbins", pos: "RB", age: 27, prevTeam: "DEN", predictedAAV: 6500000, predictedYears: 2, predictedTotal: 13000000, ovr: 76, description: "Explosive runner who has battled injuries throughout career. Burst and vision make him dynamic when healthy." },
    { name: "Chidobe Awuzie", pos: "CB", age: 30, prevTeam: "BAL", predictedAAV: 6500000, predictedYears: 2, predictedTotal: 13000000, ovr: 76, description: "Experienced cornerback who spent 2025 with Ravens. Solid starter with Cowboys, Bengals, and Baltimore." },
    { name: "Joshua Williams", pos: "CB", age: 26, prevTeam: "KC", predictedAAV: 6000000, predictedYears: 3, predictedTotal: 18000000, ovr: 75, description: "Physical CB who developed in KC's system. Brings length and press-man coverage ability." },
    { name: "Demario Davis", pos: "LB", age: 37, prevTeam: "NO", predictedAAV: 6000000, predictedYears: 1, predictedTotal: 6000000, ovr: 80, description: "Ageless wonder performing at high level in late 30s. Saints captain and one of the most respected leaders in NFL." },
    { name: "Harrison Smith", pos: "S", age: 37, prevTeam: "MIN", predictedAAV: 6000000, predictedYears: 1, predictedTotal: 6000000, ovr: 78, description: "Six-time Pro Bowler and Vikings legend. One of the best safeties of his generation, nearing end of career." },
    { name: "Quincy Williams", pos: "LB", age: 29, prevTeam: "NYJ", predictedAAV: 6000000, predictedYears: 2, predictedTotal: 12000000, ovr: 75, description: "Athletic LB and key Jets defense contributor. Brings speed and physicality as run defender and blitzer." },
    { name: "Sebastian Joseph-Day", pos: "DL", age: 30, prevTeam: "TEN", predictedAAV: 6000000, predictedYears: 2, predictedTotal: 12000000, ovr: 75, description: "Space-eating nose tackle who excels at occupying blockers and stopping the run. Veteran interior anchor." },
    { name: "Eddy Pineiro", pos: "K", age: 31, prevTeam: "CAR", predictedAAV: 5500000, predictedYears: 4, predictedTotal: 22000000, ovr: 88, description: "Led NFL in FG percentage in 2025 (28/29, 96.6%). Sole miss from 64 yards. Entering FA at perfect time." },
    { name: "Brian Robinson", pos: "RB", age: 26, prevTeam: "SF", predictedAAV: 5500000, predictedYears: 2, predictedTotal: 11000000, ovr: 76, description: "Physical downhill runner who spent 2025 with 49ers. Tough between-the-tackles style and short-yardage effectiveness." },
    { name: "Dante Fowler Jr.", pos: "EDGE", age: 32, prevTeam: "DAL", predictedAAV: 5000000, predictedYears: 1, predictedTotal: 5000000, ovr: 73, description: "Journeyman pass rusher who has played for multiple teams. Rotational pass-rush depth and veteran presence." },
    { name: "Nick Chubb", pos: "RB", age: 30, prevTeam: "HOU", predictedAAV: 4000000, predictedYears: 1, predictedTotal: 4000000, ovr: 73, description: "Once elite runner, outplayed by backfield counterparts in 2025 after devastating knee injury. Lukewarm FA reception." },
    { name: "Kenneth Gainwell", pos: "RB", age: 26, prevTeam: "PIT", predictedAAV: 4000000, predictedYears: 2, predictedTotal: 8000000, ovr: 73, description: "Versatile 3rd-down back who excels as a receiver. Value as change-of-pace option and passing-game weapon." },
    { name: "Jordan Stout", pos: "P", age: 26, prevTeam: "PIT", predictedAAV: 4000000, predictedYears: 4, predictedTotal: 16000000, ovr: 85, description: "First-team All-Pro punter in 2025 with 44.9 net yards/punt (2nd in NFL). Best at his position entering FA at peak age." },
];


// ============================================================
// 2026 NFL DRAFT ORDER — ALL 32 TEAMS
// Approximate order based on 2025 final standings
// Used for draft simulation ticker display
// ============================================================
const DRAFT_ORDER_TEAMS = [
    { pick: 1, abbr: "CLE", name: "Cleveland Browns" },
    { pick: 2, abbr: "TEN", name: "Tennessee Titans" },
    { pick: 3, abbr: "JAX", name: "Jacksonville Jaguars" },
    { pick: 4, abbr: "LV",  name: "Las Vegas Raiders" },
    { pick: 5, abbr: "NYG", name: "New York Giants" },
    { pick: 6, abbr: "CAR", name: "Carolina Panthers" },
    { pick: 7, abbr: "NE",  name: "New England Patriots" },
    { pick: 8, abbr: "NYJ", name: "New York Jets" },
    { pick: 9, abbr: "CIN", name: "Cincinnati Bengals" },
    { pick: 10, abbr: "NO",  name: "New Orleans Saints" },
    { pick: 11, abbr: "CHI", name: "Chicago Bears" },
    { pick: 12, abbr: "SF",  name: "San Francisco 49ers" },
    { pick: 13, abbr: "DAL", name: "Dallas Cowboys" },
    { pick: 14, abbr: "MIA", name: "Miami Dolphins" },
    { pick: 15, abbr: "IND", name: "Indianapolis Colts" },
    { pick: 16, abbr: "ARI", name: "Arizona Cardinals" },
    { pick: 17, abbr: "ATL", name: "Atlanta Falcons" },
    { pick: 18, abbr: "SEA", name: "Seattle Seahawks" },
    { pick: 19, abbr: "LAC", name: "Los Angeles Chargers" },
    { pick: 20, abbr: "PIT", name: "Pittsburgh Steelers" },
    { pick: 21, abbr: "TB",  name: "Tampa Bay Buccaneers" },
    { pick: 22, abbr: "DEN", name: "Denver Broncos" },
    { pick: 23, abbr: "HOU", name: "Houston Texans" },
    { pick: 24, abbr: "LAR", name: "Los Angeles Rams" },
    { pick: 25, abbr: "GB",  name: "Green Bay Packers" },
    { pick: 26, abbr: "MIN", name: "Minnesota Vikings" },
    { pick: 27, abbr: "WAS", name: "Washington Commanders" },
    { pick: 28, abbr: "BAL", name: "Baltimore Ravens" },
    { pick: 29, abbr: "BUF", name: "Buffalo Bills" },
    { pick: 30, abbr: "PHI", name: "Philadelphia Eagles" },
    { pick: 31, abbr: "DET", name: "Detroit Lions" },
    { pick: 32, abbr: "KC",  name: "Kansas City Chiefs" },
];

// ============================================================
// 2026 NFL DRAFT — NY GIANTS PICKS
// Giants finished 2025 season 4-13, picking #5 overall.
// Had #1 pick entering Week 17 but back-to-back wins dropped them to #5.
// NO 3rd round pick (traded to HOU for Jaxson Dart move-up)
// NO 7th round pick (traded to DAL with Jordan Phillips for 6th rounder)
// Extra 6th rounders acquired: #190 from MIA (Waller trade), #191 from DAL
// No compensatory picks (Ojulari loss offset by Winston signing)
// ============================================================

const GIANTS_DRAFT_PICKS = [
    { round: 1, pick: 5, overall: 5 },
    { round: 2, pick: 5, overall: 37 },
    // NO 3rd round pick (traded to HOU for Jaxson Dart move-up)
    { round: 4, pick: 5, overall: 105 },
    { round: 5, pick: 5, overall: 143 },
    { round: 6, pick: 5, overall: 184 },
    { round: 6, pick: 11, overall: 190, acquired: "via MIA (Waller trade)" },
    { round: 6, pick: 12, overall: 191, acquired: "via DAL (Jordan Phillips trade)" },
    // NO 7th round pick (traded to DAL with Jordan Phillips)
];

const DRAFT_PROSPECTS = [
    // ============================================================
    // 2026 NFL DRAFT PROSPECTS — REAL PLAYERS
    // Sources: ESPN (Kiper, Yates, Miller), PFF, Drafttek, NFL.com
    // The 2025 draft already happened (Carter #3, Dart #25, etc.)
    // These are the REAL 2026 draft class prospects
    // Updated: February 2026
    // ============================================================

    // === ROUND 1 (15 prospects) ===
    { name: "Fernando Mendoza", pos: "QB", college: "Indiana", age: 22, ovr: 85, projRound: 1, description: "Consensus #1 pick. Heisman winner with outstanding pocket poise and expert-level touch. Led Indiana to a national title.", rookieContract: { years: 4, total: 42000000, aav: 10500000, signingBonus: 24000000 } },
    { name: "Caleb Downs", pos: "S", college: "Ohio State", age: 21, ovr: 84, projRound: 1, description: "Jim Thorpe Award winner. Elite open-field tackler with rare versatility — can play slot, boundary CB, or even linebacker. Best overall defender in the class.", rookieContract: { years: 4, total: 38000000, aav: 9500000, signingBonus: 22000000 } },
    { name: "Arvell Reese", pos: "LB", college: "Ohio State", age: 22, ovr: 84, projRound: 1, description: "Complete football player with natural instincts and explosive pass-rush ability. Compared to Micah Parsons for his speed-to-power conversion.", rookieContract: { years: 4, total: 36000000, aav: 9000000, signingBonus: 20000000 } },
    { name: "David Bailey", pos: "EDGE", college: "Texas Tech", age: 22, ovr: 83, projRound: 1, description: "Led the nation with 14.5 sacks and a 20.2% pressure rate in 2025. Explosive first step and effective bull rush, though needs more pass-rush diversity.", rookieContract: { years: 4, total: 34000000, aav: 8500000, signingBonus: 19000000 } },
    { name: "Carnell Tate", pos: "WR", college: "Ohio State", age: 21, ovr: 83, projRound: 1, description: "Most pro-ready receiver in the class. Precise routes, outstanding body control, and 17.2 yards per catch. Extends OSU's streak of first-round WRs.", rookieContract: { years: 4, total: 32000000, aav: 8000000, signingBonus: 18000000 } },
    { name: "Jeremiyah Love", pos: "RB", college: "Notre Dame", age: 21, ovr: 83, projRound: 1, description: "Compared to Reggie Bush. Three-down back with exceptional vision, breakaway speed, and consistent carry ability. Potential top-10 pick.", rookieContract: { years: 4, total: 30000000, aav: 7500000, signingBonus: 17000000 } },
    { name: "Francis Mauigoa", pos: "OL", college: "Miami", age: 22, ovr: 82, projRound: 1, description: "Rare blend of fluidity and power at 6-6, 315 lbs. Elite pass-protection skills with 85.9 PFF pass-blocking grade. True mauler in the run game.", rookieContract: { years: 4, total: 28000000, aav: 7000000, signingBonus: 16000000 } },
    { name: "Rueben Bain Jr.", pos: "EDGE", college: "Miami", age: 21, ovr: 82, projRound: 1, description: "Strong, dense edge player with powerful hands and a dominant rip move. 71 pressures and 9.5 sacks. Versatile enough to play 3-4 DE or 4-3 OLB.", rookieContract: { years: 4, total: 27000000, aav: 6750000, signingBonus: 15000000 } },
    { name: "Jordyn Tyson", pos: "WR", college: "Arizona State", age: 22, ovr: 82, projRound: 1, description: "Essentially uncoverable in the red zone. Wins 50-50 balls, outmuscles defensive backs, and plays stronger than his listed weight. Inside-out versatility.", rookieContract: { years: 4, total: 26000000, aav: 6500000, signingBonus: 14500000 } },
    { name: "Spencer Fano", pos: "OL", college: "Utah", age: 22, ovr: 82, projRound: 1, description: "Technically sound OT with best run-blocking grade in FBS (93.6 PFF). Zero sacks allowed over 12 starts. Can play left or right tackle.", rookieContract: { years: 4, total: 25000000, aav: 6250000, signingBonus: 14000000 } },
    { name: "Sonny Styles", pos: "LB", college: "Ohio State", age: 22, ovr: 81, projRound: 1, description: "Former safety turned linebacker with elite range and closing speed at 6-4, 235 lbs. Fred Warner-like profile with rare athleticism for the position.", rookieContract: { years: 4, total: 24000000, aav: 6000000, signingBonus: 13500000 } },
    { name: "Makai Lemon", pos: "WR", college: "USC", age: 21, ovr: 81, projRound: 1, description: "Biletnikoff Award winner with precise route running and fierce after-the-catch ability. Warrior mentality despite 5-11 frame.", rookieContract: { years: 4, total: 23000000, aav: 5750000, signingBonus: 13000000 } },
    { name: "Jermod McCoy", pos: "CB", college: "Tennessee", age: 22, ovr: 80, projRound: 1, description: "Elite ball-hawking corner with excellent instincts. Recovering from ACL injury suffered in 2025 but talent is top-10 caliber when healthy.", rookieContract: { years: 4, total: 22000000, aav: 5500000, signingBonus: 12000000 } },
    { name: "Kenyon Sadiq", pos: "TE", college: "Oregon", age: 22, ovr: 80, projRound: 1, description: "Best tight end in the class by a wide margin. Explosive and quick with mismatching ability at 6-3, 245 lbs. 51 catches, 8 TDs in 2025.", rookieContract: { years: 4, total: 21000000, aav: 5250000, signingBonus: 11500000 } },
    { name: "Mansoor Delane", pos: "CB", college: "LSU", age: 22, ovr: 80, projRound: 1, description: "Coverage savvy corner with 27 career pass breakups. Excellent instincts and fluid hips in man or zone coverage.", rookieContract: { years: 4, total: 20000000, aav: 5000000, signingBonus: 11000000 } },

    // === ROUND 2 (10 prospects) ===
    { name: "Olaivavega Ioane", pos: "OL", college: "Penn State", age: 23, ovr: 79, projRound: 2, description: "Dominant interior lineman at 6-3, 348 lbs. Drives defenders off the ball and sustains blocks. Only two sacks allowed over 32 career starts.", rookieContract: { years: 4, total: 12000000, aav: 3000000, signingBonus: 4500000 } },
    { name: "Keldric Faulk", pos: "DL", college: "Auburn", age: 22, ovr: 78, projRound: 2, description: "Versatile defensive lineman who can play 5-technique or kick inside on passing downs. Disruptive with length and motor at 6-5, 288 lbs.", rookieContract: { years: 4, total: 11500000, aav: 2875000, signingBonus: 4200000 } },
    { name: "Peter Woods", pos: "DL", college: "Clemson", age: 22, ovr: 78, projRound: 2, description: "Powerful interior defender at 6-3, 315 lbs. Collapses the pocket from the 3-technique position. Breakout 2025 season.", rookieContract: { years: 4, total: 11000000, aav: 2750000, signingBonus: 4000000 } },
    { name: "Denzel Boston", pos: "WR", college: "Washington", age: 22, ovr: 78, projRound: 2, description: "Physical receiver who routes with authority. 'Velcro-esque hands' for difficult catches. Strong at the catch point at 6-3, 209 lbs.", rookieContract: { years: 4, total: 10500000, aav: 2625000, signingBonus: 3800000 } },
    { name: "Avieon Terrell", pos: "CB", college: "Clemson", age: 22, ovr: 78, projRound: 2, description: "Quick-twitch nickel corner with shutdown potential. Fluid in coverage and makes plays on the ball at 5-11, 180 lbs.", rookieContract: { years: 4, total: 10000000, aav: 2500000, signingBonus: 3600000 } },
    { name: "Kayden McDonald", pos: "DL", college: "Ohio State", age: 22, ovr: 77, projRound: 2, description: "Force on the interior with a breakout 2025 season — 9.5 TFLs. Powerful run defender at 6-2, 326 lbs who collapses the A-gap.", rookieContract: { years: 4, total: 9500000, aav: 2375000, signingBonus: 3400000 } },
    { name: "Cashius Howell", pos: "EDGE", college: "Texas A&M", age: 22, ovr: 77, projRound: 2, description: "Long, athletic edge rusher at 6-4, 245 lbs with pass-rush upside. Good speed-to-power conversion and improving hand repertoire.", rookieContract: { years: 4, total: 9200000, aav: 2300000, signingBonus: 3200000 } },
    { name: "Ty Simpson", pos: "QB", college: "Alabama", age: 24, ovr: 77, projRound: 2, description: "First-year starter who threw for 3,500+ yards and 28 TDs. Poise and pocket navigation scream NFL starter, but limited experience (15 starts) is a concern.", rookieContract: { years: 4, total: 9000000, aav: 2250000, signingBonus: 3000000 } },
    { name: "Kadyn Proctor", pos: "OL", college: "Alabama", age: 22, ovr: 77, projRound: 2, description: "Massive offensive tackle at 6-6, 369 lbs with raw power and mauling ability. Former five-star recruit with starter upside if he refines technique.", rookieContract: { years: 4, total: 8800000, aav: 2200000, signingBonus: 2900000 } },
    { name: "C.J. Allen", pos: "LB", college: "Georgia", age: 22, ovr: 77, projRound: 2, description: "Explosive off-ball linebacker at 6-1, 235 lbs with sideline-to-sideline speed. Three-down defender with coverage ability.", rookieContract: { years: 4, total: 8500000, aav: 2125000, signingBonus: 2800000 } },

    // === ROUND 3 (8 prospects) ===
    { name: "Colton Hood", pos: "CB", college: "Tennessee", age: 23, ovr: 76, projRound: 3, description: "Physical corner at 5-11, 195 lbs with competitive toughness. Strong in press coverage and a reliable tackler in run support.", rookieContract: { years: 4, total: 7000000, aav: 1750000, signingBonus: 2200000 } },
    { name: "Christen Miller", pos: "DL", college: "Georgia", age: 23, ovr: 76, projRound: 3, description: "Powerful interior defender at 6-4, 305 lbs. SEC-tested nose tackle with penetration ability and consistent effort against the run.", rookieContract: { years: 4, total: 6800000, aav: 1700000, signingBonus: 2100000 } },
    { name: "Emmanuel McNeil-Warren", pos: "S", college: "Toledo", age: 23, ovr: 75, projRound: 3, description: "Rangy safety at 6-2, 202 lbs with ball-hawking instincts. Reads routes well and has the speed and wrap-up technique to take down ball carriers.", rookieContract: { years: 4, total: 6500000, aav: 1625000, signingBonus: 2000000 } },
    { name: "Dillon Thieneman", pos: "S", college: "Oregon", age: 22, ovr: 75, projRound: 3, description: "Instinctive safety at 6-0, 207 lbs who excels in zone coverage. Excellent anticipation and consistent open-field tackler.", rookieContract: { years: 4, total: 6300000, aav: 1575000, signingBonus: 1900000 } },
    { name: "T.J. Parker", pos: "EDGE", college: "Clemson", age: 22, ovr: 75, projRound: 3, description: "Powerful edge setter at 6-3, 265 lbs with versatility to rush from either side. Physical in the run game with developing pass-rush moves.", rookieContract: { years: 4, total: 6100000, aav: 1525000, signingBonus: 1800000 } },
    { name: "Kevin Concepcion", pos: "WR", college: "Texas A&M", age: 22, ovr: 75, projRound: 3, description: "Dynamic playmaker at 5-11, 187 lbs with YAC ability. Quick in and out of breaks with strong hands for his size. Dangerous in the slot.", rookieContract: { years: 4, total: 5900000, aav: 1475000, signingBonus: 1700000 } },
    { name: "Monroe Freeling", pos: "OL", college: "Georgia", age: 22, ovr: 74, projRound: 3, description: "Athletic offensive tackle at 6-6, 315 lbs with SEC pedigree. Long arms and quick feet in pass protection. Potential starter at either tackle spot.", rookieContract: { years: 4, total: 5700000, aav: 1425000, signingBonus: 1600000 } },
    { name: "Caleb Banks", pos: "DL", college: "Florida", age: 22, ovr: 74, projRound: 3, description: "Massive interior presence at 6-6, 325 lbs with surprising quickness for his size. Daniel Jeremiah has him ranked 39th overall. Space-eater who can rush the passer.", rookieContract: { years: 4, total: 5500000, aav: 1375000, signingBonus: 1500000 } },

    // === ROUND 4 (6 prospects) ===
    { name: "Garrett Nussmeier", pos: "QB", college: "LSU", age: 23, ovr: 73, projRound: 4, description: "Strong-armed passer with experience in an NFL-style system. Threw for solid numbers at LSU but inconsistency limits his ceiling. Day 2/3 upside.", rookieContract: { years: 4, total: 4500000, aav: 1125000, signingBonus: 800000 } },
    { name: "Anthony Hill Jr.", pos: "LB", college: "Texas", age: 22, ovr: 72, projRound: 4, description: "Physical inside linebacker at 6-3, 235 lbs. Downhill run defender with improving coverage skills. Senior Bowl standout.", rookieContract: { years: 4, total: 4300000, aav: 1075000, signingBonus: 750000 } },
    { name: "Eli Stowers", pos: "TE", college: "Vanderbilt", age: 23, ovr: 72, projRound: 4, description: "Athletic tight end at 6-4, 235 lbs who emerged as Vanderbilt's top weapon. Good hands and ability to stretch the seam. Reliable blocker.", rookieContract: { years: 4, total: 4200000, aav: 1050000, signingBonus: 720000 } },
    { name: "Akheem Mesidor", pos: "EDGE", college: "Miami", age: 23, ovr: 71, projRound: 4, description: "Versatile defensive end at 6-2, 280 lbs who can play the 5-technique. Strong against the run with an improving pass-rush toolkit.", rookieContract: { years: 4, total: 4100000, aav: 1025000, signingBonus: 700000 } },
    { name: "Max Iheanachor", pos: "OL", college: "Arizona State", age: 23, ovr: 71, projRound: 4, description: "Massive tackle at 6-5, 325 lbs with a dominant run-blocking style. Senior Bowl riser who could climb into the top 100.", rookieContract: { years: 4, total: 4000000, aav: 1000000, signingBonus: 680000 } },
    { name: "D'Angelo Ponds", pos: "CB", college: "Indiana", age: 22, ovr: 70, projRound: 4, description: "Quick and agile nickel corner at 5-9, 170 lbs. National championship contributor with sticky coverage and excellent ball skills.", rookieContract: { years: 4, total: 3950000, aav: 988000, signingBonus: 660000 } },

    // === ROUND 5 (4 prospects) ===
    { name: "Jonah Coleman", pos: "RB", college: "Washington", age: 23, ovr: 70, projRound: 5, description: "Compact, powerful runner at 5-9, 229 lbs. North-south style with surprising elusiveness. Productive college career as a transfer.", rookieContract: { years: 4, total: 3900000, aav: 975000, signingBonus: 350000 } },
    { name: "Jake Golday", pos: "LB", college: "Cincinnati", age: 23, ovr: 70, projRound: 5, description: "High-motor linebacker at 6-3, 240 lbs with pass-rush upside from the outside. Versatile enough to play OLB or stand-up rush end.", rookieContract: { years: 4, total: 3850000, aav: 963000, signingBonus: 330000 } },
    { name: "Connor Lew", pos: "OL", college: "Auburn", age: 23, ovr: 69, projRound: 5, description: "Smart, technically sound center at 6-3, 302 lbs. SEC starter with leadership on the offensive line and solid snapping consistency.", rookieContract: { years: 4, total: 3800000, aav: 950000, signingBonus: 320000 } },
    { name: "Davison Igbinosun", pos: "CB", college: "Ohio State", age: 23, ovr: 69, projRound: 5, description: "Long corner at 6-2, 193 lbs with excellent recovery speed. Ohio State pedigree and ball-production potential in a zone-heavy scheme.", rookieContract: { years: 4, total: 3750000, aav: 938000, signingBonus: 310000 } },

    // === ROUND 6 (4 prospects) ===
    { name: "Nadame Tucker", pos: "EDGE", college: "Western Michigan", age: 26, ovr: 69, projRound: 6, description: "Senior Bowl riser with 14 sacks and a 93.3 PFF pass-rush grade (2nd in the class). Small-school gem who will turn 26 before his rookie year.", rookieContract: { years: 4, total: 3950000, aav: 988000, signingBonus: 200000 } },
    { name: "Jadarian Price", pos: "RB", college: "Notre Dame", age: 23, ovr: 68, projRound: 6, description: "Complementary back at 5-11, 210 lbs. Quick-cutting runner with good hands out of the backfield. Reliable third-down option.", rookieContract: { years: 4, total: 3920000, aav: 980000, signingBonus: 180000 } },
    { name: "Trey Zuhn III", pos: "OL", college: "Texas A&M", age: 24, ovr: 68, projRound: 6, description: "Four-year SEC starter with the best pass-blocking grade among all OTs (96.8 PFF). Measured 6-6, 309 lbs with experience at center. Under-the-radar gem.", rookieContract: { years: 4, total: 3900000, aav: 975000, signingBonus: 170000 } },
    { name: "Deontae Lawson", pos: "LB", college: "Alabama", age: 23, ovr: 68, projRound: 6, description: "Physical inside linebacker at 6-2, 239 lbs with run-stuffing ability. SEC experience and instinctive downhill play. Special teams contributor.", rookieContract: { years: 4, total: 3880000, aav: 970000, signingBonus: 160000 } },

    // === ROUND 7 (4 prospects) ===
    { name: "Dominic Zvada", pos: "K", college: "Michigan", age: 24, ovr: 68, projRound: 7, description: "Textbook kicking technique from Big Ten championship culture. Consistent and reliable with NFL-level leg strength and accuracy.", rookieContract: { years: 4, total: 3860000, aav: 965000, signingBonus: 100000 } },
    { name: "Mike Washington Jr.", pos: "RB", college: "Arkansas", age: 23, ovr: 67, projRound: 7, description: "Senior Bowl standout at 6-0, 228 lbs. Blend of size and top-end speed with natural hands out of the backfield. Physical finisher.", rookieContract: { years: 4, total: 3850000, aav: 963000, signingBonus: 90000 } },
    { name: "Oscar Delp", pos: "TE", college: "Georgia", age: 22, ovr: 67, projRound: 7, description: "Athletic tight end at 6-5, 245 lbs with SEC experience. Receiving upside and improving as an in-line blocker. Developmental prospect with starter ceiling.", rookieContract: { years: 4, total: 3840000, aav: 960000, signingBonus: 85000 } },
    { name: "Brett Thorson", pos: "P", college: "Georgia", age: 26, ovr: 67, projRound: 7, description: "Elite leg strength averaging 47.6 yards per punt with 22 kicks pinned inside the 20. Australian punter with rare power and precision.", rookieContract: { years: 4, total: 3830000, aav: 958000, signingBonus: 80000 } },
];

// ============================================================
// KEY PLAYERS WITH EXPIRING CONTRACTS (after 2026 season)
// These players will be UFAs if not re-signed
// ============================================================
// ============================================================
// TRADE VALUES — Players who can be traded for draft picks
// Based on real 2026 market analysis (PFF, ESPN, Spotrac, BR)
// Comparable trades: Burns (2nd+5th), Pickens (3rd), Phillips (3rd),
//   Reddick (cond. 3rd), Q. Williams (1st+2nd+player), Logan Wilson (7th)
// Players NOT here are untradeable (dead cap too high or core pieces)
// ============================================================
// Trade dead cap = remaining prorated signing bonus only (base salary transfers)
// This differs from cut dead cap which includes guaranteed base salary
// Source: Spotrac, Over The Cap, NFL CBA rules
const TRADE_VALUES = {
    "Kayvon Thibodeaux": {
        returns: [{ round: 3, pick: 80, overall: 80 }],
        tradeDeadCap: 0, // 5th-yr option is all guaranteed base salary, no signing bonus — transfers entirely
        reason: "25yo EDGE on expiring 5th-yr option. Burns & Carter make him expendable. Comp: Phillips (3rd), Reddick (cond. 3rd).",
        tradePartner: "BAL",
    },
    "Dexter Lawrence": {
        returns: [{ round: 2, pick: 55, overall: 55 }, { round: 5, pick: 160, overall: 160 }],
        tradeDeadCap: 8447060, // $4,223,530/yr proration × 2 years remaining accelerates
        reason: "All-Pro DT but down 2025 (0.5 sacks, elbow). Front office sources say '2nd + mid-rounder'. Comp: Q. Williams (1st+2nd+player).",
        tradePartner: "CHI",
    },
    "Bobby Okereke": {
        returns: [{ round: 5, pick: 155, overall: 155 }],
        tradeDeadCap: 5463333, // Final year — signing bonus proration only. Same as cut dead cap (base not guaranteed).
        reason: "Struggling in Bowen's system, 30yo on final year. LB market is weak. Comp: Logan Wilson (7th). $3M roster bonus looms.",
        tradePartner: "SEA",
    },
    "Deonte Banks": {
        returns: [{ round: 5, pick: 165, overall: 165 }],
        tradeDeadCap: 1719000, // Signing bonus proration only. Guaranteed base ($2.6M) transfers to new team.
        reason: "Worst PFF grade among CBs (43.8) over 3 seasons. Expiring deal — teams could just wait. Change-of-scenery candidate.",
        tradePartner: "LV",
    },
    "Jevon Holland": {
        returns: [{ round: 4, pick: 120, overall: 120 }],
        tradeDeadCap: 4000000, // Signing bonus proration only. Restructure-inflated guaranteed base ($12.9M) transfers.
        reason: "Underperformed $45.3M deal in Year 1. Still 26 with upside. Safety market is thin. Selling low but recouping a pick.",
        tradePartner: "MIN",
    },
    "Jon Runyan Jr.": {
        returns: [{ round: 6, pick: 195, overall: 195 }],
        tradeDeadCap: 2500000, // Final year — signing bonus proration only. Same as cut dead cap (base not guaranteed).
        reason: "Expensive guard ($11.75M) on final year. Underperformed contract. More likely cut but guard-needy team could bite.",
        tradePartner: "TEN",
    },
    "Devin Singletary": {
        returns: [{ round: 7, pick: 235, overall: 235 }],
        tradeDeadCap: 1250000, // Final year — signing bonus proration only. Same as cut dead cap (base not guaranteed).
        reason: "29yo RB on final year. RB trade value is historically awful. Comp: B. Robinson (cond. 6th), Bigsby (5th+6th).",
        tradePartner: "TB",
    },
};

const EXPIRING_CONTRACTS_2026 = [
    "Jameis Winston",          // QB - final year of 2yr deal, UFA
    "Devin Singletary",        // RB - final year of 3yr/$16.5M deal
    "Eric Gray",               // RB - final year of rookie deal
    "Jalin Hyatt",             // WR - final year of rookie deal
    "Jon Runyan Jr.",          // OL - final year of 3yr/$30M deal
    "James Hudson",            // OL - final year of 2yr/$12M deal
    "John Michael Schmitz",    // OL - final year of rookie deal (starting C)
    "Roy Robertson-Harris",    // DL - final year of 2yr/$9M deal
    "Kayvon Thibodeaux",      // EDGE - 5th-year option at $14.75M. Must decide on extension.
    "Chauncey Golston",        // EDGE - final year of 3yr/$18M deal
    "Bobby Okereke",           // LB - final year of 4yr/$40M deal. Cut saves $9M.
    "Chris Board",             // LB - final year of 2yr/$5.7M deal
    "Deonte Banks",            // CB - final year of rookie deal. 5th-yr option decision for 2027.
    "Andru Phillips",          // CB - Year 3 of 4, but option-year eligible
    "Jevon Holland",           // S - final year of 3yr/$45.3M deal. FS.
    "Graham Gano",             // K - final year. Cut saves $5.75M.
];
