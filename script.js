const ACCESS_KEY = "gTQhkP39U3TPExBSH7K3zzbz0ANsiGgjFGuXQW4D_do";
const STORAGE_KEY = "cpit405_lab7_unsplash_key";
const UNSPLASH_SEARCH_URL = "https://api.unsplash.com/search/photos";

const searchInput = document.getElementById("search-input");
const xhrBtn = document.getElementById("xhr-btn");
const fetchPromiseBtn = document.getElementById("fetch-promise-btn");
const fetchAsyncBtn = document.getElementById("fetch-async-btn");
const apiKeyBanner = document.getElementById("api-key-banner");
const apiKeyInput = document.getElementById("api-key-input");
const saveKeyBtn = document.getElementById("save-key-btn");
const statusMessage = document.getElementById("status-message");
const gallery = document.getElementById("gallery");

function getAccessKey() {
    if (ACCESS_KEY && ACCESS_KEY !== "YOUR_UNSPLASH_ACCESS_KEY") {
        return ACCESS_KEY;
    }
    return localStorage.getItem(STORAGE_KEY) || "";
}

function updateKeyBannerVisibility() {
    apiKeyBanner.hidden = Boolean(getAccessKey());
}

function buildSearchUrl(query) {
    const params = new URLSearchParams({
        query,
        per_page: "12"
    });
    return `${UNSPLASH_SEARCH_URL}?${params.toString()}`;
}

function renderPhotos(photos, methodLabel) {
    gallery.innerHTML = "";

    if (!photos || photos.length === 0) {
        statusMessage.textContent = `No images found (${methodLabel}).`;
        return;
    }

    statusMessage.textContent = `Showing ${photos.length} results using ${methodLabel}.`;

    photos.forEach((photo) => {
        const card = document.createElement("div");
        card.className = "photo-card";

        const link = document.createElement("a");
        link.href = photo.links?.html || "#";
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        const img = document.createElement("img");
        img.src = photo.urls?.small || photo.urls?.regular || "";
        img.alt = photo.alt_description || photo.description || "Unsplash photo";
        img.loading = "lazy";

        link.appendChild(img);
        card.appendChild(link);
        gallery.appendChild(card);
    });
}

function validateBeforeSearch() {
    const query = searchInput.value.trim();
    const key = getAccessKey();

    if (!key) {
        updateKeyBannerVisibility();
        statusMessage.textContent = "Please enter and save your Unsplash Access Key first.";
        return null;
    }

    if (!query) {
        statusMessage.textContent = "Please enter a search keyword.";
        return null;
    }

    return { query, key };
}

function searchWithXHR() {
    const params = validateBeforeSearch();
    if (!params) {
        return;
    }

    statusMessage.textContent = "Searching using XHR...";
    const xhr = new XMLHttpRequest();
    xhr.open("GET", buildSearchUrl(params.query), true);
    xhr.setRequestHeader("Authorization", `Client-ID ${params.key}`);

    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status < 300) {
            const data = JSON.parse(xhr.responseText);
            renderPhotos(data.results, "XHR");
        } else {
            statusMessage.textContent = `XHR request failed with status ${xhr.status}.`;
        }
    };

    xhr.onerror = function () {
        statusMessage.textContent = "Network error occurred while using XHR.";
    };

    xhr.send();
}

function searchWithFetchPromises() {
    const params = validateBeforeSearch();
    if (!params) {
        return;
    }

    statusMessage.textContent = "Searching using fetch (promises)...";
    fetch(buildSearchUrl(params.query), {
        method: "GET",
        headers: {
            Authorization: `Client-ID ${params.key}`
        }
    })
        .then((response) => {
            if (!response.ok) {
                throw new Error(`HTTP error ${response.status}`);
            }
            return response.json();
        })
        .then((data) => {
            renderPhotos(data.results, "fetch (promises)");
        })
        .catch((error) => {
            statusMessage.textContent = `Fetch (promises) failed: ${error.message}`;
        });
}

async function searchWithFetchAsync() {
    const params = validateBeforeSearch();
    if (!params) {
        return;
    }

    statusMessage.textContent = "Searching using fetch (async/await)...";
    try {
        const response = await fetch(buildSearchUrl(params.query), {
            method: "GET",
            headers: {
                Authorization: `Client-ID ${params.key}`
            }
        });

        if (!response.ok) {
            throw new Error(`HTTP error ${response.status}`);
        }

        const data = await response.json();
        renderPhotos(data.results, "fetch (async/await)");
    } catch (error) {
        statusMessage.textContent = `Fetch (async/await) failed: ${error.message}`;
    }
}

saveKeyBtn.addEventListener("click", () => {
    const key = apiKeyInput.value.trim();
    if (!key) {
        statusMessage.textContent = "Please paste a valid Unsplash Access Key.";
        return;
    }
    localStorage.setItem(STORAGE_KEY, key);
    apiKeyInput.value = "";
    updateKeyBannerVisibility();
    statusMessage.textContent = "Access Key saved. Click any search button to fetch images.";
});

xhrBtn.addEventListener("click", searchWithXHR);
fetchPromiseBtn.addEventListener("click", searchWithFetchPromises);
fetchAsyncBtn.addEventListener("click", searchWithFetchAsync);

searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        event.preventDefault();
        searchWithFetchAsync();
    }
});

updateKeyBannerVisibility();
if (getAccessKey()) {
    searchWithFetchAsync();
}
