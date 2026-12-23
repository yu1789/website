// トップページに Flight Log の集計を出す（計算は Flight Log 側の renderStats と同じ）
(async () => {
  const box = document.getElementById("flight-stats");
  const str = (v) => (typeof v === "string" ? v.trim() : "");
  const up = (v) => str(v).toUpperCase();
  const count = (values) => {
    const m = new Map();
    for (const v of values) if (v) m.set(v, (m.get(v) || 0) + 1);
    return m;
  };
  const top = (m) => [...m].reduce((best, x) => (!best || x[1] > best[1] ? x : best), null);
  const show = (key, value, sub) => {
    const card = box.querySelector(`[data-stat="${key}"]`);
    card.querySelector("b").textContent = value;
    card.querySelector(".stat-sub").textContent = sub || "\u00a0";
  };

  try {
    const res = await fetch("flight-log/flights");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const flights = await res.json();

    const years = [...new Set(flights.map((f) => str(f.date).slice(0, 4)).filter(Boolean))].sort();
    const thisYear = String(new Date().getFullYear());
    const yearCount = flights.filter((f) => str(f.date).startsWith(thisYear)).length;
    const airports = count(flights.flatMap((f) => [up(f.departure_airport), up(f.arrival_airport)]));
    const routes = count(
      flights.map((f) => {
        const pair = [up(f.departure_airport), up(f.arrival_airport)];
        return pair[0] && pair[1] ? pair.sort().join(" ⇄ ") : "";
      })
    );
    const types = count(flights.map((f) => str(f.aircraft_type)));
    const most = (m, withCount) => {
      const t = top(m);
      return t ? `最多 ${t[0]}${withCount ? `（${t[1]}回）` : ""}` : "";
    };

    show("year", flights.length, `${years.length ? `${years[0]}年〜 · ` : ""}${thisYear}年 ${yearCount}便`);
    show("airport", airports.size, most(airports, true));
    show("route", routes.size, most(routes, true));
    show("type", types.size, most(types, false));
  } catch (e) {
    console.error(e);
    box.hidden = true; // 取得できないときは集計だけ隠す（リンクは残る）
  }
})();
