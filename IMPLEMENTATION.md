# Football Manager - Implementation Guide

## 🔧 Adding New Features

### Template: Adding a New UI Tab

```javascript
// 1. Add tab ID to navTabs array in App.jsx
const navTabs = [
  ["overview","▦ Overview"],
  ["yourNewTab","🎯 Your New Feature"],
  // ...
];

// 2. Add rendering logic in main return
{tab==="yourNewTab" && (
  <div style={{maxWidth:920,margin:"0 auto"}}>
    <div className="card">
      {/* Your content here */}
    </div>
  </div>
)}
```

### Template: Adding a New System Function

All system functions go in `gameEngine.js`:

```javascript
export function yourNewFunction(parameters) {
  // Your logic here
  return result;
}
```

Then import and use in App.jsx:
```javascript
const result = Engine.yourNewFunction(params);
```

---

## 🎮 Feature Implementation Checklist

### Complete Feature (Example: Injury System)
- ✅ Data structure defined (injury object with severity, weeks, risk)
- ✅ Generation logic (causeInjury function)
- ✅ Update logic (updateInjury called each week)
- ✅ Integration in simWeek
- ✅ UI display (show in player card)
- ✅ Effects on gameplay (morale, fitness, team strength)
- ✅ Personality interactions (recovery modifiers)

### Incomplete Feature (Example: Staff Management)
- ✅ Data structure defined
- ✅ Initialization in initGame
- ✅ Integrated in team strength calculation
- ❌ **No UI for hiring/firing** 
- ❌ **No staff development**
- ❌ **No visible effects**
- ❌ **No staff-specific tasks**

---

## 📝 How to Implement: Cup Competitions

### 1. Generate Cup Brackets (in initGame)
```javascript
function generateCupBracket(clubs) {
  // 8 teams, random draw, 3 rounds (quarter-final, semi, final)
  const teams = clubs.sort(() => Math.random() - 0.5).slice(0, 8);
  return {
    round1: [
      { home: teams[0], away: teams[1] },
      { home: teams[2], away: teams[3] },
      { home: teams[4], away: teams[5] },
      { home: teams[6], away: teams[7] }
    ],
    winners: []
  };
}
```

### 2. Simulate Cup Matches (in simWeek)
```javascript
// Check if cup week
if (g.week % 5 === 0) { // Every 5 weeks
  g.cupCompetitions.domestic.rounds.forEach(match => {
    const result = simulateMatch(match.home, match.away);
    match.result = result;
    const winner = result.homeGoals > result.awayGoals ? match.home : match.away;
    g.cupCompetitions.domestic.winners.push(winner);
  });
}
```

### 3. Add Cup Data to Season End
```javascript
// After week 38
if (g.week === 38) {
  const finalWinner = g.cupCompetitions.domestic.winners[g.cupCompetitions.domestic.winners.length - 1];
  if (finalWinner.id === g.playerClubId) {
    g.careerStats.trophies++;
    g.newsLog.push({ week: g.week, text: "🏆 DOMESTIC CUP CHAMPIONS!" });
  }
}
```

### 4. Add UI for Cup Status
```javascript
{tab==="cups" && (
  <div style={{maxWidth:920,margin:"0 auto"}}>
    <div className="card">
      <div style={{fontSize:14,fontWeight:700,marginBottom:16}}>Cup Progress</div>
      {game.cupCompetitions.domestic.rounds.map((match, i) => (
        <div key={i} className="fx">
          <div>{match.home.name} vs {match.away.name}</div>
          {match.result && <div>{match.result.homeGoals} - {match.result.awayGoals}</div>}
        </div>
      ))}
    </div>
  </div>
)}
```

---

## 📝 How to Implement: Save/Load System

### 1. Save Game
```javascript
function saveGame(game, name) {
  const saves = JSON.parse(localStorage.getItem('football_saves') || '{}');
  saves[name] = {
    timestamp: new Date().toISOString(),
    data: game
  };
  localStorage.setItem('football_saves', JSON.stringify(saves));
}
```

### 2. Load Game
```javascript
function loadGame(name) {
  const saves = JSON.parse(localStorage.getItem('football_saves') || '{}');
  return saves[name]?.data || null;
}
```

### 3. UI Components
```javascript
{tab==="saves" && (
  <div style={{maxWidth:920,margin:"0 auto"}}>
    <div className="card">
      <button className="bp" onClick={() => saveGame(game, `Season ${game.season} Week ${game.week}`)}>
        💾 Quick Save
      </button>
      {/* List existing saves */}
    </div>
  </div>
)}
```

---

## 📝 How to Implement: Player Comparison

### 1. Add Comparison State
```javascript
const [compareWith, setCompareWith] = useState(null);
```

### 2. Comparison Logic
```javascript
function getComparisonStats(player1, player2) {
  return {
    overall: { p1: player1.overall, p2: player2.overall },
    potential: { p1: player1.potential, p2: player2.potential },
    age: { p1: player1.age, p2: player2.age },
    value: { p1: player1.value, p2: player2.value },
    wage: { p1: player1.wage, p2: player2.wage },
    form: { p1: player1.form, p2: player2.form },
    morale: { p1: player1.morale, p2: player2.morale },
    // All attributes
    attrs: {
      pace: { p1: player1.attrs.pace, p2: player2.attrs.pace },
      // ... all attrs
    }
  };
}
```

### 3. UI Component
```javascript
function ComparisonView({ p1, p2 }) {
  const comp = getComparisonStats(p1, p2);
  return (
    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:16}}>
      <div><OVR r={comp.overall.p1} /></div>
      <div style={{textAlign:"center"}}>Overall</div>
      <div><OVR r={comp.overall.p2} /></div>
      
      <div>{p1.firstName}</div>
      <div>Age</div>
      <div>{p2.firstName}</div>
      
      <div>{comp.age.p1}</div>
      <div>years</div>
      <div>{comp.age.p2}</div>
      
      {/* More attributes... */}
    </div>
  );
}
```

---

## 🔌 Integration Points

### simWeek() - Called Every Week
This is where most simulation happens:
1. Match results generated
2. Player stats updated
3. Injuries updated
4. Chemistry updated
5. Finances updated
6. Youth prospects generated
7. Transfer activity
8. Manager offers
9. Board pressure calculated

### getTeamStrength() - Called Before Each Match
Factors that affect strength:
- Player overall ratings
- Form (0-100)
- Morale
- Chemistry
- Fitness
- Injuries
- Staff quality
- Tactical setup
- Personality effects

### simulateMatch() - Called for Each Match
Returns:
- Goals scored (home, away)
- Match events (goals, cards, story moments)
- Statistics (possession, shots, corners, xG)

---

## 🎯 Testing Checklist

After implementing a feature:
- [ ] Feature initializes correctly in new game
- [ ] Feature persists through save/load
- [ ] Feature affects other systems appropriately
- [ ] Feature displays correctly in UI
- [ ] Feature doesn't break existing functionality
- [ ] Feature shows in news/notifications
- [ ] Edge cases handled (zero values, max values)
- [ ] Performance acceptable (no lag from calculations)

---

## 🐛 Common Issues & Solutions

### Issue: Players stuck on injury forever
**Fix**: Check `updateInjury()` - weeks should decrement correctly
```javascript
if (player.injury.weeksRemaining <= 0) {
  player.injury = null;
}
```

### Issue: Morale swinging wildly
**Fix**: Check morale multiplier - should be clamped to 0-100
```javascript
club.morale = Engine.clamp(club.morale + modifier, 0, 100);
```

### Issue: Transfer bids not showing
**Fix**: Ensure bids array exists and is being updated
```javascript
if (!g.market.bids) g.market.bids = [];
g.market.bids.push(bid);
```

### Issue: Young players not growing
**Fix**: Check personality effects - ambitious should be 1.3x
```javascript
if (player.personality === "Ambitious") growth *= 1.3;
```

---

## 🚀 Performance Tips

1. **Avoid deep cloning except on game updates**
   - `JSON.parse(JSON.stringify(game))` is slow for large objects
   - Use only when necessary for immutability

2. **Batch calculations**
   - Update all players in one loop, not nested loops

3. **Memoize expensive functions**
   - `getTeamStrength()` called many times per sim
   - Consider caching results

4. **Use callbacks properly**
   - `simWeek` is wrapped in useCallback with `[sim]` dependency
   - Prevents unnecessary re-renders

---

## 📚 Code Structure Overview

```
football-manager/
├── src/
│   ├── App.jsx (Main component, UI, simulation logic)
│   ├── gameEngine.js (Pure functions, game logic)
│   ├── main.jsx (React entry point)
│   ├── App.css (Styling)
│   └── index.css (Global styles)
├── package.json (Dependencies)
├── vite.config.js (Build config)
├── FEATURES.md (This file)
└── README.md (Setup instructions)
```

### App.jsx Organization
1. **Imports & Constants** (Lines 1-110)
   - League/club data
   - Player name pools
   - Position lists
   - Personalities, roles, staff

2. **Core Functions** (Lines 115-315)
   - `makePlayer()`
   - `generateSquad()`
   - `generateFixtures()`
   - `getRoleBonus()`
   - `getTeamStrength()`
   - `simulateMatch()`
   - `initGame()`

3. **UI Components** (Lines 350-400)
   - `OVR()` - Overall rating circle
   - `FormChip()` - W/D/L display
   - `Bar()` - Comparison bars

4. **Main App Component** (Lines 400+)
   - State management
   - Game logic
   - UI rendering
   - Tab navigation

---

## 🎨 Styling System

All components use inline styles with consistent classes:

**CSS Classes**:
- `.nb` - Navigation button
- `.nb.on` - Active nav button
- `.card` - Main card container
- `.bp` - Blue primary button
- `.bs` - Green secondary button
- `.bd` - Red danger button
- `.pr` - Player row (clickable)
- `.fx` - Fixture item

**Colors Used**:
- Background: `#030712` (dark blue-black)
- Cards: `#0c1425` (slightly lighter)
- Borders: `#1e293b` (slate)
- Text: `#e2e8f0` (light slate)
- Accent: `#3b82f6` (blue)
- Success: `#22c55e` (green)
- Warning: `#d97706` (amber)
- Error: `#ef4444` (red)

---

## 📞 Need Help?

Key functions to understand:
1. `Engine.rnd(min, max)` - Random integer
2. `Engine.clamp(value, min, max)` - Bound a value
3. `Engine.pick(array)` - Random array element
4. `Engine.fmt(value)` - Format money (£)
5. `Engine.getTacticalModifier()` - Tactic effects
6. `Engine.updatePlayerDevelopment()` - Growth logic
7. `Engine.calculateBoardPressure()` - Job security
