document.getElementById("registerForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const fullName = document.getElementById("fullName").value.trim();
  const email = document.getElementById("email").value.trim();
  const studentNumber = document.getElementById("studentNumber").value.trim();
  const password = document.getElementById("password").value;

  const errorBox = document.getElementById("errorBox");
  const successBox = document.getElementById("successBox");
  const registerBtn = document.getElementById("registerBtn");

  errorBox.classList.add("d-none");
  successBox.classList.add("d-none");
  registerBtn.disabled = true;
  registerBtn.textContent = "Creating account...";

  try {
    await Api.register(fullName, email, password, studentNumber);
    successBox.textContent = "Account created — redirecting to sign in...";
    successBox.classList.remove("d-none");
    setTimeout(() => { window.location.href = "login.html"; }, 1200);
  } catch (err) {
    errorBox.textContent = err.message;
    errorBox.classList.remove("d-none");
    registerBtn.disabled = false;
    registerBtn.textContent = "Create Account";
  }
});
