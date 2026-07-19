Session.requireLogin();
document.getElementById("welcomeText").textContent = `Hi, ${Session.getDisplayName()}!`;
document.getElementById("signOutBtn").addEventListener("click", () => {
    Session.clear();
    window.location.href = "login.html";
});

const urlParams = new URLSearchParams(window.location.search);
const isEditMode = urlParams.get("mode") === "edit";
const editingEventId = urlParams.get("id");

const DATE_PATTERN = /^\d{2}-[A-Za-z]{3}-\d{4}$/;
const TIME_PATTERN = /^\d{2}\.\d{2}$/;

if (isEditMode && editingEventId) {
  document.getElementById("formHeading").textContent = "Modify Listing";
  document.getElementById("saveBtn").textContent = "Save Changes";
  document.getElementById("venueAddress").disabled = true;
  loadExistingEvent();
}

async function loadExistingEvent() {
    try {
        const event = await Api.getEvent(editingEventId);
        document.getElementById("title").value = event.title;
        document.getElementById("type").value = event.type;
        document.getElementById("eventDate").value = DateUtils.fromServerDate(event.eventDate);
        document.getElementById("eventTime").value = DateUtils.fromServerTime(event.eventTime || "");
        document.getElementById("venue").value = event.venue;
        document.getElementById("venueAddress").value = event.venueAddress || "";
        document.getElementById("cost").value = event.cost || 0;
        document.getElementById("maxAttendees").value = event.maxAttendees;
    } catch (err) {
        showError("Could not load this listing: " + err.message);
    }
}

document.getElementById("eventForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const title = document.getElementById("title").value.trim();
    const type = document.getElementById("type").value;
    const rawDate = document.getElementById("eventDate").value;
    const rawTime = document.getElementById("eventTime").value;
    const venue = document.getElementById("venue").value.trim();
    const venueAddress = document.getElementById("venueAddress").value.trim();
    const cost = parseFloat(document.getElementById("cost").value) || 0;
    const maxAttendees = parseInt(document.getElementById("maxAttendees").value, 10);

    if (!rawDate) {
        showError("Please choose a date.");
        return;
    }
    if (!maxAttendees || maxAttendees < 1) {
        showError("Max attendees must be at least 1.");
        return;
    }

    const eventDate = DateUtils.toServerDate(rawDate);
    const eventTime = DateUtils.toServerTime(rawTime);

    const saveBtn = document.getElementById("saveBtn");
    saveBtn.disabled = true;
    hideError();

    try {
        if (isEditMode) {
            await Api.updateEvent(editingEventId, { title, type, eventDate, eventTime, venue, cost, maxAttendees });
        } else {
            await Api.createEvent({
                publisherId: Session.getStudentId(),
                title, type, eventDate, eventTime, venue, venueAddress, cost, maxAttendees,
            });
        }
        window.location.href = "dashboard.html";
    } catch (err) {
        showError(err.message);
        saveBtn.disabled = false;
    }
});

function showError(message) {
  const box = document.getElementById("errorBox");
  box.textContent = message;
  box.classList.remove("d-none");
}

function hideError() {
  document.getElementById("errorBox").classList.add("d-none");
}
