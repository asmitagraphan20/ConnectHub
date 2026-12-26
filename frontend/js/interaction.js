// CONNECTHUB INTERACTIONS

document.addEventListener("DOMContentLoaded", function () {

    console.log("ConnectHub interactions loaded successfully!");

    // DARK MODE
    const darkModeBtn = document.getElementById("darkModeBtn");

    if (darkModeBtn) {

        // Load saved theme
        const savedTheme = localStorage.getItem("theme");

        if (savedTheme === "dark") {
            document.body.classList.add("dark-mode");
            darkModeBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
        }

        // Toggle dark mode
        darkModeBtn.addEventListener("click", function () {

            document.body.classList.toggle("dark-mode");

            if (document.body.classList.contains("dark-mode")) {
                localStorage.setItem("theme", "dark");
                darkModeBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
            } else {
                localStorage.setItem("theme", "light");
                darkModeBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
            }

        });

    }

    // SCROLL TO TOP

    const scrollTopBtn = document.getElementById("scrollTopBtn");

    // Show button when scrolling
    window.addEventListener("scroll", function () {

        if (scrollTopBtn) {
            if (window.scrollY > 300) {
                scrollTopBtn.style.display = "block";
            } else {
                scrollTopBtn.style.display = "none";
            }
        }

    });

    // Scroll to top when clicked
    if (scrollTopBtn) {

        scrollTopBtn.addEventListener("click", function () {

            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });

        });

    }
    
    showToast("Welcome to ConnectHub!", "success");

    // MOBILE NAVIGATION MENU

    const menuToggle = document.getElementById("menuToggle");
    const navActions = document.querySelector(".nav-actions");

    if (menuToggle && navActions) {

        menuToggle.addEventListener("click", function () {

            navActions.classList.toggle("show-menu");

            if (navActions.classList.contains("show-menu")) {
                menuToggle.innerHTML = '<i class="fa-solid fa-xmark"></i>';
            } else {
                menuToggle.innerHTML = '<i class="fa-solid fa-bars"></i>';
            }

        });

    }

});

// TOAST NOTIFICATION FUNCTION

function showToast(message, type = "success") {

    const toast = document.getElementById("toast");

    if (!toast) return;

    toast.textContent = message;

    toast.className = "show " + type;

    setTimeout(function () {
        toast.className = "";
    }, 3000);

}