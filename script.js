let sites = [];
fetch("sites.json")
  .then(res => res.json())
  .then(data => {
    sites = data;
    displaySites("All");
  })
  .catch(err => console.error("Error loading sites:", err));

/* ===== UI References ===== */
const cardsContainer = document.getElementById("cards");
const buttons = document.querySelectorAll("nav.filters button");

/* Popup elements */
const popup = document.getElementById("popup");
const popupImg = document.getElementById("popup-img");
const popupTitle = document.getElementById("popup-title");
const popupDesc = document.getElementById("popup-desc");
const popupLocation = document.getElementById("popup-location");
const popupMap = document.getElementById("popup-map");
const closeBtn = document.querySelector(".close");

/* Fullscreen image viewer elements */
const imgViewer = document.getElementById("img-viewer");
const fullImg = document.getElementById("full-img");
const closeImg = document.querySelector(".close-img");

/* ===== Mini Nearby Popup ===== */
const miniPopup = document.createElement("div");
miniPopup.className = "mini-popup";
miniPopup.style.display = "none";
miniPopup.style.position = "fixed";
miniPopup.style.top = "50%";
miniPopup.style.left = "50%";
miniPopup.style.transform = "translate(-50%, -50%)";
miniPopup.style.background = "#1a1a1a";
miniPopup.style.border = "1px solid #555";
miniPopup.style.borderRadius = "12px";
miniPopup.style.padding = "16px";
miniPopup.style.width = "280px";
miniPopup.style.boxShadow = "0 0 12px rgba(0,0,0,0.5)";
miniPopup.style.zIndex = "9999";
miniPopup.style.textAlign = "center";
miniPopup.style.color = "#fff";
miniPopup.innerHTML = `
  <span class="mini-close" style="position:absolute;top:8px;right:10px;font-size:18px;cursor:pointer;">×</span>
  <img id="mini-popup-img" src="" alt="" style="width:100%;height:160px;object-fit:cover;border-radius:8px;margin-bottom:8px;">
  <h3 id="mini-popup-title" style="font-size:18px;margin-bottom:6px;"></h3>
  <a id="mini-popup-map" href="#" target="_blank" style="color:#f1c40f;text-decoration:underline;">View on Google Maps</a>
`;
document.body.appendChild(miniPopup);

const miniPopupImg = document.getElementById("mini-popup-img");
const miniPopupTitle = document.getElementById("mini-popup-title");
const miniPopupMap = document.getElementById("mini-popup-map");
const miniClose = miniPopup.querySelector(".mini-close");

if (miniClose) miniClose.addEventListener("click", () => (miniPopup.style.display = "none"));
window.addEventListener("click", (e) => {
  if (e.target === miniPopup) miniPopup.style.display = "none";
});

/* ===== Display Sites ===== */
function displaySites(type = "All") {
  if (!cardsContainer) {
    console.warn('#cards container not found — cannot render sites.');
    return;
  }
  cardsContainer.innerHTML = "";
  const filtered = type === "All" ? sites : sites.filter(s => s.category === type);

  if (filtered.length === 0) {
    cardsContainer.innerHTML = `<p style="color:#cfcfcf">No sites to show.</p>`;
    return;
  }
  filtered.forEach((s) => {
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML = `
      <img src="${s.image}" alt="${s.name}" loading="lazy" />
      <div class="card-content">
        <h2>${s.name}</h2>
        <p>${s.desc.length > 110 ? s.desc.substring(0,110) + "..." : s.desc}</p>
        <p class="loc">📍 ${s.location}</p>
      </div>
    `;
    card.addEventListener("click", () => {
      if (popupImg) popupImg.src = s.image || "";
      if (popupTitle) popupTitle.textContent = s.name || "";
      if (popupLocation) popupLocation.textContent = "📍 " + (s.location || "");

      // Google Maps link — prefer s.embed if provided
      const mapHref = (s.embed && s.embed.toString().trim())
        ? s.embed.toString().trim()
        : `https://www.google.com/maps?q=${encodeURIComponent(s.location || s.name || "")}`;
      const mapLink = `
        <a href="${mapHref}"
           target="_blank"
           style="color:#f1c40f; text-decoration:underline; font-weight:500;">
           🔗 Open location on Google Maps
        </a>
      `;

      const popupMapEmbedEl = document.getElementById("popup-map-embed");
      // Use embed URL when possible, otherwise fall back to a query-based embed
      let iframeSrc = `https://www.google.com/maps?q=${encodeURIComponent(s.location || s.name || "")}&output=embed`;
      if (s.embed && typeof s.embed === 'string' && s.embed.includes('google.com')) {
        iframeSrc = s.embed;
      }
      if (popupMapEmbedEl) {
        popupMapEmbedEl.innerHTML = `
          <iframe src="${iframeSrc}" loading="lazy" style="width:100%;height:250px;border:0;border-radius:8px;"></iframe>
        `;
      }
      // Nearby carousel
      let nearbyHTML = "";
      if (s.nearbyPlaces && s.nearbyPlaces.length > 0) {
        nearbyHTML = `
          <div class="nearby-carousel">
            <h3 style="color:#f1c40f; margin:15px 0 8px;">Nearby Places</h3>
            <div class="carousel-track" style="display:flex; overflow-x:auto; gap:10px; scroll-snap-type:x mandatory; padding-bottom:10px;">
              ${s.nearbyPlaces.map(p => `
                <div class="carousel-item" 
                     data-name="${p.name}" 
                     data-image="${p.image}" 
                     style="min-width:150px; background:#222; border-radius:10px; padding:8px; text-align:center; flex-shrink:0; scroll-snap-align:start; cursor:pointer;">
                  <img src="${p.image}" alt="${p.name}" 
                       style="width:100%; height:100px; object-fit:cover; border-radius:8px;"/>
                  <p style="font-size:13px; color:#fff; margin-top:5px;">${p.name}</p>
                </div>
              `).join("")}
            </div>
          </div>
        `;
      }
      // Local legend
      let legendHTML = "";
      if (s.localLegend) {
        legendHTML = `
          <div class="legend-box">
            <h3>🕯️ ${s.localLegend.title}</h3>
            <p>${s.localLegend.text}</p>
          </div>
        `;
      }
      if (popupDesc) {
        popupDesc.innerHTML = `
          <p>${s.desc}</p>
          ${mapLink}
          ${nearbyHTML}
          ${legendHTML}
        `;
      }
      if (popup) {
        popup.style.display = "block";
        window.scrollTo(0, 0);
      }
      // Nearby place click popup
    setTimeout(() => { 
      const nearbyCards = document.querySelectorAll(".carousel-item"); 
      nearbyCards.forEach(item => { 
        item.addEventListener("click", () => { 
          const imgSrc = item.dataset.image; 
          const name = item.dataset.name; 
          if (miniPopupImg) miniPopupImg.src = imgSrc || ""; 
          if (miniPopupTitle) miniPopupTitle.textContent = name || ""; 
          const miniMapHref = `https://www.google.com/maps?q=${encodeURIComponent((name || "") + ", Delhi")}`;
          if (miniPopupMap) miniPopupMap.href = miniMapHref; 
          const miniMapArea = document.getElementById("mini-map-area");
          if (miniMapArea) {
            miniMapArea.innerHTML = `
              <iframe 
                src="https://www.google.com/maps?q=${encodeURIComponent((name || "") + ", Delhi")}&output=embed"
                style="width:100%; height:200px; border-radius:10px; border:0; margin-top:10px;"
                loading="lazy">
              </iframe>
            `;
          }
          miniPopup.style.display = "block"; 
        }); 
      }); 
    }, 300); 
    });
    cardsContainer.appendChild(card);
  });
}

/* ===== Search ===== */
const searchInput = document.getElementById("searchInput");
if (searchInput) {
  searchInput.addEventListener("input", (e) => {
    const query = e.target.value.toLowerCase();
    const filtered = sites.filter(s =>
      s.name.toLowerCase().includes(query) ||
      s.location.toLowerCase().includes(query)
    );
    cardsContainer.innerHTML = filtered.length
      ? ""
      : `<p style="color:#ccc">No results found.</p>`;
    filtered.forEach((s) => {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <img src="${s.image}" alt="${s.name}" />
        <div class="card-content">
          <h2>${s.name}</h2>
          <p>${s.desc.length > 110 ? s.desc.substring(0,110) + "..." : s.desc}</p>
          <p class="loc">📍 ${s.location}</p>
        </div>
      `;
      card.addEventListener("click", () => {
        popupImg.src = s.image;
        popupTitle.textContent = s.name;
        popupDesc.textContent = s.desc;
        popupLocation.textContent = "📍 " + s.location;
        if (popupMap) {
          popupMap.innerHTML = `
            <a href="https://www.google.com/maps?q=${encodeURIComponent(s.location)}"
               target="_blank"
               style="color:#f1c40f; text-decoration:underline; font-weight:500;">
               🔗 Open location on Google Maps
            </a>
          `;
        }
        popup.style.display = "block";
      });
      cardsContainer.appendChild(card);
    });
  });
}

/* ===== Filters ===== */
buttons.forEach(btn => {
  btn.addEventListener("click", (e) => {
    buttons.forEach(b => b.classList.remove("active"));
    e.target.classList.add("active");
    const type = e.target.dataset.type;
    displaySites(type);
  });
});

/* ===== Popup Close ===== */
if (closeBtn) closeBtn.addEventListener("click", () => { if (popup) popup.style.display = "none"; });
window.addEventListener("click", (e) => { if (e.target === popup && popup) popup.style.display = "none"; });

/* ===== Image Viewer ===== */
if (popupImg) {
  popupImg.addEventListener("click", () => {
    if (fullImg) fullImg.src = popupImg.src;
    if (imgViewer) imgViewer.style.display = "flex";
  });
}
if (closeImg) closeImg.addEventListener("click", () => { if (imgViewer) imgViewer.style.display = "none"; });
window.addEventListener("click", (e) => { if (e.target === imgViewer && imgViewer) imgViewer.style.display = "none"; });

/* ===== Tabs ===== */
document.addEventListener("DOMContentLoaded", () => {
  const navLinks = document.querySelectorAll(".top-nav .nav-link");
  const sections = document.querySelectorAll(".tab");

  navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      navLinks.forEach(l => l.classList.remove("active"));
      sections.forEach(s => s.classList.remove("active"));
      link.classList.add("active");
      const target = document.getElementById(link.dataset.tab);
      if (target) target.classList.add("active");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
});

/* ===== Feedback ===== */
function handleFeedback(event) {
  event.preventDefault();

  const name = document.getElementById("name").value.trim();
  const email = document.getElementById("email").value.trim();
  const message = document.getElementById("message").value.trim();

  if (!name || !email || !message) {
    alert("Please fill out all fields.");
    return;
  }

  alert(`Thank you, ${name}! Your feedback has been received.`);
  document.querySelector(".feedback-form").reset();
}

/* ===== Initial Render ===== */
displaySites("All");
