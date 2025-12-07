
document.addEventListener("DOMContentLoaded", function () {

    let users = [];
    try {
        users = JSON.parse(localStorage.getItem("users")) || [];
    } catch (e) {
        users = [];
    }

    let loggedUser = localStorage.getItem("loggedInUser");

    if (users.length === 0) {
        window.location.href = "../mobile_sign_up_page/code.html";
        return;
    }

    if (!loggedUser) {
        return; 
    }

    // CASE 3 → Logged in user exists → go to home page
    window.location.href = "../mobile_home_screen/code.html";
});
