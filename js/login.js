document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;
  const errorBox = document.getElementById("errorBox");
  const loginBtn = document.getElementById("loginBtn");

  errorBox.classList.add("d-none");
  loginBtn.disabled = true;
  loginBtn.textContent = "Signing in...";

  try {
    const result = await Api.login(email, password);
    const profile = await Api.getProfile(result.studentId);
    Session.setActiveUser(result.studentId, profile.fullName);
    window.location.href = "dashboard.html";
  } catch (err) {
    errorBox.textContent = err.message;
    errorBox.classList.remove("d-none");
    loginBtn.disabled = false;
    loginBtn.textContent = "Sign In";
  }
});
