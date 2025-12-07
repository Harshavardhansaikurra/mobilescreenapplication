
document.addEventListener("DOMContentLoaded", function () {
  var form = document.querySelector("form"); 
  var usernameInput = document.getElementById("usernameenter");
  var emailInput = document.getElementById("emailenter");
  var passwordInput = document.getElementById("passwordenter");
  var signupBtn = document.getElementById("signupBtn");


  function loadUsers() {
    try {
      var raw = localStorage.getItem("users");
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed;
    } catch (err) {
      console.warn("Failed to parse users from localStorage:", err);
 
      try { localStorage.removeItem("users"); } catch(e) {}
      return [];
    }
  }

  function saveUsers(users) {
    try {
      localStorage.setItem("users", JSON.stringify(users));
      return true;
    } catch (err) {
      console.error("Failed to save users to localStorage:", err);
      return false;
    }
  }

  function isValidEmail(email) {
    if (!email || typeof email !== "string") return false;
    email = email.trim();

    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(email);
  }

  function isValidPassword(pw) {
    return typeof pw === "string" && pw.length >= 8;
  }

  function normalizeEmail(e) {
    return (e || "").trim().toLowerCase();
  }

  function isEmailTaken(users, email) {
    var n = normalizeEmail(email);
    return users.some(function(u) {
      return normalizeEmail(u.email) === n;
    });
  }

  if (form) {
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      handleSignup();
    });
  } else if (signupBtn) {
    signupBtn.addEventListener("click", function (ev) {
      ev.preventDefault();
      handleSignup();
    });
  } else {
    console.warn("signup.js: no form or signupBtn found — check your HTML IDs.");
  }

  function handleSignup() {
    var name = (usernameInput && usernameInput.value || "").trim();
    var email = (emailInput && emailInput.value || "").trim();
    var pw = passwordInput ? passwordInput.value : "";

 
    if (!name) { alert("Please enter a username."); return; }
    if (!email) { alert("Please enter an email."); return; }
    if (!isValidEmail(email)) { alert("Please enter a valid email address."); return; }
    if (!pw) { alert("Please enter a password."); return; }
    if (!isValidPassword(pw)) { alert("Password must be at least 8 characters."); return; }

    var users = loadUsers();

    if (isEmailTaken(users, email)) {
      alert("This email is already registered. Please login or use another email.");
      return;
    }

    var user = {
      name: name,
      email: email,
      password: pw,
      createdAt: (new Date()).toISOString()
    };

    users.push(user);
    var ok = saveUsers(users);
    if (!ok) {
      alert("Could not save your account. Check browser storage settings / console for details.");
      return;
    }

    try {
      localStorage.setItem("userName", name);
      localStorage.setItem("loggedEmail", normalizeEmail(email));
    } catch (err) {
      
      console.warn("Failed to set userName/loggedEmail:", err);
    }

    alert("Signup successful! Redirecting to login...");

    window.location.href = "../mobile_login_page/code.html";
  }

  
  try {
    console.info("signup.js loaded — existing users:", loadUsers().length);
  } catch (e) {}
});
