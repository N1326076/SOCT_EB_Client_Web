document.getElementById("welcomeText").textContent = `Hi, ${Session.getDisplayName()}!`;
document.getElementById("signOutBtn").addEventListener("click", () => {
    Session.clear();
    window.location.href = "login.html";
});

document.getElementById("searchBtn").addEventListener("click", runSearch);
document.getElementById("queryInput").addEventListener("keypress", (e) => {
  if (e.key === "Enter") runSearch();
});

async function runSearch() {
  const query = document.getElementById("queryInput").value.trim();
  const grid = document.getElementById("resultsGrid");
  const statusBox = document.getElementById("statusBox");
  statusBox.classList.add("d-none");
  grid.innerHTML = `<p class="text-muted">Searching...</p>`;

  try {
    const raw = await Api.searchExternalEvents(query);
    const results = (raw.results || []).slice(0, 12);

    if (results.length === 0) {
      grid.innerHTML = `<p class="text-muted">No results found.</p>`;
      return;
    }

    grid.innerHTML = "";
    results.forEach((item) => {
      const name = item.eventname || "(untitled)";
      const venue = item.venue && item.venue.name ? item.venue.name : "";
      const date = item.date || "";
      const link = item.link || "#";

      const col = document.createElement("div");
      col.className = "col-md-4";
      col.innerHTML = `
        <div class="card event-card h-100">
          <div class="card-body d-flex flex-column">
            <h6 class="card-title">${escapeHtml(name)}</h6>
            <p class="text-muted small mb-1">${escapeHtml(venue)}</p>
            <p class="text-muted small mb-2">${escapeHtml(date)}</p>
            <a href="${link}" target="_blank" rel="noopener" class="btn btn-outline-purple btn-sm mt-auto">View on Skiddle</a>
          </div>
        </div>
      `;
      grid.appendChild(col);
    });
  } catch (err) {
    grid.innerHTML = "";
    statusBox.textContent = "Search failed: " + err.message;
    statusBox.classList.remove("d-none");
  }
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
