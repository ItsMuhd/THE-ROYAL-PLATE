// ==========================================
// THE ROYAL PLATE
// DESIGNED BY NEXORA STUDIO
// ==========================================

"use strict";

const WHATSAPP_NUMBER = "2348163254986";
const CART_KEY = "royalPlateCart";

// ==========================================
// CART STORAGE
// ==========================================

function getCart() {
    try {
        const cart = JSON.parse(localStorage.getItem(CART_KEY));
        return Array.isArray(cart) ? cart : [];
    } catch {
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
}

function formatPrice(price) {
    return "₦" + Number(price).toLocaleString("en-NG");
}

// ==========================================
// CART COUNT
// ==========================================

function updateCartCount() {
    const cart = getCart();

    const total = cart.reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0
    );

    const cartLink = document.querySelector(
        'a[href="cart.html"]'
    );

    if (!cartLink) return;

    let badge = cartLink.querySelector(".cart-count");

    if (!badge) {
        badge = document.createElement("span");
        badge.className = "cart-count";
        cartLink.appendChild(badge);
    }

    badge.textContent = total;
}

// ==========================================
// NOTIFICATIONS
// ==========================================

function showNotification(message) {
    let notification = document.getElementById(
        "royalNotification"
    );

    if (!notification) {
        notification = document.createElement("div");
        notification.id = "royalNotification";
        document.body.appendChild(notification);
    }

    notification.textContent = message;
    notification.classList.add("show");

    clearTimeout(window.notificationTimer);

    window.notificationTimer = setTimeout(() => {
        notification.classList.remove("show");
    }, 2500);
}

// ==========================================
// SAFE HTML
// ==========================================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// ==========================================
// ADD TO CART
// ==========================================

function addToCart(button) {
    const id = button.dataset.id;
    const name = button.dataset.name;
    const price = Number(button.dataset.price);
    const image = button.dataset.image;

    if (!id || !name || !Number.isFinite(price) || price <= 0) {
        showNotification("Unable to add this meal.");
        return;
    }

    const cart = getCart();
    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({
            id,
            name,
            price,
            image,
            quantity: 1
        });
    }

    saveCart(cart);
    renderCart();

    showNotification(name + " added to your cart!");
}

document.addEventListener("click", event => {
    const button = event.target.closest(".add-cart-button");

    if (button) {
        addToCart(button);
    }
});

// ==========================================
// CART DISPLAY
// ==========================================

function renderCart() {
    const container = document.getElementById("cartItems");
    const emptyCart = document.getElementById("emptyCart");

    if (!container) return;

    const cart = getCart();

    if (cart.length === 0) {
        container.innerHTML = "";

        if (emptyCart) {
            emptyCart.style.display = "block";
        }

        updateCartTotals(0);
        updateCartButtons(true);
        return;
    }

    if (emptyCart) {
        emptyCart.style.display = "none";
    }

    container.innerHTML = cart.map(item => `
        <div class="cart-item">

            <img
                src="${escapeHTML(item.image || "")}"
                alt="${escapeHTML(item.name)}"
                onerror="this.style.display='none'"
            >

            <div class="cart-item-info">

                <h3>${escapeHTML(item.name)}</h3>

                <p>${formatPrice(item.price)}</p>

                <div class="cart-quantity">

                    <button
                        class="quantity-minus"
                        data-id="${escapeHTML(item.id)}"
                    >−</button>

                    <span>${Number(item.quantity)}</span>

                    <button
                        class="quantity-plus"
                        data-id="${escapeHTML(item.id)}"
                    >+</button>

                </div>

            </div>

            <button
                class="remove-cart-item"
                data-id="${escapeHTML(item.id)}"
            >Remove</button>

        </div>
    `).join("");

    const total = cart.reduce(
        (sum, item) =>
            sum + Number(item.price) * Number(item.quantity),
        0
    );

    updateCartTotals(total);
    updateCartButtons(false);
}

function updateCartTotals(total) {
    const subtotal = document.getElementById("cartSubtotal");
    const grandTotal = document.getElementById("cartTotal");

    if (subtotal) {
        subtotal.textContent = formatPrice(total);
    }

    if (grandTotal) {
        grandTotal.textContent = formatPrice(total);
    }
}

function updateCartButtons(isEmpty) {
    const checkout = document.getElementById("checkoutButton");
    const clear = document.getElementById("clearCartButton");

    if (checkout) checkout.disabled = isEmpty;
    if (clear) clear.disabled = isEmpty;
}

// ==========================================
// CART QUANTITY AND REMOVE
// ==========================================

document.addEventListener("click", event => {

    const plus = event.target.closest(".quantity-plus");
    const minus = event.target.closest(".quantity-minus");
    const remove = event.target.closest(".remove-cart-item");

    if (plus) {
        const cart = getCart();
        const item = cart.find(i => i.id === plus.dataset.id);

        if (item) {
            item.quantity++;
            saveCart(cart);
            renderCart();
        }
    }

    if (minus) {
        const cart = getCart();
        const item = cart.find(i => i.id === minus.dataset.id);

        if (item) {
            item.quantity--;

            saveCart(
                cart.filter(i => i.quantity > 0)
            );

            renderCart();
        }
    }

    if (remove) {
        const updated = getCart().filter(
            item => item.id !== remove.dataset.id
        );

        saveCart(updated);
        renderCart();

        showNotification("Item removed from cart.");
    }
});

// ==========================================
// CLEAR CART
// ==========================================

const clearCartButton = document.getElementById(
    "clearCartButton"
);

if (clearCartButton) {
    clearCartButton.addEventListener("click", () => {

        if (confirm("Are you sure you want to clear your cart?")) {
            saveCart([]);
            renderCart();

            showNotification("Your cart has been cleared.");
        }

    });
}

// ==========================================
// WHATSAPP CART CHECKOUT
// ==========================================

const checkoutButton = document.getElementById(
    "checkoutButton"
);

if (checkoutButton) {
    checkoutButton.addEventListener("click", () => {

        const cart = getCart();

        if (!cart.length) {
            showNotification("Your cart is empty.");
            return;
        }

        let total = 0;

        let message = "👑 THE ROYAL PLATE\n";
        message += "NEW CUSTOMER ORDER\n\n";

        cart.forEach((item, index) => {

            const subtotal = item.price * item.quantity;

            total += subtotal;

            message += `${index + 1}. ${item.name}\n`;
            message += `Quantity: ${item.quantity}\n`;
            message += `Price: ${formatPrice(item.price)}\n`;
            message += `Subtotal: ${formatPrice(subtotal)}\n\n`;

        });

        message += `TOTAL: ${formatPrice(total)}\n`;
        message += "\nPlease confirm my order. Thank you!";

        const url =
            "https://wa.me/" +
            WHATSAPP_NUMBER +
            "?text=" +
            encodeURIComponent(message);

        window.open(url, "_blank");

    });
}

// ==========================================
// MENU SEARCH AND FILTER
// ==========================================

const foodSearch = document.getElementById("foodSearch");
const foodCategory = document.getElementById("foodCategory");

function filterMenu() {

    const search = foodSearch
        ? foodSearch.value.toLowerCase().trim()
        : "";

    const category = foodCategory
        ? foodCategory.value
        : "all";

    const cards = document.querySelectorAll(".food-card");

    let count = 0;

    cards.forEach(card => {

        const name = card.textContent.toLowerCase();
        const cardCategory = card.dataset.category || "all";

        const matchesSearch = name.includes(search);

        const matchesCategory =
            category === "all" ||
            cardCategory === category;

        card.style.display =
            matchesSearch && matchesCategory ? "" : "none";

        if (matchesSearch && matchesCategory) {
            count++;
        }

    });

    const noResults = document.getElementById("noFoodFound");

    if (noResults) {
        noResults.style.display =
            count === 0 ? "block" : "none";
    }
}

if (foodSearch) {
    foodSearch.addEventListener("input", filterMenu);
}

if (foodCategory) {
    foodCategory.addEventListener("change", filterMenu);
}

// ==========================================
// GALLERY FILTER
// ==========================================

const galleryFilters = document.querySelectorAll(
    ".gallery-filter"
);

const galleryItems = document.querySelectorAll(
    ".gallery-item"
);

function filterGallery(category) {

    galleryItems.forEach(item => {

        const matches =
            category === "all" ||
            item.dataset.category === category;

        item.style.display = matches ? "" : "none";

    });

}

galleryFilters.forEach(button => {

    button.addEventListener("click", function() {

        galleryFilters.forEach(filter => {
            filter.classList.remove("active");
        });

        this.classList.add("active");

        filterGallery(this.dataset.filter || "all");

    });

});

// ==========================================
// GALLERY IMAGE VIEWER
// ==========================================

const galleryViewer = document.getElementById(
    "galleryViewer"
);

const galleryViewerImage = document.getElementById(
    "galleryViewerImage"
);

const galleryViewerCaption = document.getElementById(
    "galleryViewerCaption"
);

const closeGalleryViewer = document.getElementById(
    "closeGalleryViewer"
);

const previousGalleryImage = document.getElementById(
    "previousGalleryImage"
);

const nextGalleryImage = document.getElementById(
    "nextGalleryImage"
);

let currentGalleryIndex = 0;

function getVisibleGalleryImages() {

    return Array.from(
        document.querySelectorAll(".gallery-item")
    )
    .filter(item => item.style.display !== "none")
    .map(item => item.querySelector("img"))
    .filter(image =>
        image &&
        image.getAttribute("src")
    );

}

function displayGalleryImage() {

    const images = getVisibleGalleryImages();

    if (!images.length || !galleryViewerImage) return;

    currentGalleryIndex =
        (currentGalleryIndex + images.length) % images.length;

    const image = images[currentGalleryIndex];

    const item = image.closest(".gallery-item");

    galleryViewerImage.src = image.src;
    galleryViewerImage.alt = image.alt || "Restaurant image";

    if (galleryViewerCaption) {

        const title = item.querySelector(
            ".gallery-overlay h3"
        );

        const caption = item.querySelector(
            ".gallery-overlay p"
        );

        galleryViewerCaption.textContent = [
            title ? title.textContent : image.alt,
            caption ? caption.textContent : ""
        ].filter(Boolean).join(" — ");

    }

}

function openGalleryViewer(image) {

    if (!galleryViewer) return;

    const images = getVisibleGalleryImages();

    currentGalleryIndex = images.indexOf(image);

    if (currentGalleryIndex < 0) return;

    displayGalleryImage();

    galleryViewer.style.display = "flex";

    galleryViewer.setAttribute("aria-hidden", "false");

    document.body.style.overflow = "hidden";

}

function closeViewer() {

    if (!galleryViewer) return;

    galleryViewer.style.display = "none";

    galleryViewer.setAttribute("aria-hidden", "true");

    document.body.style.overflow = "";

}

galleryItems.forEach(item => {

    const image = item.querySelector("img");

    if (image) {

        image.style.cursor = "pointer";

        image.addEventListener("click", () => {
            openGalleryViewer(image);
        });

    }

});

if (closeGalleryViewer) {
    closeGalleryViewer.addEventListener("click", closeViewer);
}

if (nextGalleryImage) {

    nextGalleryImage.addEventListener("click", () => {
        currentGalleryIndex++;
        displayGalleryImage();
    });

}

if (previousGalleryImage) {

    previousGalleryImage.addEventListener("click", () => {
        currentGalleryIndex--;
        displayGalleryImage();
    });

}

if (galleryViewer) {

    galleryViewer.addEventListener("click", event => {

        if (event.target === galleryViewer) {
            closeViewer();
        }

    });

}

document.addEventListener("keydown", event => {

    if (!galleryViewer ||
        galleryViewer.style.display !== "flex") return;

    if (event.key === "Escape") {
        closeViewer();
    }

    if (event.key === "ArrowRight") {
        currentGalleryIndex++;
        displayGalleryImage();
    }

    if (event.key === "ArrowLeft") {
        currentGalleryIndex--;
        displayGalleryImage();
    }

});

// ==========================================
// RESERVATION FORM
// ==========================================

const reservationForm = document.getElementById(
    "reservationForm"
);

if (reservationForm) {

    const dateInput = document.getElementById("bookingDate");

    if (dateInput) {

        const today = new Date();

        const localDate = new Date(
            today.getTime() -
            today.getTimezoneOffset() * 60000
        ).toISOString().split("T")[0];

        dateInput.min = localDate;

    }

    reservationForm.addEventListener("submit", event => {

        event.preventDefault();

        const name = document.getElementById("guestName").value.trim();
        const phone = document.getElementById("guestPhone").value.trim();
        const email = document.getElementById("guestEmail").value.trim();
        const date = document.getElementById("bookingDate").value;
        const time = document.getElementById("bookingTime").value;
        const guests = document.getElementById("guestCount").value;
        const occasion = document.getElementById("occasion").value;
        const request = document.getElementById("specialRequest").value.trim();

        if (!name || !phone || !email || !date || !time || !guests) {
            showNotification("Please complete all required fields.");
            return;
        }

        const selectedDate = new Date(date + "T00:00:00");
        const today = new Date();

        today.setHours(0, 0, 0, 0);

        if (selectedDate < today) {
            showNotification("Please select a future date.");
            return;
        }

        let message = "👑 THE ROYAL PLATE - RESERVATION REQUEST\n\n";

        message += `Name: ${name}\n`;
        message += `Phone: ${phone}\n`;
        message += `Email: ${email}\n\n`;

        message += `Date: ${date}\n`;
        message += `Time: ${time}\n`;
        message += `Guests: ${guests}\n`;
        message += `Occasion: ${occasion}\n\n`;

        message += `Special Request: ${request || "None"}\n\n`;
        message += "Please confirm availability. Thank you!";

        const url =
            "https://wa.me/" +
            WHATSAPP_NUMBER +
            "?text=" +
            encodeURIComponent(message);

        window.open(url, "_blank");

    });

}

// ==========================================
// CONTACT FORM
// ==========================================

const contactForm = document.getElementById(
    "contactForm"
);

if (contactForm) {

    contactForm.addEventListener("submit", event => {

        event.preventDefault();

        const name = document.getElementById("contactName").value.trim();
        const phone = document.getElementById("contactPhone").value.trim();
        const email = document.getElementById("contactEmail").value.trim();
        const subject = document.getElementById("contactSubject").value;
        const messageText = document.getElementById("contactMessage").value.trim();

        if (!name || !phone || !email || !subject || !messageText) {
            showNotification("Please complete all fields.");
            return;
        }

        let message = "👑 THE ROYAL PLATE - CUSTOMER ENQUIRY\n\n";

        message += `Name: ${name}\n`;
        message += `Phone: ${phone}\n`;
        message += `Email: ${email}\n\n`;
        message += `Subject: ${subject}\n\n`;
        message += `Message: ${messageText}\n\n`;
        message += "Thank you!";

        const url =
            "https://wa.me/" +
            WHATSAPP_NUMBER +
            "?text=" +
            encodeURIComponent(message);

        window.open(url, "_blank");

    });

}

// ==========================================
// MOBILE NAVIGATION - FIXED
// ==========================================

const menuToggle = document.querySelector(
    ".menu-toggle"
);

const navigation =
    document.getElementById("navigation") ||
    document.querySelector(".nav-links") ||
    document.querySelector(".site-header nav");

if (menuToggle && navigation) {

    menuToggle.setAttribute("aria-expanded", "false");

    menuToggle.addEventListener("click", function() {

        const isOpen = navigation.classList.toggle("active");

        this.classList.toggle("active", isOpen);

        this.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

    });

    navigation.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", () => {

            navigation.classList.remove("active");

            menuToggle.classList.remove("active");

            menuToggle.setAttribute("aria-expanded", "false");

        });

    });

    document.addEventListener("click", event => {

        if (
            !navigation.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {

            navigation.classList.remove("active");

            menuToggle.classList.remove("active");

            menuToggle.setAttribute("aria-expanded", "false");

        }

    });

}

// ==========================================
// COPYRIGHT YEAR
// ==========================================

document.querySelectorAll("#year").forEach(element => {
    element.textContent = new Date().getFullYear();
});

// ==========================================
// SCROLL REVEAL
// ==========================================

const revealElements = document.querySelectorAll(
    ".home-intro, .featured-section, .experience-section, .reservation-banner"
);

if ("IntersectionObserver" in window) {

    const observer = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                entry.target.classList.add("visible");

                observer.unobserve(entry.target);

            }

        });

    }, {
        threshold: 0.1
    });

    revealElements.forEach(element => {

        element.classList.add("reveal");

        observer.observe(element);

    });

} else {

    revealElements.forEach(element => {
        element.classList.add("visible");
    });

}

// ==========================================
// INITIALIZE WEBSITE
// ==========================================

updateCartCount();
renderCart();

console.log("THE ROYAL PLATE is ready!");