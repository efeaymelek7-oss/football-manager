import { useState, useCallback, useRef } from "react";
import * as Engine from "./gameEngine.js";

const LEAGUES = [
  {
    id: "eng_prem", name: "Premier League", country: "England", level: 1,
    clubs: [
      { id: 1, name: "Arsenal", shortName: "ARS", color: "#EF0107", reputation: 85, budget: 120, city: "London", stadium: "Emirates", tacticalStyle: "possession" },
      { id: 2, name: "Chelsea", shortName: "CHE", color: "#034694", reputation: 84, budget: 150, city: "London", stadium: "Stamford Bridge", tacticalStyle: "press" },
      { id: 3, name: "Liverpool", shortName: "LIV", color: "#C8102E", reputation: 90, budget: 130, city: "Liverpool", stadium: "Anfield", tacticalStyle: "press" },
      { id: 4, name: "Manchester City", shortName: "MCI", color: "#6CABDD", reputation: 93, budget: 200, city: "Manchester", stadium: "Etihad", tacticalStyle: "possession" },
      { id: 5, name: "Manchester United", shortName: "MUN", color: "#DA291C", reputation: 88, budget: 140, city: "Manchester", stadium: "Old Trafford", tacticalStyle: "direct" },
      { id: 6, name: "Tottenham", shortName: "TOT", color: "#132257", reputation: 80, budget: 90, city: "London", stadium: "Tottenham Hotspur Stadium", tacticalStyle: "counter" },
      { id: 7, name: "Newcastle", shortName: "NEW", color: "#241F20", reputation: 76, budget: 170, city: "Newcastle", stadium: "St James' Park", tacticalStyle: "direct" },
      { id: 8, name: "Aston Villa", shortName: "AVL", color: "#7B003A", reputation: 74, budget: 80, city: "Birmingham", stadium: "Villa Park", tacticalStyle: "counter" },
      { id: 9, name: "Brighton", shortName: "BHA", color: "#0057B8", reputation: 68, budget: 60, city: "Brighton", stadium: "Falmer Stadium", tacticalStyle: "possession" },
      { id: 10, name: "West Ham", shortName: "WHU", color: "#7A263A", reputation: 70, budget: 70, city: "London", stadium: "London Stadium", tacticalStyle: "direct" },
      { id: 11, name: "Brentford", shortName: "BRE", color: "#E30613", reputation: 62, budget: 40, city: "London", stadium: "Gtech Community", tacticalStyle: "counter" },
      { id: 12, name: "Fulham", shortName: "FUL", color: "#CC0000", reputation: 63, budget: 45, city: "London", stadium: "Craven Cottage", tacticalStyle: "deep" },
      { id: 13, name: "Crystal Palace", shortName: "CRY", color: "#1B458F", reputation: 64, budget: 50, city: "London", stadium: "Selhurst Park", tacticalStyle: "deep" },
      { id: 14, name: "Wolverhampton", shortName: "WOL", color: "#FDB913", reputation: 65, budget: 55, city: "Wolverhampton", stadium: "Molineux", tacticalStyle: "counter" },
      { id: 15, name: "Everton", shortName: "EVE", color: "#003399", reputation: 67, budget: 60, city: "Liverpool", stadium: "Goodison Park", tacticalStyle: "direct" },
      { id: 16, name: "Leicester City", shortName: "LEI", color: "#003090", reputation: 70, budget: 65, city: "Leicester", stadium: "King Power", tacticalStyle: "press" },
      { id: 17, name: "Nottm Forest", shortName: "NFO", color: "#DD0000", reputation: 63, budget: 55, city: "Nottingham", stadium: "City Ground", tacticalStyle: "deep" },
      { id: 18, name: "Bournemouth", shortName: "BOU", color: "#DA291C", reputation: 60, budget: 40, city: "Bournemouth", stadium: "Vitality Stadium", tacticalStyle: "counter" },
      { id: 19, name: "Ipswich Town", shortName: "IPS", color: "#0000C8", reputation: 58, budget: 35, city: "Ipswich", stadium: "Portman Road", tacticalStyle: "deep" },
      { id: 20, name: "Southampton", shortName: "SOU", color: "#D71920", reputation: 59, budget: 35, city: "Southampton", stadium: "St Mary's", tacticalStyle: "direct" },
    ]
  },
  {
    id: "spa_laliga", name: "La Liga", country: "Spain", level: 1,
    clubs: [
      { id: 21, name: "Real Madrid", shortName: "RMA", color: "#FFFFFF", reputation: 95, budget: 250, city: "Madrid", stadium: "Santiago Bernabéu", tacticalStyle: "possession" },
      { id: 22, name: "Barcelona", shortName: "BAR", color: "#A50044", reputation: 94, budget: 220, city: "Barcelona", stadium: "Camp Nou", tacticalStyle: "possession" },
      { id: 23, name: "Atletico Madrid", shortName: "ATM", color: "#CB3524", reputation: 87, budget: 120, city: "Madrid", stadium: "Wanda Metropolitano", tacticalStyle: "press" },
      { id: 24, name: "Sevilla", shortName: "SEV", color: "#D50032", reputation: 78, budget: 80, city: "Seville", stadium: "Ramón Sánchez Pizjuán", tacticalStyle: "counter" },
      { id: 25, name: "Valencia", shortName: "VAL", color: "#FF6600", reputation: 75, budget: 70, city: "Valencia", stadium: "Mestalla", tacticalStyle: "direct" },
      // Add more as needed
    ]
  },
  {
    id: "ger_bundesliga", name: "Bundesliga", country: "Germany", level: 1,
    clubs: [
      { id: 31, name: "Bayern Munich", shortName: "BAY", color: "#DC052D", reputation: 92, budget: 180, city: "Munich", stadium: "Allianz Arena", tacticalStyle: "possession" },
      { id: 32, name: "Borussia Dortmund", shortName: "DOR", color: "#FDE100", reputation: 85, budget: 140, city: "Dortmund", stadium: "Signal Iduna Park", tacticalStyle: "press" },
      { id: 33, name: "RB Leipzig", shortName: "LEI", color: "#DD0000", reputation: 80, budget: 100, city: "Leipzig", stadium: "Red Bull Arena", tacticalStyle: "counter" },
      // Add more
    ]
  },
  {
    id: "ita_seriea", name: "Serie A", country: "Italy", level: 1,
    clubs: [
      { id: 41, name: "Juventus", shortName: "JUV", color: "#000000", reputation: 88, budget: 150, city: "Turin", stadium: "Allianz Stadium", tacticalStyle: "possession" },
      { id: 42, name: "Inter Milan", shortName: "INT", color: "#0066CC", reputation: 87, budget: 140, city: "Milan", stadium: "San Siro", tacticalStyle: "press" },
      { id: 43, name: "AC Milan", shortName: "MIL", color: "#DD0000", reputation: 85, budget: 130, city: "Milan", stadium: "San Siro", tacticalStyle: "possession" },
      // Add more
    ]
  },
  {
    id: "fra_ligue1", name: "Ligue 1", country: "France", level: 1,
    clubs: [
      { id: 51, name: "Paris Saint-Germain", shortName: "PSG", color: "#004170", reputation: 92, budget: 200, city: "Paris", stadium: "Parc des Princes", tacticalStyle: "possession" },
      { id: 52, name: "Olympique Marseille", shortName: "MAR", color: "#004170", reputation: 80, budget: 90, city: "Marseille", stadium: "Stade Vélodrome", tacticalStyle: "counter" },
      // Add more
    ]
  },
  // Add more countries
];

const NATIONAL_TEAMS = [
  { id: "eng", name: "England", reputation: 85 },
  { id: "spa", name: "Spain", reputation: 90 },
  { id: "ger", name: "Germany", reputation: 88 },
  { id: "ita", name: "Italy", reputation: 82 },
  { id: "fra", name: "France", reputation: 86 },
  // Add more
];

const CLUBS = LEAGUES.flatMap(l => l.clubs);

const FN = ["Liam","Noah","James","Oliver","Harry","Jack","George","Charlie","Lucas","Mason","Aaron","Nathan","Dylan","Finn","Marcus","André","Sergio","Carlos","Rafael","Diego","Alexis","Gabriel","Bruno","Thiago","Karim","Riyad","Erling","Pedri","Phil","Bukayo","Cody","Federico","Rodri","Lautaro","Jude","Kylian","Vinicius","Leandro","Matteo","Florian"];
const LN = ["Smith","Johnson","Williams","Brown","Jones","Garcia","Miller","Davis","Wilson","Taylor","Müller","Schneider","Fischer","Weber","Hernandez","Martinez","Lopez","Gonzalez","Rossi","Ferrari","Dupont","Leroy","Moreau","Santos","Silva","Oliveira","Costa","Bellingham","Foden","Salah","Kane","Saka","Haaland","Mbappe","Vinicius","Modric","Kroos","Busquets","Rakitic","Pedri"];
const NATIONS = ["England","France","Germany","Spain","Portugal","Brazil","Argentina","Italy","Netherlands","Belgium","Croatia","Denmark","Sweden","Norway","Colombia","Morocco","Senegal","Nigeria","USA","Japan"];
const POS_LIST = ["GK","GK","CB","CB","CB","LB","RB","CDM","CDM","CM","CM","CAM","LW","RW","ST","ST","CF"];

const ROLES = {
  GK: ["Sweeper Keeper", "Shot Stopper"],
  CB: ["Ball Playing Defender", "No Nonsense Defender", "Libero"],
  LB: ["Full Back", "Wing Back", "Inverted Wing Back"],
  RB: ["Full Back", "Wing Back", "Inverted Wing Back"],
  CDM: ["Defensive Midfielder", "Box to Box", "Anchor"],
  CM: ["Central Midfielder", "Attacking Midfielder", "Deep Lying Playmaker"],
  CAM: ["Attacking Midfielder", "Playmaker", "Shadow Striker"],
  LW: ["Winger", "Inverted Winger", "Inside Forward"],
  RW: ["Winger", "Inverted Winger", "Inside Forward"],
  ST: ["Striker", "Poacher", "False 9", "Target Man"],
  CF: ["Striker", "Poacher", "False 9"]
};

const PERSONALITIES = ["Professional", "Leader", "Inconsistent", "Fragile", "Difficult", "Motivated", "Loyal", "Ambitious"];

const STAFF_ROLES = ["Assistant Manager", "Scout", "Fitness Coach", "Youth Coach", "Analyst", "Medical Staff"];

const TACTICAL_INSTRUCTIONS = {
  formation: ["4-3-3", "4-4-2", "3-5-2", "4-2-3-1", "3-4-3"],
  attackingWidth: [1,2,3,4,5,6,7,8,9,10],
  pressingIntensity: [1,2,3,4,5,6,7,8,9,10],
  lineOfEngagement: [1,2,3,4,5,6,7,8,9,10],
  defensiveLine: [1,2,3,4,5,6,7,8,9,10],
  tempo: [1,2,3,4,5,6,7,8,9,10],
  passingStyle: ["Fast", "Balanced", "Slow"],
  markingStyle: ["Zonal", "Man-to-Man"],
  riskLevel: [1,2,3,4,5,6,7,8,9,10],
  overlappingRuns: [1,2,3,4,5,6,7,8,9,10],
  longBallTendency: [1,2,3,4,5,6,7,8,9,10]
};

function rnd(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function fmt(v) { return v >= 1e6 ? `£${(v/1e6).toFixed(1)}M` : v >= 1e3 ? `£${(v/1e3).toFixed(0)}K` : `£${v}`; }
function posColor(pos) { return pos==="GK"?"#ca8a04":["CB","LB","RB"].includes(pos)?"#0284c7":["CDM","CM","CAM"].includes(pos)?"#16a34a":"#dc2626"; }

let _pid = 1;
function makePlayer(overrides = {}) {
  const pos = overrides.position || Engine.pick(POS_LIST);
  const age = overrides.age || Engine.rnd(17, 34);
  const potential = overrides.potential || Engine.rnd(60, 96);
  const base = Engine.clamp(overrides.base || Engine.rnd(50, potential - 2), 30, 95);
  const isGK = pos === "GK", isDF = ["CB","LB","RB"].includes(pos), isMF = ["CDM","CM","CAM"].includes(pos), isAT = ["LW","RW","ST","CF"].includes(pos);
  const a = {
    pace: Engine.clamp(isAT ? Engine.rnd(base,base+15) : Engine.rnd(base-10,base+5), 20, 99),
    shooting: Engine.clamp(isAT ? Engine.rnd(base,base+15) : isGK ? 20 : Engine.rnd(base-15,base+5), 20, 99),
    passing: Engine.clamp(Engine.rnd(base-5, base+10), 20, 99),
    dribbling: Engine.clamp(isAT ? Engine.rnd(base-5,base+12) : Engine.rnd(base-10,base+5), 20, 99),
    defending: Engine.clamp(isDF ? Engine.rnd(base,base+15) : isGK ? Engine.rnd(40,70) : isAT ? Engine.rnd(base-20,base) : Engine.rnd(base-5,base+10), 20, 99),
    physical: Engine.clamp(Engine.rnd(base-8, base+8), 20, 99),
    goalkeeping: Engine.clamp(isGK ? Engine.rnd(base,base+20) : Engine.rnd(10,30), 10, 99),
    vision: Engine.clamp(isMF ? Engine.rnd(base-5,base+12) : Engine.rnd(base-10,base+8), 20, 99),
    composure: Engine.clamp(Engine.rnd(base-5, base+8), 20, 99),
  };
  const overall = isGK ? Math.round((a.goalkeeping*3+a.defending+a.composure+a.passing)/6) : Math.round((a.pace+a.shooting+a.passing+a.dribbling+a.defending+a.physical+a.vision+a.composure)/8);
  const role = overrides.role || Engine.pick(ROLES[pos]);
  const personality = overrides.personality || Engine.pick(PERSONALITIES);
  
  const persPowers = Engine.PERSONALITY_EFFECTS[personality] || {};
  const wageAdjustment = persPowers.salary || 1;
  
  return {
    id: _pid++, firstName: Engine.pick(FN), lastName: Engine.pick(LN), position: pos, age, nationality: Engine.pick(NATIONS),
    potential, overall: Engine.clamp(overall, 40, 99), attrs: a, form: 70, morale: 70, fitness: 100,
    injury: null, suspended: false, yellowCards: 0,
    value: Math.round(Math.max(0.5, (overall-50)*0.8+(potential-overall)*0.4+(25-Math.abs(age-24))*0.5)*2)*500000,
    wage: Math.round(Engine.clamp((overall-50)*800+Engine.rnd(-2000,5000), 2000, 350000) * wageAdjustment),
    contractEnd: Engine.rnd(1,4), goals: 0, assists: 0, appearances: 0,
    role, personality,
    transferBids: [],
    loanOffers: [],
    contractOffers: [],
    stats: { shotsOnTarget: 0, passing: 0, tackles: 0, interceptions: 0, clearances: 0, saves: 0, assists: 0 },
    seasonStats: { matches: 0, goals: 0, assists: 0, rating: 0 },
    ...overrides,
  };
}

function generateSquad(club) {
  return POS_LIST.concat(["GK","CB","CM","ST"]).map(pos => makePlayer({ position: pos, base: Engine.rnd(club.reputation-25, club.reputation-5), potential: Engine.rnd(club.reputation-10, Math.min(99, club.reputation+10)), age: Engine.rnd(17,34) }));
}

function generateFixtures(clubs) {
  const ids = clubs.map(c => c.id);
  const all = [];
  for (let week = 1; week <= 38; week++) {
    const shuffled = [...ids].sort(() => Math.random() - 0.5);
    for (let i = 0; i < shuffled.length; i += 2) {
      all.push({ home: shuffled[i], away: shuffled[i+1], week, played: false, homeGoals: null, awayGoals: null, events: [], stats: null });
    }
  }
  return all;
}

function getRoleBonus(player, club) {
  // Simple role compatibility: if role fits tactical style, bonus
  const style = club.tacticalStyle;
  let bonus = 0;
  if (style === "possession" && ["Playmaker", "Deep Lying Playmaker", "Attacking Midfielder"].includes(player.role)) bonus += 5;
  if (style === "press" && ["Box to Box", "Defensive Midfielder"].includes(player.role)) bonus += 5;
  if (style === "direct" && ["Target Man", "No Nonsense Defender"].includes(player.role)) bonus += 5;
  if (style === "counter" && ["Winger", "Poacher"].includes(player.role)) bonus += 5;
  if (style === "deep" && ["Anchor", "Libero"].includes(player.role)) bonus += 5;
  return bonus;
}

function getPersonalityEffect(player) {
  const persPowers = Engine.PERSONALITY_EFFECTS[player.personality] || {};
  return {
    moraleMod: (persPowers.morale || 0) / 10,
    consistencyMod: (persPowers.consistency || 0) / 2,
    chemMod: (persPowers.teamChem || 0) / 5
  };
}

function getTeamStrength(club) {
  if (!club.squad?.length) return 50;
  const avail = club.squad.filter(p => !p.injury);
  if (!avail.length) return 40;
  const xi = [...avail].sort((a,b)=>b.overall-a.overall).slice(0,11);
  let base = xi.reduce((s,p)=>{
    const roleBonus = getRoleBonus(p, club);
    const persEffect = getPersonalityEffect(p);
    const formMod = (p.form - 70) * 0.08;
    const effectiveOverall = p.overall + roleBonus + (persEffect.consistencyMod) + formMod;
    return s + effectiveOverall;
  },0)/xi.length;
  
  // Morale and chemistry
  base += (club.morale-70)*0.12 + (club.chemistry-70)*0.15;
  
  // Injury impact
  base -= (avail.length<11?(11-avail.length)*2:0);
  
  // Tactical influence
  const tacticsMod = Engine.getTacticalModifier(club.tactics, club.tacticalStyle);
  base += tacticsMod;
  
  // Tactical style adjustments
  const style = club.tacticalStyle;
  if (style === "possession") base += 2;
  if (style === "press") base += 1;
  if (style === "direct") base -= 1;
  if (style === "counter") base += 1;
  if (style === "deep") base -= 2;
  
  // Staff quality
  if (club.staff && club.staff.length > 0) {
    const avgStaff = club.staff.reduce((s,st)=>s+st.quality,0)/club.staff.length;
    base += (avgStaff - 75) * 0.05;
  }
  
  return Engine.clamp(base, 30, 99);
}

function simGoals(xg) {
  let g=0, prob=Math.exp(-xg), cum=prob, r=Math.random();
  while (r > cum && g < 9) { g++; prob=prob*xg/g; cum+=prob; }
  return g;
}

function simulateMatch(home, away, rivalries = {}) {
  const hs = getTeamStrength(home) + 3, as = getTeamStrength(away);
  const hf = hs / (hs + as);
  const hg = simGoals(Engine.clamp(1.5+(hf-0.5)*3, 0.3, 4.5));
  const ag = simGoals(Engine.clamp(1.2+(0.5-hf)*3, 0.1, 4.0));
  const events = [];
  let hCount=0, aCount=0;
  const mins = Array.from({length:hg+ag},()=>Engine.rnd(1,93)).sort((a,b)=>a-b);
  
  for (const min of mins) {
    const isH = hCount<hg && (aCount>=ag || Math.random()<hg/(hg+ag));
    const club = isH ? home : away;
    if (isH) hCount++; else aCount++;
    const available = club.squad.filter(p=>!p.injury) || club.squad;
    const scorer = Engine.pick(available.length > 0 ? available : club.squad);
    const asst = Math.random()>0.25 ? Engine.pick(club.squad.filter(p=>p.id!==scorer?.id)) : null;
    events.push({ type:"goal", minute:min, clubId:club.id, scorerId:scorer?.id, scorerName:`${scorer?.firstName?.[0]}. ${scorer?.lastName}`, assisterName:asst?`${asst.firstName?.[0]}. ${asst.lastName}`:null });
    if(scorer) scorer.goals++;
    if(asst) asst.assists++;
  }
  
  // Yellow cards
  for (let i=0;i<Engine.rnd(1,5);i++) {
    const isH=Math.random()>0.5, club=isH?home:away, p=Engine.pick(club.squad);
    events.push({ type:"yellow", minute:Engine.rnd(10,90), clubId:club.id, playerName:`${p?.firstName?.[0]}. ${p?.lastName}` });
  }
  
  // Story events
  const totalShots = Engine.rnd(16,32);
  const stats = {
    homePoss: Engine.clamp(Math.round(hf*100),30,70),
    awayPoss: Engine.clamp(100-Math.round(hf*100),30,70),
    homeShots: Math.round(totalShots*hf),
    awayShots: Math.round(totalShots*(1-hf)),
    homeSoT: Engine.clamp(Engine.rnd(hg,Math.round(totalShots*hf*0.6)),hg,99),
    awaySoT: Engine.clamp(Engine.rnd(ag,Math.round(totalShots*(1-hf)*0.6)),ag,99),
    homeCorners: Engine.rnd(2,12),
    awayCorners: Engine.rnd(2,12),
    xG: { home: hf * 2.4, away: (1-hf) * 2.4 }
  };
  
  // Generate story events
  const stories = Engine.generateMatchStorylines(home, away, { home: hg, away: ag }, stats, rivalries);
  events.push(...stories);
  
  return { homeGoals:hg, awayGoals:ag, events:events.sort((a,b)=>a.minute-b.minute), stats };
}

function initGame(clubId, leagueId = "eng_prem") {
  const selectedLeague = LEAGUES.find(l => l.id === leagueId);
  const clubs = selectedLeague.clubs.map(c => {
    const squad = generateSquad(c);
    return ({ 
      ...c, 
      squad, 
      stats: { played:0,won:0,drawn:0,lost:0,gf:0,ga:0,gd:0,points:0 }, 
      form: [], 
      morale: 70,
      chemistry: 70,
      fanMood: 70,
      boardPressure: 0,
      reputation: c.reputation,
      tactics: {
        formation: Engine.pick(TACTICAL_INSTRUCTIONS.formation),
        attackingWidth: 5,
        pressingIntensity: 5,
        lineOfEngagement: 5,
        defensiveLine: 5,
        tempo: 5,
        passingStyle: Engine.pick(TACTICAL_INSTRUCTIONS.passingStyle),
        markingStyle: Engine.pick(TACTICAL_INSTRUCTIONS.markingStyle),
        riskLevel: 5,
        overlappingRuns: 5,
        longBallTendency: 5
      },
      staff: STAFF_ROLES.map(role => ({ role, quality: Engine.rnd(60, 90) })),
      youthAcademy: { quality: Engine.rnd(50, 80), prospects: [] },
      trainingIntensity: 5,
      boardExpectations: { avoidRelegation: true, topHalf: false, europe: false, leagueWin: false, developYouth: false, attractiveFootball: false },
      lineup: squad.slice(0,11).map(p => p.id),
      finances: Engine.initClubFinances(c),
      seasonStats: { form5: [], possession: 0, goals: 0, conceded: 0 },
      cupHistory: []
    });
  });
  
  const fixtures = generateFixtures(clubs);
  const market = { 
    listed: clubs.flatMap(c=>c.squad.filter(()=>Math.random()<0.07).map(p=>({...p,clubId:c.id,clubName:c.name}))).slice(0,28), 
    freeAgents: Array.from({length:18},()=>makePlayer({base:Engine.rnd(45,72)})),
    bids: []
  };
  
  const pc = clubs.find(c=>c.id == clubId);
  const rivalries = Engine.initializeRivalries();
  
  return { 
    season:1, 
    week:0, 
    leagueId,
    playerClubId:clubId, 
    clubs, 
    fixtures, 
    market, 
    budget: pc ? pc.budget * 1000000 : 0, 
    transferLog:[],
    careerStats: { seasons:0, wins:0, draws:0, losses:0, trophies:0, youthPromoted: 0 },
    storylines: [],
    manager: { reputation: 50, salary: 100000, contractEnd: 2, offers: [], jobSecurity: 70 },
    nationalTeam: null,
    rivalries,
    cupCompetitions: { 
      domestic: { rounds: [], currentRound: 0 },
      continental: { rounds: [], currentRound: 0 }
    },
    seasonAwards: {
      topScorer: null,
      goldenGlove: null,
      playerOfYear: null,
      youngPlayer: null,
      managerOfYear: null
    },
    newsLog: []
  };
}

function OVR({ r, size="sm" }) {
  const s = size==="lg"?44:size==="md"?32:24;
  const bg = r>=85?"#d97706":r>=75?"#0284c7":r>=65?"#16a34a":r>=55?"#ca8a04":"#dc2626";
  return <div style={{width:s,height:s,borderRadius:"50%",background:bg,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:900,fontSize:s*0.38,color:"#fff",flexShrink:0}}>{r}</div>;
}

function FormChip({ r }) {
  const bg = r==="W"?"#16a34a":r==="D"?"#d97706":"#dc2626";
  return <div style={{width:20,height:20,borderRadius:4,background:bg,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:800}}>{r}</div>;
}

function Bar({ label, h, a }) {
  const t=(h||0)+(a||0)||1;
  return (
    <div style={{marginBottom:8}}>
      <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:3}}>
        <span style={{fontWeight:700,color:"#e2e8f0"}}>{h}</span>
        <span style={{color:"#475569",fontSize:11}}>{label}</span>
        <span style={{fontWeight:700,color:"#e2e8f0"}}>{a}</span>
      </div>
      <div style={{height:5,background:"#1e293b",borderRadius:3,overflow:"hidden",display:"flex"}}>
        <div style={{width:`${(h/t)*100}%`,background:"#3b82f6"}}/>
        <div style={{width:`${(a/t)*100}%`,background:"#f59e0b"}}/>
      </div>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState("select");
  const [game, setGame] = useState(null);
  const [tab, setTab] = useState("overview");
  const [selFix, setSelFix] = useState(null);
  const [selPlayer, setSelPlayer] = useState(null);
  const [tTab, setTTab] = useState("listed");
  const [sqFilter, setSqFilter] = useState("all");
  const [sim, setSim] = useState(false);
  const [notif, setNotif] = useState(null);
  const ntRef = useRef(null);

  function toast(msg, type="info") {
    if(ntRef.current) clearTimeout(ntRef.current);
    setNotif({msg,type});
    ntRef.current = setTimeout(()=>setNotif(null),3500);
  }

  function startGame(leagueId, cid) { setGame(initGame(cid, leagueId)); setScreen("game"); setTab("overview"); }

  function toggleLineup(playerId) {
    if(!game) return;
    setGame(prev => {
      const g = JSON.parse(JSON.stringify(prev));
      const club = g.clubs.find(c=>c.id===g.playerClubId);
      if(!club) return g;
      club.lineup = club.lineup || [];
      const idx = club.lineup.indexOf(playerId);
      if(idx >= 0) {
        club.lineup.splice(idx, 1);
      } else if (club.lineup.length < 11) {
        club.lineup.push(playerId);
      }
      return g;
    });
  }

  const simWeek = useCallback(() => {
    if(sim) return;
    setSim(true);
    setTimeout(()=>{
      setGame(prev=>{
        const g = JSON.parse(JSON.stringify(prev));
        if(g.week>=38){setSim(false);return g;}
        g.week++;
        
        // ─────────────────────────────────────
        // SIMULATE MATCHES
        // ─────────────────────────────────────
        g.fixtures.filter(f=>f.week===g.week).forEach(f=>{
          const hc=g.clubs.find(c=>c.id===f.home), ac=g.clubs.find(c=>c.id===f.away);
          if(!hc||!ac) return;
          const res=simulateMatch(hc,ac,g.rivalries);
          Object.assign(f,{played:true,homeGoals:res.homeGoals,awayGoals:res.awayGoals,events:res.events,stats:res.stats});
          hc.stats.played++; ac.stats.played++;
          
          let hResult="D", aResult="D";
          if(res.homeGoals>res.awayGoals){
            hc.stats.won++;hc.stats.points+=3;ac.stats.lost++;
            hResult="W"; aResult="L";
            hc.morale=Engine.clamp(hc.morale+8,0,100);ac.morale=Engine.clamp(ac.morale-6,0,100);
          }
          else if(res.homeGoals<res.awayGoals){
            ac.stats.won++;ac.stats.points+=3;hc.stats.lost++;
            hResult="L"; aResult="W";
            ac.morale=Engine.clamp(ac.morale+8,0,100);hc.morale=Engine.clamp(hc.morale-6,0,100);
          }
          else{
            hc.stats.drawn++;ac.stats.drawn++;hc.stats.points++;ac.stats.points++;
            hc.morale=Engine.clamp(hc.morale+2,0,100);ac.morale=Engine.clamp(ac.morale+2,0,100);
          }
          
          hc.form.unshift(hResult);ac.form.unshift(aResult);
          hc.stats.gf+=res.homeGoals;hc.stats.ga+=res.awayGoals;hc.stats.gd=hc.stats.gf-hc.stats.ga;
          ac.stats.gf+=res.awayGoals;ac.stats.ga+=res.homeGoals;ac.stats.gd=ac.stats.gf-ac.stats.ga;
          hc.form=hc.form.slice(0,5);ac.form=ac.form.slice(0,5);
          
          // Update player stats
          res.events.forEach(ev=>{
            if(ev.type==="goal"){
              const sc=g.clubs.flatMap(c=>c.squad).find(p=>p.id===ev.scorerId);
              if(sc)sc.goals++;
            }
          });
          
          // Update appearances and fitness
          [...hc.squad,...ac.squad].forEach(p=>{
            if(!p.injury){
              p.appearances++;
              p.fitness=Engine.clamp(p.fitness-Engine.rnd(3,8),0,100);
            }
          });
        });
        
        // ─────────────────────────────────────
        // UPDATE PLAYER STATUS
        // ─────────────────────────────────────
        g.clubs.forEach(club=>{
          club.squad.forEach(p=>{
            // Update injuries
            if(p.injury){
              const result = Engine.updateInjury(p);
            }
            else if(Math.random()<0.012){
              // Random injury chance
              const severity = Math.random() < 0.4 ? Engine.INJURY_SEVERITY.MINOR : 
                              Math.random() < 0.7 ? Engine.INJURY_SEVERITY.MODERATE :
                              Math.random() < 0.9 ? Engine.INJURY_SEVERITY.SEVERE : 
                              Engine.INJURY_SEVERITY.LONG_TERM;
              p.injury = Engine.causeInjury(p, severity);
            }
            
            // Fitness recovery
            if(!p.injury)p.fitness=Engine.clamp(p.fitness+12,0,100);
            
            // Player development
            Engine.updatePlayerDevelopment(p);
            
            // Training effects (for player's club)
            if (club.id === g.playerClubId && !p.injury && p.age < 30) {
              const trainBoost = (club.trainingIntensity / 10) * 0.8;
              if (Math.random() < trainBoost) {
                p.overall = Engine.clamp(p.overall + 1, 40, 99);
                if (p.overall < p.potential) {
                  const attr = Engine.pick(Object.keys(p.attrs));
                  p.attrs[attr] = Engine.clamp(p.attrs[attr] + Engine.rnd(0,1), 20, 99);
                }
              }
            }
            
            // Form changes
            const recentForm = club.form?.slice(0, 3) || [];
            const winRate = recentForm.filter(r => r === "W").length;
            if(winRate >= 2) p.form = Engine.clamp(p.form + 2, 0, 100);
            else if(recentForm.filter(r => r === "L").length >= 2) p.form = Engine.clamp(p.form - 3, 0, 100);
          });
          
          // Update club finances
          Engine.updateFinances(club, g.week);
          
          // Update chemistry
          const personalities = club.squad.map(p => p.personality);
          const chemChange = Engine.getChemistryBonus(club.squad, personalities) - 70;
          club.chemistry = Engine.clamp(club.chemistry + (chemChange * 0.05), 0, 100);
        });
        
        // ─────────────────────────────────────
        // YOUTH ACADEMY
        // ─────────────────────────────────────
        g.clubs.forEach(club => {
          if (Math.random() < 0.15) {
            const quality = club.youthAcademy.quality;
            if (Math.random() * 100 < quality) {
              const pos = Engine.pick(POS_LIST);
              const age = Engine.rnd(16, 19);
              const potential = Engine.clamp(Engine.rnd(quality - 20, quality + 10), 40, 95);
              const base = Engine.clamp(potential - Engine.rnd(10, 20), 30, potential);
              const prospect = makePlayer({ position: pos, age, potential, base });
              club.youthAcademy.prospects.push(prospect);
              if(club.id === g.playerClubId) {
                g.newsLog.push({ week: g.week, text: `Youth Academy: ${prospect.firstName} ${prospect.lastName} (${prospect.position}) breakthrough - Potential ${prospect.potential}` });
              }
            }
          }
        });
        
        // ─────────────────────────────────────
        // TRANSFER MARKET ACTIVITY
        // ─────────────────────────────────────
        if (Math.random() < 0.12) {
          const buyerClub = Engine.pick(g.clubs);
          const targetPool = g.clubs
            .filter(c => c.id !== buyerClub.id)
            .flatMap(c => c.squad.filter(p => !p.injury && p.contractEnd <= 2 && Math.random() < 0.15))
            .slice(0, 10);
          
          if (targetPool.length > 0) {
            const target = Engine.pick(targetPool);
            const bid = Engine.createTransferBid(buyerClub, target, Engine.evaluateTransferValue(target, buyerClub));
            g.market.bids.push(bid);
            if(g.playerClubId === buyerClub.id || target.clubId === g.playerClubId) {
              g.newsLog.push({ week: g.week, text: `Transfer: ${buyerClub.name} bids £${Engine.fmt(bid.offeredValue)} for ${target.firstName} ${target.lastName}` });
            }
          }
        }
        
        // ─────────────────────────────────────
        // MANAGER JOB OFFERS
        // ─────────────────────────────────────
        if (Math.random() < 0.08) {
          const pc = g.clubs.find(c => c.id === g.playerClubId);
          const availableClubs = g.clubs.filter(c => c.id !== g.playerClubId && (c.stats.points < pc.stats.points || c.boardPressure > 60));
          if (availableClubs.length > 0) {
            const offerClub = Engine.pick(availableClubs);
            const salary = Math.max(50000, g.manager.salary + Engine.rnd(-20000, 50000));
            const contract = Engine.rnd(1, 3);
            g.manager.offers.push({ clubName: offerClub.name, salary, contract, week: g.week });
            g.newsLog.push({ week: g.week, text: `Manager: Job offer from ${offerClub.name}` });
          }
        }
        
        // ─────────────────────────────────────
        // BOARD PRESSURE
        // ─────────────────────────────────────
        const pc = g.clubs.find(c => c.id === g.playerClubId);
        const leagueTable = [...g.clubs].sort((a,b)=>b.stats.points-a.stats.points);
        const pcPos = leagueTable.findIndex(c => c.id === g.playerClubId) + 1;
        g.manager.jobSecurity = Engine.clamp(100 - Engine.calculateBoardPressure(pc, pcPos, g.season), 0, 100);
        
        return g;
      });
      setSim(false);
      toast("Week simulated — results are in!","success");
    },700);
  },[sim]);

  function buy(p, fromClubId) {
    if(!game) return;
    if(game.budget < p.value){toast("Insufficient budget!","error");return;}
    setGame(prev=>{
      const g=JSON.parse(JSON.stringify(prev));
      g.budget-=p.value;
      const pc=g.clubs.find(c=>c.id===g.playerClubId);
      if(fromClubId){const fc=g.clubs.find(c=>c.id===fromClubId);if(fc)fc.squad=fc.squad.filter(x=>x.id!==p.id);}
      if(pc)pc.squad.push({...p,morale:80,fitness:100});
      g.market.listed=g.market.listed.filter(x=>x.id!==p.id);
      g.market.freeAgents=g.market.freeAgents.filter(x=>x.id!==p.id);
      g.transferLog.unshift({type:"buy",name:`${p.firstName} ${p.lastName}`,fee:p.value,week:g.week});
      return g;
    });
    toast(`Signed ${p.firstName} ${p.lastName} for ${fmt(p.value)}!`,"success");
  }

  function sell(p) {
    if(!game) return;
    setGame(prev=>{
      const g=JSON.parse(JSON.stringify(prev));
      const pc=g.clubs.find(c=>c.id===g.playerClubId);
      if(pc)pc.squad=pc.squad.filter(x=>x.id!==p.id);
      g.budget+=p.value;
      g.transferLog.unshift({type:"sell",name:`${p.firstName} ${p.lastName}`,fee:p.value,week:g.week});
      return g;
    });
    toast(`Sold ${p.firstName} ${p.lastName} for ${fmt(p.value)}!`,"success");
    setSelPlayer(null);
  }

  if(screen==="select") return <SelectScreen onSelect={startGame}/>;
  if(!game) return null;

  const pc = game.clubs.find(c=>c.id===game.playerClubId);
  const table = [...game.clubs].sort((a,b)=>b.stats.points-a.stats.points||b.stats.gd-a.stats.gd||b.stats.gf-a.stats.gf);
  const myPos = table.findIndex(c=>c.id===game.playerClubId)+1;
  const weekFix = game.fixtures.filter(f=>f.week===game.week);
  const myFix = game.fixtures.filter(f=>f.home===game.playerClubId||f.away===game.playerClubId).sort((a,b)=>a.week-b.week);

  const navTabs = [["overview","▦ Overview"],["table","⊞ Table"],["fixtures","⚽ Fixtures"],["squad","👤 Squad"],["tactics","⚽ Tactics"],["staff","👥 Staff"],["training","🏋️ Training"],["youth","🌱 Youth"],["manager","👔 Manager"],["transfers","↔ Transfers"],["stats","📊 Stats"]];

  return (
    <div style={{minHeight:"100vh",background:"#030712",color:"#e2e8f0",fontFamily:"'DM Sans','Segoe UI',sans-serif",display:"flex",flexDirection:"column"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;0,9..40,800;0,9..40,900&family=Orbitron:wght@700;900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:4px;height:4px;}::-webkit-scrollbar-thumb{background:#334155;border-radius:2px;}
        .nb{background:none;border:none;cursor:pointer;color:#64748b;padding:10px 16px;font-family:inherit;font-size:13px;font-weight:600;letter-spacing:0.3px;transition:all 0.2s;border-bottom:2px solid transparent;white-space:nowrap;}
        .nb.on{color:#60a5fa;border-bottom-color:#3b82f6;}
        .nb:hover:not(.on){color:#94a3b8;}
        .card{background:#0c1425;border:1px solid #1e293b;border-radius:12px;padding:16px;}
        .bp{background:linear-gradient(135deg,#3b82f6,#2563eb);border:none;color:#fff;border-radius:8px;padding:9px 18px;font-family:inherit;font-weight:700;font-size:13px;cursor:pointer;transition:all 0.2s;}
        .bp:hover{transform:translateY(-1px);box-shadow:0 4px 15px rgba(59,130,246,0.35);}
        .bp:disabled{opacity:0.4;cursor:not-allowed;transform:none;box-shadow:none;}
        .bs{background:linear-gradient(135deg,#22c55e,#16a34a);border:none;color:#fff;border-radius:8px;padding:9px 18px;font-family:inherit;font-weight:700;font-size:13px;cursor:pointer;transition:all 0.2s;}
        .bs:disabled{opacity:0.4;cursor:not-allowed;}
        .bd{background:linear-gradient(135deg,#ef4444,#b91c1c);border:none;color:#fff;border-radius:8px;padding:9px 18px;font-family:inherit;font-weight:700;font-size:13px;cursor:pointer;}
        .pr{display:flex;align-items:center;gap:10px;padding:9px 14px;border-radius:8px;cursor:pointer;transition:background 0.12s;border-bottom:1px solid #0c1425;}
        .pr:hover,.pr.sel{background:#1e293b;}
        .fx{background:#0c1425;border:1px solid #1e293b;border-radius:10px;padding:11px 14px;margin-bottom:7px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;transition:all 0.2s;}
        .fx:hover,.fx.sel{border-color:#3b82f6;}
        .fx.my{border-color:rgba(59,130,246,0.3);background:rgba(59,130,246,0.04);}
        @keyframes slideDown{from{opacity:0;transform:translateY(-12px)}to{opacity:1;transform:translateY(0)}}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:0.65}}
        .sim-pulse{animation:pulse 0.9s infinite;}
        input{outline:none;font-family:inherit;}
      `}</style>

      {/* TOP BAR */}
      <div style={{background:"#070f1e",borderBottom:"1px solid #1e293b",padding:"0 20px",display:"flex",alignItems:"center",gap:16,flexWrap:"wrap",minHeight:56}}>
        <div style={{display:"flex",alignItems:"center",gap:10,paddingRight:16,borderRight:"1px solid #1e293b"}}>
          <div style={{width:36,height:36,borderRadius:8,background:pc?.color,display:"flex",alignItems:"center",justifyContent:"center",fontWeight:900,fontSize:12,color:"#fff"}}>{pc?.shortName}</div>
          <div>
            <div style={{fontFamily:"'Orbitron',sans-serif",fontWeight:700,fontSize:13}}>{pc?.name}</div>
            <div style={{fontSize:11,color:"#475569"}}>Season {game.season} · Week {game.week}/38</div>
          </div>
        </div>
        <div style={{display:"flex",gap:12,fontSize:13}}>
          <span style={{color:"#64748b"}}>{myPos <= 4 ? "🏆" : myPos >= 18 ? "🔴" : "⚪"} #{myPos}</span>
          <span style={{fontWeight:800}}>{pc?.stats.points}pts</span>
          <span style={{color:"#64748b"}}>{pc?.stats.won}W {pc?.stats.drawn}D {pc?.stats.lost}L</span>
        </div>
        <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:16}}>
          <div style={{textAlign:"right"}}>
            <div style={{fontSize:11,color:"#64748b"}}>Budget</div>
            <div style={{fontSize:14,fontWeight:800,color:"#22c55e"}}>{fmt(game.budget)}</div>
          </div>
          <button className={`bp${sim?" sim-pulse":""}`} onClick={simWeek} disabled={sim||game.week>=38} style={{padding:"9px 20px"}}>
            {sim?"Simulating…":game.week>=38?"Season Over":`▶ Simulate Week ${game.week+1}`}
          </button>
        </div>
      </div>

      {/* NAV */}
      <div style={{background:"#070f1e",borderBottom:"1px solid #1e293b",display:"flex",overflowX:"auto",padding:"0 4px"}}>
        {navTabs.map(([id,label])=>(
          <button key={id} className={`nb${tab===id?" on":""}`} onClick={()=>{setTab(id);setSelPlayer(null);setSelFix(null);}}>{label}</button>
        ))}
      </div>

      {/* NOTIFICATION */}
      {notif && (
        <div style={{position:"fixed",top:68,right:20,zIndex:9999,background:notif.type==="error"?"#450a0a":notif.type==="success"?"#052e16":"#0c1a3a",border:`1px solid ${notif.type==="error"?"#ef4444":notif.type==="success"?"#22c55e":"#3b82f6"}`,color:"#fff",padding:"11px 18px",borderRadius:10,fontSize:14,fontWeight:600,animation:"slideDown 0.25s ease",boxShadow:"0 8px 32px rgba(0,0,0,0.6)",maxWidth:320}}>
          {notif.msg}
        </div>
      )}

      {/* PAGES */}
      <div style={{flex:1,overflow:"auto",padding:20}}>

        {/* ── OVERVIEW ── */}
        {tab==="overview" && (
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(300px,1fr))",gap:16,maxWidth:1100,margin:"0 auto"}}>

            {/* Club Card */}
            <div className="card" style={{gridColumn:"1/-1"}}>
              <div style={{display:"flex",alignItems:"center",gap:16,flexWrap:"wrap"}}>
                <div style={{width:60,height:60,borderRadius:12,background:pc?.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,fontWeight:900,color:"#fff"}}>{pc?.shortName}</div>
                <div style={{flex:1}}>
                  <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:22,fontWeight:900}}>{pc?.name}</div>
                  <div style={{color:"#475569",fontSize:13}}>{pc?.stadium} · {pc?.city}</div>
                  <div style={{display:"flex",gap:5,marginTop:5}}>{(pc?.form||[]).map((r,i)=><FormChip key={i} r={r}/>)}</div>
                </div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10}}>
                  {[["Position",`#${myPos}`],["Points",pc?.stats.points],["W/D/L",`${pc?.stats.won}/${pc?.stats.drawn}/${pc?.stats.lost}`],["Goals",`${pc?.stats.gf}:${pc?.stats.ga}`]].map(([l,v])=>(
                    <div key={l} style={{background:"#070f1e",borderRadius:8,padding:"10px 14px",textAlign:"center"}}>
                      <div style={{color:"#475569",fontSize:10,fontWeight:700,textTransform:"uppercase",letterSpacing:1,marginBottom:3}}>{l}</div>
                      <div style={{fontSize:20,fontWeight:900}}>{v}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Budget */}
            <div className="card">
              <div style={{fontSize:11,fontWeight:700,color:"#475569",textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>Finance</div>
              <div style={{fontSize:30,fontWeight:900,color:"#22c55e",marginBottom:4}}>{fmt(game.budget)}</div>
              <div style={{color:"#475569",fontSize:12,marginBottom:12}}>Transfer Budget</div>
              {[["Squad size",pc?.squad.length+" players"],["Avg rating",Math.round((pc?.squad||[]).reduce((s,p)=>s+p.overall,0)/Math.max(pc?.squad.length||1,1))],["Injured",(pc?.squad||[]).filter(p=>p.injured).length]].map(([l,v])=>(
                <div key={l} style={{display:"flex",justifyContent:"space-between",fontSize:13,padding:"5px 0",borderBottom:"1px solid #1e293b"}}>
                  <span style={{color:"#475569"}}>{l}</span><span style={{fontWeight:700,color:l==="Injured"&&v>0?"#ef4444":"inherit"}}>{v}</span>
                </div>
              ))}
            </div>

            {/* Upcoming */}
            <div className="card">
              <div style={{fontSize:11,fontWeight:700,color:"#475569",textTransform:"uppercase",letterSpacing:1,marginBottom:12}}>Next Fixtures</div>
              {myFix.filter(f=>!f.played).slice(0,5).map((f,i)=>{
                const opp=game.clubs.find(c=>c.id===(f.home===game.playerClubId?f.away:f.home));
                const isH=f.home===game.playerClubId;
                return (
                  <div key={i} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid #1e293b"}}>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <div style={{width:26,height:26,borderRadius:5,background:opp?.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:900,color:"#fff"}}>{opp?.shortName}</div>
                      <span style={{fontSize:13,fontWeight:600}}>{opp?.name}</span>
                    </div>
                    <div style={{display:"flex",gap:6,alignItems:"center"}}>
                      <span style={{fontSize:11,color:"#475569"}}>Wk {f.week}</span>
                      <span style={{fontSize:10,fontWeight:700,background:isH?"rgba(59,130,246,0.15)":"#1e293b",color:isH?"#60a5fa":"#64748b",padding:"2px 6px",borderRadius:4}}>{isH?"H":"A"}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Recent Results */}
            <div className="card">
              <div style={{fontSize:11,fontWeight:700,color:"#475569",textTransform:"uppercase",letterSpacing:1,marginBottom:12}}>Recent Results</div>
              {myFix.filter(f=>f.played).slice(-5).reverse().map((f,i)=>{
                const isH=f.home===game.playerClubId;
                const opp=game.clubs.find(c=>c.id===(isH?f.away:f.home));
                const mg=isH?f.homeGoals:f.awayGoals, og=isH?f.awayGoals:f.homeGoals;
                const res=mg>og?"W":mg<og?"L":"D";
                return (
                  <div key={i} className="fx my" onClick={()=>{setSelFix(f);setTab("fixtures");}}>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <FormChip r={res}/>
                      <span style={{fontSize:13,fontWeight:600}}>{opp?.name}</span>
                      <span style={{fontSize:11,color:"#475569"}}>{isH?"(H)":"(A)"}</span>
                    </div>
                    <div style={{fontFamily:"'Orbitron',sans-serif",fontWeight:900,fontSize:16}}>
                      <span style={{color:res==="W"?"#22c55e":res==="L"?"#ef4444":"#d97706"}}>{mg}</span>
                      <span style={{color:"#334155",margin:"0 5px"}}>–</span>
                      <span>{og}</span>
                    </div>
                  </div>
                );
              })}
              {myFix.filter(f=>f.played).length===0&&<div style={{color:"#475569",textAlign:"center",padding:24,fontSize:13}}>No results yet — simulate a week to begin!</div>}
            </div>

            {/* Top Scorers */}
            <div className="card" style={{gridColumn:"1/-1"}}>
              <div style={{fontSize:11,fontWeight:700,color:"#475569",textTransform:"uppercase",letterSpacing:1,marginBottom:12}}>League Top Scorers</div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(180px,1fr))",gap:8}}>
                {game.clubs.flatMap(c=>c.squad.map(p=>({...p,cn:c.name,cc:c.color}))).sort((a,b)=>b.goals-a.goals).slice(0,10).map((p,i)=>(
                  <div key={p.id} style={{background:"#070f1e",borderRadius:8,padding:"10px 12px",display:"flex",alignItems:"center",gap:10}}>
                    <div style={{fontSize:14,fontWeight:900,color:i===0?"#fbbf24":i===1?"#94a3b8":i===2?"#b45309":"#334155",minWidth:22,textAlign:"center"}}>#{i+1}</div>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:12,fontWeight:700,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.firstName[0]}. {p.lastName}</div>
                      <div style={{fontSize:11,color:"#475569",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.cn}</div>
                    </div>
                    <div style={{fontSize:20,fontWeight:900,color:"#f97316"}}>{p.goals}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Storylines */}
            <div className="card" style={{gridColumn:"1/-1"}}>
              <div style={{fontSize:11,fontWeight:700,color:"#475569",textTransform:"uppercase",letterSpacing:1,marginBottom:12}}>Latest Storylines</div>
              {game.storylines.slice(-5).reverse().map((s, i) => (
                <div key={i} style={{padding:"8px 0",borderBottom:"1px solid #1e293b",fontSize:13}}>
                  {s.message}
                </div>
              ))}
              {game.storylines.length === 0 && <div style={{color:"#475569",fontSize:13}}>No recent storylines.</div>}
            </div>

          </div>
        )}

        {/* ── TABLE ── */}
        {tab==="table" && (
          <div style={{maxWidth:920,margin:"0 auto"}}>
            <div className="card" style={{padding:0,overflow:"hidden"}}>
              <div style={{padding:"14px 20px",borderBottom:"1px solid #1e293b",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div style={{fontFamily:"'Orbitron',sans-serif",fontWeight:700,fontSize:15}}>Premier League Table</div>
                <div style={{fontSize:12,color:"#475569"}}>Matchweek {game.week} of 38</div>
              </div>
              <div style={{overflowX:"auto"}}>
                <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
                  <thead>
                    <tr style={{background:"#070f1e",color:"#475569",fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:0.5}}>
                      <th style={{padding:"9px 20px",textAlign:"left"}}>#</th>
                      <th style={{padding:"9px 8px",textAlign:"left"}}>Club</th>
                      {["P","W","D","L","GF","GA","GD","Pts"].map(h=><th key={h} style={{padding:"9px 12px",textAlign:"center"}}>{h}</th>)}
                      <th style={{padding:"9px 20px",textAlign:"center"}}>Form</th>
                    </tr>
                  </thead>
                  <tbody>
                    {table.map((club,i)=>{
                      const isMe=club.id===game.playerClubId;
                      return (
                        <tr key={club.id} style={{background:isMe?"rgba(59,130,246,0.1)":i<4?"rgba(59,130,246,0.04)":i>=17?"rgba(239,68,68,0.04)":"transparent",borderBottom:"1px solid #0c1425"}}>
                          <td style={{padding:"9px 20px",color:"#64748b",fontWeight:700}}>
                            <div style={{display:"flex",alignItems:"center",gap:5}}>
                              <div style={{width:3,height:14,borderRadius:2,background:i<4?"#3b82f6":i>=17?"#ef4444":"transparent"}}/>
                              {i+1}
                            </div>
                          </td>
                          <td style={{padding:"9px 8px"}}>
                            <div style={{display:"flex",alignItems:"center",gap:8}}>
                              <div style={{width:28,height:28,borderRadius:6,background:club.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:900,color:"#fff"}}>{club.shortName}</div>
                              <span style={{fontWeight:isMe?800:500,color:isMe?"#fff":"#e2e8f0"}}>{club.name}</span>
                              {isMe&&<span style={{fontSize:9,background:"#3b82f6",color:"#fff",padding:"2px 5px",borderRadius:4,fontWeight:800}}>YOU</span>}
                            </div>
                          </td>
                          {[club.stats.played,club.stats.won,club.stats.drawn,club.stats.lost,club.stats.gf,club.stats.ga].map((v,vi)=>(
                            <td key={vi} style={{padding:"9px 12px",textAlign:"center",color:"#64748b"}}>{v}</td>
                          ))}
                          <td style={{padding:"9px 12px",textAlign:"center",color:club.stats.gd>0?"#22c55e":club.stats.gd<0?"#ef4444":"#64748b",fontWeight:700}}>{club.stats.gd>0?"+"+club.stats.gd:club.stats.gd}</td>
                          <td style={{padding:"9px 12px",textAlign:"center",fontWeight:900,fontSize:15,color:"#fff"}}>{club.stats.points}</td>
                          <td style={{padding:"9px 20px"}}>
                            <div style={{display:"flex",gap:3,justifyContent:"center"}}>
                              {(club.form||[]).map((r,ri)=><FormChip key={ri} r={r}/>)}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div style={{padding:"10px 20px",borderTop:"1px solid #1e293b",display:"flex",gap:16,fontSize:11,color:"#475569"}}>
                <span><span style={{display:"inline-block",width:8,height:8,borderRadius:2,background:"#3b82f6",marginRight:4}}/>Champions League (Top 4)</span>
                <span><span style={{display:"inline-block",width:8,height:8,borderRadius:2,background:"#ef4444",marginRight:4}}/>Relegation Zone (Bottom 3)</span>
              </div>
            </div>
          </div>
        )}

        {/* ── FIXTURES ── */}
        {tab==="fixtures" && (
          <div style={{maxWidth:960,margin:"0 auto"}}>
            <div style={{display:"flex",gap:6,marginBottom:16,overflowX:"auto",paddingBottom:4}}>
              {Array.from({length:Math.min(game.week+1,38)},(_,i)=>i+1).map(w=>(
                <button key={w} style={{background:w===game.week?"#3b82f6":"#1e293b",border:"none",color:w===game.week?"#fff":"#64748b",borderRadius:6,padding:"5px 12px",cursor:"pointer",fontSize:12,fontWeight:700,flexShrink:0}} onClick={()=>{}}>Wk {w}</button>
              ))}
            </div>
            <div style={{display:"grid",gridTemplateColumns:selFix?"1fr 360px":"1fr",gap:16}}>
              <div>
                {weekFix.map((f,i)=>{
                  const h=game.clubs.find(c=>c.id===f.home), a=game.clubs.find(c=>c.id===f.away);
                  const myMatch=f.home===game.playerClubId||f.away===game.playerClubId;
                  const isSel=selFix?.home===f.home&&selFix?.week===f.week;
                  return (
                    <div key={i} className={`fx${myMatch?" my":""}${isSel?" sel":""}`} onClick={()=>setSelFix(isSel?null:f)}>
                      <div style={{display:"flex",alignItems:"center",gap:6,flex:1,justifyContent:"flex-end"}}>
                        <span style={{fontWeight:700,fontSize:13,textAlign:"right"}}>{h?.name}</span>
                        <div style={{width:26,height:26,borderRadius:5,background:h?.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:900,color:"#fff"}}>{h?.shortName}</div>
                      </div>
                      <div style={{padding:"0 14px",fontFamily:"'Orbitron',sans-serif",fontWeight:900,fontSize:f.played?18:13,color:f.played?"#e2e8f0":"#334155",textAlign:"center",minWidth:72}}>
                        {f.played?`${f.homeGoals} – ${f.awayGoals}`:"vs"}
                      </div>
                      <div style={{display:"flex",alignItems:"center",gap:6,flex:1}}>
                        <div style={{width:26,height:26,borderRadius:5,background:a?.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:900,color:"#fff"}}>{a?.shortName}</div>
                        <span style={{fontWeight:700,fontSize:13}}>{a?.name}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {selFix && (()=>{
                const h=game.clubs.find(c=>c.id===selFix.home), a=game.clubs.find(c=>c.id===selFix.away), s=selFix.stats;
                return (
                  <div className="card" style={{height:"fit-content",position:"sticky",top:0}}>
                    <div style={{textAlign:"center",marginBottom:16}}>
                      <div style={{fontSize:10,color:"#475569",fontWeight:700,textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>Matchweek {selFix.week}</div>
                      <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:12}}>
                        <div style={{textAlign:"center"}}>
                          <div style={{width:42,height:42,borderRadius:10,background:h?.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:900,color:"#fff",margin:"0 auto 4px"}}>{h?.shortName}</div>
                          <div style={{fontSize:11,fontWeight:700}}>{h?.name}</div>
                        </div>
                        <div style={{fontFamily:"'Orbitron',sans-serif",fontWeight:900,fontSize:28,color:"#e2e8f0",minWidth:80,textAlign:"center"}}>
                          {selFix.played?`${selFix.homeGoals}–${selFix.awayGoals}`:"vs"}
                        </div>
                        <div style={{textAlign:"center"}}>
                          <div style={{width:42,height:42,borderRadius:10,background:a?.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:900,color:"#fff",margin:"0 auto 4px"}}>{a?.shortName}</div>
                          <div style={{fontSize:11,fontWeight:700}}>{a?.name}</div>
                        </div>
                      </div>
                    </div>
                    {selFix.played&&s&&<div style={{marginBottom:14}}><Bar label="Possession %" h={s.homePoss} a={s.awayPoss}/><Bar label="Shots" h={s.homeShots} a={s.awayShots}/><Bar label="On Target" h={s.homeSoT} a={s.awaySoT}/><Bar label="Corners" h={s.homeCorners} a={s.awayCorners}/></div>}
                    {selFix.played&&selFix.events.length>0&&(
                      <div>
                        <div style={{fontSize:10,color:"#475569",fontWeight:700,textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>Match Events</div>
                        <div style={{maxHeight:220,overflowY:"auto"}}>
                          {selFix.events.map((ev,i)=>{
                            const isH=ev.clubId===selFix.home;
                            return (
                              <div key={i} style={{display:"flex",alignItems:"center",gap:6,padding:"5px 0",borderBottom:"1px solid #1e293b",justifyContent:isH?"flex-start":"flex-end"}}>
                                {isH&&<span style={{fontSize:10,color:"#475569",minWidth:26}}>{ev.minute}'</span>}
                                <span style={{fontSize:13}}>{ev.type==="goal"?"⚽":"🟨"}</span>
                                <span style={{fontSize:11,fontWeight:600}}>{ev.type==="goal"?ev.scorerName:ev.playerName}</span>
                                {ev.assisterName&&<span style={{fontSize:10,color:"#475569"}}>({ev.assisterName})</span>}
                                {!isH&&<span style={{fontSize:10,color:"#475569",minWidth:26,textAlign:"right"}}>{ev.minute}'</span>}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                    {!selFix.played&&<div style={{textAlign:"center",color:"#475569",padding:16,fontSize:13}}>Match not played yet</div>}
                    <button style={{background:"none",border:"none",color:"#475569",cursor:"pointer",marginTop:10,fontSize:12}} onClick={()=>setSelFix(null)}>✕ Close</button>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* ── SQUAD ── */}
        {tab==="squad" && (
          <div style={{maxWidth:1050,margin:"0 auto"}}>
            <div style={{display:"flex",gap:6,marginBottom:14,flexWrap:"wrap"}}>
              {["all","GK","CB","LB","RB","CDM","CM","CAM","LW","RW","ST","CF"].map(p=>(
                <button key={p} onClick={()=>setSqFilter(p)} style={{background:sqFilter===p?"#3b82f6":"#1e293b",border:"none",color:sqFilter===p?"#fff":"#64748b",borderRadius:6,padding:"5px 11px",cursor:"pointer",fontSize:12,fontWeight:700}}>{p==="all"?"All":p}</button>
              ))}
            </div>
            <div className="card" style={{marginBottom:16}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
                <div style={{fontSize:14,fontWeight:700}}>Starting XI</div>
                <div style={{fontSize:12,color:"#94a3b8"}}>{(pc?.lineup||[]).length}/11 selected</div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:10}}>
                {(pc?.lineup||[]).map(id => {
                  const player = pc.squad.find(p=>p.id===id);
                  return player ? (
                    <button key={id} onClick={()=>toggleLineup(id)} style={{background:"#0c1425",border:"1px solid #3b82f6",borderRadius:10,padding:10,textAlign:"left",cursor:"pointer"}}>
                      <div style={{fontSize:12,color:"#94a3b8",marginBottom:4}}>{player.position}</div>
                      <div style={{fontWeight:700}}>{player.firstName} {player.lastName}</div>
                      <div style={{fontSize:11,color:"#64748b"}}>Remove</div>
                    </button>
                  ) : null;
                })}
                {Array.from({length:11 - (pc?.lineup?.length||0)},(_,i)=>(
                  <div key={i} style={{background:"#070f1e",borderRadius:10,padding:10,display:"flex",alignItems:"center",justifyContent:"center",color:"#475569",fontSize:12,border:"1px dashed #334155"}}>
                    {i===0?"Select your starting lineup":""}
                  </div>
                ))}
              </div>
              <div style={{fontSize:12,color:"#64748b",marginTop:10}}>Click a player row to add or remove them from your starting lineup.</div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:selPlayer?"1fr 330px":"1fr",gap:16}}>
              <div className="card" style={{padding:0,overflow:"hidden"}}>
                <div style={{overflowX:"auto"}}>
                  <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
                    <thead>
                      <tr style={{background:"#070f1e",color:"#475569",fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:0.5}}>
                        <th style={{padding:"9px 14px",textAlign:"left"}}>Player</th>
                        <th style={{padding:"9px 8px",textAlign:"center"}}>OVR</th>
                        <th style={{padding:"9px 8px",textAlign:"center"}}>Age</th>
                        {["PAC","SHO","PAS","DRI","DEF","PHY"].map(h=><th key={h} style={{padding:"9px 8px",textAlign:"center"}}>{h}</th>)}
                        <th style={{padding:"9px 8px",textAlign:"center"}}>Fit</th>
                        <th style={{padding:"9px 8px",textAlign:"center"}}>Role</th>
                        <th style={{padding:"9px 8px",textAlign:"center"}}>Status</th>
                        <th style={{padding:"9px 8px",textAlign:"center"}}>G/A</th>
                        <th style={{padding:"9px 14px",textAlign:"right"}}>Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(pc?.squad||[]).filter(p=>sqFilter==="all"||p.position===sqFilter).sort((a,b)=>["GK","CB","LB","RB","CDM","CM","CAM","LW","RW","ST","CF"].indexOf(a.position)-["GK","CB","LB","RB","CDM","CM","CAM","LW","RW","ST","CF"].indexOf(b.position)||b.overall-a.overall).map(p=>(
                        <tr key={p.id} className={`pr${selPlayer?.id===p.id?" sel":""}`} onClick={()=>{setSelPlayer(selPlayer?.id===p.id?null:p); toggleLineup(p.id);}}>
                          <td style={{padding:"8px 14px"}}>
                            <div style={{display:"flex",alignItems:"center",gap:8}}>
                              <span style={{fontSize:10,fontWeight:800,color:"#fff",background:posColor(p.position),padding:"2px 5px",borderRadius:4,minWidth:28,textAlign:"center"}}>{p.position}</span>
                              <div>
                                <div style={{fontWeight:700}}>{p.firstName} {p.lastName}</div>
                                <div style={{fontSize:11,color:"#475569"}}>{p.nationality}</div>
                              </div>
                              {p.injured&&<span style={{fontSize:10,background:"#450a0a",color:"#fca5a5",padding:"2px 5px",borderRadius:4}}>INJ {p.injuryWeeks}w</span>}
                            </div>
                          </td>
                          <td style={{padding:"8px",textAlign:"center"}}><OVR r={p.overall}/></td>
                          <td style={{padding:"8px",textAlign:"center",color:"#64748b"}}>{p.age}</td>
                          {[p.attrs.pace,p.attrs.shooting,p.attrs.passing,p.attrs.dribbling,p.attrs.defending,p.attrs.physical].map((v,vi)=>(
                            <td key={vi} style={{padding:"8px",textAlign:"center",color:v>=80?"#22c55e":v>=70?"#60a5fa":v>=60?"#94a3b8":"#ef4444",fontWeight:700}}>{p.position==="GK"&&vi===1?"—":v}</td>
                          ))}
                          <td style={{padding:"8px",textAlign:"center"}}>
                            <div style={{display:"flex",alignItems:"center",gap:3}}>
                              <div style={{flex:1,height:4,background:"#1e293b",borderRadius:2,overflow:"hidden"}}><div style={{width:`${p.fitness}%`,height:"100%",background:p.fitness>70?"#22c55e":p.fitness>40?"#d97706":"#ef4444"}}/></div>
                              <span style={{fontSize:10,color:"#475569",minWidth:24}}>{Math.round(p.fitness)}%</span>
                            </div>
                          </td>
                          <td style={{padding:"8px",textAlign:"center",fontSize:11,color:"#64748b"}}>{p.role}</td>
                          <td style={{padding:"8px",textAlign:"center",fontSize:12,color:pc.lineup?.includes(p.id)?"#22c55e":"#64748b"}}>{pc.lineup?.includes(p.id)?"Starting":"Bench"}</td>
                          <td style={{padding:"8px 14px",textAlign:"right",color:"#475569",fontSize:12}}>{fmt(p.value)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              {selPlayer&&<PlayerCard p={selPlayer} canSell onSell={sell} budget={game.budget}/>}
            </div>
          </div>
        )}

        {/* ── TACTICS ── */}
        {tab==="tactics" && (
          <div style={{maxWidth:800,margin:"0 auto"}}>
            <div className="card">
              <div style={{fontSize:16,fontWeight:700,marginBottom:16}}>Tactical Style: {pc?.tacticalStyle}</div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:16}}>
                {Object.entries(pc?.tactics || {}).map(([key, value]) => (
                  <div key={key}>
                    <label style={{fontSize:12,color:"#64748b",fontWeight:600,textTransform:"capitalize"}}>{key.replace(/([A-Z])/g, ' $1')}</label>
                    <div style={{marginTop:4}}>
                      {Array.isArray(TACTICAL_INSTRUCTIONS[key]) ? (
                        <select value={value} onChange={(e) => {
                          setGame(prev => {
                            const g = JSON.parse(JSON.stringify(prev));
                            const club = g.clubs.find(c => c.id === g.playerClubId);
                            if (club) club.tactics[key] = e.target.value;
                            return g;
                          });
                        }} style={{width:"100%",padding:"6px",background:"#1e293b",border:"1px solid #334155",borderRadius:4,color:"#e2e8f0"}}>
                          {TACTICAL_INSTRUCTIONS[key].map(v => <option key={v} value={v}>{v}</option>)}
                        </select>
                      ) : (
                        <input type="range" min="1" max="10" value={value} onChange={(e) => {
                          setGame(prev => {
                            const g = JSON.parse(JSON.stringify(prev));
                            const club = g.clubs.find(c => c.id === g.playerClubId);
                            if (club) club.tactics[key] = parseInt(e.target.value);
                            return g;
                          });
                        }} style={{width:"100%"}} />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── STAFF ── */}
        {tab==="staff" && (
          <div style={{maxWidth:800,margin:"0 auto"}}>
            <div className="card">
              <div style={{fontSize:16,fontWeight:700,marginBottom:16}}>Staff</div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(250px,1fr))",gap:16}}>
                {pc?.staff.map((s, i) => (
                  <div key={i} style={{padding:12,background:"#1e293b",borderRadius:8}}>
                    <div style={{fontWeight:600}}>{s.role}</div>
                    <div style={{fontSize:12,color:"#64748b",marginTop:4}}>Quality: {s.quality}/100</div>
                    <div style={{marginTop:8,height:4,background:"#334155",borderRadius:2,overflow:"hidden"}}>
                      <div style={{width:`${s.quality}%`,height:"100%",background:"#22c55e"}}/>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── TRAINING ── */}
        {tab==="training" && (
          <div style={{maxWidth:800,margin:"0 auto"}}>
            <div className="card">
              <div style={{fontSize:16,fontWeight:700,marginBottom:16}}>Training</div>
              <div>
                <label style={{fontSize:14,color:"#64748b"}}>Training Intensity: {pc?.trainingIntensity}/10</label>
                <input type="range" min="1" max="10" value={pc?.trainingIntensity || 5} onChange={(e) => {
                  setGame(prev => {
                    const g = JSON.parse(JSON.stringify(prev));
                    const club = g.clubs.find(c => c.id === g.playerClubId);
                    if (club) club.trainingIntensity = parseInt(e.target.value);
                    return g;
                  });
                }} style={{width:"100%",marginTop:8}} />
              </div>
              <div style={{marginTop:16,fontSize:12,color:"#475569"}}>Higher intensity improves development but increases injury risk.</div>
            </div>
          </div>
        )}

        {/* ── YOUTH ── */}
        {tab==="youth" && (
          <div style={{maxWidth:800,margin:"0 auto"}}>
            <div className="card">
              <div style={{fontSize:16,fontWeight:700,marginBottom:16}}>Youth Academy</div>
              <div style={{display:"flex",alignItems:"center",gap:16,marginBottom:16}}>
                <div>
                  <div style={{fontSize:12,color:"#64748b"}}>Academy Quality</div>
                  <div style={{fontSize:18,fontWeight:700}}>{pc?.youthAcademy.quality}/100</div>
                </div>
                <div style={{flex:1,height:8,background:"#1e293b",borderRadius:4,overflow:"hidden"}}>
                  <div style={{width:`${pc?.youthAcademy.quality}%`,height:"100%",background:"#60a5fa"}}/>
                </div>
              </div>
              <div>
                <div style={{fontSize:14,fontWeight:600,marginBottom:8}}>Youth Prospects</div>
                {pc?.youthAcademy.prospects.length > 0 ? (
                  pc.youthAcademy.prospects.map(p => (
                    <div key={p.id} style={{padding:8,background:"#1e293b",borderRadius:6,marginBottom:6}}>
                      {p.firstName} {p.lastName} - {p.position} - Age {p.age} - OVR {p.overall}
                    </div>
                  ))
                ) : (
                  <div style={{color:"#475569"}}>No prospects yet.</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── MANAGER ── */}
        {tab==="manager" && (
          <div style={{maxWidth:800,margin:"0 auto"}}>
            <div className="card">
              <div style={{fontSize:16,fontWeight:700,marginBottom:16}}>Manager Profile</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:16}}>
                <div>
                  <div style={{fontSize:12,color:"#64748b"}}>Reputation</div>
                  <div style={{fontSize:24,fontWeight:900}}>{game.manager.reputation}/100</div>
                  <div style={{height:4,background:"#1e293b",borderRadius:2,overflow:"hidden",marginTop:4}}>
                    <div style={{width:`${game.manager.reputation}%`,height:"100%",background:"#22c55e"}}/>
                  </div>
                </div>
                <div>
                  <div style={{fontSize:12,color:"#64748b"}}>Salary</div>
                  <div style={{fontSize:24,fontWeight:900,color:"#22c55e"}}>{fmt(game.manager.salary)}</div>
                  <div style={{fontSize:12,color:"#64748b",marginTop:4}}>Contract: {game.manager.contractEnd} seasons</div>
                </div>
              </div>
              <div style={{fontSize:14,fontWeight:600,marginBottom:8}}>National Team</div>
              {game.nationalTeam ? (
                <div style={{color:"#22c55e"}}>Managing {NATIONAL_TEAMS.find(nt => nt.id === game.nationalTeam)?.name}</div>
              ) : (
                <button style={{background:"#3b82f6",border:"none",color:"#fff",padding:"8px 16px",borderRadius:6,cursor:"pointer"}} onClick={() => {
                  const nt = pick(NATIONAL_TEAMS);
                  setGame(prev => ({ ...prev, nationalTeam: nt.id }));
                  toast(`Appointed manager of ${nt.name}!`, "success");
                }}>Apply for National Team Job</button>
              )}
              {game.manager.offers.length > 0 ? (
                game.manager.offers.map((offer, i) => (
                  <div key={i} style={{background:"#1e293b",borderRadius:8,padding:12,marginBottom:8}}>
                    <div style={{fontWeight:600}}>{offer.clubName}</div>
                    <div style={{fontSize:12,color:"#64748b"}}>Salary: {fmt(offer.salary)} | Contract: {offer.contract} seasons</div>
                    <button style={{marginTop:8,background:"#22c55e",border:"none",color:"#fff",padding:"6px 12px",borderRadius:4,cursor:"pointer"}} onClick={() => {
                      // Accept offer logic
                      toast(`Accepted offer from ${offer.clubName}!`, "success");
                    }}>Accept</button>
                  </div>
                ))
              ) : (
                <div style={{color:"#475569"}}>No offers at the moment.</div>
              )}
            </div>
          </div>
        )}

        {/* ── TRANSFERS ── */}
        {tab==="transfers" && (
          <div style={{maxWidth:1050,margin:"0 auto"}}>
            <div style={{display:"flex",gap:0,marginBottom:16,borderBottom:"1px solid #1e293b"}}>
              {[["listed","Transfer Listed"],["free","Free Agents"],["log","Transfer Log"]].map(([id,label])=>(
                <button key={id} className={`nb${tTab===id?" on":""}`} onClick={()=>{setTTab(id);setSelPlayer(null);}}>{label}</button>
              ))}
            </div>
            {tTab!=="log"&&(()=>{
              const players=tTab==="listed"?game.market.listed:game.market.freeAgents;
              return (
                <div style={{display:"grid",gridTemplateColumns:selPlayer?"1fr 330px":"1fr",gap:16}}>
                  <div className="card" style={{padding:0,overflow:"hidden"}}>
                    <div style={{overflowX:"auto"}}>
                      <table style={{width:"100%",borderCollapse:"collapse",fontSize:13}}>
                        <thead>
                          <tr style={{background:"#070f1e",color:"#475569",fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:0.5}}>
                            <th style={{padding:"9px 14px",textAlign:"left"}}>Player</th>
                            <th style={{padding:"9px 8px",textAlign:"center"}}>OVR</th>
                            <th style={{padding:"9px 8px",textAlign:"center"}}>Age</th>
                            <th style={{padding:"9px 8px",textAlign:"center"}}>Pos</th>
                            {tTab==="listed"&&<th style={{padding:"9px 8px",textAlign:"center"}}>Club</th>}
                            <th style={{padding:"9px 14px",textAlign:"right"}}>Fee</th>
                          </tr>
                        </thead>
                        <tbody>
                          {players.sort((a,b)=>b.overall-a.overall).map(p=>(
                            <tr key={p.id} className={`pr${selPlayer?.id===p.id?" sel":""}`} onClick={()=>setSelPlayer(selPlayer?.id===p.id?null:p)}>
                              <td style={{padding:"8px 14px"}}><div style={{fontWeight:700}}>{p.firstName} {p.lastName}</div><div style={{fontSize:11,color:"#475569"}}>{p.nationality}</div></td>
                              <td style={{padding:"8px",textAlign:"center"}}><OVR r={p.overall}/></td>
                              <td style={{padding:"8px",textAlign:"center",color:"#64748b"}}>{p.age}</td>
                              <td style={{padding:"8px",textAlign:"center"}}><span style={{fontSize:11,fontWeight:800,color:"#fff",background:posColor(p.position),padding:"2px 5px",borderRadius:4}}>{p.position}</span></td>
                              {tTab==="listed"&&<td style={{padding:"8px",textAlign:"center",fontSize:11,color:"#475569"}}>{p.clubName}</td>}
                              <td style={{padding:"8px 14px",textAlign:"right",fontWeight:700,color:tTab==="free"?"#22c55e":"#e2e8f0"}}>{tTab==="free"?"FREE":fmt(p.value)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                  {selPlayer&&<PlayerCard p={selPlayer} isFree={tTab==="free"} canBuy budget={game.budget} onBuy={(p)=>buy(p,p.clubId)}/>}
                </div>
              );
            })()}
            {tTab==="log"&&(
              <div className="card">
                <div style={{fontSize:11,fontWeight:700,color:"#475569",textTransform:"uppercase",letterSpacing:1,marginBottom:12}}>Transfer History</div>
                {game.transferLog.length===0?<div style={{color:"#475569",textAlign:"center",padding:40}}>No transfers completed yet</div>:game.transferLog.map((t,i)=>(
                  <div key={i} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"10px 0",borderBottom:"1px solid #1e293b"}}>
                    <div style={{display:"flex",alignItems:"center",gap:10}}>
                      <div style={{width:28,height:28,borderRadius:6,background:t.type==="buy"?"#052e16":"#450a0a",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14}}>{t.type==="buy"?"↓":"↑"}</div>
                      <div><div style={{fontWeight:700,fontSize:13}}>{t.name}</div><div style={{fontSize:11,color:"#475569"}}>Week {t.week} · {t.type==="buy"?"Signed":"Sold"}</div></div>
                    </div>
                    <div style={{fontWeight:800,color:t.type==="buy"?"#ef4444":"#22c55e"}}>{t.type==="buy"?"-":"+"}{fmt(t.fee)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── STATS ── */}
        {tab==="stats" && (
          <div style={{maxWidth:1000,margin:"0 auto",display:"grid",gridTemplateColumns:"1fr 1fr",gap:16}}>
            <div className="card">
              <div style={{fontSize:11,fontWeight:700,color:"#475569",textTransform:"uppercase",letterSpacing:1,marginBottom:12}}>League Top Scorers</div>
              {game.clubs.flatMap(c=>c.squad.map(p=>({...p,cn:c.name,cc:c.color}))).sort((a,b)=>b.goals-a.goals).slice(0,15).map((p,i)=>(
                <div key={p.id} style={{display:"flex",alignItems:"center",gap:10,padding:"7px 0",borderBottom:"1px solid #1e293b"}}>
                  <div style={{width:22,fontSize:12,fontWeight:900,color:i<3?"#fbbf24":"#334155",textAlign:"center"}}>{i+1}</div>
                  <div style={{width:26,height:26,borderRadius:5,background:p.cc,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:900,color:"#fff"}}>{p.cn.slice(0,3).toUpperCase()}</div>
                  <div style={{flex:1,minWidth:0}}><div style={{fontWeight:700,fontSize:13,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{p.firstName[0]}. {p.lastName}</div><div style={{fontSize:11,color:"#475569"}}>{p.cn}</div></div>
                  <div style={{fontSize:20,fontWeight:900,color:"#f97316"}}>{p.goals}</div>
                </div>
              ))}
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:16}}>
              <div className="card">
                <div style={{fontSize:11,fontWeight:700,color:"#475569",textTransform:"uppercase",letterSpacing:1,marginBottom:12}}>Table Leaders</div>
                {table.slice(0,8).map((club,i)=>(
                  <div key={club.id} style={{display:"flex",alignItems:"center",gap:10,padding:"6px 0"}}>
                    <div style={{width:20,fontSize:12,fontWeight:700,color:"#475569"}}>{i+1}</div>
                    <div style={{width:26,height:26,borderRadius:5,background:club.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:900,color:"#fff"}}>{club.shortName}</div>
                    <div style={{flex:1,fontSize:13,fontWeight:club.id===game.playerClubId?800:500}}>{club.name}</div>
                    <div style={{fontSize:14,fontWeight:900}}>{club.stats.points}pts</div>
                    <div style={{fontSize:11,color:"#475569"}}>{club.stats.gf}:{club.stats.ga}</div>
                  </div>
                ))}
              </div>
              <div className="card">
                <div style={{fontSize:11,fontWeight:700,color:"#475569",textTransform:"uppercase",letterSpacing:1,marginBottom:12}}>Your Season Stats</div>
                {[["Played",pc?.stats.played],["Won",pc?.stats.won],["Drawn",pc?.stats.drawn],["Lost",pc?.stats.lost],["Goals Scored",pc?.stats.gf],["Goals Conceded",pc?.stats.ga],["Goal Diff",pc?.stats.gd>0?"+"+pc?.stats.gd:pc?.stats.gd],["Win Rate",pc?.stats.played?`${Math.round(pc.stats.won/pc.stats.played*100)}%`:"0%"],["Squad Avg OVR",Math.round((pc?.squad||[]).reduce((s,p)=>s+p.overall,0)/Math.max(pc?.squad?.length||1,1))],["Top Scorer",(()=>{const p=[...(pc?.squad||[])].sort((a,b)=>b.goals-a.goals)[0];return p?`${p.firstName[0]}. ${p.lastName} (${p.goals})`:"—";})()]].map(([l,v])=>(
                  <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"6px 0",borderBottom:"1px solid #1e293b",fontSize:13}}>
                    <span style={{color:"#475569"}}>{l}</span><span style={{fontWeight:700}}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function PlayerCard({ p, canSell, canBuy, isFree, onSell, onBuy, budget }) {
  return (
    <div style={{background:"#0c1425",border:"1px solid #1e293b",borderRadius:12,padding:16,height:"fit-content",position:"sticky",top:0}}>
      <div style={{textAlign:"center",marginBottom:14}}>
        <OVR r={p.overall} size="lg"/>
        <div style={{marginTop:8,fontWeight:800,fontSize:16}}>{p.firstName} {p.lastName}</div>
        <div style={{color:"#475569",fontSize:12}}>{p.nationality} · Age {p.age}</div>
        <div style={{display:"flex",justifyContent:"center",gap:8,marginTop:6}}>
          <span style={{fontSize:12,background:posColor(p.position),color:"#fff",padding:"3px 8px",borderRadius:5,fontWeight:800}}>{p.position}</span>
          <span style={{fontSize:12,background:"#1e293b",color:"#64748b",padding:"3px 8px",borderRadius:5}}>POT {p.potential}</span>
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:14}}>
        {Object.entries(p.attrs).filter(([k])=>k!=="goalkeeping"||p.position==="GK").map(([k,v])=>(
          <div key={k} style={{background:"#070f1e",borderRadius:6,padding:"7px 9px"}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:3}}>
              <span style={{fontSize:10,color:"#475569",textTransform:"uppercase",fontWeight:700}}>{k.slice(0,3).toUpperCase()}</span>
              <span style={{fontSize:12,fontWeight:800,color:v>=80?"#22c55e":v>=70?"#60a5fa":v>=60?"#94a3b8":"#ef4444"}}>{v}</span>
            </div>
            <div style={{height:3,background:"#1e293b",borderRadius:2,overflow:"hidden"}}><div style={{width:`${v}%`,height:"100%",background:v>=80?"#22c55e":v>=70?"#60a5fa":v>=60?"#475569":"#ef4444"}}/></div>
          </div>
        ))}
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:6,marginBottom:12}}>
        {[["Goals",p.goals,"#f97316"],["Assists",p.assists,"#60a5fa"],["Apps",p.appearances,"#94a3b8"]].map(([l,v,c])=>(
          <div key={l} style={{background:"#070f1e",borderRadius:6,padding:"7px",textAlign:"center"}}>
            <div style={{fontSize:18,fontWeight:900,color:c}}>{v}</div>
            <div style={{fontSize:10,color:"#475569"}}>{l}</div>
          </div>
        ))}
      </div>
      <div style={{fontSize:12,marginBottom:8}}>
        {[["Value",isFree?"FREE":fmt(p.value)],["Wage",`£${(p.wage/1000).toFixed(0)}K/w`]].map(([l,v])=>(
          <div key={l} style={{display:"flex",justifyContent:"space-between",padding:"5px 0",borderBottom:"1px solid #1e293b"}}>
            <span style={{color:"#475569"}}>{l}</span><span style={{fontWeight:700,color:l==="Value"&&isFree?"#22c55e":"inherit"}}>{v}</span>
          </div>
        ))}
      </div>
      {p.injured&&<div style={{background:"#450a0a",color:"#fca5a5",borderRadius:6,padding:"7px 10px",fontSize:12,marginBottom:10,textAlign:"center"}}>Injured — {p.injuryWeeks} week{p.injuryWeeks!==1?"s":""} remaining</div>}
      {canBuy&&<button className="bs" style={{width:"100%"}} disabled={!isFree&&budget<p.value} onClick={()=>onBuy&&onBuy(p)}>{isFree?"Sign Free Agent":`Buy for ${fmt(p.value)}`}</button>}
      {canSell&&<button className="bd" style={{width:"100%",marginTop:canBuy?8:0}} onClick={()=>onSell&&onSell(p)}>Sell for {fmt(p.value)}</button>}
    </div>
  );
}

function SelectScreen({ onSelect }) {
  const [selectedLeague, setSelectedLeague] = useState("eng_prem");
  const [search, setSearch] = useState("");
  const [hov, setHov] = useState(null);
  const league = LEAGUES.find(l => l.id === selectedLeague);
  const f = league.clubs.filter(c=>c.name.toLowerCase().includes(search.toLowerCase()));
  return (
    <div style={{minHeight:"100vh",background:"#030712",color:"#e2e8f0",fontFamily:"'DM Sans','Segoe UI',sans-serif",display:"flex",flexDirection:"column",alignItems:"center",padding:"40px 20px"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600;700;800;900&family=Orbitron:wght@700;900&display=swap');*{box-sizing:border-box;margin:0;padding:0;}::-webkit-scrollbar{width:4px;}::-webkit-scrollbar-thumb{background:#334155;}input{outline:none;font-family:inherit;}`}</style>
      <div style={{textAlign:"center",marginBottom:36}}>
        <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:11,fontWeight:700,letterSpacing:4,color:"#3b82f6",textTransform:"uppercase",marginBottom:10}}>⚽ Season 2024/25</div>
        <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:38,fontWeight:900,lineHeight:1.1,marginBottom:10,background:"linear-gradient(135deg,#fff,#94a3b8)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>Football<br/>Manager</div>
        <div style={{color:"#475569",fontSize:15}}>Choose your league and club to begin your managerial career</div>
      </div>
      <select value={selectedLeague} onChange={e=>setSelectedLeague(e.target.value)} style={{background:"#0c1425",border:"1px solid #1e293b",borderRadius:10,padding:"11px 18px",color:"#e2e8f0",fontSize:14,width:"100%",maxWidth:420,marginBottom:16}}>
        {LEAGUES.map(l => <option key={l.id} value={l.id}>{l.name} ({l.country})</option>)}
      </select>
      <input placeholder="🔍 Search clubs..." value={search} onChange={e=>setSearch(e.target.value)} style={{background:"#0c1425",border:"1px solid #1e293b",borderRadius:10,padding:"11px 18px",color:"#e2e8f0",fontSize:14,width:"100%",maxWidth:420,marginBottom:24}}/>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(210px,1fr))",gap:12,width:"100%",maxWidth:1100}}>
        {f.map(club=>(
          <div key={club.id} onMouseEnter={()=>setHov(club.id)} onMouseLeave={()=>setHov(null)} onClick={()=>onSelect(selectedLeague, club.id)}
            style={{background:hov===club.id?"#0c1425":"#070f1e",border:`1px solid ${hov===club.id?club.color:"#1e293b"}`,borderRadius:14,padding:18,cursor:"pointer",transition:"all 0.18s",transform:hov===club.id?"translateY(-2px)":"none",boxShadow:hov===club.id?`0 8px 24px ${club.color}22`:"none"}}>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12}}>
              <div style={{width:46,height:46,borderRadius:10,background:club.color,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:900,color:"#fff",flexShrink:0}}>{club.shortName}</div>
              <div><div style={{fontWeight:800,fontSize:14,lineHeight:1.2}}>{club.name}</div><div style={{fontSize:12,color:"#475569"}}>{club.city}</div></div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:5}}>
              {[["Reputation",club.reputation+"/100"],["Budget","£"+club.budget+"M"],["Stadium",club.stadium],["Prestige",club.reputation>=85?"Elite":club.reputation>=75?"High":club.reputation>=65?"Mid":"Lower"]].map(([l,v])=>(
                <div key={l} style={{background:"#030712",borderRadius:6,padding:"5px 8px"}}>
                  <div style={{fontSize:9,color:"#475569",textTransform:"uppercase",fontWeight:700,letterSpacing:0.5}}>{l}</div>
                  <div style={{fontSize:11,fontWeight:700,marginTop:1,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{marginTop:10,height:3,background:"#1e293b",borderRadius:2,overflow:"hidden"}}>
              <div style={{width:`${club.reputation}%`,height:"100%",background:club.color,transition:"width 0.3s"}}/>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
