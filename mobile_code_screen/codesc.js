
document.addEventListener("DOMContentLoaded", function () {

  var DETAIL_PATH = "../mobile_code_screen/code_detail.html";

  var cardContainer = document.querySelector(".flex.flex-col.gap-4.px-4");

 
  var radios = Array.from(document.querySelectorAll('input[name="difficulty-filter"]'));

 
  function getCards() {
    if (!cardContainer) return [];
    return Array.from(cardContainer.children).filter(function (child) {
      return child.querySelector && child.querySelector('button') && /start coding/i.test(child.textContent || "");
    });
  }

  function readCardDifficulty(card) {
    if (!card) return "";
  
    var ps = card.querySelectorAll("p");
    for (var i = 0; i < ps.length; i++) {
      var txt = (ps[i].textContent || "").trim();
      if (/^\s*(easy|medium|hard)\s*$/i.test(txt)) return txt.trim();
      if (/easy/i.test(txt)) return "Easy";
      if (/medium/i.test(txt)) return "Medium";
      if (/hard/i.test(txt)) return "Hard";
    }
    return ""; 
  }

 
  function applyFilter(difficulty) {
    var cards = getCards();
    cards.forEach(function (card) {
      var cardDiff = readCardDifficulty(card);
      if (!difficulty || difficulty === "All") {
        card.style.display = ""; 
      } else {

        if (!cardDiff) card.style.display = "";
        else card.style.display = (cardDiff.toLowerCase() === difficulty.toLowerCase()) ? "" : "none";
      }
    });
  }


  if (radios.length) {
    radios.forEach(function (r) {
      r.addEventListener("change", function (e) {
        var val = e.target.value || "";
        applyFilter(val);
        
        try {
         
          radios.forEach(function (sibling) {
            var lab = sibling.closest("label");
            if (lab) lab.classList.remove("selected-seg");
          });
          var myLab = r.closest("label");
          if (myLab) myLab.classList.add("selected-seg");
        } catch (err) {}
      });
    });
 
    var checked = radios.find(function (x) { return x.checked; });
    applyFilter((checked && checked.value) ? checked.value : "Easy");
  } else {
  
    applyFilter("All");
    console.warn("No difficulty radio inputs found (name=\"difficulty-filter\").");
  }

 
  var cards = getCards();
  cards.forEach(function (card) {
   
    var btn = card.querySelector("button");
    if (!btn) return;
  
    var titleEl = card.querySelector("p.text-text-light, p.text-lg, p");
    var title = titleEl ? (titleEl.textContent || "").trim() : "challenge";
   
    var slug = title.toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-");
    btn.addEventListener("click", function (e) {
      e.preventDefault();
      try { localStorage.setItem("selectedChallengeId", slug); } catch (err) {}
      
      window.location.href = DETAIL_PATH + "?challenge=" + encodeURIComponent(slug);
    });
  });

  function wireButtons() {
    getCards().forEach(function (card) {
      var btn = card.querySelector("button");
      if (!btn || btn.__wired) return;
      btn.__wired = true;
      var titleEl = card.querySelector("p.text-text-light, p.text-lg, p");
      var title = titleEl ? (titleEl.textContent || "").trim() : "challenge";
      var slug = title.toLowerCase().replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-");
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        try { localStorage.setItem("selectedChallengeId", slug); } catch (err) {}
   
        window.location.href = DETAIL_PATH + "?challenge=" + encodeURIComponent(slug);
      });
    });
  }
  wireButtons();


  try {
    var anchors = Array.from(document.querySelectorAll("a"));
    anchors.forEach(function (a) {
      var txt = (a.textContent || "").toLowerCase();
      if (txt.indexOf("code") !== -1) a.classList.add("text-primary");
      else a.classList.remove("text-primary");
    });
  } catch (err) {}

  document.addEventListener("keyup", function (e) {
    if (e.key === "Enter") {
      var firstBtn = Array.from(document.querySelectorAll("button")).find(function (b) {
        return /start coding/i.test(b.textContent || "") && b.offsetParent !== null;
      });
      if (firstBtn) firstBtn.click();
    }
  });

  window.__mobileCodeScreen = {
    applyFilter: applyFilter,
    getCards: getCards,
    wireButtons: wireButtons
  };
});



