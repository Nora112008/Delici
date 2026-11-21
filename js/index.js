let Carousel = document.querySelector("#Carousel"),
carouselInner = Carousel.querySelector(".my-carousel-inner"),
nextCarousel = Carousel.querySelector(".next"),
prevCarousel = Carousel.querySelector(".prev"),
cameraSound = new Audio("sounds/camera.mp3"),
mouseClickSound = new Audio("sounds/mouseClick.mp3"),
loadingIndicatorWidth = 0,
counter = 0,
autoPlayInterval,
bookingForm = document.querySelector('.booking-form'),
resetBtn = document.querySelector('.reset-form-btn'),
formInputs = bookingForm.querySelectorAll('input[name]'),
lastScrollY = window.scrollY,
body = document.querySelector('body'),
loadingPage = document.querySelector('.loading-page'),
loadingPageDuration = 3000,
navbar = document.querySelector("nav.my-navbar"),
currentPopupSectionMeals = [],
currentPopupMealIndex = 0,
cart = JSON.parse(localStorage.getItem("deliciCart")) || [],
contactForm = document.querySelector("#Contact form"),
contactResetBtn = contactForm.querySelector(".reset-btn"),
contactInputs = contactForm.querySelectorAll(".contact-input");


document.addEventListener('DOMContentLoaded', function () {

    setTimeout(function () {
        loadingPage.classList.add('hide');

        setTimeout(function () {
            loadingPage.classList.add('d-none');
            body.removeAttribute('style');
        }, 500);

    }, loadingPageDuration);
});

nextCarousel.addEventListener('click', function () {
    let currentSlide = Carousel.querySelector('.my-carousel-item.active'),
        firstSlide = carouselInner.firstElementChild,
        nextSlide = currentSlide.nextElementSibling ?? firstSlide;

    if (currentSlide.classList.contains('clicked')) return;

    updateSlide(currentSlide, nextSlide);
    playSound(cameraSound);

});

prevCarousel.addEventListener('click', function () {
    let currentSlide = Carousel.querySelector('.my-carousel-item.active'),
        lastSlide = carouselInner.lastElementChild,
        prevSlide = currentSlide.previousElementSibling ?? lastSlide;

    if (currentSlide.classList.contains('clicked')) return;

    updateSlide(currentSlide, prevSlide);
    playSound(cameraSound);

});


startAutoPlay();

Carousel.addEventListener('mouseenter', function () {
    clearInterval(autoPlayInterval);
});

Carousel.addEventListener('mouseleave', function () {
    startAutoPlay();
});



window.addEventListener("scroll", function () {
    let currentScrollY = window.scrollY;

    if (currentScrollY > 50) {
        navbar.classList.add("scrolled");
    } else {
        navbar.classList.remove("scrolled");
    }

    if (currentScrollY > lastScrollY && currentScrollY > 100) {
        navbar.classList.add("nav-hidden");
    } else {
        navbar.classList.remove("nav-hidden");
    }

    lastScrollY = currentScrollY;

    let sections = document.querySelectorAll("header[id], section[id]");
    let currentSectionId = "";

    sections.forEach(function (section) {
        let sectionTop = section.offsetTop;
        let sectionHeight = section.offsetHeight;

        if (window.scrollY >= sectionTop - 150 && window.scrollY < sectionTop + sectionHeight - 150) {
            currentSectionId = section.getAttribute("id");
        }
    });

    if (currentSectionId !== "") {
        document.querySelectorAll("nav.my-navbar .nav-link").forEach(function (link) {
            link.classList.remove("active");
            if (link.getAttribute("href") === `#${currentSectionId}`) {
                link.classList.add("active");
            }
        });

        document.querySelectorAll('.popup[data-popup="sideNav"] .links ul li').forEach(function (item) {
            let link = item.querySelector('a');
            let square = item.querySelector('.square');

            if (link) link.classList.remove("active");
            if (square) square.classList.add("d-none");

            if (link && link.getAttribute("href") === `#${currentSectionId}`) {
                link.classList.add("active");
                if (square) square.classList.remove("d-none");
            }
        });
    }

    const progressBar = document.querySelector(".scroll-progress-bar");
    let scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
    let scrollPercent = (window.scrollY / scrollHeight) * 100;
    
    if (progressBar) {
        progressBar.style.width = `${scrollPercent}%`;
    }
});


formInputs.forEach(input => {
    input.addEventListener('input', () => {
        validateInput(input);
        toggleResetButton();
    });
    input.addEventListener('blur', () => {
        validateInput(input);
        toggleResetButton();
    });
});

bookingForm.addEventListener('submit', function (e) {
    e.preventDefault();
    let isFormValid = true;

    formInputs.forEach(input => {
        if (!validateInput(input)) {
            isFormValid = false;
        }
    });

    toggleResetButton();

    if (isFormValid) {
        resetBookingForm();
        closePopup('bookingTable');
        openPopup('successBooking');
    }
});


document.addEventListener("DOMContentLoaded", function () {
    let defaultMeals = allMenu.filter(meal => meal.type === "BreakFast");
    renderMenuMeals(defaultMeals);
    
    updateCartUI();
});

let menuSearchInput = document.querySelector("#Menu #Search"),
    cancelSearchIcon = document.querySelector("#Menu .cancel-search");

if (menuSearchInput) {
    menuSearchInput.addEventListener("input", function () {
        let query = this.value.trim().toLowerCase();

        if (query.length > 0) {
            cancelSearchIcon.classList.remove("d-none");
            let searchResults = allMenu.filter(meal =>
                meal.name.toLowerCase().includes(query)
            );
            renderMenuMeals(searchResults, false);
        } else {
            cancelSearchIcon.classList.add("d-none");
            let activeTab = document.querySelector("#Menu .menu-sections .section.active");
            if (activeTab) {
                updateMenuSectionActive(activeTab);
            }
        }
    });
}

if (cancelSearchIcon) {
    cancelSearchIcon.addEventListener("click", function () {
        menuSearchInput.value = "";
        this.classList.add("d-none");
        let activeTab = document.querySelector("#Menu .menu-sections .section.active");
        if (activeTab) {
            updateMenuSectionActive(activeTab);
        }
    });
}


contactInputs.forEach(input => {
    input.addEventListener("input", () => {
        if (input.name === "email") {
            input.classList.remove("is-invalid");
            let errorMsg = input.nextElementSibling;
            if (errorMsg) errorMsg.classList.add("d-none");
            toggleContactResetButton();
        } else {
            validateContactInput(input);
            toggleContactResetButton();
        }
    });

    input.addEventListener("blur", () => {
        validateContactInput(input);
        toggleContactResetButton();
    });
});

contactForm.addEventListener("submit", function (e) {
    e.preventDefault();
    let isFormValid = true;

    contactInputs.forEach(input => {
        if (!validateContactInput(input)) {
            isFormValid = false;
        }
    });

    toggleContactResetButton();

    if (isFormValid) {
        let savedMessages = JSON.parse(localStorage.getItem("deliciMessages")) || [];
        savedMessages.push({
            name: contactForm.querySelector('[name="name"]').value.trim(),
            email: contactForm.querySelector('[name="email"]').value.trim(),
            message: contactForm.querySelector('[name="message"]').value.trim(),
            date: new Date().toLocaleString()
        });
        localStorage.setItem("deliciMessages", JSON.stringify(savedMessages));
        resetContactForm();
        openPopup("successContact");
    }
});


document.addEventListener("keydown", function (e) {
    let activePopup = document.querySelector(".popup.active");

    if (e.key === "Escape" && activePopup) {
        activePopup.classList.remove("active");
        return;
    }

    if (activePopup && activePopup.dataset.popup === "mealDetails") {
        if (e.key === "ArrowRight") {
            changePopupMeal(1);
        } else if (e.key === "ArrowLeft") {
            changePopupMeal(-1);
        }
        return;
    }

    let isTyping = document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA";
    if (!activePopup && !isTyping) {
        if (e.key === "ArrowRight" && nextCarousel) {
            nextCarousel.click();
        } else if (e.key === "ArrowLeft" && prevCarousel) {
            prevCarousel.click();
        }
    }
});



document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("section .title").forEach(el => {
        el.classList.add("reveal-up");
    });

    document.querySelectorAll("#About .box").forEach((el, index) => {
        el.classList.add("reveal-up");
        el.style.transitionDelay = `${index * 0.2}s`;
    });

    let storyPart1 = document.querySelector("#Story .part1");
    let storyPart2 = document.querySelector("#Story .part2");
    if (storyPart1) storyPart1.classList.add("reveal-left");
    if (storyPart2) storyPart2.classList.add("reveal-right");

    let dishPart2 = document.querySelector("#Dishes .part2 .item");
    if (dishPart2) dishPart2.classList.add("reveal-right");

    document.querySelectorAll("#Chefs .chef").forEach((el, index) => {
        el.classList.add("reveal-up");
        el.style.transitionDelay = `${index * 0.2}s`;
    });

    let contactPattern = document.querySelector("#Contact .pattern");
    if (contactPattern) contactPattern.classList.add("reveal-up");

    const scrollObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("revealed");
                setTimeout(() => {
                    entry.target.style.transitionDelay = "0s";
                }, 1000);
                observer.unobserve(entry.target); 
            }
        });
    }, {
        threshold: 0.15 
    });

    document.querySelectorAll(".reveal-up, .reveal-left, .reveal-right").forEach(el => {
        scrollObserver.observe(el);
    });
});