const panicButton = document.getElementById("panicButton");
const statusMessage = document.getElementById("statusMessage");
const locationInfo = document.getElementById("locationInfo");
const latValue = document.getElementById("latValue");
const lngValue = document.getElementById("lngValue");
const emergencyActions = document.getElementById("emergencyActions");
const copyLocationButton = document.getElementById("copyLocation");
const contactForm = document.getElementById("contactForm");
const contactNameInput = document.getElementById("contactName");
const contactNumberInput = document.getElementById("contactNumber");
const contactListWrapper = document.getElementById("contactListWrapper");
const contactList = document.getElementById("contactList");
const mapContainer = document.getElementById("map");

let contacts = [];
let mapInstance = null;
let mapMarker = null;

function setStatus(message, type = "default") {
  statusMessage.textContent = message;
  statusMessage.classList.remove(
    "status-message--success",
    "status-message--error",
    "status-message--warning"
  );

  if (type === "success") statusMessage.classList.add("status-message--success");
  if (type === "error") statusMessage.classList.add("status-message--error");
  if (type === "warning")
    statusMessage.classList.add("status-message--warning");
}

function showLocation(lat, lng) {
  latValue.textContent = lat.toFixed(6);
  lngValue.textContent = lng.toFixed(6);
  locationInfo.classList.remove("hidden");
  emergencyActions.classList.remove("hidden");
  if (contacts.length > 0) {
    contactListWrapper?.classList.remove("hidden");
  }
  setStatus("Location detected. Share this with responders if asked.", "success");

  updateMap(lat, lng);
}

function handleGeoError(error) {
  let message = "Unable to get your location.";
  let type = "error";

  switch (error.code) {
    case error.PERMISSION_DENIED:
      message =
        "Location permission was denied. Enable it in your browser settings to share your GPS.";
      type = "warning";
      break;
    case error.POSITION_UNAVAILABLE:
      message = "Location information is unavailable on this device or browser.";
      break;
    case error.TIMEOUT:
      message = "Location request timed out. Please try again.";
      type = "warning";
      break;
    default:
      message = "An unknown error occurred while requesting your location.";
  }

  setStatus(message, type);
}

function requestLocation() {
  if (!("geolocation" in navigator)) {
    setStatus(
      "Geolocation is not supported in this browser. Share your location verbally with responders.",
      "error"
    );
    return;
  }

  setStatus("Requesting your location…", "warning");

  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      showLocation(latitude, longitude);
    },
    (error) => {
      handleGeoError(error);
    },
    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0,
    }
  );
}

panicButton?.addEventListener("click", () => {
  requestLocation();
});

copyLocationButton?.addEventListener("click", async () => {
  const lat = latValue.textContent;
  const lng = lngValue.textContent;

  if (!lat || !lng || lat === "—" || lng === "—") return;

  const text = `Latitude: ${lat}, Longitude: ${lng}`;

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      setStatus("Location copied to clipboard. Paste it in chat or SMS.", "success");
    } else {
      throw new Error("Clipboard API not available");
    }
  } catch {
    setStatus(
      "Could not copy automatically. Select and copy your coordinates instead.",
      "warning"
    );
  }
});

function updateMap(lat, lng) {
  if (!mapContainer || typeof L === "undefined") {
    return;
  }

  mapContainer.classList.remove("hidden");

  if (!mapInstance) {
    mapInstance = L.map(mapContainer).setView([lat, lng], 15);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "© OpenStreetMap contributors",
    }).addTo(mapInstance);

    mapMarker = L.marker([lat, lng]).addTo(mapInstance);
  } else {
    mapInstance.setView([lat, lng], 15);
    if (!mapMarker) {
      mapMarker = L.marker([lat, lng]).addTo(mapInstance);
    } else {
      mapMarker.setLatLng([lat, lng]);
    }
  }
}

function renderContacts() {
  if (!contactList) return;

  contactList.innerHTML = "";

  contacts.forEach((contact, index) => {
    const link = document.createElement("a");
    link.className = "action-pill";
    link.href = `tel:${contact.number}`;
    link.textContent = `${contact.name} — ${contact.number}`;
    link.dataset.index = String(index);
    contactList.appendChild(link);
  });

  if (contacts.length > 0) {
    contactListWrapper?.classList.remove("hidden");
  } else {
    contactListWrapper?.classList.add("hidden");
  }
}

contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = contactNameInput?.value.trim() ?? "";
  const number = contactNumberInput?.value.trim() ?? "";

  if (!name || !number) {
    setStatus("Please enter both a name and a phone number.", "warning");
    return;
  }

  contacts.push({ name, number });
  renderContacts();

  if (contactNameInput) contactNameInput.value = "";
  if (contactNumberInput) contactNumberInput.value = "";

  setStatus("Emergency contact added. It will appear when you press the button.", "success");
});


