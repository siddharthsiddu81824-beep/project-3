
const districts = [
    "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore",
    "Cuddalore", "Dharmapuri", "Dindigul", "Erode",
    "Kallakurichi", "Kancheepuram", "Karur", "Krishnagiri",
    "Madurai", "Mayiladuthurai", "Nagapattinam", "Kanniyakumari",
    "Namakkal", "Perambalur", "Pudukkottai", "Ramanathapuram",
    "Ranipet", "Salem", "Sivaganga", "Tenkasi",
    "Thanjavur", "Theni", "Thoothukudi", "Tiruchirappalli",
    "Tirunelveli", "Tirupathur", "Tiruppur", "Tiruvallur",
    "Tiruvannamalai", "Tiruvarur", "Vellore", "Viluppuram",
    "Virudhunagar", "The Nilgiris"
];

const storageKeys = {
    donations: "foodshare_donations",
    requests: "foodshare_requests",
    ngos: "foodshare_ngos",
    volunteers: "foodshare_volunteers",
    messages: "foodshare_messages"
};

function getData(key) {
    try {
        return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
        return [];
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function fillDistricts() {
    document.querySelectorAll(".district-select").forEach(select => {
        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Select District";
        select.appendChild(placeholder);

        districts.forEach(district => {
            const option = document.createElement("option");
            option.value = district;
            option.textContent = district;
            select.appendChild(option);
        });
    });
}

const pageNames = {
    home: "Dashboard",
    about: "About Us",
    donate: "Donate Food",
    find: "Find Food",
    request: "Food Request",
    ngo: "NGO Registration",
    volunteer: "Volunteer Registration",
    tracking: "Track Donation",
    safety: "Food Safety",
    contact: "Contact Us"
};

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    const selectedPage = document.getElementById(pageId);

    if (!selectedPage) return;

    selectedPage.classList.add("active");

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle("active", link.dataset.page === pageId);
    });

    document.getElementById("pageTitle").textContent =
        pageNames[pageId] || "FoodShare";

    document.getElementById("sidebar").classList.remove("open");

    if (pageId === "home") updateDashboard();
    if (pageId === "find") displayFood();
}

document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", event => {
        event.preventDefault();
        showPage(link.dataset.page);
    });
});

document.getElementById("menuToggle").addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("open");
});

let toastTimer;

function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2800);
}

function createTrackingId() {
    return "FS" + Math.floor(100000 + Math.random() * 900000);
}

function updateDashboard() {
    document.getElementById("totalDonations").textContent =
        getData(storageKeys.donations).length;

    document.getElementById("totalVolunteers").textContent =
        getData(storageKeys.volunteers).length;

    document.getElementById("totalNGOs").textContent =
        getData(storageKeys.ngos).length;

    document.getElementById("totalRequests").textContent =
        getData(storageKeys.requests).length;
}

// FOOD DONATION
document.getElementById("donationForm").addEventListener("submit", event => {
    event.preventDefault();

    const donation = {
        id: createTrackingId(),
        donor: document.getElementById("donorName").value.trim(),
        phone: document.getElementById("donorPhone").value.trim(),
        food: document.getElementById("foodName").value.trim(),
        category: document.getElementById("foodCategory").value,
        quantity: document.getElementById("foodQuantity").value.trim(),
        district: document.getElementById("donorDistrict").value,
        location: document.getElementById("donorLocation").value.trim(),
        expiry: document.getElementById("foodExpiry").value,
        notes: document.getElementById("donorNotes").value.trim(),
        status: "Available",
        createdAt: new Date().toISOString()
    };

    if (!/^[0-9]{10}$/.test(donation.phone)) {
        showToast("Enter a valid 10-digit mobile number.");
        return;
    }

    if (new Date(donation.expiry) <= new Date()) {
        showToast("Choose a future food availability time.");
        return;
    }

    const donations = getData(storageKeys.donations);
    donations.push(donation);
    saveData(storageKeys.donations, donations);

    event.target.reset();
    updateDashboard();

    showToast("Donation submitted! ID: " + donation.id);
    alert("Donation submitted successfully!\nYour Tracking ID: " + donation.id);
});

// FIND FOOD
function displayFood() {
    const donations = getData(storageKeys.donations);
    const search = document.getElementById("searchFood").value.toLowerCase();
    const district = document.getElementById("filterDistrict").value;
    const category = document.getElementById("filterCategory").value;

    const filtered = donations.filter(item => {
        const matchesSearch = item.food.toLowerCase().includes(search);
        const matchesDistrict = !district || item.district === district;
        const matchesCategory = !category || item.category === category;
        const notExpired = !item.expiry || new Date(item.expiry) > new Date();

        return matchesSearch && matchesDistrict &&
               matchesCategory && notExpired && item.status === "Available";
    });

    const container = document.getElementById("foodList");

    if (filtered.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                🍱
                <h3>No matching food donations</h3>
                <p>Try changing your search or district.</p>
            </div>`;
        return;
    }

    container.innerHTML = filtered.map(item => `
        <div class="food-card">
            <span class="food-label">${escapeHTML(item.category)}</span>
            <h3>🍛 ${escapeHTML(item.food)}</h3>
            <p>📍 ${escapeHTML(item.district)}</p>
            <p>📦 Quantity: ${escapeHTML(item.quantity)}</p>
            <p>👤 Donor: ${escapeHTML(item.donor)}</p>
            <p>📌 ${escapeHTML(item.location)}</p>
            <p>🆔 ${escapeHTML(item.id)}</p>
            <button class="primary-btn" onclick="requestDonation('${item.id}')">
                Request Food
            </button>
        </div>
    `).join("");
}

function requestDonation(id) {
    const donations = getData(storageKeys.donations);
    const item = donations.find(d => d.id === id);

    if (!item) return;

    const name = prompt("Enter your name:");
    if (!name || !name.trim()) return;

    const phone = prompt("Enter your 10-digit mobile number:");
    if (!phone || !/^[0-9]{10}$/.test(phone.trim())) {
        showToast("Enter a valid mobile number.");
        return;
    }

    const requests = getData(storageKeys.requests);

    requests.push({
        id: "RQ" + Date.now(),
        donationId: id,
        name: name.trim(),
        phone: phone.trim(),
        food: item.food,
        district: item.district,
        createdAt: new Date().toISOString()
    });

    saveData(storageKeys.requests, requests);

    item.status = "Requested";
    saveData(storageKeys.donations, donations);

    displayFood();
    updateDashboard();
    showToast("Food request submitted!");
}

document.getElementById("searchFood").addEventListener("input", displayFood);
document.getElementById("filterDistrict").addEventListener("change", displayFood);
document.getElementById("filterCategory").addEventListener("change", displayFood);

// FOOD REQUEST
document.getElementById("requestForm").addEventListener("submit", event => {
    event.preventDefault();

    const phone = document.getElementById("requestPhone").value.trim();

    if (!/^[0-9]{10}$/.test(phone)) {
        showToast("Enter a valid 10-digit phone number.");
        return;
    }

    const request = {
        id: "RQ" + Date.now(),
        name: document.getElementById("requestName").value.trim(),
        phone,
        district: document.getElementById("requestDistrict").value,
        people: document.getElementById("requestPeople").value,
        type: document.getElementById("requestType").value,
        urgency: document.getElementById("requestUrgency").value,
        address: document.getElementById("requestAddress").value.trim(),
        createdAt: new Date().toISOString()
    };

    const requests = getData(storageKeys.requests);
    requests.push(request);
    saveData(storageKeys.requests, requests);

    event.target.reset();
    updateDashboard();
    showToast("Your food request has been submitted!");
});

// NGO REGISTRATION
document.getElementById("ngoForm").addEventListener("submit", event => {
    event.preventDefault();

    const ngo = {
        id: "NG" + Date.now(),
        name: document.getElementById("ngoName").value.trim(),
        registration: document.getElementById("ngoReg").value.trim(),
        person: document.getElementById("ngoPerson").value.trim(),
        phone: document.getElementById("ngoPhone").value.trim(),
        email: document.getElementById("ngoEmail").value.trim(),
        district: document.getElementById("ngoDistrict").value,
        address: document.getElementById("ngoAddress").value.trim()
    };

    if (!/^[0-9]{10}$/.test(ngo.phone)) {
        showToast("Enter a valid mobile number.");
        return;
    }

    const ngos = getData(storageKeys.ngos);
    ngos.push(ngo);
    saveData(storageKeys.ngos, ngos);

    event.target.reset();
    updateDashboard();
    showToast("NGO registration submitted!");
});

// VOLUNTEER REGISTRATION
document.getElementById("volunteerForm").addEventListener("submit", event => {
    event.preventDefault();

    const volunteer = {
        id: "VL" + Date.now(),
        name: document.getElementById("volName").value.trim(),
        phone: document.getElementById("volPhone").value.trim(),
        email: document.getElementById("volEmail").value.trim(),
        district: document.getElementById("volDistrict").value,
        availability: document.getElementById("volTime").value,
        transport: document.getElementById("volTransport").value,
        reason: document.getElementById("volReason").value.trim()
    };

    if (!/^[0-9]{10}$/.test(volunteer.phone)) {
        showToast("Enter a valid mobile number.");
        return;
    }

    const volunteers = getData(storageKeys.volunteers);
    volunteers.push(volunteer);
    saveData(storageKeys.volunteers, volunteers);

    event.target.reset();
    updateDashboard();
    showToast("Welcome to FoodShare volunteering!");
});

// TRACKING
function trackDonation() {
    const id = document.getElementById("trackingInput").value.trim().toUpperCase();
    const result = document.getElementById("trackingResult");

    if (!id) {
        result.textContent = "Please enter a tracking ID.";
        return;
    }

    const donations = getData(storageKeys.donations);
    const donation = donations.find(item => item.id.toUpperCase() === id);

    if (!donation) {
        result.textContent = "No donation found with this tracking ID.";
        return;
    }

    result.innerHTML = `
        <div class="food-card">
            <h3>${escapeHTML(donation.food)}</h3>
            <p>Tracking ID: ${escapeHTML(donation.id)}</p>
            <p>District: ${escapeHTML(donation.district)}</p>
            <p>Quantity: ${escapeHTML(donation.quantity)}</p>
            <p>Status: ${escapeHTML(donation.status)}</p>
        </div>
    `;
}

// CONTACT
document.getElementById("contactForm").addEventListener("submit", event => {
    event.preventDefault();

    const message = {
        name: document.getElementById("contactName").value.trim(),
        email: document.getElementById("contactEmail").value.trim(),
        subject: document.getElementById("contactSubject").value.trim(),
        message: document.getElementById("contactMessage").value.trim(),
        date: new Date().toISOString()
    };

    const messages = getData(storageKeys.messages);
    messages.push(message);
    saveData(storageKeys.messages, messages);

    event.target.reset();
    showToast("Message saved successfully!");
});

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// INITIALIZE
fillDistricts();
updateDashboard();
displayFood();
