// ═══════════════════════════════════════════════════════════════════════════
// GAME ENGINE - Core mechanics for football manager simulation
// ═══════════════════════════════════════════════════════════════════════════

export const TRANSFER_STATUS = {
  NONE: "none",
  BID_MADE: "bid_made",
  OFFER_ACCEPTED: "accepted",
  LOAN_AGREED: "loan",
  SWAP_PROPOSED: "swap",
  REJECTED: "rejected"
};

export const INJURY_SEVERITY = {
  NONE: 0,
  MINOR: 1,
  MODERATE: 2,
  SEVERE: 3,
  LONG_TERM: 4
};

export const MATCH_STORY_EVENTS = [
  "early_red_card", "penalty_drama", "late_equalizer", "hat_trick", 
  "keeper_masterclass", "own_goal", "controversial_call", "dramatic_miss",
  "last_minute_winner", "disallowed_goal", "injury_blow", "red_card_drama"
];

export const PERSONALITY_EFFECTS = {
  "Professional": { morale: 10, consistency: 5, loyalty: 5, salary: 0.95 },
  "Leader": { morale: 5, teamChem: 8, consistency: 3, reInjuryRisk: -0.1 },
  "Inconsistent": { consistency: -10, morale: -2, salary: 0.85 },
  "Fragile": { morale: -10, reInjuryRisk: 0.15, consistency: -5 },
  "Difficult": { morale: -5, teamChem: -8, loyalty: -10, salary: 1.1 },
  "Loyal": { morale: 5, teamChem: 5, loyalty: 10, salary: 0.9 },
  "Ambitious": { morale: 5, development: 1.2, salary: 1.15, loyalty: -3 },
  "Mentor": { morale: 2, youngsterDev: 1.3, teamChem: 8, salary: 0.95 }
};

export const BOARD_EXPECTATIONS = {
  "avoidRelegation": { minLeaguePos: 17, failure: "relegation" },
  "topHalf": { minLeaguePos: 10, failure: "poor season" },
  "topFour": { minLeaguePos: 4, failure: "missed europe" },
  "leagueTitle": { minLeaguePos: 1, failure: "missed title" },
  "euroCampaign": { minPoints: 50, failure: "no europe" },
  "developYouth": { youthPromoted: 2, failure: "youth neglect" },
  "attractiveFootball": { possession: 50, failure: "boring tactics" }
};

export const AWARDS = [
  "topScorer", "goldenGlove", "playerOfYear", "youngPlayer", 
  "managerOfYear", "bestDefense", "mostAssists"
];

// ═════════════════════════════════════════════════════════════════════════
// FINANCIAL SYSTEM
// ═════════════════════════════════════════════════════════════════════════

export function initClubFinances(club) {
  return {
    weeklyRevenue: club.reputation * 50000 + 200000,
    weeklyExpenses: 0,
    sponsorshipValue: 50000 + club.reputation * 30000,
    ticketIncome: 500000 + club.reputation * 100000,
    transferDebt: 0,
    balance: club.budget * 1000000,
    history: []
  };
}

export function updateFinances(club, week) {
  const fin = club.finances;
  let expenses = 0;
  
  // Player wages
  club.squad.forEach(p => {
    expenses += p.wage;
  });
  
  // Staff salaries
  if (club.staff) {
    club.staff.forEach(s => {
      expenses += (s.quality / 100) * 15000;
    });
  }
  
  // Facilities maintenance
  expenses += club.budget / 50;
  
  const weeklyBudget = fin.weeklyRevenue - expenses;
  fin.balance += weeklyBudget;
  fin.history.push({ week, revenue: fin.weeklyRevenue, expenses, balance: fin.balance });
  
  return fin.balance;
}

// ═════════════════════════════════════════════════════════════════════════
// INJURY SYSTEM
// ═════════════════════════════════════════════════════════════════════════

export function getInjurySeverity(injury) {
  if (!injury) return INJURY_SEVERITY.NONE;
  const weeks = injury.weeksRemaining || 0;
  if (weeks <= 1) return INJURY_SEVERITY.MINOR;
  if (weeks <= 3) return INJURY_SEVERITY.MODERATE;
  if (weeks <= 8) return INJURY_SEVERITY.SEVERE;
  return INJURY_SEVERITY.LONG_TERM;
}

export function causeInjury(player, severity = INJURY_SEVERITY.MODERATE) {
  const weeksMap = {
    [INJURY_SEVERITY.MINOR]: [1, 2],
    [INJURY_SEVERITY.MODERATE]: [2, 4],
    [INJURY_SEVERITY.SEVERE]: [4, 8],
    [INJURY_SEVERITY.LONG_TERM]: [8, 16]
  };
  
  const [min, max] = weeksMap[severity];
  const weeks = Math.floor(Math.random() * (max - min + 1)) + min;
  
  return {
    type: ["muscle", "fracture", "ligament", "concussion"][Math.floor(Math.random() * 4)],
    severity,
    weeksRemaining: weeks,
    recoveryWeeks: weeks,
    reInjuryRisk: Math.random() * 0.3
  };
}

export function updateInjury(player) {
  if (!player.injury) return;
  
  const pers = player.personality || "Professional";
  const recovery = PERSONALITY_EFFECTS[pers]?.reInjuryRisk || 0;
  
  player.injury.weeksRemaining--;
  
  // Risk of re-injury if rushed back
  if (player.injury.weeksRemaining <= 0) {
    if (Math.random() < (player.injury.reInjuryRisk * 0.5 + recovery)) {
      player.injury.weeksRemaining = Math.floor(Math.random() * 3) + 1;
      return { reInjury: true };
    } else {
      player.injury = null;
      player.fitness = 70;
      return { recovered: true };
    }
  }
  
  // Gradual fitness recovery
  if (player.injury.weeksRemaining > 0) {
    player.fitness = Math.min(100, player.fitness + 15);
  }
  
  return { recovering: true };
}

// ═════════════════════════════════════════════════════════════════════════
// MORALE & CHEMISTRY SYSTEM
// ═════════════════════════════════════════════════════════════════════════

export function getMoraleModifier(player, club, context = {}) {
  let mod = 0;
  
  // Playing time
  if (context.isInLineup) mod += 3;
  else if (player.appearances > 0) mod -= 1;
  
  // Results
  if (context.lastResult === "W") mod += 4;
  else if (context.lastResult === "L") mod -= 5;
  
  // Contract status
  if (context.contractOffered) mod -= 2; // Unsettled
  if (context.contractSigned) mod += 5;
  
  // Manager favoritism
  if (context.isCaptain) mod += 8;
  if (context.justBenched && player.overall > 75) mod -= 6;
  
  // Personality
  const pers = PERSONALITY_EFFECTS[player.personality];
  if (pers?.morale) mod += pers.morale / 10;
  
  // Form effect
  mod += (player.form - 70) * 0.05;
  
  return Math.round(mod);
}

export function getChemistryBonus(players, personalities) {
  let bonus = 0;
  
  // Leaders improve chemistry
  const leaders = personalities.filter(p => p === "Leader").length;
  bonus += leaders * 2;
  
  // Difficult players hurt chemistry
  const difficult = personalities.filter(p => p === "Difficult").length;
  bonus -= difficult * 3;
  
  // Professional players stabilize
  const professional = personalities.filter(p => p === "Professional").length;
  bonus += professional;
  
  // Loyalty creates bonds
  personalities.filter(p => p === "Loyal").forEach(() => {
    bonus += 1.5;
  });
  
  return Math.round(bonus);
}

// ═════════════════════════════════════════════════════════════════════════
// PLAYER GROWTH & DECLINE
// ═════════════════════════════════════════════════════════════════════════

export function updatePlayerDevelopment(player) {
  const age = player.age;
  let growth = 0;
  
  // Young players grow
  if (age < 23) {
    const progression = player.potential - player.overall;
    growth = Math.max(0.5, progression * 0.05);
    
    // Personality affects growth
    if (player.personality === "Ambitious") growth *= 1.3;
    if (player.personality === "Inconsistent") growth *= 0.7;
  }
  // Prime players stabilize
  else if (age < 30) {
    growth = 0;
  }
  // Old players decline
  else {
    const declineRate = (age - 30) * 0.3;
    growth = -declineRate;
  }
  
  player.overall = Math.max(40, Math.min(player.potential, player.overall + growth));
  
  // Attribute variance
  const attrs = player.attrs;
  for (const attr in attrs) {
    if (Math.random() < 0.3) {
      attrs[attr] = Math.max(20, Math.min(99, attrs[attr] + (growth > 0 ? rnd(0, 2) : rnd(-2, 0))));
    }
  }
}

// ═════════════════════════════════════════════════════════════════════════
// TACTICS INFLUENCE
// ═════════════════════════════════════════════════════════════════════════

export function getTacticalModifier(tactics, style) {
  let mod = 0;
  
  // High press increases intensity but tires players
  if (tactics.pressingIntensity > 7 && style !== "possession") mod -= 3;
  
  // Possession reduces randomness
  if (tactics.passingStyle === "Slow" && tactics.attackingWidth > 6) mod += 2;
  
  // Direct play helps target men
  if (tactics.passingStyle === "Fast" && tactics.longBallTendency > 6) mod += 1;
  
  // Low block frustrates stronger teams
  if (tactics.defensiveLine < 4 && tactics.riskLevel < 4) mod += 2;
  
  // Counter attacks punish weak defenses
  if (style === "counter" && tactics.pressingIntensity < 5) mod += 1;
  
  return mod;
}

// ═════════════════════════════════════════════════════════════════════════
// RIVALRY SYSTEM
// ═════════════════════════════════════════════════════════════════════════

export function initializeRivalries() {
  return {
    // Regional/city rivals
    "london": [1, 2, 3, 13, 14, 16],
    "manchester": [4, 5],
    "liverpool": [3, 15],
    "merseyside": [3, 15],
    // El Clásico equivalent
    "el_clasico": [21, 22],
    "milan_derby": [42, 43],
    "manchester_derby": [4, 5],
    "big_derby": [21, 22]
  };
}

export function isRivalry(club1Id, club2Id, rivalries) {
  for (const rivals of Object.values(rivalries)) {
    if (rivals.includes(club1Id) && rivals.includes(club2Id)) {
      return true;
    }
  }
  return false;
}

export function getRivalryBonus(club1Id, club2Id, rivalries) {
  if (isRivalry(club1Id, club2Id, rivalries)) {
    return { moodBonus: 5, tensionMultiplier: 1.3, storyEventChance: 1.5 };
  }
  return { moodBonus: 0, tensionMultiplier: 1, storyEventChance: 1 };
}

// ═════════════════════════════════════════════════════════════════════════
// MATCH STORY ENGINE
// ═════════════════════════════════════════════════════════════════════════

export function generateMatchStorylines(homeClub, awayClub, goals, stats, rivalries) {
  const stories = [];
  const rivalry = getRivalryBonus(homeClub.id, awayClub.id, rivalries);
  
  // Red card drama
  if (Math.random() < 0.15) {
    stories.push({
      type: "red_card",
      minute: Math.floor(Math.random() * 85) + 5,
      team: Math.random() > 0.5 ? homeClub.name : awayClub.name,
      text: "STRAIGHT RED! Dramatic sending off changes the game!"
    });
  }
  
  // Penalty drama
  if (Math.random() < 0.25) {
    stories.push({
      type: "penalty",
      minute: Math.floor(Math.random() * 85) + 5,
      text: "PENALTY! Controversial decision awarded. VAR review..."
    });
  }
  
  // Late equalizer
  if (goals.home !== goals.away && Math.random() < 0.35) {
    const trailing = goals.home > goals.away ? awayClub.name : homeClub.name;
    stories.push({
      type: "late_equalizer",
      minute: 85 + Math.floor(Math.random() * 8),
      text: `DRAMA! ${trailing} scores a dramatic late equalizer!`
    });
  }
  
  // Hat-trick
  if (goals.home >= 3 || goals.away >= 3) {
    stories.push({
      type: "hat_trick",
      text: `SPECTACULAR! Hat-trick performance stuns the opposition.`
    });
  }
  
  // Keeper masterclass
  if ((stats.homeSoT < goals.home + 2 || stats.awaySoT < goals.away + 2) && Math.random() < 0.2) {
    stories.push({
      type: "keeper_masterclass",
      text: "Goalkeeper puts on a MASTERCLASS with crucial saves!"
    });
  }
  
  // Own goal
  if (Math.random() < 0.08) {
    stories.push({
      type: "own_goal",
      text: "OWN GOAL! Defensive horror show gifts opposition an easy goal."
    });
  }
  
  return stories;
}

// ═════════════════════════════════════════════════════════════════════════
// TRANSFER & LOAN SYSTEM
// ═════════════════════════════════════════════════════════════════════════

export function evaluateTransferValue(player, buyingClub) {
  let value = player.value;
  
  // Reputation boost
  value *= 1 + (buyingClub.reputation - 70) * 0.005;
  
  // Age factor
  if (player.age < 24) value *= 1.2;
  else if (player.age > 30) value *= 0.8;
  
  // Form multiplier
  value *= 0.8 + (player.form / 100) * 0.4;
  
  // Contract years
  value *= 0.9 + (player.contractEnd / 5) * 0.2;
  
  return Math.round(value);
}

export function createTransferBid(buyingClub, player, offerValue) {
  return {
    id: Math.random().toString(36).substr(2, 9),
    buyingClub,
    player,
    offeredValue: offerValue,
    status: TRANSFER_STATUS.BID_MADE,
    weekMade: 0,
    type: "transfer",
    escalationClauses: Math.random() < 0.3 ? Math.round(offerValue * 0.1) : 0
  };
}

export function createLoanOffer(buyingClub, player, loanFee, buyoutClause) {
  return {
    id: Math.random().toString(36).substr(2, 9),
    buyingClub,
    player,
    loanFee,
    buyoutClause,
    status: TRANSFER_STATUS.LOAN_AGREED,
    type: "loan",
    duration: 1 // seasons
  };
}

// ═════════════════════════════════════════════════════════════════════════
// CLUB REPUTATION
// ═════════════════════════════════════════════════════════════════════════

export function updateClubReputation(club, seasonResults) {
  let change = 0;
  
  // League position
  if (seasonResults.position <= 4) change += 3;
  else if (seasonResults.position <= 10) change += 1;
  else if (seasonResults.position >= 18) change -= 3;
  
  // Cup performance
  if (seasonResults.cupWins > 0) change += 5;
  else if (seasonResults.cupRuns > 0) change += 2;
  
  // Youth development
  if (seasonResults.youthPromoted > 0) change += 2;
  
  // European performance
  if (seasonResults.europeanRounds > 0) change += 2;
  
  // Stability (consecutive strong seasons)
  change += Math.min(3, seasonResults.consecutiveGoodSeasons);
  
  club.reputation = Math.max(30, Math.min(99, club.reputation + change));
  return change;
}

// ═════════════════════════════════════════════════════════════════════════
// BOARD PRESSURE
// ═════════════════════════════════════════════════════════════════════════

export function calculateBoardPressure(club, leaguePosition, season) {
  let pressure = 0;
  
  // League position expectations
  const exp = club.boardExpectations;
  if (exp.leagueTitle && leaguePosition > 1) pressure += 20;
  else if (exp.topFour && leaguePosition > 4) pressure += 15;
  else if (exp.topHalf && leaguePosition > 10) pressure += 10;
  else if (exp.avoidRelegation && leaguePosition >= 18) pressure += 25;
  
  // Bad form
  const recentForm = (club.form || []).slice(0, 5);
  const losses = recentForm.filter(r => r === "L").length;
  if (losses >= 4) pressure += 15;
  
  // Financial pressure
  if (club.finances?.balance < 0) pressure += 10;
  
  // Time at club (easier sack in year 1)
  if (season === 1) pressure *= 1.3;
  
  return Math.min(100, pressure);
}

// ═════════════════════════════════════════════════════════════════════════
// UTILITY FUNCTIONS
// ═════════════════════════════════════════════════════════════════════════

export function rnd(a, b) { 
  return Math.floor(Math.random() * (b - a + 1)) + a; 
}

export function clamp(v, a, b) { 
  return Math.max(a, Math.min(b, v)); 
}

export function pick(arr) { 
  return arr[Math.floor(Math.random() * arr.length)]; 
}

export function fmt(v) { 
  return v >= 1e6 ? `£${(v/1e6).toFixed(1)}M` : v >= 1e3 ? `£${(v/1e3).toFixed(0)}K` : `£${v}`;
}
