(function () {
  "use strict";

 
  function findInput(ids) {
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (el) return el;
    }
  
    var q = document.querySelector('input[type="email"], input[type="text"], input[type="search"]');
    return q || null;
  }

  function readUsers() {
    try {
      var raw = localStorage.getItem("users");
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.warn("readUsers parse error:", e);
      try { localStorage.removeItem("users"); } catch (err) { /* ignore */ }
      return [];
    }
  }

  function saveUsers(users) {
    try {
      localStorage.setItem("users", JSON.stringify(users || []));
      return true;
    } catch (e) {
      console.warn("saveUsers error:", e);
      return false;
    }
  }

  function normalizeEmail(s) {
    if (!s) return "";
    return String(s).trim().toLowerCase();
  }

  function looksLikeEmail(s) {
    if (!s) return false;
    s = String(s).trim();

    var at = s.indexOf("@");
    return at > 0 && s.indexOf(".", at) > at + 1;
  }

  function normalize(s) { return (s || "").toString().trim(); }


  function findUserByEmail(users, email) {
    if (!email) return null;
    var le = email.toLowerCase().trim();
    for (var i = 0; i < users.length; i++) {
      if (((users[i].email || "")).toLowerCase().trim() === le) return users[i];
    }
    return null;
  }

  function findUserByName(users, name) {
    if (!name) return null;
    var ln = name.toLowerCase().trim();
    for (var i = 0; i < users.length; i++) {
      if (((users[i].name || "")).toLowerCase().trim() === ln) return users[i];
    }
    return null;
  }


  document.addEventListener("DOMContentLoaded", function () {

    var emailEl = findInput(["emailaddressfield", "emailenter", "loginIdentifier", "identifier", "email"]);
    var passEl = findInput(["passwordfield", "passwordenter", "loginPassword", "password"]);
    var loginBtn = document.getElementById("loginbuttonid") ||
                   document.getElementById("loginBtn") ||
                   document.querySelector('button[type="submit"], button.login-btn, button.login');

  
    var signupLink = document.getElementById("signupid") ||
                     document.getElementById("goToSignup") ||
                     (function () {
                       var a = document.querySelector('a[href*="sign_up"], a[href*="signup"]');
                       return a || null;
                     })();

    if (!emailEl) console.warn("login.js: email input not found (tried common IDs and fallbacks).");
    if (!passEl)  console.warn("login.js: password input not found (tried common IDs and fallbacks).");
    if (!loginBtn) console.warn("login.js: login button not found (tried common IDs and common selectors).");


    function checkLogin() {
      var users = readUsers();

      var identRaw = emailEl ? (emailEl.value || "") : "";
      var ident = normalize(identRaw);
      var pass = passEl ? (passEl.value || "") : "";

      if (!ident || !pass) {
        alert("Please fill in both fields.");
        return;
      }

      var matched = null;


      if (looksLikeEmail(ident)) {
        var candidate = findUserByEmail(users, ident);
        if (candidate && candidate.password === pass) matched = candidate;
     
        if (!matched) {
          var byName = findUserByName(users, ident);
          if (byName && byName.password === pass) matched = byName;
        }
      } else {
        var candidateName = findUserByName(users, ident);
        if (candidateName && candidateName.password === pass) matched = candidateName;

        if (!matched) {
          var candidateEmail = findUserByEmail(users, ident);
          if (candidateEmail && candidateEmail.password === pass) matched = candidateEmail;
        }
      }

      if (matched) {
        try {
          localStorage.setItem("loggedInUser", matched.name || matched.email || "");
          localStorage.setItem("loggedEmail", (matched.email || "").toLowerCase());
          localStorage.setItem("userName", matched.name || "");
        } catch (err) {
          console.warn("login.js: failed to write session keys", err);
        }
        alert("Login successful!");

        window.location.href = "../mobile_home_screen/code.html";
        return;
      }


      alert("Incorrect username/email or password. Please check your credentials.");
      console.warn("login.js: failed login for:", ident, "usersCount:", users.length);
    }

    if (loginBtn) {
      loginBtn.addEventListener("click", function (e) {

        if (e && typeof e.preventDefault === "function") e.preventDefault();
        checkLogin();
      });
    }

    if (emailEl) {
      emailEl.addEventListener("keyup", function (e) {
        if (e.key === "Enter") checkLogin();
      });
    }
    if (passEl) {
      passEl.addEventListener("keyup", function (e) {
        if (e.key === "Enter") checkLogin();
      });
    }

    var toggleBtn = document.querySelector('button[aria-label="Toggle password visibility"]');
    if (toggleBtn && passEl) {
      toggleBtn.addEventListener("click", function (e) {
        if (e && typeof e.preventDefault === "function") e.preventDefault();
        try {
          passEl.type = passEl.type === "password" ? "text" : "password";
        } catch (err) {
          console.warn("toggle password failed:", err);
        }
      });
    }

 
    if (signupLink) {
      signupLink.addEventListener("click", function (e) {
        if (e && typeof e.preventDefault === "function") e.preventDefault();
        window.location.href = "../mobile_sign_up_page/code.html";
      });
    }

    function showAccountChooser(provider, accounts, onPick) {
      var prev = document.getElementById("provider-chooser-overlay");
      if (prev) prev.remove();

      var overlay = document.createElement("div");
      overlay.id = "provider-chooser-overlay";
      Object.assign(overlay.style, {
        position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex",
        alignItems: "center", justifyContent: "center", zIndex: 9999, padding: "12px", boxSizing: "border-box"
      });

      var box = document.createElement("div");
      Object.assign(box.style, {
        width: "min(560px,100%)", background: "#fff", borderRadius: "10px", padding: "14px",
        boxSizing: "border-box", fontFamily: "Inter, system-ui, Arial", color: "#0d141b"
      });

      var h = document.createElement("h3");
      h.textContent = "Sign in with " + provider;
      h.style.margin = "0 0 10px 0";
      h.style.fontSize = "18px";

      var info = document.createElement("p");
      info.textContent = "Choose an account to continue (simulated).";
      info.style.margin = "0 0 10px 0";
      info.style.fontSize = "13px";
      info.style.color = "#444";

      box.appendChild(h);
      box.appendChild(info);

      var list = document.createElement("div");
      list.style.display = "grid";
      list.style.gap = "8px";
      list.style.marginBottom = "10px";

      (accounts || []).forEach(function (acc) {
        var item = document.createElement("button");
        item.type = "button";
        Object.assign(item.style, {
          display: "flex", alignItems: "center", gap: "10px", padding: "10px",
          borderRadius: "8px", border: "1px solid #e6e9ee", background: "#fff", cursor: "pointer", textAlign: "left"
        });

        var avatar = document.createElement("div");
        avatar.textContent = (acc.name || acc.email || "").split(" ").map(function (s) { return s[0]; }).slice(0,2).join("").toUpperCase();
        Object.assign(avatar.style, {
          width: "36px", height: "36px", borderRadius: "50%", display: "flex",
          alignItems: "center", justifyContent: "center", background: "#dde8ff", color: "#154ea0", fontWeight: 700
        });

        var txt = document.createElement("div");
        var nameElLocal = document.createElement("div");
        nameElLocal.textContent = acc.name || acc.email;
        nameElLocal.style.fontWeight = 700;
        nameElLocal.style.fontSize = "14px";
        var emailElLocal = document.createElement("div");
        emailElLocal.textContent = acc.email || "";
        emailElLocal.style.fontSize = "13px";
        emailElLocal.style.color = "#63738a";

        txt.appendChild(nameElLocal);
        txt.appendChild(emailElLocal);

        item.appendChild(avatar);
        item.appendChild(txt);

        item.addEventListener("click", function () {
          overlay.remove();
          onPick(acc);
        });

        list.appendChild(item);
      });

      var otherRow = document.createElement("div");
      Object.assign(otherRow.style, { display: "flex", gap: "8px", marginTop: "8px" });

      var otherBtn = document.createElement("button");
      otherBtn.textContent = "Use another account";
      Object.assign(otherBtn.style, {
        flex: "1", padding: "10px", borderRadius: "8px", border: "1px solid #e6e9ee", background: "#fff", cursor: "pointer"
      });
      otherBtn.addEventListener("click", function () {
        var manual = prompt("Enter your email to sign in:");
        if (!manual) return;
        overlay.remove();
        onPick({ name: (manual.split && manual.split("@")[0]) || manual, email: manual });
      });

      var cancel = document.createElement("button");
      cancel.textContent = "Cancel";
      Object.assign(cancel.style, { padding: "10px", borderRadius: "8px", border: "none", background: "#f3f4f6", cursor: "pointer" });
      cancel.addEventListener("click", function () { overlay.remove(); });

      otherRow.appendChild(otherBtn);
      otherRow.appendChild(cancel);

      box.appendChild(list);
      box.appendChild(otherRow);
      overlay.appendChild(box);
      document.body.appendChild(overlay);
    }


    function handleProviderSignIn(provider, acct) {
      if (!acct || !acct.email) {
        alert("No account selected.");
        return;
      }
      var email = normalizeEmail(acct.email);
      var users = readUsers();

      var existing = users.find(function (u) { return normalizeEmail(u.email) === email; });

      if (existing) {
        try {
          localStorage.setItem("loggedInUser", existing.name || existing.email);
          localStorage.setItem("loggedEmail", normalizeEmail(existing.email));
          localStorage.setItem("userName", existing.name || existing.email);
        } catch (e) { console.warn(e); }
        alert("Signed in as " + (existing.name || existing.email) + " (via " + provider + ")");
        window.location.href = "../mobile_home_screen/code.html";
        return;
      }

      var name = acct.name || (acct.email || "").split("@")[0] || "User";
      var newUser = {
        name: name,
        email: email,
        password: "", 
        provider: provider.toLowerCase(),
        createdAt: new Date().toISOString()
      };

      users.push(newUser);
      if (!saveUsers(users)) {
        alert("Could not create account (storage error).");
        return;
      }

      try {
        localStorage.setItem("loggedInUser", newUser.name);
        localStorage.setItem("loggedEmail", newUser.email);
        localStorage.setItem("userName", newUser.name);
      } catch (e) { console.warn(e); }

      alert("Account created and signed in as " + newUser.name + " (via " + provider + ")");
      window.location.href = "../mobile_home_screen/code.html";
    }


    var googleBtn = document.querySelector(".google-login") || document.getElementById("googleLoginBtn");
    if (googleBtn) {
      googleBtn.addEventListener("click", function (e) {
        if (e && typeof e.preventDefault === "function") e.preventDefault();
        var exampleGoogle = [
          { name: "Kurra Harsha V", email: "harshavardhansai05@gmail.com" },
          { name: "Harsha V", email: "harsha05sai@gmail.com" }
        ];
        showAccountChooser("Google", exampleGoogle, function (acct) {
          handleProviderSignIn("Google", acct);
        });
      });
    }


    var linkedinBtn = document.querySelector(".linkedin-login") || document.getElementById("linkedinLoginBtn");
    if (linkedinBtn) {
      linkedinBtn.addEventListener("click", function (e) {
        if (e && typeof e.preventDefault === "function") e.preventDefault();
        var exampleLinkedIn = [
          { name: "Harsha Professional", email: "harsha.linked@example.com" },
          { name: "Harsha Recruiter", email: "harsha.recruit@example.com" }
        ];
        showAccountChooser("LinkedIn", exampleLinkedIn, function (acct) {
          handleProviderSignIn("LinkedIn", acct);
        });
      });
    }

  }); 
})();

