// Purple has no JWT (unlike Blue) - the server trusts whatever studentId
// is sent in each request body. This just remembers who's "logged in"
// for the UI's sake, using sessionStorage so it clears when the tab closes.
const Session = {
  setActiveUser(studentId, displayName) {
    sessionStorage.setItem("studentId", studentId);
    sessionStorage.setItem("displayName", displayName);
  },
  getStudentId() {
    return sessionStorage.getItem("studentId");
  },
  getDisplayName() {
    return sessionStorage.getItem("displayName");
  },
  isLoggedIn() {
    return sessionStorage.getItem("studentId") !== null;
  },
  clear() {
    sessionStorage.removeItem("studentId");
    sessionStorage.removeItem("displayName");
  },
  requireLogin() {
    if (!this.isLoggedIn()) {
      window.location.href = "login.html";
    }
  },
};
