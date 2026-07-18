Session.requireLogin();

const eventId = new URLSearchParams(window.location.search).get("id");
let currentEvent = null;
let myFavourites = [];

document.getElementById("welcomeText").textContent = `Hi, ${Session.getDisplayName()}!`;
document.getElementById("signOutBtn").addEventListener("click", () => {
    Session.clear();
    window.location.href = "login.html";
});

async function loadDetail() {
  try {
    const [event, myProfile] = await Promise.all([
      Api.getEvent(eventId),
      Api.getProfile(Session.getStudentId()),
    ]);
    currentEvent = event;
    myFavourites = myProfile.favouriteEventIds || [];
    render();
    resolveAttendeeNames(event.attendeeIds || []);
  } catch (err) {
    showStatus("Could not load this listing: " + err.message);
  }
}

function render() {
  document.getElementById("titleText").textContent = currentEvent.title;
  document.getElementById("typeBadge").textContent = currentEvent.type;
  document.getElementById("dateText").textContent = `${currentEvent.eventDate} · ${currentEvent.eventTime || ""}`;
  document.getElementById("venueText").textContent = currentEvent.venue
    + (currentEvent.venueAddress ? ` — ${currentEvent.venueAddress}` : "");

  const coordText = currentEvent.location
    ? `Coordinates: ${currentEvent.location.lat.toFixed(5)}, ${currentEvent.location.lng.toFixed(5)}`
    : "Coordinates not available";
  document.getElementById("coordinatesText").textContent = coordText;

  const costText = (!currentEvent.cost || currentEvent.cost === 0) ? "Free" : `£${currentEvent.cost}`;
  document.getElementById("costCapacityText").textContent =
    `${costText} · ${currentEvent.currentAttendees}/${currentEvent.maxAttendees} booked`
    + (currentEvent.favouriteCount > 0 ? ` · ★ favourited by ${currentEvent.favouriteCount}` : "");

  const studentId = Session.getStudentId();
  const alreadyBooked = (currentEvent.attendeeIds || []).includes(studentId);
  const isFull = currentEvent.currentAttendees >= currentEvent.maxAttendees;

  const bookBtn = document.getElementById("bookBtn");
  bookBtn.disabled = false;
  if (alreadyBooked) {
    bookBtn.textContent = "Release My Spot";
    bookBtn.onclick = handleCancel;
  } else if (isFull) {
    bookBtn.textContent = "Fully Booked";
    bookBtn.disabled = true;
  } else {
    bookBtn.textContent = "Reserve a Spot";
    bookBtn.onclick = handleBook;
  }

  const isFavourited = myFavourites.includes(eventId);
  const favBtn = document.getElementById("favouriteBtn");
  favBtn.textContent = isFavourited ? "★ Remove Favourite" : "☆ Add to Favourites";
  favBtn.onclick = isFavourited ? handleRemoveFavourite : handleAddFavourite;
}

async function handleBook() {
  hideStatus();
  try {
    await Api.bookEvent(eventId, Session.getStudentId());
    await loadDetail();
  } catch (err) {
    showStatus(err.message);
  }
}

async function handleCancel() {
  hideStatus();
  try {
    await Api.cancelBooking(eventId, Session.getStudentId());
    await loadDetail();
  } catch (err) {
    showStatus(err.message);
  }
}

async function handleAddFavourite() {
  hideStatus();
  try {
    await Api.addFavourite(Session.getStudentId(), eventId);
    await loadDetail();
  } catch (err) {
    showStatus(err.message);
  }
}

async function handleRemoveFavourite() {
  hideStatus();
  try {
    await Api.removeFavourite(Session.getStudentId(), eventId);
    await loadDetail();
  } catch (err) {
    showStatus(err.message);
  }
}

async function resolveAttendeeNames(ids) {
  const list = document.getElementById("attendeeList");
  if (ids.length === 0) {
    list.innerHTML = `<li class="list-group-item text-muted">No one has booked yet.</li>`;
    return;
  }
  list.innerHTML = ids.map(() => `<li class="list-group-item">Loading...</li>`).join("");

  const names = await Promise.all(ids.map(async (id) => {
    try {
      const profile = await Api.getProfile(id);
      return profile.fullName;
    } catch (e) {
      return id; // fall back to the raw id if one lookup fails
    }
  }));

  list.innerHTML = names.map((name) => `<li class="list-group-item">${escapeHtml(name)}</li>`).join("");
}

function showStatus(message) {
  const box = document.getElementById("statusBox");
  box.textContent = message;
  box.classList.remove("d-none");
}

function hideStatus() {
  document.getElementById("statusBox").classList.add("d-none");
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

loadDetail();
