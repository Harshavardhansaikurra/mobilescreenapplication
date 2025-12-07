// profile.js - simplified, robust handlers for profile page
document.addEventListener("DOMContentLoaded", function () {
  // small helpers
  function safeParse(key) {
    try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; }
  }
  function saveJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { console.warn("saveJSON failed", e); }
  }

  // load existing
  var users = safeParse("users") || [];
  var userName = localStorage.getItem("userName") || "";
  var loggedEmail = localStorage.getItem("loggedEmail") || "";

  // find current user object if available
  function findCurrentUser() {
    if (loggedEmail) {
      var byEmail = users.find(u => u.email === loggedEmail);
      if (byEmail) return byEmail;
    }
    if (userName) {
      var byName = users.find(u => (u.name || u.username) === userName);
      if (byName) return byName;
    }
    return null;
  }
  var currentUser = findCurrentUser();

  // DOM targets that exist in your HTML
  var nameEl = document.getElementById("profilenameid");
  var roleEl = document.getElementById("profilenameroleid");
  var editBtn = document.getElementById("editprofileid");
  var shareBtn = document.getElementById("sharebuttonid");
  var logoutWrapper = document.querySelector(".logoutbtnid"); 


  function findRowByLabel(text) {
    text = (text || "").trim();
    var candidates = Array.from(document.querySelectorAll("p,span,div"));
    for (var i = 0; i < candidates.length; i++) {
      var node = candidates[i];
      if ((node.textContent || "").trim() === text) {
     
        var row = node.closest("div");
        if (row) return row;
      }
    }
    return null;
  }

  function openEditor(title, initialValue, multiline, onSave) {
   
    var prev = document.getElementById("simple-profile-modal");
    if (prev) prev.remove();

    var modal = document.createElement("div");
    modal.id = "simple-profile-modal";
    Object.assign(modal.style, {
      position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center",
      background: "rgba(0,0,0,0.4)", zIndex: 9999, padding: "16px", boxSizing: "border-box"
    });

    var card = document.createElement("div");
    Object.assign(card.style, { width: "min(720px,100%)", maxWidth: "720px", background: "#fff", borderRadius: "10px", padding: "16px", boxSizing: "border-box" });

    var h = document.createElement("h3"); h.textContent = title; h.style.margin = "0 0 8px 0";
    var input = multiline ? document.createElement("textarea") : document.createElement("input");
    if (multiline) input.rows = 6; else input.type = "text";
    input.value = initialValue || "";
    input.style.width = "100%";
    input.style.padding = "8px";
    input.style.boxSizing = "border-box";

    var actions = document.createElement("div");
    actions.style.textAlign = "right";
    actions.style.marginTop = "10px";

    var cancel = document.createElement("button");
    cancel.textContent = "Cancel";
    cancel.style.marginRight = "8px";
    cancel.addEventListener("click", function (e) { e.preventDefault(); modal.remove(); });

    var save = document.createElement("button");
    save.textContent = "Save";
    save.style.background = "#137fec"; save.style.color = "#fff"; save.style.border = "none"; save.style.padding = "8px 12px";
    save.addEventListener("click", function (e) {
      e.preventDefault();
      onSave(input.value);
      modal.remove();
    });

    actions.appendChild(cancel); actions.appendChild(save);
    card.appendChild(h); card.appendChild(input); card.appendChild(actions);
    modal.appendChild(card);
    document.body.appendChild(modal);
    input.focus();
  }

  function persist(updates) {
    if (currentUser) {
      var idx = users.findIndex(u => (u.email && currentUser.email && u.email === currentUser.email) || ((u.name || u.username) === (currentUser.name || currentUser.username)));
      if (idx >= 0) {
        users[idx] = Object.assign({}, users[idx], updates);
        saveJSON("users", users);
      } else {
    
        var pd = Object.assign({}, safeParse("profileData") || {}, updates);
        saveJSON("profileData", pd);
      }
    } else {
      var pd2 = Object.assign({}, safeParse("profileData") || {}, updates);
      saveJSON("profileData", pd2);
    }
  }

  
  function attachPreview(rowEl, htmlContent, idSuffix) {
    if (!rowEl) return;

    var old = rowEl.querySelector(".row-preview-" + idSuffix);
    if (old) old.remove();
    var preview = document.createElement("div");
    preview.className = "row-preview-" + idSuffix;
    preview.innerHTML = htmlContent || "";
    preview.style.fontSize = "13px";
    preview.style.marginLeft = "8px";
 
    var right = rowEl.querySelector(".shrink-0");
    if (right) right.appendChild(preview);
    else rowEl.appendChild(preview);
  }

  var skillsRow = findRowByLabel("Skills");
  if (skillsRow) {
    skillsRow.style.cursor = "pointer";
    skillsRow.addEventListener("click", function (e) {
      e.preventDefault();
  
      var initial = (currentUser && (currentUser.skills && currentUser.skills.join(", "))) || (safeParse("profileData") && (safeParse("profileData").skills || []).join(", ")) || "";
      openEditor("Edit skills (comma separated)", initial, false, function (val) {
        var arr = (val || "").split(",").map(s => s.trim()).filter(Boolean);
        persist({ skills: arr });
        attachPreview(skillsRow, arr.length ? ("<small>" + arr.slice(0,4).join(", ") + (arr.length>4?"…":"") + "</small>") : "<small class='muted'>add</small>", "skills");
      });
    });

    var initSkills = (currentUser && currentUser.skills) || (safeParse("profileData") && (safeParse("profileData").skills)) || [];
    attachPreview(skillsRow, initSkills && initSkills.length ? ("<small>" + initSkills.slice(0,4).join(", ") + (initSkills.length>4?"…":"") + "</small>") : "<small class='muted'>add</small>", "skills");
  }


  var resumeRow = findRowByLabel("Resume/CV") || findRowByLabel("Resume");
  if (resumeRow) {

    var fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = ".pdf,application/pdf";
    fileInput.style.display = "none";
    document.body.appendChild(fileInput);

    resumeRow.style.cursor = "pointer";
    resumeRow.addEventListener("click", function (e) {
      e.preventDefault();
     
      fileInput.click();
    });

    fileInput.addEventListener("change", function () {
      var f = fileInput.files && fileInput.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function (ev) {
        var dataUrl = ev.target.result;
        persist({ resumeData: dataUrl });
        attachPreview(resumeRow, "<a download='resume.pdf' href='" + dataUrl + "' style='color:#0b66ff;font-size:13px'>Download</a>", "resume");
      };
      reader.readAsDataURL(f);
    });


    var existingResume = (currentUser && currentUser.resumeData) || (safeParse("profileData") && safeParse("profileData").resumeData) || null;
    if (existingResume) attachPreview(resumeRow, "<a download='resume.pdf' href='" + existingResume + "' style='color:#0b66ff;font-size:13px'>Download</a>", "resume");
  }


  ["About Me", "Work Experience", "Education"].forEach(function (label) {
    var row = findRowByLabel(label);
    if (!row) return;
    row.style.cursor = "pointer";
    row.addEventListener("click", function (e) {
      e.preventDefault();
      var key = label.replace(/\s+/g, "").toLowerCase(); 
      var existing = (currentUser && currentUser[key]) || (safeParse("profileData") && safeParse("profileData")[key]) || "";
      openEditor(label, existing, true, function (val) {
        var obj = {}; obj[key] = val;
        persist(obj);
        attachPreview(row, "<small style='max-width:180px;display:inline-block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;'>" + (val || "") + "</small>", key);
      });
    });
  
    var existingVal = (currentUser && currentUser[label.replace(/\s+/g, "").toLowerCase()]) || (safeParse("profileData") && safeParse("profileData")[label.replace(/\s+/g, "").toLowerCase()]);
    if (existingVal) attachPreview(row, "<small style='max-width:180px;display:inline-block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;'>" + existingVal + "</small>", label.replace(/\s+/g, "").toLowerCase());
  });

  if (editBtn) {
    editBtn.addEventListener("click", function (e) {
      e.preventDefault();
      var initName = (currentUser && (currentUser.name || currentUser.username)) || (safeParse("profileData") && safeParse("profileData").name) || "";
      var initRole = (currentUser && currentUser.role) || (safeParse("profileData") && safeParse("profileData").role) || "";

      var prev = document.getElementById("edit-profile-modal");
      if (prev) prev.remove();
      var modal = document.createElement("div"); modal.id = "edit-profile-modal";
      Object.assign(modal.style, { position: "fixed", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "rgba(0,0,0,0.45)", zIndex: 9999, padding: "12px" });
      var card = document.createElement("div"); Object.assign(card.style, { background: "#fff", borderRadius: "10px", padding: "14px", width: "min(720px,96%)" });
      var h = document.createElement("h3"); h.textContent = "Edit profile"; h.style.margin = "0 0 8px 0";
      var nameLabel = document.createElement("div"); nameLabel.textContent = "Full name"; nameLabel.style.fontWeight = "600";
      var nameInput = document.createElement("input"); nameInput.type = "text"; nameInput.value = initName; nameInput.style.width = "100%"; nameInput.style.marginBottom = "8px"; nameInput.style.padding = "8px";
      var roleLabel = document.createElement("div"); roleLabel.textContent = "Role / Title"; roleLabel.style.fontWeight = "600";
      var roleInput = document.createElement("input"); roleInput.type = "text"; roleInput.value = initRole; roleInput.style.width = "100%"; roleInput.style.marginBottom = "8px"; roleInput.style.padding = "8px";
      var actions = document.createElement("div"); actions.style.textAlign = "right";
      var cancel = document.createElement("button"); cancel.textContent = "Cancel"; cancel.style.marginRight = "8px";
      var save = document.createElement("button"); save.textContent = "Save"; save.style.background = "#137fec"; save.style.color = "#fff"; save.style.border = "none"; save.style.padding = "8px 12px";
      cancel.addEventListener("click", function (ev) { ev.preventDefault(); modal.remove(); });
      save.addEventListener("click", function (ev) {
        ev.preventDefault();
        var newName = (nameInput.value || "").trim();
        var newRole = (roleInput.value || "").trim();
        persist({ name: newName, role: newRole });
        if (nameEl) nameEl.textContent = newName || "Your Name";
        if (roleEl) roleEl.textContent = newRole || "";
        try { localStorage.setItem("userName", newName); } catch (e) {}
        modal.remove();
      });
      actions.appendChild(cancel); actions.appendChild(save);
      card.appendChild(h); card.appendChild(nameLabel); card.appendChild(nameInput); card.appendChild(roleLabel); card.appendChild(roleInput); card.appendChild(actions);
      modal.appendChild(card); document.body.appendChild(modal);
    });
  }


  if (shareBtn) {
    shareBtn.addEventListener("click", function (e) {
      e.preventDefault();
      var name = (currentUser && (currentUser.name || currentUser.username)) || (safeParse("profileData") && safeParse("profileData").name) || "";
      var role = (currentUser && currentUser.role) || (safeParse("profileData") && safeParse("profileData").role) || "";
      var bio = (currentUser && currentUser.bio) || (safeParse("profileData") && safeParse("profileData").bio) || "";
      var text = name + (role ? " — " + role : "") + "\n" + bio;
      if (navigator.share) {
        navigator.share({ title: name || "Profile", text: text }).catch(function (err) { console.warn(err); });
      } else if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { alert("Profile copied to clipboard"); }).catch(function () { prompt("Copy this text", text); });
      } else {
        prompt("Copy this profile", text);
      }
    });
  }

  if (logoutWrapper) {
    logoutWrapper.style.cursor = "pointer";
    logoutWrapper.addEventListener("click", function (e) {
      e.preventDefault();
      localStorage.removeItem("userName");
      localStorage.removeItem("loggedEmail");
 
      window.location.href = "../mobile_login_page/code.html";
    });
  }


  function initialRender() {
    var pd = safeParse("profileData") || {};
    if (currentUser) {
      if (nameEl) nameEl.textContent = currentUser.name || currentUser.username || currentUser.email || "Your Name";
      if (roleEl) roleEl.textContent = currentUser.role || "";
    } else {
      if (nameEl) nameEl.textContent = pd.name || "Your Name";
      if (roleEl) roleEl.textContent = pd.role || "";
    }
  }

  initialRender();
});


