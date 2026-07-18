// Every page talks to the server exclusively through this object - no
// fetch() calls anywhere else in the codebase. Mirrors the role Blue's
// ApiClient.java plays, just as plain JS instead of Java.
const Api = {
  // Update this if the server's deployed location changes - context path
  // comes from that project's pom.xml <finalName>.
  BASE_URL: "http://localhost:8082/eventbooking-rajni/api",

  async _handle(response) {
    let body = null;
    try {
      body = await response.json();
    } catch (e) {
      // Response wasn't JSON (e.g. a Tomcat HTML error page) - fall through
      // with body left null, handled below.
    }
    if (!response.ok) {
      const message = (body && body.message) ? body.message : `Request failed (HTTP ${response.status})`;
      throw new Error(message);
    }
    return body;
  },

  // ---------- Students ----------

  async register(fullName, email, password, studentNumber) {
    const response = await fetch(`${this.BASE_URL}/students/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, email, password, studentNumber }),
    });
    return this._handle(response);
  },

  async login(email, password) {
    const response = await fetch(`${this.BASE_URL}/students/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    return this._handle(response);
  },

  async getProfile(studentId) {
    const response = await fetch(`${this.BASE_URL}/students/${studentId}`);
    return this._handle(response);
  },

  async addFavourite(studentId, eventId) {
    const response = await fetch(`${this.BASE_URL}/students/${studentId}/favourites/${eventId}`, {
      method: "POST",
    });
    return this._handle(response);
  },

  async removeFavourite(studentId, eventId) {
    const response = await fetch(`${this.BASE_URL}/students/${studentId}/favourites/${eventId}`, {
      method: "DELETE",
    });
    return this._handle(response);
  },

  // ---------- Events ----------

  async createEvent(payload) {
    const response = await fetch(`${this.BASE_URL}/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    return this._handle(response);
  },

  async getAllEvents() {
    const response = await fetch(`${this.BASE_URL}/events`);
    return this._handle(response);
  },

  async getEvent(id) {
    const response = await fetch(`${this.BASE_URL}/events/${id}`);
    return this._handle(response);
  },

  async searchEvents(params) {
    const query = new URLSearchParams();
    Object.keys(params).forEach((key) => {
      const value = params[key];
      if (value !== null && value !== undefined && value !== "") {
        query.append(key, value);
      }
    });
    const response = await fetch(`${this.BASE_URL}/events/search?${query.toString()}`);
    return this._handle(response);
  },

  async updateEvent(id, fields) {
    const response = await fetch(`${this.BASE_URL}/events/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(fields),
    });
    return this._handle(response);
  },

  async deleteEvent(id) {
    const response = await fetch(`${this.BASE_URL}/events/${id}`, { method: "DELETE" });
    return this._handle(response);
  },

  async bookEvent(eventId, studentId) {
    const response = await fetch(`${this.BASE_URL}/events/${eventId}/book`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentId }),
    });
    return this._handle(response);
  },

  async cancelBooking(eventId, studentId) {
    const response = await fetch(`${this.BASE_URL}/events/${eventId}/book/${studentId}`, {
      method: "DELETE",
    });
    return this._handle(response);
  },

  async getAttendees(eventId) {
    const response = await fetch(`${this.BASE_URL}/events/${eventId}/attendees`);
    return this._handle(response);
  },

  async searchExternalEvents(query) {
    const response = await fetch(`${this.BASE_URL}/events/external?query=${encodeURIComponent(query || "")}`);
    return this._handle(response);
  },
};
