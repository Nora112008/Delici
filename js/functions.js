function playSound(soundName){
    soundName.currentTime = 0;
    soundName.volume = 1;
    soundName.playbackRate = 1.5;
    soundName.play();
}

function updateIndicators(newSlide){
    let currentIndicator = Carousel.querySelector('.my-indicators li.active'),
    newIndicator = Carousel.querySelector(`[data-indicator='${newSlide.dataset.carousel}']`);

    if(currentIndicator){
        currentIndicator.classList.remove('active');
        currentIndicator.firstElementChild.style.width = `0%`;
    }
    if(newIndicator){
        newIndicator.classList.add('active');
    }

    loadingIndicatorWidth = 0;
    counter = 0;
}

function updateSlide(currentSlide, newSlide) {

    currentSlide.classList.remove('active');
    newSlide.classList.add('active', 'clicked');

    setTimeout(function () {
        newSlide.classList.remove('clicked');
    }, 500);

    updateIndicators(newSlide);
}
function changeIndicatorAsSlide(that) {
    let currentSlide = Carousel.querySelector('.my-carousel-item.active'),
        newSlideName = that.dataset.indicator,
        newSlide = Carousel.querySelector(`.my-carousel-item[data-carousel="${newSlideName}"]`);

    if (currentSlide.classList.contains('clicked') || that.classList.contains('active')) {
        return;
    }

    updateSlide(currentSlide, newSlide);
    playSound(cameraSound);
}
function startAutoPlay() {
    if (!Carousel.classList.contains('auto-play')) return;

    clearInterval(autoPlayInterval);

    autoPlayInterval = setInterval(function () {
        let currentIndicatorBar = Carousel.querySelector('.my-indicators li.active .loading-indicator');
        
        loadingIndicatorWidth += 1;
        
        if (currentIndicatorBar) {
            currentIndicatorBar.style.width = `${loadingIndicatorWidth}%`;
        }

        if (loadingIndicatorWidth >= 100) {
            loadingIndicatorWidth = 0;

            let currentSlide = Carousel.querySelector('.my-carousel-item.active'),
                firstSlide = carouselInner.firstElementChild,
                nextSlide = currentSlide.nextElementSibling ?? firstSlide;

            if (currentSlide && nextSlide) {
                updateSlide(currentSlide, nextSlide);
            }
        }
    }, 50);
}

function openPopup(popupName) {
    let popupEle = document.querySelector(`.popup[data-popup="${popupName}"]`);

    if (popupEle) {
        popupEle.classList.add('active');
    }
}

function closePopup(popupName) {
    let popupEle = document.querySelector(`.popup[data-popup="${popupName}"]`);

    if (popupEle) {
        popupEle.classList.remove('active');
    }
}

function selectSideNavLink(clickedLink) {
    closePopup('sideNav');

    let allItems = document.querySelectorAll('.popup[data-popup="sideNav"] .links ul li');

    allItems.forEach(function (item) {
        let link = item.querySelector('a');
        let square = item.querySelector('.square');

        if (link) link.classList.remove('active');
        if (square) square.classList.add('d-none');
    });

    if (clickedLink) {
        clickedLink.classList.add('active');
        let activeSquare = clickedLink.parentElement.querySelector('.square');
        if (activeSquare) {
            activeSquare.classList.remove('d-none');
        }
    }
}
function isRealisticName(name) {
    let isEnglish = /^[a-zA-Z\s]{3,40}$/.test(name);
    let isArabic = /^[\u0600-\u06FF\s]{3,40}$/.test(name);
    if (!isEnglish && !isArabic) return false;

    if (/(.)\1{2,}/i.test(name)) return false;

    let keyboardMashes = ["asdf", "sdfg", "dfgh", "fghj", "ghjk", "hjkl", "qwer", "wert", "erty", "rtyu", "tyui", "yuio", "uiop", "zxcv", "xcvb", "cvbn", "vbnm"];
    let lowerName = name.toLowerCase();
    for (let mash of keyboardMashes) {
        if (lowerName.includes(mash)) return false;
    }

    let words = name.trim().split(/\s+/);
    for (let word of words) {
        if (word.length < 2 || word.length > 15) return false;

        if (isEnglish && !/[aeiouy]/i.test(word)) {
            return false;
        }
    }

    return true; 
}
function validateInput(input) {
    let value = input.value.trim(),
    errorMsg = input.nextElementSibling,
    message = "";

    if (value === "") {
        message = "This field is required.";
    } else {
        switch (input.name) {
            case "name":
                if (!/^[a-zA-Z\u0600-\u06FF\s]{3,}$/.test(value)) {
                    message = "Please enter a valid name (at least 3 letters).";
                }
                break;

            case "phone":
                if (!/^01[0125][0-9]{8}$/.test(value)) {
                    message = "Please enter a valid 11-digit phone number.";
                }
                break;

            case "seats":
                if (isNaN(value) || Number(value) < 1) {
                    message = "Seats must be at least 1.";
                }
                break;

            case "datetime":
                let selectedDate = new Date(value),
                now = new Date(),
                hours = selectedDate.getHours(),
                minutes = selectedDate.getMinutes();

                let isPast = selectedDate <= now,
                isOutsideHours = hours < 7 || hours > 21 || (hours === 21 && minutes > 0);

                if (isPast || isOutsideHours) {
                    message = "Future time today (7 AM : 9 PM).";
                }
                break;
        }
    }

    if (message !== "") {
        input.classList.add('is-invalid');
        errorMsg.textContent = message;
        errorMsg.classList.remove('d-none');
        return false;
    } else {
        input.classList.remove('is-invalid');
        errorMsg.textContent = "";
        errorMsg.classList.add('d-none');
        return true;
    }
}

function toggleResetButton() {
    let hasInvalid = bookingForm.querySelector('.is-invalid') !== null;
    if (hasInvalid) {
        resetBtn.classList.remove('d-none');
    } else {
        resetBtn.classList.add('d-none');
    }
}
function resetBookingForm() {
    bookingForm.reset();
    formInputs.forEach(input => {
        input.classList.remove('is-invalid');
        let errorMsg = input.nextElementSibling;
        if (errorMsg) {
            errorMsg.textContent = "";
            errorMsg.classList.add('d-none');
        }
    });
    resetBtn.classList.add('d-none');
}

function createMealCard(meal, index) {
    let delay = index * 0.3;
    return `
        <div class="meal row mx-0 align-items-center" data-meal-section="${meal.type}" style="transition-delay: ${delay}s;">
            <div class="col-4 col-lg-3 center p-0">
                <div class="frame center">
                    <div class="meal-img" style="background-image: url('images/${meal.images}');"></div>
                    <div class="layout center fs-4 text-black column-gap-3">
                        <i class="fa-regular fa-square-plus" onclick="showPopupMeal(${meal.id})" title="Details"></i>
                        <i class="fa-solid fa-cart-plus" onclick="addToCart(${meal.id})" title="Add to Cart"></i>
                    </div>
                </div>
            </div>
            <div class="col-8 col-lg-9">
                <div class="description text-light">
                    <div class="d-flex flex-column flex-sm-row align-items-sm-center flex-md-row align-items-md-center column-gap-3 mb-2">
                        <h5 class="meal-name m-0 main-color">${meal.name}</h5>
                        <div class="separator d-none d-sm-block d-md-block"></div>
                        <h5 class="meal-price m-0 main-color">$${meal.price.toFixed(2)}</h5>
                    </div>
                    <p class="text-color mb-0" data-bs-toggle="tooltip" data-bs-placement="top" data-bs-custom-class="custom-tooltip" data-bs-title="Tap the + for the full details.">${meal.miniDescription}</p>
                </div>
            </div>
        </div>
    `;
}
function renderMenuMeals(mealsList, withAnimation = true) {
    let menuMealsContainer = document.querySelector("#Menu .menu-meals"),
        menuMealWrapper = menuMealsContainer.querySelector(".menu-meal"),
        part1Item = menuMealsContainer.querySelector(".part1 .item"),
        part2Item = menuMealsContainer.querySelector(".part2 .item"),
        notFoundBox = document.querySelector("#Menu .meals-not-found");

    part1Item.innerHTML = "";
    part2Item.innerHTML = "";

    if (mealsList.length === 0) {
        menuMealsContainer.classList.add("d-none");
        notFoundBox.classList.remove("d-none");
        return;
    }

    menuMealsContainer.classList.remove("d-none");
    notFoundBox.classList.add("d-none");

    let half = Math.ceil(mealsList.length / 2);
    let firstHalf = mealsList.slice(0, half);
    let secondHalf = mealsList.slice(half);

    firstHalf.forEach((meal, index) => {
        part1Item.innerHTML += createMealCard(meal, index);
    });

    secondHalf.forEach((meal, index) => {
        part2Item.innerHTML += createMealCard(meal, index + half);
    });

    if (withAnimation) {
        menuMealWrapper.classList.remove("show");
        setTimeout(() => {
            menuMealWrapper.classList.add("show");
        }, 50);
    } else {
        menuMealWrapper.querySelectorAll(".meal").forEach(mealEl => {
            mealEl.style.transitionDelay = "0s";
            mealEl.style.transitionDuration = "0s";
        });
        menuMealWrapper.classList.add("show");
    }

    const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]');
    tooltipTriggerList.forEach(tooltipTriggerEl => {
        new bootstrap.Tooltip(tooltipTriggerEl);
    });
}

function updateMenuSectionActive(clickedTab) {
    let allTabs = document.querySelectorAll("#Menu .menu-sections .section");
    allTabs.forEach(tab => tab.classList.remove("active"));
    clickedTab.classList.add("active");

    let searchInput = document.querySelector("#Menu #Search"),
        cancelSearchBtn = document.querySelector("#Menu .cancel-search");
    if (searchInput) searchInput.value = "";
    if (cancelSearchBtn) cancelSearchBtn.classList.add("d-none");

    let selectedType = clickedTab.dataset.section;
    let filteredMeals = allMenu.filter(meal => meal.type === selectedType);

    renderMenuMeals(filteredMeals);
}

function selectedMenuSection(sectionName) {
    let menuSection = document.querySelector("#Menu");
    let targetTab = document.querySelector(`#Menu .menu-sections .section[data-section="${sectionName}"]`);

    if (targetTab) {
        updateMenuSectionActive(targetTab);
    }

    if (menuSection) {
        menuSection.scrollIntoView({ behavior: "smooth" });
    }
}


function showPopupMeal(mealId) {
    let selectedMeal = allMenu.find(meal => meal.id === mealId);
    if (!selectedMeal) return;

    currentPopupSectionMeals = allMenu.filter(meal => meal.type === selectedMeal.type);
    
    currentPopupMealIndex = currentPopupSectionMeals.findIndex(meal => meal.id === mealId);

    renderPopupMealContent();
    openPopup('mealDetails');
}

function renderPopupMealContent() {
    let meal = currentPopupSectionMeals[currentPopupMealIndex];
    let popupBox = document.querySelector('.popup[data-popup="mealDetails"]');

    if (!meal || !popupBox) return;

    popupBox.querySelector('.meal-popup-name').textContent = meal.name;
    popupBox.querySelector('.meal-popup-image img').src = `images/${meal.images[0]}`;
    popupBox.querySelector('.meal-popup-price').textContent = `$${meal.price.toFixed(2)}`;
    popupBox.querySelector('.meal-popup-desc').textContent = meal.description;

    let addBtn = popupBox.querySelector('.add-to-cart-popup-btn');
    let addBtnText = addBtn.querySelector('.buttonText');
    addBtn.onclick = function() {
        addToCart(meal.id);
        addBtnText.innerHTML = `<i class="fa-solid fa-check me-2"></i> Added!`;
        setTimeout(() => {
            addBtnText.innerHTML = `<i class="fa-solid fa-cart-plus me-2"></i> Add to Cart`;
        }, 1000);
    };
}

function changePopupMeal(direction) {
    if (currentPopupSectionMeals.length === 0) return;

    currentPopupMealIndex += direction;

    if (currentPopupMealIndex >= currentPopupSectionMeals.length) {
        currentPopupMealIndex = 0;
    } else if (currentPopupMealIndex < 0) {
        currentPopupMealIndex = currentPopupSectionMeals.length - 1;
    }

    playSound(mouseClickSound);
    renderPopupMealContent();
}


function toggleMealInCart(mealId) {
    let meal = allMenu.find(item => item.id === mealId);
    if (!meal) return;

    let isInCart = cart.some(item => item.id === mealId);

    if (isInCart) {
        removeFromCart(mealId);
        playSound(mouseClickSound);
        showCartToast(meal.name, false); 
    } else {
        addToCart(mealId);
    }
}
function addToCart(mealId) {
    let cartErrorMsg = document.querySelector(".cart-error-msg");
    if (cartErrorMsg) cartErrorMsg.classList.add("d-none");

    let meal = allMenu.find(item => item.id === mealId);
    if (!meal) return;

    let existingItem = cart.find(item => item.id === mealId);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: meal.id,
            name: meal.name,
            price: meal.price,
            image: meal.images[0],
            quantity: 1
        });
    }

    updateCartUI();
    playSound(mouseClickSound);
    showCartToast(meal.name);
}

function updateCartQuantity(mealId, change) {
    let itemIndex = cart.findIndex(item => item.id === mealId);
    if (itemIndex === -1) return;

    cart[itemIndex].quantity += change;

    if (cart[itemIndex].quantity <= 0) {
        cart.splice(itemIndex, 1);
    }

    updateCartUI();
}

function removeFromCart(mealId) {
    cart = cart.filter(item => item.id !== mealId);
    updateCartUI();
}

function updateCartUI() {
    localStorage.setItem("deliciCart", JSON.stringify(cart));
    
    let cartItemsContainer = document.querySelector(".cart-items-list"),
        cartCountBadge = document.querySelector(".floating-cart-btn .cart-count"),
        cartTotalElement = document.querySelector(".cart-total-price");

    let totalCount = 0;
    let totalPrice = 0;

    cart.forEach(item => {
        totalCount += item.quantity;
        totalPrice += item.price * item.quantity;
    });

    cartCountBadge.textContent = totalCount;
    cartTotalElement.textContent = `$${totalPrice.toFixed(2)}`;

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `<p class="text-color text-center my-5">Your cart is currently empty.</p>`;
        return;
    }

    cartItemsContainer.innerHTML = "";
    cart.forEach(item => {
        cartItemsContainer.innerHTML += `
            <div class="cart-item-card d-flex align-items-center justify-content-between gap-2">
                <div class="d-flex align-items-center gap-3">
                    <img src="images/${item.image}" alt="${item.name}">
                    <div>
                        <h6 class="m-0 text-light">${item.name}</h6>
                        <small class="main-color">$${(item.price * item.quantity).toFixed(2)}</small>
                    </div>
                </div>
                <div class="d-flex align-items-center gap-2">
                    <button type="button" class="qty-btn" onclick="updateCartQuantity(${item.id}, -1)">-</button>
                    <span class="px-1">${item.quantity}</span>
                    <button type="button" class="qty-btn" onclick="updateCartQuantity(${item.id}, 1)">+</button>
                    <button type="button" class="btn btn-sm text-danger ms-1 p-0" onclick="removeFromCart(${item.id})">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
    });
}

function checkoutOrder() {
    let cartErrorMsg = document.querySelector(".cart-error-msg");

    if (cart.length === 0) {
        if (cartErrorMsg) {
            cartErrorMsg.classList.remove("d-none");
            cartErrorMsg.classList.add("d-block");
            
            setTimeout(() => {
                cartErrorMsg.classList.add("d-none");
                cartErrorMsg.classList.remove("d-block");
            }, 3000);
        }
        return;
    }

    cart = [];
    updateCartUI();

    closePopup('cartDrawer');
    openPopup('successOrder');
}


function validateContactInput(input) {
    let value = input.value.trim(),
        errorMsg = input.nextElementSibling,
        message = "";

    if (value === "") {
        message = "This field is required.";
    } else {
        switch (input.name) {
            case "name":
                if (!/^[a-zA-Z\u0600-\u06FF\s]{3,}$/.test(value)) {
                    message = "Please enter a valid name (at least 3 letters).";
                }
                break;

            case "email":
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                    message = "Please enter a valid email address.";
                }
                break;

            case "message":
                if (value.length < 5) {
                    message = "Message must be at least 10 characters.";
                }
                break;
        }
    }

    if (message !== "") {
        input.classList.add("is-invalid");
        if (errorMsg) {
            errorMsg.textContent = message;
            errorMsg.classList.remove("d-none");
        }
        return false;
    } else {
        input.classList.remove("is-invalid");
        if (errorMsg) {
            errorMsg.textContent = "";
            errorMsg.classList.add("d-none");
        }
        return true;
    }
}

function toggleContactResetButton() {
    let hasInvalid = contactForm.querySelector(".is-invalid") !== null;
    if (hasInvalid) {
        contactResetBtn.classList.remove("d-none");
    } else {
        contactResetBtn.classList.add("d-none");
    }
}

function resetContactForm() {
    contactForm.reset();
    contactInputs.forEach(input => {
        input.classList.remove("is-invalid");
        let errorMsg = input.nextElementSibling;
        if (errorMsg) {
            errorMsg.textContent = "";
            errorMsg.classList.add("d-none");
        }
    });
    contactResetBtn.classList.add("d-none");
}
let toastTimeout;


function showCartToast(mealName, isAdded = true) {
    let toastEl = document.querySelector(".cart-toast");
    let toastMsg = toastEl.querySelector(".toast-message");

    if (!toastEl || !toastMsg) return;

        toastMsg.innerHTML = `<strong class="main-color">${mealName}</strong> added to cart!`;
        toastEl.classList.add("show");
    


    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
        toastEl.classList.remove("show");
    }, 2500);
}