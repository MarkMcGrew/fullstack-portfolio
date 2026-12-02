const gamesGrid = document.getElementById("games-grid");
const statusMsg = document.getElementById("status-msg");
const tabButtons = document.querySelectorAll(".tab-btn");
const refreshBtn = document.getElementById("refresh-btn");

let currentSport = "football";
let currentLeague = "nfl";

async function loadScores(sport, league) {
  try {
    statusMsg.textContent = "Loading " + league.toUpperCase() + " games...";
    gamesGrid.innerHTML = "";

    // Build URL with .join("/") so slashes stay intact
    const host = ["site", "api", "espn", "com"].join(".");
const url = ["https:/", host, "apis", "site", "v2", "sports", sport, league, "scoreboard"].join("/");

    const response = await fetch(url);
    const data = await response.json();

    const events = data.events || [];
    if (events.length === 0) {
      statusMsg.textContent = "No games scheduled today for " + league.toUpperCase() + ".";
      return;
    }

    events.forEach((event) => {
      const comp = event.competitions[0];
      const away = comp.competitors.find((c) => c.homeAway === "away");
      const home = comp.competitors.find((c) => c.homeAway === "home");
      const statusText = event.status.type.shortDetail;

      gamesGrid.innerHTML +=
        '<div class="game-card">' +
          '<div class="game-status">' + statusText + '</div>' +
          '<div class="team-row">' +
            '<div class="team-info">' +
              '<img src="' + away.team.logo + '" alt="">' +
              '<span>' + away.team.displayName + '</span>' +
            '</div>' +
            '<span class="score">' + away.score + '</span>' +
          '</div>' +
          '<div class="team-row">' +
            '<div class="team-info">' +
              '<img src="' + home.team.logo + '" alt="">' +
              '<span>' + home.team.displayName + '</span>' +
            '</div>' +
            '<span class="score">' + home.score + '</span>' +
          '</div>' +
        '</div>';
    });

    statusMsg.textContent = "Showing " + events.length + " " + league.toUpperCase() + " games (Live ESPN Feed)";
  } catch (error) {
    statusMsg.textContent = "Error loading scores: " + error.message;
  }
}

// Switch leagues when clicking NFL, NHL, NBA, or MLB
tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");

    currentSport = btn.dataset.sport;
    currentLeague = btn.dataset.league;
    loadScores(currentSport, currentLeague);
  });
});

// Refresh current league
refreshBtn.addEventListener("click", () => {
  loadScores(currentSport, currentLeague);
});

// Load NFL schedule/scores automatically on startup
loadScores(currentSport, currentLeague);
