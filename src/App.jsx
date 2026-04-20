import { useMemo, useState } from "react";

const dotDefaults = {
  sandPar: 1,
  birdie9: 5,
  birdie18: 5,
  eagle: 30,
  ace: 1000,
  birdieAdv1: 10,
  birdieAdv2: 10,
  holeOut: 1,
};

const defaultCourse = {
  id: "course-1",
  name: "Sample Course",
  code: "SAMP",
  city: "Houston",
  holes: Array.from({ length: 18 }, (_, i) => ({
    hole: i + 1,
    par: [4, 4, 3, 5, 4, 4, 3, 5, 4, 4, 5, 3, 4, 4, 4, 3, 5, 4][i] || 4,
    adv: [11, 5, 17, 1, 9, 13, 15, 3, 7, 10, 2, 18, 6, 12, 8, 16, 4, 14][i] || i + 1,
  })),
};

const initialPlayers = [
  { id: "p1", name: "Ricardo", code: "RIC", baseHandicap: 8 },
  { id: "p2", name: "Paez", code: "PAE", baseHandicap: 12 },
  { id: "p3", name: "Gilo", code: "GIL", baseHandicap: 10 },
  { id: "p4", name: "Adal", code: "ADA", baseHandicap: 6 },
];

const initialSliding = [
  { id: "s1", a: "p1", b: "p2", strokes: 4 },
  { id: "s2", a: "p1", b: "p3", strokes: -2 },
  { id: "s3", a: "p1", b: "p4", strokes: -5 },
];

function money(n) {
  const value = Number(n || 0);
  const sign = value > 0 ? "+" : "";
  return `${sign}$${value.toFixed(2)}`;
}

function getSlidingForPair(lines, a, b) {
  const line = lines.find((x) => x.a === a && x.b === b);
  if (line) return line.strokes;
  const reverse = lines.find((x) => x.a === b && x.b === a);
  if (reverse) return -reverse.strokes;
  return 0;
}

function buildStrokeMap(totalStrokes, holes) {
  const abs = Math.abs(totalStrokes);
  const sorted = [...holes].sort((x, y) => x.adv - y.adv);
  return sorted.slice(0, abs).map((h) => h.hole);
}

function netScore(score, getsStroke) {
  if (score === "" || score == null) return null;
  return Number(score) - (getsStroke ? 1 : 0);
}

function compareHole(a, b) {
  if (a == null || b == null) return 0;
  if (a < b) return 1;
  if (a > b) return -1;
  return 0;
}

function compareSegmentState(state) {
  if (state > 0) return 1;
  if (state < 0) return -1;
  return 0;
}

function getSide(hole) {
  return hole <= 9 ? "front" : "back";
}

function buildPairings(playerIds) {
  const pairs = [];
  for (let i = 0; i < playerIds.length; i++) {
    for (let j = i + 1; j < playerIds.length; j++) {
      pairs.push([playerIds[i], playerIds[j]]);
    }
  }
  return pairs;
}

function normalizeSettlementRows(rows) {
  const map = {};
  rows.forEach((row) => {
    const forward = `${row.from}->${row.to}`;
    const reverse = `${row.to}->${row.from}`;
    if (map[reverse] != null) {
      map[reverse] -= row.amount;
    } else {
      map[forward] = (map[forward] || 0) + row.amount;
    }
  });

  return Object.entries(map)
    .map(([key, amount]) => ({ key, amount }))
    .filter((x) => Math.abs(x.amount) > 0.009)
    .map(({ key, amount }) => {
      const [left, right] = key.split("->");
      if (amount > 0) return { from: left, to: right, amount };
      return { from: right, to: left, amount: Math.abs(amount) };
    });
}

function rabbitCycleWinner(cycleResults, carry) {
  let owner = null;
  for (const step of cycleResults) {
    if (step === 1) owner = "A";
    if (step === -1) owner = "B";
  }
  if (owner === "A") return { winner: "A", carryReset: true, units: 1 + carry };
  if (owner === "B") return { winner: "B", carryReset: true, units: 1 + carry };
  return { winner: null, carryReset: false, units: 0 };
}

const styles = {
  app: {
    minHeight: "100vh",
    background: "radial-gradient(circle at top, #184c24 0%, #0b1d12 45%, #06110b 100%)",
    color: "#e8f6ea",
    fontFamily: "Arial, sans-serif",
    padding: 16,
  },
  wrap: {
    maxWidth: 1400,
    margin: "0 auto",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 16,
    padding: 20,
    borderRadius: 24,
    background: "linear-gradient(135deg, #07160d 0%, #12351b 50%, #1d5b2a 100%)",
    border: "1px solid rgba(34,95,52,0.8)",
    boxShadow: "0 20px 40px rgba(0,0,0,0.35)",
    marginBottom: 20,
  },
  brand: {
    display: "flex",
    alignItems: "center",
    gap: 16,
  },
  logoBox: {
    width: 72,
    height: 72,
    borderRadius: 20,
    overflow: "hidden",
    border: "1px solid rgba(234, 204, 21, 0.35)",
    background: "rgba(0,0,0,0.2)",
    padding: 4,
  },
  logo: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    borderRadius: 16,
  },
  badge: {
    padding: "8px 14px",
    borderRadius: 999,
    background: "rgba(234, 204, 21, 0.12)",
    border: "1px solid rgba(234, 204, 21, 0.35)",
    color: "#fde68a",
    fontWeight: 700,
  },
  tabs: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
    background: "rgba(13,34,21,0.95)",
    border: "1px solid rgba(33,79,50,0.9)",
    borderRadius: 18,
    padding: 8,
    marginBottom: 20,
  },
  tab: {
    border: 0,
    padding: "10px 16px",
    borderRadius: 14,
    cursor: "pointer",
    background: "transparent",
    color: "#d9f2dc",
    fontWeight: 700,
  },
  tabActive: {
    background: "#fcd34d",
    color: "#102214",
  },
  sectionTitle: {
    marginBottom: 14,
  },
  grid2: {
    display: "grid",
    gap: 16,
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
  },
  grid3: {
    display: "grid",
    gap: 16,
    gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
  },
  card: {
    background: "rgba(13,34,21,0.92)",
    border: "1px solid rgba(32,85,52,0.85)",
    borderRadius: 24,
    padding: 18,
    boxShadow: "0 18px 36px rgba(0,0,0,0.28)",
  },
  softCard: {
    background: "linear-gradient(135deg, #153621 0%, #0b1b12 100%)",
    border: "1px solid rgba(32,85,52,0.85)",
    borderRadius: 18,
    padding: 14,
    boxShadow: "0 14px 28px rgba(0,0,0,0.22)",
  },
  panel: {
    background: "#11281a",
    border: "1px solid rgba(32,85,52,0.85)",
    borderRadius: 16,
    padding: 12,
    boxShadow: "0 8px 18px rgba(0,0,0,0.2)",
  },
  chip: {
    background: "#163322",
    border: "1px solid rgba(32,85,52,0.85)",
    borderRadius: 14,
    padding: 10,
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    background: "#0a1810",
    color: "#e8f6ea",
    border: "1px solid rgba(56,114,77,0.8)",
    borderRadius: 12,
    padding: "10px 12px",
    outline: "none",
  },
  label: {
    display: "block",
    fontSize: 13,
    marginBottom: 6,
    color: "rgba(232,246,234,0.85)",
  },
  button: {
    background: "#fcd34d",
    color: "#102214",
    border: 0,
    borderRadius: 14,
    padding: "10px 14px",
    fontWeight: 800,
    cursor: "pointer",
  },
  buttonSecondary: {
    background: "#163322",
    color: "#e8f6ea",
    border: "1px solid rgba(56,114,77,0.8)",
    borderRadius: 12,
    padding: "8px 12px",
    fontWeight: 700,
    cursor: "pointer",
  },
  smallButton: {
    background: "#163322",
    color: "#e8f6ea",
    border: "1px solid rgba(56,114,77,0.8)",
    borderRadius: 10,
    padding: "4px 6px",
    fontSize: 10,
    fontWeight: 700,
    cursor: "pointer",
    width: "100%",
  },
  muted: {
    color: "rgba(232,246,234,0.60)",
  },
  mutedXs: {
    color: "rgba(232,246,234,0.55)",
    fontSize: 12,
  },
  scoreTable: {
    minWidth: 1100,
  },
  scoreGridHeader: {
    display: "grid",
    gridTemplateColumns: "180px repeat(18, minmax(44px, 1fr))",
    gap: 8,
    marginBottom: 8,
  },
};

function Field({ label, children }) {
  return (
    <div>
      <label style={styles.label}>{label}</label>
      {children}
    </div>
  );
}

function App() {
  const [tab, setTab] = useState("round");
  const [players, setPlayers] = useState(initialPlayers);
  const [slidingLines, setSlidingLines] = useState(initialSliding);
  const [courses, setCourses] = useState([defaultCourse]);
  const [scores, setScores] = useState({});
  const [manualPresses, setManualPresses] = useState({});
  const [playerForm, setPlayerForm] = useState({ name: "", code: "", baseHandicap: 0 });
  const [courseForm, setCourseForm] = useState({ name: "", code: "", city: "" });
  const [slidingForm, setSlidingForm] = useState({ a: "", b: "", strokes: 0 });
  const [round, setRound] = useState({
    name: "Saturday Match",
    courseId: defaultCourse.id,
    handicapMode: "sliding",
    handicapPercent: 80,
    playerIds: ["p1", "p2", "p3", "p4"],
    bets: {
      nassau: true,
      medal: true,
      rabbit: true,
      dots: true,
      teamBestBall: false,
      pressScope: "side",
      frontValue: 10,
      backValue: 10,
      matchValue: 10,
      medalValue: 10,
      rabbitValue: 5,
      carryValue: 5,
      pushFront: true,
      autoPress: true,
      useSliding: true,
    },
    dotValues: dotDefaults,
  });

  const course = useMemo(
    () => courses.find((c) => c.id === round.courseId),
    [courses, round.courseId]
  );

  const selectedPlayers = useMemo(
    () => players.filter((p) => round.playerIds.includes(p.id)),
    [players, round.playerIds]
  );

  const pairings = useMemo(
    () => buildPairings(selectedPlayers.map((p) => p.id)),
    [selectedPlayers]
  );

  const results = useMemo(() => {
    const holes = course?.holes || [];
    const lines = [];
    const settlement = {};

    const addSettle = (from, to, amount) => {
      if (!amount) return;
      const key = `${from}->${to}`;
      settlement[key] = (settlement[key] || 0) + amount;
    };

    pairings.forEach(([aId, bId]) => {
      const a = selectedPlayers.find((p) => p.id === aId);
      const b = selectedPlayers.find((p) => p.id === bId);
      if (!a || !b) return;

      const rawSliding =
        round.bets.useSliding || round.handicapMode === "sliding"
          ? getSlidingForPair(slidingLines, aId, bId)
          : Math.round(((a.baseHandicap - b.baseHandicap) * round.handicapPercent) / 100);

      const strokeHoles = buildStrokeMap(rawSliding, holes);
      const strokesByPlayer = {
        [aId]: rawSliding > 0 ? strokeHoles : [],
        [bId]: rawSliding < 0 ? strokeHoles : [],
      };

      let frontState = 0;
      let backState = 0;
      let matchState = 0;
      let rabbitCarry = 0;
      let rabbitWinsA = 0;
      let rabbitWinsB = 0;
      let pressActive = false;
      let pressStartHole = null;
      let pressState = 0;
      let pressSide = null;
      let aTotalNet = 0;
      let bTotalNet = 0;
      let dotsA = 0;
      let dotsB = 0;
      let rabbitCycle = [];
      const pairKey = `${aId}-${bId}`;
      const manualForPair = manualPresses[pairKey] || [];

      holes.forEach((h) => {
        const aHole = scores[aId]?.[h.hole] || {};
        const bHole = scores[bId]?.[h.hole] || {};
        const aScore = aHole.strokes;
        const bScore = bHole.strokes;

        if (aScore === "" || aScore == null || bScore === "" || bScore == null) return;

        const aGets = strokesByPlayer[aId]?.includes(h.hole) || false;
        const bGets = strokesByPlayer[bId]?.includes(h.hole) || false;
        const aNet = netScore(aScore, aGets);
        const bNet = netScore(bScore, bGets);

        aTotalNet += Number(aNet);
        bTotalNet += Number(bNet);

        const holeComp = compareHole(aNet, bNet);

        if (h.hole <= 9) frontState += holeComp;
        else backState += holeComp;
        matchState += holeComp;

        if (round.bets.autoPress && !pressActive) {
          const watchState =
            round.bets.pressScope === "side"
              ? getSide(h.hole) === "front"
                ? frontState
                : backState
              : matchState;

          if (Math.abs(watchState) >= 2) {
            pressActive = true;
            pressStartHole = h.hole;
            pressSide = round.bets.pressScope === "side" ? getSide(h.hole) : "match";
            pressState = 0;
          }
        }

        if (pressActive && h.hole >= pressStartHole) {
          if (pressSide === "match") pressState += holeComp;
          else if (pressSide === getSide(h.hole)) pressState += holeComp;
        }

        rabbitCycle.push(compareHole(Number(aScore), Number(bScore)));
        if (rabbitCycle.length === 3) {
          const rabbitResult = rabbitCycleWinner(rabbitCycle, rabbitCarry);
          if (rabbitResult.winner === "A") rabbitWinsA += rabbitResult.units;
          if (rabbitResult.winner === "B") rabbitWinsB += rabbitResult.units;
          rabbitCarry = rabbitResult.carryReset ? 0 : rabbitCarry + 1;
          rabbitCycle = [];
        }

        const calcDots = (holeState, score, isA) => {
          let total = 0;
          if (score === h.par - 2) total += round.dotValues.eagle;
          if (score === 1) total += round.dotValues.ace;
          if (score === h.par - 1 && h.hole === 9) total += round.dotValues.birdie9;
          if (score === h.par - 1 && h.hole === 18) total += round.dotValues.birdie18;
          if (score === h.par - 1 && h.adv === 1) total += round.dotValues.birdieAdv1;
          if (score === h.par - 1 && h.adv === 2) total += round.dotValues.birdieAdv2;
          if (holeState.sandPar) total += round.dotValues.sandPar;
          if (holeState.holeOut) total += round.dotValues.holeOut;
          if (isA) dotsA += total;
          else dotsB += total;
        };

        if (round.bets.dots) {
          calcDots(aHole, Number(aScore), true);
          calcDots(bHole, Number(bScore), false);
        }
      });

      if (rabbitCycle.length > 0) rabbitCarry += 1;

      let frontMoney = compareSegmentState(frontState) * Number(round.bets.frontValue || 0);
      let backMoney = compareSegmentState(backState) * Number(round.bets.backValue || 0);
      let matchMoney = compareSegmentState(matchState) * Number(round.bets.matchValue || 0);

      if (round.bets.pushFront && frontState === 0) {
        backMoney =
          compareSegmentState(backState) *
          (Number(round.bets.backValue || 0) * 2 + Number(round.bets.carryValue || 0));
        matchMoney = 0;
      }

      let medalMoney = 0;
      if (round.bets.medal) {
        if (aTotalNet < bTotalNet) medalMoney = Number(round.bets.medalValue || 0);
        if (aTotalNet > bTotalNet) medalMoney = -Number(round.bets.medalValue || 0);
      }

      const rabbitMoney = round.bets.rabbit
        ? (rabbitWinsA - rabbitWinsB) * Number(round.bets.rabbitValue || 0)
        : 0;

      const dotMoney = round.bets.dots ? dotsA - dotsB : 0;

      const autoPressMoney = pressActive
        ? compareSegmentState(pressState) * Number(round.bets.matchValue || 0)
        : 0;

      let manualPressMoney = 0;
      manualForPair.forEach((press) => {
        let state = 0;
        holes.forEach((h) => {
          if (h.hole < press.hole) return;
          if (press.scope === "side" && getSide(h.hole) !== press.side) return;
          const aHole = scores[aId]?.[h.hole] || {};
          const bHole = scores[bId]?.[h.hole] || {};
          const aScore = aHole.strokes;
          const bScore = bHole.strokes;
          if (aScore === "" || aScore == null || bScore === "" || bScore == null) return;
          const aGets = strokesByPlayer[aId]?.includes(h.hole) || false;
          const bGets = strokesByPlayer[bId]?.includes(h.hole) || false;
          const aNet = netScore(aScore, aGets);
          const bNet = netScore(bScore, bGets);
          state += compareHole(aNet, bNet);
        });
        manualPressMoney += compareSegmentState(state) * Number(round.bets.matchValue || 0);
      });

      const pressMoney = autoPressMoney + manualPressMoney;
      const total =
        frontMoney +
        backMoney +
        matchMoney +
        medalMoney +
        rabbitMoney +
        dotMoney +
        pressMoney;

      if (total > 0) addSettle(bId, aId, total);
      if (total < 0) addSettle(aId, bId, Math.abs(total));

      lines.push({
        pair: `${a.name} vs ${b.name}`,
        ids: [aId, bId],
        sliding: rawSliding,
        frontState,
        backState,
        matchState,
        frontMoney,
        backMoney,
        matchMoney,
        medalMoney,
        rabbitMoney,
        dotMoney,
        pressMoney,
        total,
      });
    });

    const settlementRows = normalizeSettlementRows(
      Object.entries(settlement).map(([key, amount]) => {
        const [from, to] = key.split("->");
        return { from, to, amount };
      })
    ).map((row) => ({
      ...row,
      from: selectedPlayers.find((p) => p.id === row.from)?.name || row.from,
      to: selectedPlayers.find((p) => p.id === row.to)?.name || row.to,
    }));

    const standings = selectedPlayers
      .map((p) => {
        let net = 0;
        settlementRows.forEach((row) => {
          if (row.to === p.name) net += row.amount;
          if (row.from === p.name) net -= row.amount;
        });
        return { player: p.name, net };
      })
      .sort((a, b) => b.net - a.net);

    return { lines, settlementRows, standings };
  }, [course, pairings, scores, selectedPlayers, slidingLines, round, manualPresses]);

  const setScoreValue = (playerId, hole, key, value) => {
    setScores((prev) => ({
      ...prev,
      [playerId]: {
        ...(prev[playerId] || {}),
        [hole]: {
          ...(prev[playerId]?.[hole] || {}),
          [key]: value,
        },
      },
    }));
  };

  return (
    <div style={styles.app}>
      <div style={styles.wrap}>
        <div style={styles.header}>
          <div style={styles.brand}>
            <div style={styles.logoBox}>
              <img src="/logo.png" alt="logo" style={styles.logo} />
            </div>
            <div>
              <div style={{ fontSize: 34, fontWeight: 900, color: "#fde047", lineHeight: 1 }}>
                FORE THE $
              </div>
              <div style={{ color: "rgba(232,246,234,0.8)" }}>
                Golf betting engine • Nassau • Rabbit • Dots • Sliding
              </div>
            </div>
          </div>
          <div style={styles.badge}>MVP</div>
        </div>

        <div style={styles.tabs}>
          {["round", "score", "bets", "players", "courses"].map((t) => (
            <button
              key={t}
              style={{ ...styles.tab, ...(tab === t ? styles.tabActive : {}) }}
              onClick={() => setTab(t)}
            >
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {tab === "round" && (
          <div style={{ display: "grid", gap: 18 }}>
            <div style={styles.card}>
              <div style={styles.sectionTitle}>
                <div style={{ fontSize: 22, fontWeight: 800 }}>Round Setup</div>
                <div style={styles.muted}>Choose players, course, handicap mode, and bet rules.</div>
              </div>

              <div style={styles.grid2}>
                <Field label="Round name">
                  <input
                    style={styles.input}
                    value={round.name}
                    onChange={(e) => setRound({ ...round, name: e.target.value })}
                  />
                </Field>

                <Field label="Course">
                  <select
                    style={styles.input}
                    value={round.courseId}
                    onChange={(e) => setRound({ ...round, courseId: e.target.value })}
                  >
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Handicap mode">
                  <select
                    style={styles.input}
                    value={round.handicapMode}
                    onChange={(e) => setRound({ ...round, handicapMode: e.target.value })}
                  >
                    <option value="sliding">Sliding</option>
                    <option value="percent">Percent</option>
                  </select>
                </Field>

                <Field label="Percent">
                  <select
                    style={styles.input}
                    value={round.handicapPercent}
                    onChange={(e) =>
                      setRound({ ...round, handicapPercent: Number(e.target.value) })
                    }
                  >
                    {[80, 85, 90, 95, 100].map((n) => (
                      <option key={n} value={n}>
                        {n}%
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <div style={{ marginTop: 18 }}>
                <div style={{ marginBottom: 8, fontSize: 13, color: "rgba(232,246,234,0.85)" }}>
                  Players in round
                </div>
                <div style={styles.grid3}>
                  {players.map((p) => {
                    const active = round.playerIds.includes(p.id);
                    return (
                      <button
                        key={p.id}
                        onClick={() =>
                          setRound({
                            ...round,
                            playerIds: active
                              ? round.playerIds.filter((id) => id !== p.id)
                              : [...round.playerIds, p.id],
                          })
                        }
                        style={{
                          textAlign: "left",
                          borderRadius: 16,
                          padding: 12,
                          cursor: "pointer",
                          border: active
                            ? "1px solid rgba(253,224,71,0.5)"
                            : "1px solid rgba(32,85,52,0.85)",
                          background: active ? "rgba(253,224,71,0.10)" : "#102315",
                          color: "#e8f6ea",
                        }}
                      >
                        <div style={{ fontWeight: 700 }}>{p.name}</div>
                        <div style={styles.muted}>{p.code}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div style={styles.card}>
              <div style={styles.sectionTitle}>
                <div style={{ fontSize: 22, fontWeight: 800 }}>Bet Setup</div>
              </div>

              <div style={styles.grid3}>
                {[
                  ["nassau", "Nassau"],
                  ["medal", "Medal"],
                  ["rabbit", "Rabbit"],
                  ["dots", "Dots"],
                  ["teamBestBall", "2v2 Best Ball"],
                ].map(([key, label]) => (
                  <div key={key} style={{ ...styles.softCard, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>{label}</div>
                    <input
                      type="checkbox"
                      checked={!!round.bets[key]}
                      onChange={(e) =>
                        setRound({
                          ...round,
                          bets: { ...round.bets, [key]: e.target.checked },
                        })
                      }
                    />
                  </div>
                ))}
              </div>

              <div style={{ ...styles.softCard, marginTop: 16 }}>
                <div style={styles.grid3}>
                  {[
                    ["frontValue", "Front 9"],
                    ["backValue", "Back 9"],
                    ["matchValue", "Match"],
                    ["medalValue", "Medal"],
                    ["rabbitValue", "Rabbit"],
                    ["carryValue", "Carry"],
                  ].map(([key, label]) => (
                    <Field key={key} label={label}>
                      <input
                        type="number"
                        style={styles.input}
                        value={round.bets[key]}
                        onChange={(e) =>
                          setRound({
                            ...round,
                            bets: { ...round.bets, [key]: Number(e.target.value) },
                          })
                        }
                      />
                    </Field>
                  ))}
                </div>

                <div style={{ ...styles.grid3, marginTop: 12 }}>
                  <div style={{ ...styles.panel, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span>Push Front to Back</span>
                    <input
                      type="checkbox"
                      checked={round.bets.pushFront}
                      onChange={(e) =>
                        setRound({
                          ...round,
                          bets: { ...round.bets, pushFront: e.target.checked },
                        })
                      }
                    />
                  </div>

                  <div style={{ ...styles.panel, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span>Auto press at 2 down</span>
                    <input
                      type="checkbox"
                      checked={round.bets.autoPress}
                      onChange={(e) =>
                        setRound({
                          ...round,
                          bets: { ...round.bets, autoPress: e.target.checked },
                        })
                      }
                    />
                  </div>

                  <div style={styles.panel}>
                    <Field label="Press scope">
                      <select
                        style={styles.input}
                        value={round.bets.pressScope}
                        onChange={(e) =>
                          setRound({
                            ...round,
                            bets: { ...round.bets, pressScope: e.target.value },
                          })
                        }
                      >
                        <option value="side">Current 9 only</option>
                        <option value="match">Whole match</option>
                      </select>
                    </Field>
                  </div>

                  <div style={{ ...styles.panel, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span>Use sliding/manual</span>
                    <input
                      type="checkbox"
                      checked={round.bets.useSliding}
                      onChange={(e) =>
                        setRound({
                          ...round,
                          bets: { ...round.bets, useSliding: e.target.checked },
                        })
                      }
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "score" && (
          <div style={styles.card}>
            <div style={styles.sectionTitle}>
              <div style={{ fontSize: 22, fontWeight: 800 }}>Score Entry</div>
              <div style={styles.muted}>Hole-by-hole strokes plus sand par and hole-out toggles.</div>
            </div>

            <div style={{ overflowX: "auto" }}>
              <div style={styles.scoreTable}>
                <div style={{ ...styles.scoreGridHeader, ...styles.mutedXs }}>
                  <div>Player</div>
                  {course?.holes.map((h) => (
                    <div key={h.hole} style={{ textAlign: "center" }}>
                      {h.hole}
                    </div>
                  ))}
                </div>

                <div style={{ ...styles.scoreGridHeader, ...styles.mutedXs }}>
                  <div>Par / ADV</div>
                  {course?.holes.map((h) => (
                    <div key={h.hole} style={{ ...styles.chip, textAlign: "center", padding: "8px 4px" }}>
                      P{h.par}
                      <br />
                      A{h.adv}
                    </div>
                  ))}
                </div>

                {selectedPlayers.map((p) => (
                  <div key={p.id} style={{ ...styles.panel, marginTop: 10 }}>
                    <div style={{ fontWeight: 700, marginBottom: 8 }}>{p.name}</div>
                    <div style={{ display: "grid", gridTemplateColumns: "180px repeat(18, minmax(44px, 1fr))", gap: 8 }}>
                      <div style={styles.mutedXs}>Strokes / Dots</div>
                      {course?.holes.map((h) => {
                        const holeState = scores[p.id]?.[h.hole] || {};
                        return (
                          <div
                            key={h.hole}
                            style={{
                              background: "#0f2417",
                              border: "1px solid rgba(32,85,52,0.85)",
                              borderRadius: 12,
                              padding: 4,
                            }}
                          >
                            <input
                              type="number"
                              value={holeState.strokes ?? ""}
                              onChange={(e) =>
                                setScoreValue(
                                  p.id,
                                  h.hole,
                                  "strokes",
                                  e.target.value === "" ? "" : Number(e.target.value)
                                )
                              }
                              style={{
                                ...styles.input,
                                textAlign: "center",
                                padding: "6px 4px",
                                fontSize: 12,
                              }}
                            />
                            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 4, marginTop: 4 }}>
                              <button style={styles.smallButton} onClick={() => setScoreValue(p.id, h.hole, "strokes", h.par)}>
                                PAR
                              </button>
                              <button style={styles.smallButton} onClick={() => setScoreValue(p.id, h.hole, "strokes", h.par + 1)}>
                                BOG
                              </button>
                              <button style={styles.smallButton} onClick={() => setScoreValue(p.id, h.hole, "strokes", h.par + 2)}>
                                DBL
                              </button>
                            </div>
                            <div style={{ marginTop: 4, fontSize: 10, color: "rgba(232,246,234,0.7)" }}>
                              <label style={{ display: "flex", gap: 4 }}>
                                <input
                                  type="checkbox"
                                  checked={!!holeState.sandPar}
                                  onChange={(e) => setScoreValue(p.id, h.hole, "sandPar", e.target.checked)}
                                />
                                Sand
                              </label>
                              <label style={{ display: "flex", gap: 4 }}>
                                <input
                                  type="checkbox"
                                  checked={!!holeState.holeOut}
                                  onChange={(e) => setScoreValue(p.id, h.hole, "holeOut", e.target.checked)}
                                />
                                Out
                              </label>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === "bets" && (
          <div style={{ display: "grid", gap: 16, gridTemplateColumns: "minmax(0,2fr) minmax(320px,1fr)" }}>
            <div style={styles.card}>
              <div style={styles.sectionTitle}>
                <div style={{ fontSize: 22, fontWeight: 800 }}>Live Bets / Matchups</div>
              </div>

              <div style={styles.grid3}>
                {pairings.map(([aId, bId]) => {
                  const a = selectedPlayers.find((p) => p.id === aId);
                  const b = selectedPlayers.find((p) => p.id === bId);
                  const pairKey = `${aId}-${bId}`;
                  if (!a || !b) return null;

                  return (
                    <div key={pairKey} style={styles.softCard}>
                      <div style={{ fontWeight: 700, marginBottom: 8 }}>
                        Manual Press • {a.name} vs {b.name}
                      </div>
                      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <button
                          style={styles.buttonSecondary}
                          onClick={() => {
                            const hole = Number(prompt("Start hole for manual press", "1") || 1);
                            if (!hole || hole < 1 || hole > 18) return;
                            setManualPresses((prev) => ({
                              ...prev,
                              [pairKey]: [
                                ...(prev[pairKey] || []),
                                { hole, scope: round.bets.pressScope, side: getSide(hole) },
                              ],
                            }));
                          }}
                        >
                          Add Press
                        </button>
                        <button
                          style={styles.buttonSecondary}
                          onClick={() =>
                            setManualPresses((prev) => ({
                              ...prev,
                              [pairKey]: (prev[pairKey] || []).slice(0, -1),
                            }))
                          }
                        >
                          Remove Press
                        </button>
                      </div>
                      <div style={{ ...styles.mutedXs, marginTop: 8 }}>
                        Active manual presses:{" "}
                        {(manualPresses[pairKey] || []).map((p) => `H${p.hole}`).join(", ") || "None"}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ display: "grid", gap: 12, marginTop: 16 }}>
                {results.lines.map((line) => (
                  <div key={line.pair} style={styles.softCard}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 10 }}>
                      <div>
                        <div style={{ fontWeight: 700 }}>{line.pair}</div>
                        <div style={styles.muted}>
                          Sliding:{" "}
                          {line.sliding > 0
                            ? `A gets ${line.sliding}`
                            : line.sliding < 0
                            ? `B gets ${Math.abs(line.sliding)}`
                            : "Scratch"}
                        </div>
                      </div>
                      <div
                        style={{
                          padding: "8px 12px",
                          borderRadius: 999,
                          fontWeight: 800,
                          border: line.total >= 0
                            ? "1px solid rgba(16,185,129,0.28)"
                            : "1px solid rgba(239,68,68,0.28)",
                          background: line.total >= 0
                            ? "rgba(16,185,129,0.12)"
                            : "rgba(239,68,68,0.12)",
                          color: line.total >= 0 ? "#a7f3d0" : "#fecaca",
                        }}
                      >
                        {money(line.total)}
                      </div>
                    </div>

                    <div style={{ display: "grid", gap: 8, gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))" }}>
                      <div style={styles.chip}>F9<br /><strong style={{ color: "#fde047" }}>{money(line.frontMoney)}</strong></div>
                      <div style={styles.chip}>B9<br /><strong style={{ color: "#fde047" }}>{money(line.backMoney)}</strong></div>
                      <div style={styles.chip}>Match<br /><strong style={{ color: "#fde047" }}>{money(line.matchMoney)}</strong></div>
                      <div style={styles.chip}>Medal<br /><strong style={{ color: "#fde047" }}>{money(line.medalMoney)}</strong></div>
                      <div style={styles.chip}>Rabbit<br /><strong style={{ color: "#fde047" }}>{money(line.rabbitMoney)}</strong></div>
                      <div style={styles.chip}>Dots<br /><strong style={{ color: "#fde047" }}>{money(line.dotMoney)}</strong></div>
                      <div style={styles.chip}>Press<br /><strong style={{ color: "#fde047" }}>{money(line.pressMoney)}</strong></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={styles.card}>
              <div style={styles.sectionTitle}>
                <div style={{ fontSize: 22, fontWeight: 800 }}>Settlement</div>
              </div>

              <div>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Standings</div>
                <div style={{ display: "grid", gap: 8 }}>
                  {results.standings.map((s) => (
                    <div key={s.player} style={{ ...styles.panel, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span>{s.player}</span>
                      <span style={{ fontWeight: 800, color: s.net >= 0 ? "#86efac" : "#fca5a5" }}>
                        {money(s.net)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <hr style={{ borderColor: "rgba(32,85,52,0.7)", margin: "18px 0" }} />

              <div>
                <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Who pays who</div>
                <div style={{ display: "grid", gap: 8 }}>
                  {results.settlementRows.length === 0 && (
                    <div style={styles.muted}>No settlement yet.</div>
                  )}
                  {results.settlementRows.map((row, idx) => (
                    <div key={idx} style={styles.panel}>
                      <strong>{row.from}</strong> pays <strong>{row.to}</strong>{" "}
                      <strong style={{ color: "#fde047" }}>{money(row.amount)}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {tab === "players" && (
          <div style={{ display: "grid", gap: 18 }}>
            <div style={styles.card}>
              <div style={styles.sectionTitle}>
                <div style={{ fontSize: 22, fontWeight: 800 }}>Players</div>
              </div>

              <div style={{ ...styles.grid2, marginBottom: 16 }}>
                <Field label="Name">
                  <input
                    style={styles.input}
                    value={playerForm.name}
                    onChange={(e) => setPlayerForm({ ...playerForm, name: e.target.value })}
                  />
                </Field>
                <Field label="Code">
                  <input
                    style={styles.input}
                    value={playerForm.code}
                    onChange={(e) => setPlayerForm({ ...playerForm, code: e.target.value })}
                  />
                </Field>
                <Field label="Handicap">
                  <input
                    type="number"
                    style={styles.input}
                    value={playerForm.baseHandicap}
                    onChange={(e) =>
                      setPlayerForm({ ...playerForm, baseHandicap: Number(e.target.value) })
                    }
                  />
                </Field>
                <div style={{ display: "flex", alignItems: "end" }}>
                  <button
                    style={{ ...styles.button, width: "100%" }}
                    onClick={() => {
                      if (!playerForm.name.trim()) return;
                      setPlayers([...players, { id: crypto.randomUUID(), ...playerForm }]);
                      setPlayerForm({ name: "", code: "", baseHandicap: 0 });
                    }}
                  >
                    Add Player
                  </button>
                </div>
              </div>

              <div style={styles.grid3}>
                {players.map((p) => (
                  <div key={p.id} style={styles.softCard}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                      <div>
                        <div style={{ fontWeight: 700 }}>{p.name}</div>
                        <div style={styles.muted}>{p.code} • HCP {p.baseHandicap}</div>
                      </div>
                      <button
                        style={styles.buttonSecondary}
                        onClick={() => setPlayers(players.filter((x) => x.id !== p.id))}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={styles.card}>
              <div style={styles.sectionTitle}>
                <div style={{ fontSize: 22, fontWeight: 800 }}>Sliding Lines</div>
              </div>

              <div style={styles.grid2}>
                <Field label="Player A">
                  <select
                    style={styles.input}
                    value={slidingForm.a}
                    onChange={(e) => setSlidingForm({ ...slidingForm, a: e.target.value })}
                  >
                    <option value="">Select</option>
                    {players.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Player B">
                  <select
                    style={styles.input}
                    value={slidingForm.b}
                    onChange={(e) => setSlidingForm({ ...slidingForm, b: e.target.value })}
                  >
                    <option value="">Select</option>
                    {players.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="A gives B strokes">
                  <input
                    type="number"
                    style={styles.input}
                    value={slidingForm.strokes}
                    onChange={(e) =>
                      setSlidingForm({ ...slidingForm, strokes: Number(e.target.value) })
                    }
                  />
                </Field>

                <div style={{ display: "flex", alignItems: "end" }}>
                  <button
                    style={{ ...styles.button, width: "100%" }}
                    onClick={() => {
                      if (!slidingForm.a || !slidingForm.b || slidingForm.a === slidingForm.b) return;
                      const next = slidingLines.filter(
                        (x) => !(x.a === slidingForm.a && x.b === slidingForm.b)
                      );
                      next.push({
                        id: crypto.randomUUID(),
                        a: slidingForm.a,
                        b: slidingForm.b,
                        strokes: Number(slidingForm.strokes),
                      });
                      setSlidingLines(next);
                    }}
                  >
                    Save Line
                  </button>
                </div>
              </div>

              <div style={{ display: "grid", gap: 8, marginTop: 16 }}>
                {slidingLines.map((line) => {
                  const pa = players.find((p) => p.id === line.a)?.name || "?";
                  const pb = players.find((p) => p.id === line.b)?.name || "?";
                  return (
                    <div key={line.id} style={{ ...styles.panel, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <strong>{pa}</strong> gives <strong>{pb}</strong>{" "}
                        <strong style={{ color: "#fde047" }}>{line.strokes}</strong>
                      </div>
                      <button
                        style={styles.buttonSecondary}
                        onClick={() =>
                          setSlidingLines(slidingLines.filter((x) => x.id !== line.id))
                        }
                      >
                        Delete
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {tab === "courses" && (
          <div style={{ display: "grid", gap: 18 }}>
            <div style={styles.card}>
              <div style={styles.sectionTitle}>
                <div style={{ fontSize: 22, fontWeight: 800 }}>Courses</div>
              </div>

              <div style={styles.grid2}>
                <Field label="Course name">
                  <input
                    style={styles.input}
                    value={courseForm.name}
                    onChange={(e) => setCourseForm({ ...courseForm, name: e.target.value })}
                  />
                </Field>
                <Field label="Code">
                  <input
                    style={styles.input}
                    value={courseForm.code}
                    onChange={(e) => setCourseForm({ ...courseForm, code: e.target.value })}
                  />
                </Field>
                <Field label="City">
                  <input
                    style={styles.input}
                    value={courseForm.city}
                    onChange={(e) => setCourseForm({ ...courseForm, city: e.target.value })}
                  />
                </Field>
                <div style={{ display: "flex", alignItems: "end" }}>
                  <button
                    style={{ ...styles.button, width: "100%" }}
                    onClick={() => {
                      if (!courseForm.name.trim()) return;
                      setCourses([
                        ...courses,
                        {
                          ...defaultCourse,
                          id: crypto.randomUUID(),
                          name: courseForm.name,
                          code: courseForm.code || courseForm.name.slice(0, 4).toUpperCase(),
                          city: courseForm.city,
                        },
                      ]);
                      setCourseForm({ name: "", code: "", city: "" });
                    }}
                  >
                    Add Course
                  </button>
                </div>
              </div>

              <div style={{ ...styles.grid3, marginTop: 16 }}>
                {courses.map((c) => (
                  <div key={c.id} style={styles.softCard}>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                      <div>
                        <div style={{ fontWeight: 700 }}>{c.name}</div>
                        <div style={styles.muted}>
                          {c.code} • {c.city}
                        </div>
                        <div style={{ ...styles.mutedXs, marginTop: 8 }}>
                          18 holes included. You can edit pars/adv later.
                        </div>
                      </div>
                      <button
                        style={styles.buttonSecondary}
                        onClick={() => setCourses(courses.filter((x) => x.id !== c.id))}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={styles.card}>
              <div style={styles.sectionTitle}>
                <div style={{ fontSize: 22, fontWeight: 800 }}>Dot Values</div>
              </div>

              <div style={styles.grid3}>
                {Object.entries(round.dotValues).map(([key, value]) => (
                  <Field key={key} label={key}>
                    <input
                      type="number"
                      style={styles.input}
                      value={value}
                      onChange={(e) =>
                        setRound({
                          ...round,
                          dotValues: {
                            ...round.dotValues,
                            [key]: Number(e.target.value),
                          },
                        })
                      }
                    />
                  </Field>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;