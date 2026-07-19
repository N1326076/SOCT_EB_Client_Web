Session.requireLogin();
document.getElementById("welcomeText").textContent = `Hi, ${Session.getDisplayName()}!`;

document.getElementById("signOutBtn").addEventListener("click", () => {
  Session.clear();
  window.location.href = "login.html";
});

document.getElementById("searchBtn").addEventListener("click", runSearch);
document.getElementById("clearBtn").addEventListener("click", () => {
  document.getElementById("keywordInput").value = "";
  document.getElementById("venueInput").value = "";
  document.getElementById("typeSelect").value = "";
  document.getElementById("fromDateInput").value = "";
  document.getElementById("toDateInput").value = "";
  loadAllEvents();
});

function showStatus(message) {
  const box = document.getElementById("statusBox");
  box.textContent = message;
  box.classList.remove("d-none");
}

function hideStatus() {
  document.getElementById("statusBox").classList.add("d-none");
}

async function loadAllEvents() {
  hideStatus();
  try {
    const events = await Api.getAllEvents();
    renderEvents(events);
  } catch (err) {
    showStatus("Could not load listings: " + err.message);
  }
}

async function runSearch() {
    hideStatus();
    const params = {
        keyword: document.getElementById("keywordInput").value,
        venue: document.getElementById("venueInput").value,
        type: document.getElementById("typeSelect").value,
        fromDate: DateUtils.toServerDate(document.getElementById("fromDateInput").value),
        toDate: DateUtils.toServerDate(document.getElementById("toDateInput").value),
    };
    try {
        const events = await Api.searchEvents(params);
        renderEvents(events);
    } catch (err) {
        showStatus("Search failed: " + err.message);
    }
}

function renderEvents(events) {
  const grid = document.getElementById("eventGrid");
  grid.innerHTML = "";

  if (events.length === 0) {
    grid.innerHTML = `<p class="text-muted">No listings match those filters.</p>`;
    return;
  }

  const studentId = Session.getStudentId();

  events.forEach((event) => {
    const isFull = event.currentAttendees >= event.maxAttendees;
    const alreadyBooked = (event.attendeeIds || []).includes(studentId);
    const costText = (!event.cost || event.cost === 0) ? "Free" : `£${event.cost}`;

    const col = document.createElement("div");
    col.className = "col-md-4";
    col.innerHTML = `
      <div class="card event-card h-100">
        <div class="card-body d-flex flex-column">
          <div class="d-flex justify-content-between align-items-start mb-1">
            <h5 class="card-title mb-0">${escapeHtml(event.title)}</h5>
            <span class="badge badge-type">${escapeHtml(event.type)}</span>
          </div>
          <p class="text-muted small mb-1">${escapeHtml(event.eventDate)} · ${escapeHtml(event.eventTime || "")}</p>
          <p class="text-muted small mb-2">${escapeHtml(event.venue)}</p>
          <p class="mb-2">
            ${costText} &middot; ${event.currentAttendees}/${event.maxAttendees} booked
            ${isFull ? '<span class="badge badge-full ms-1">Full</span>' : ""}
            ${event.favouriteCount > 0 ? `<span class="badge badge-favourited ms-1">★ ${event.favouriteCount}</span>` : ""}
          </p>
          <div class="mt-auto d-flex flex-wrap gap-2">
            <a href="event-detail.html?id=${event.id}" class="btn btn-outline-purple btn-sm">See Full Listing</a>
            ${renderBookButton(event, alreadyBooked, isFull)}
          </div>
          ${event.publisherId === studentId ? renderOwnerButtons(event.id) : ""}
        </div>
      </div>
    `;
    grid.appendChild(col);
  });

  attachCardHandlers();
}

function renderBookButton(event, alreadyBooked, isFull) {
  if (alreadyBooked) {
    return `<button class="btn btn-purple btn-sm cancel-btn" data-event-id="${event.id}">Release My Spot</button>`;
  }
  if (isFull) {
    return `<button class="btn btn-secondary btn-sm" disabled>Fully Booked</button>`;
  }
  return `<button class="btn btn-purple btn-sm book-btn" data-event-id="${event.id}">Reserve a Spot</button>`;
}

function renderOwnerButtons(eventId) {
  return `
    <div class="mt-2 d-flex gap-2">
      <a href="create-event.html?mode=edit&id=${eventId}" class="btn btn-link btn-sm p-0">Modify</a>
      <button class="btn btn-link btn-sm p-0 text-danger delete-btn" data-event-id="${eventId}">Remove</button>
    </div>
  `;
}

function attachCardHandlers() {
  document.querySelectorAll(".book-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      btn.disabled = true;
      try {
        await Api.bookEvent(btn.dataset.eventId, Session.getStudentId());
        await runSearch();
      } catch (err) {
        showStatus(err.message);
        btn.disabled = false;
      }
    });
  });

  document.querySelectorAll(".cancel-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      btn.disabled = true;
      try {
        await Api.cancelBooking(btn.dataset.eventId, Session.getStudentId());
        await runSearch();
      } catch (err) {
        showStatus(err.message);
        btn.disabled = false;
      }
    });
  });

  document.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      if (!confirm("Remove this listing permanently?")) return;
      try {
        await Api.deleteEvent(btn.dataset.eventId);
        await runSearch();
      } catch (err) {
        showStatus(err.message);
      }
    });
  });
}

function escapeHtml(text) {
  if (text === null || text === undefined) return "";
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

loadAllEvents();
