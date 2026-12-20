const $ = (id) => document.getElementById(id),
  day = () => Math.floor((Date.now() + 28800000) / 86400000),
  iso = (d) => new Date(d * 86400000).toISOString().slice(0, 10);
let C,
  Q,
  S,
  D = day(),
  db = {},
  saved = true,
  mode = "",
  round,
  idx,
  deck,
  turn = 0;
try {
  db = JSON.parse(localStorage.maktable || "{}");
} catch {
  saved = false;
}
db.days ??= {};
db.uid ??= crypto.randomUUID();
function save() {
  try {
    localStorage.maktable = JSON.stringify(db);
  } catch {
    saved = false;
  }
}
function toggle() {
  db.dark = document.body.classList.toggle("dark");
  save();
}
document.body.classList.toggle(
  "dark",
  db.dark ?? matchMedia("(prefers-color-scheme:dark)").matches,
);
const btn = (label, action, cl = "primary") =>
  '<button class="' + cl + '" onclick="' + action + '">' + label + "</button>";
function view(html, m = "") {
  mode = m;
  turn++;
  $("app").innerHTML =
    (saved
      ? ""
      : "<p>Storage unavailable. Progress lasts only this session.</p>") +
    (m ? btn("‹ All games", "home()", "back") : "") +
    html;
  scrollTo(0, 0);
}
function help() {
  $("info").innerHTML =
    "<h2>How to play</h2><p>Choose one answer per card. Your first pick counts. Read the explanation, then move on. Finish five daily cards to extend your streak. A new set opens at midnight in Malaysia.</p><p>Guess accepts campus names with or without MRSM. Rare Answer uses one pick per browser per day from our 55-campus set. Fewer than 30 votes? No score yet.</p><h3>Privacy</h3><p>Progress and an anonymous random ID stay in browser storage until cleared. Rare Answer sends a daily hash of your ID, date and campus to Google Apps Script when voting is available. The script stores daily hashes and choices and clears previous results on the next valid voting day. GitHub and Google process connection details. No account, tracking pixels or public profiles. Sharing opens an external app only when requested.</p>";
  document.querySelector("dialog").showModal();
}
function streak() {
  let d = D - (db.days[D]?.length === 5 ? 0 : 1),
    n = 0;
  while (db.days[d--]?.length === 5) n++;
  return n;
}
const correct = (r) => r.filter((x) => x.ok).length;
function home() {
  D = day();
  let a = db.days[D] || [],
    all = Object.values(db.days).flat();
  let tiles = [
    ["01 / ✦", "Rare Answer", "Pick the overlooked campus", "rare()"],
    ["02 / ?", "Guess the Maktab", "One campus, three clues", "guess()"],
    ["03 / ◈", "Maktab Lore", "Explore the stories", "lore()"],
    ["04 / ∞", "Unlimited", "Practise at your pace", "start()"],
    ["05 / ↶", "Archive", "Revisit past daily challenges", "archive()"],
  ];
  view(
    '<section class=hero><svg viewBox="0 0 340 370" aria-hidden="true"><circle cx="202" cy="177" r="148" fill="#ff4551"/><path fill="#fff4db" d="M25 370V115L165 207 305 115V370H238V233L165 281 92 233V370Z"/><path fill="#111d3c" d="M25 115L165 207V281L92 233V370H25ZM238 233L305 192V370H238ZM105 108L165 69 225 108 165 147Z"/><path stroke="white" stroke-width="5" d="M221 110V155M63 50V85M46 68H80M280 25V49M268 37H292"/></svg><small>Daily Maktable · ' +
      iso(D) +
      "</small><h1>Know Your<br>Maktab.</h1><div>5 questions · Midnight MYT</div>" +
      btn(
        a.length === 5
          ? "View result ↗"
          : a.length
            ? "Continue " + a.length + "/5 →"
            : "Play today →",
        "start(D)",
        "",
      ) +
      '</section><div class="stats row"><strong>' +
      streak() +
      " day streak</strong><span>" +
      correct(all) +
      " / " +
      all.length +
      " daily correct</span><span>" +
      (db.practice || 0) +
      " practised</span></div><div class=grid>" +
      tiles
        .map(([i, t, s, f]) =>
          btn(
            "<b>" + i + "</b><strong>" + t + "</strong><span>" + s + "</span>",
            f,
            "tile",
          ),
        )
        .join("") +
      "</div>",
  );
}
function archive() {
  view(
    "<section><h2>Archive</h2><p>Replay any previous set. Practice leaves your daily record unchanged.</p><div class=options>" +
      Array.from({ length: 30 }, (_, i) =>
        btn(iso(D - i - 1) + " →", "start(" + (D - i - 1) + ")", ""),
      ).join("") +
      '</div><label>Earlier date<input type=date max="' +
      iso(D - 1) +
      '" onchange="if(this.valueAsNumber/86400000<D)start(this.valueAsNumber/86400000)"></label></section>',
    "archive",
  );
}
function start(d) {
  round = d;
  idx = d === D ? (db.days[D] ??= []) : [];
  deck = [];
  quiz();
}
function source(i) {
  return (
    '<a target="_blank" rel=noopener href="' +
    S[i] +
    '">' +
    [
      "MARA directory",
      "MARA profile",
      "MARA student development",
      "MARA programme guide",
      "Parliament · Q27",
      "MARA archive · p. 44",
    ][i] +
    " ↗</a>"
  );
}
function quiz() {
  if (round !== undefined && idx.length === 5) return result();
  let i = idx.length;
  if (round === undefined && !deck.length)
    deck = Q.map((_, i) => i).sort(() => Math.random() - 0.5);
  let k =
    round === undefined
      ? deck.pop()
      : (((round * 5 + i) % Q.length) + Q.length) % Q.length;
  let x = Q[k];
  view(
    "<section><small class=tag>" +
      (round === undefined ? "Unlimited" : iso(round)) +
      " / " +
      x.t +
      " · " +
      (i + 1) +
      "</small>" +
      (round === undefined
        ? ""
        : "<div class=bar>" +
          Array.from(
            { length: 5 },
            (_, j) => '<i class="' + (j <= i ? "on" : "") + '"></i>',
          ).join("") +
          "</div>") +
      "<h2>" +
      x.q +
      "</h2><div class=options>" +
      x.o
        .map((a, j) =>
          btn("<b>" + "ABCD"[j] + "</b>" + a, "pick(" + k + "," + j + ")", ""),
        )
        .join("") +
      "</div><div id=feedback></div></section>",
    "quiz",
  );
}
function pick(k, j) {
  if (day() !== D) return home();
  let x = Q[k],
    ok = x.o[j] === x.a;
  idx.push({ k, ok });
  if (round === undefined) {
    db.practice = (db.practice || 0) + 1;
    db.right = (db.right || 0) + Number(ok);
  }
  save();
  document.querySelectorAll(".options button").forEach((b, i) => {
    b.disabled = true;
    b.className = x.o[i] === x.a ? "good" : i === j ? "bad" : "";
  });
  $("feedback").innerHTML =
    "<div class=reveal><b>" +
    (ok ? "Correct!" : "Answer · " + x.a) +
    "</b><p>" +
    x.e +
    "</p>" +
    source(x.s) +
    "</div>" +
    btn(
      round !== undefined && idx.length === 5
        ? "See results"
        : "Next question →",
      "quiz()",
    );
  $("feedback").scrollIntoView({ block: "nearest" });
}
function result() {
  view(
    "<section><small class=tag>" +
      iso(round) +
      " · " +
      (round === D ? "Daily" : "Archive") +
      "</small><h1>" +
      correct(idx) +
      " / 5</h1><h2>" +
      idx.map((x) => (x.ok ? "🟥" : "⬜")).join(" ") +
      "</h2><p>Red marks correct answers.</p>" +
      btn("Share result", "shareResult()") +
      btn("WhatsApp", "whats()") +
      btn("Instagram · share image", "card()") +
      "<p id=msg></p><details><summary>Review answers</summary>" +
      idx
        .map(
          ({ k }) =>
            "<p><b>" +
            Q[k].q +
            "</b><br>" +
            Q[k].a +
            " · " +
            Q[k].e +
            " " +
            source(Q[k].s) +
            "</p>",
        )
        .join("") +
      "</details></section>",
    "result",
  );
}
function summary() {
  return (
    "Maktable " +
    iso(round) +
    " " +
    correct(idx) +
    "/5 " +
    idx.map((x) => (x.ok ? "🟥" : "⬜")).join("") +
    " • Powered by VoiTYM " +
    new URL(".",location.href).href
  );
}
function whats() {
  window.open(
    "https://wa.me/?text=" + encodeURIComponent(summary()),
    "_blank",
    "noopener",
  );
}
async function shareResult() {
  try {
    if (navigator.share) return await navigator.share({ text: summary() });
    await navigator.clipboard.writeText(summary());
    $("msg").textContent = "Copied!";
  } catch {
    $("msg").textContent = summary();
  }
}
function card() {
  let c = document.createElement("canvas");
  c.width = 1080;
  c.height = 1920;
  let g = c.getContext("2d");
  g.fillStyle = "#cf102a";
  g.fillRect(0, 0, 1080, 1920);
  g.textAlign = "center";
  g.fillStyle = "white";
  g.font = "bold 144px Arial";
  g.fillText("Maktable", 540, 530);
  g.font = "54px Arial";
  g.fillText(iso(round), 540, 660);
  g.font = "bold 250px Arial";
  g.fillText(correct(idx) + " / 5", 540, 995);
  idx.forEach((x, i) => {
    g.fillStyle = x.ok ? "#101d39" : "white";
    g.fillRect(195 + i * 145, 1120, 110, 110);
  });
  g.fillStyle = "white";
  g.font = "48px Arial";
  g.fillText("Know Your Maktab.", 540, 1440);
  g.fillText("Powered by VoiTYM.", 540, 1520);
  c.toBlob(async (b) => {
    let files = [new File([b], "Maktable.png", { type: "image/png" })];
    try {
      if (navigator.canShare?.({ files }))
        return await navigator.share({ files });
    } catch {}
    $("msg").innerHTML =
      '<a download="Maktable.png" href="' +
      URL.createObjectURL(b) +
      '">Save image</a> and add it to your Instagram Story.';
  });
}
function lore(i = 0) {
  let xs = Q.filter((x) => x.s),
    x = xs[i % xs.length];
  view(
    "<section><small class=tag>Lore " +
      ((i % xs.length) + 1) +
      " / " +
      xs.length +
      " · " +
      x.t +
      "</small><h2>" +
      x.q +
      "</h2><div class=reveal><b>" +
      x.a +
      "</b><p>" +
      x.e +
      "</p>" +
      source(x.s) +
      "</div>" +
      btn("Next fact →", "lore(" + (i + 1) + ")") +
      "</section>",
    "lore",
  );
}
const norm = (s) =>
  s
    .toLowerCase()
    .replace(/^\s*(maktab rendah sains mara|mrsm)/, "")
    .replace(/[^a-z0-9]/g, "")
    .replaceAll("bharu", "baru")
    .replaceAll("bahru", "baru");
function match(s) {
  let a = norm(s),
    aliases = {
      tgb: 37,
      kkb: 35,
      trolak: 16,
      kulim: 2,
      bera: 29,
      jb: 47,
      tdi: 45,
      sandakan: 50,
    };
  if (Object.hasOwn(aliases, a)) return C[aliases[a]];
  return (
    C.find(([n]) => norm(n) === a) ||
    C.find(([n]) => {
      let b = norm(n);
      if (a.length < 5) return false;
      let i = 0;
      while (a[i] === b[i] && i < a.length) i++;
      let cut = (s, k) => s.slice(0, i) + s.slice(i + k);
      return (
        cut(a, 1) === b ||
        cut(b, 1) === a ||
        cut(a, 1) === cut(b, 1) ||
        (a.slice(i, i + 2) === b[i + 1] + b[i] &&
          a.slice(i + 2) === b.slice(i + 2))
      );
    })
  );
}
function field(f, list = false) {
  return (
    '<form onsubmit="event.preventDefault();' +
    f +
    '(this.elements.answer.value)"><label>Campus name<input name=answer required maxlength=75 placeholder="Type a maktab…" ' +
    (list ? "list=names" : "") +
    "></label>" +
    btn("Submit", "").replace('onclick=""', "type=submit") +
    "</form><p id=msg></p>" +
    (list
      ? "<datalist id=names>" +
        C.map(([n]) => "<option>" + n + "</option>").join("") +
        "</datalist>"
      : "")
  );
}
let target, clues;
function guess(k = Math.floor(Math.random() * C.length), i = 1) {
  target = k;
  clues = i;
  let [n, y, s, z] = C[k];
  view(
    "<section><small class=tag>Guess the Maktab · " +
      i +
      "/3</small><h2>Which campus am I?</h2><ol>" +
      [
        "My state is " + s + ".",
        "My directory year is " + y + ".",
        "Postcode " + z + " · " + n.replace(/\B[a-z]/gi, "_"),
      ]
        .slice(0, i)
        .map((x) => "<li>" + x + "</li>")
        .join("") +
      "</ol>" +
      field("checkGuess") +
      btn(i === 3 ? "Reveal answer" : "Next clue", "hint()", "") +
      "</section>",
    "guess",
  );
}
function checkGuess(s) {
  if (match(s) === C[target]) finish(true);
  else {
    hint();
    if ($("msg")) $("msg").textContent = "Try again with the new clue.";
  }
}
function hint() {
  clues < 3 ? guess(target, clues + 1) : finish(false);
}
function finish(ok) {
  let [n, y, s, z] = C[target];
  view(
    "<section><small class=tag>" +
      (ok ? "Solved in " + clues + " clues" : "Answer") +
      "</small><h2>MRSM " +
      n +
      "</h2><p>" +
      z +
      ", " +
      s +
      " · Listed year " +
      y +
      "</p>" +
      source(0) +
      btn("Another campus", "guess()") +
      "</section>",
    "guess",
  );
}
function rare() {
  view(
    "<section><small class=tag>Rare Answer / " +
      iso(D) +
      "</small><h2>Which maktab will others overlook?</h2><p>Pick one of the 55 listed campuses. Fewer matching picks earn more points. One final choice today.</p>" +
      (db.vote === D ? "" : field("vote", true)) +
      "<div id=receipt></div><details><summary>Eligible campuses</summary>" +
      C.map((x) => x[0])
        .sort()
        .join(" · ") +
      "</details></section>",
    "rare",
  );
  if (db.vote === D) vote(db.choice);
}
async function vote(s) {
  let r = match(s);
  if (!r) {
    $("msg").textContent = "Choose a campus from the list.";
    return;
  }
  let t = turn,
    el = $("receipt"),
    f = document.querySelector("form");
  if (f) f.hidden = true;
  el.textContent = "Checking submissions…";
  try {
    const endpoint = "./rare.json";
    const url = (await (await fetch(endpoint,{cache:"no-store"})).json()).url;
    if (!url) throw Error();
    let res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({
        id: Array.from(
          new Uint8Array(
            await crypto.subtle.digest(
              "SHA-256",
              new TextEncoder().encode(db.uid + iso(D)),
            ),
          ),
        )
          .map((x) => x.toString(16).padStart(2, "0"))
          .join("")
          .slice(0, 36),
        campus: r[0],
        date: iso(D),
      }),
    });
    if (!res.ok) throw Error();
    let { choice, total, hits, score } = await res.json();
    if (!C.some(r=>r[0]===choice) || !Number.isInteger(total) || (total>=30 && !(Number.isInteger(hits) && Number.isInteger(score)))) throw Error();
    if (t !== turn) return;
    db.vote = D;
    db.choice = choice;
    save();
    el.innerHTML =
      "<div class=reveal><b>MRSM " +
      choice +
      "</b><p>" +
      (total < 30
        ? "Insufficient data · " + total + " of 30 votes. Check back later."
        : hits +
          " of " +
          total +
          " votes · " +
          score +
          "/100 points. Score = 100 × (1 − vote share), rounded. Changes as votes arrive.") +
      "</p>" +
      source(0) +
      btn("Refresh", "rare()", "") +
      "</div>";
  } catch {
    el.textContent =
      "Voting unavailable. No score to display. Retry when connected.";
    if (f) f.hidden = false;
    else
      el.append(
        Object.assign(document.createElement("button"), {
          textContent: "Retry",
          onclick: rare,
        }),
      );
  }
}
fetch("./data.json")
  .then((r) => r.json())
  .then((data) => {
    ({ Q, C, S } = data);
    home();
    if (!db.seen) {
      help();
      db.seen = true;
      save();
    }
  })
  .catch(
    () =>
      ($("app").innerHTML =
        "Could not load questions. " + btn("Retry", "location.reload()")),
  );
function tick() {
  if (day() !== D && Q) home();
}
setInterval(tick, 1000);
document.addEventListener("visibilitychange", tick);

// A non-voting connectivity check. The empty payload must be rejected.
async function checkVoting(){
  const panel=document.createElement("p");
  panel.setAttribute("role","status");
  document.querySelector("footer").before(panel);
  panel.textContent="Checking voting service…";
  try {
    const {url}=await (await fetch("./rare.json",{cache:"no-store"})).json();
    if(!url)throw Error();
    const response=await fetch(url,{method:"POST",headers:{"Content-Type":"text/plain"},body:"{}"});
    const data=await response.json();
    if(data.error!=="invalid")throw Error();
    panel.textContent="Voting service online. Empty ballot rejected.";
  } catch {panel.textContent="Voting connection could not be verified."}
}
if(location.search==="?check=1")checkVoting();
