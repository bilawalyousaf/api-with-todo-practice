/* ============================================
   THEME TOGGLE
   ============================================ */
const themeBtn = document.getElementById("themeBtn");
const html = document.documentElement;

themeBtn.addEventListener("click", () => {
  const isDark = html.getAttribute("data-theme") === "dark";
  html.setAttribute("data-theme", isDark ? "light" : "dark");
});

/* ============================================
   SCROLL ANIMATION OBSERVER
   ============================================ */
const cardObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        cardObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.08, rootMargin: "0px 0px -40px 0px" },
);

/* ============================================
   HELPERS
   ============================================ */
function getInitials(first, last) {
  return `${(first || "?")[0]}${(last || "?")[0]}`.toUpperCase();
}
function randomEntryClass(index) {
  return ["from-left", "from-right", "from-bottom"][index % 3];
}
function val(v) {
  return v !== undefined && v !== null && v !== "" ? v : "—";
}
function di(label, value, full = false) {
  return `<div class="detail-item${full ? " full" : ""}">
    <div class="detail-label">${label}</div>
    <div class="detail-value">${value}</div>
  </div>`;
}

/* ============================================
   GLOBAL STATE
   ============================================ */
let allCards = [];
let activeFilter = "all";
let searchQuery = "";

// Global userMap — pre-filled on page load, re-used by modal (no extra API call)
const userMap = {};

/* ============================================
   FILTER & SEARCH
   ============================================ */
document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document
      .querySelectorAll(".filter-btn")
      .forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter;
    applyFilters();
  });
});

document.getElementById("searchInput").addEventListener("input", (e) => {
  searchQuery = e.target.value.toLowerCase().trim();
  applyFilters();
});

function applyFilters() {
  let anyVisible = false;
  allCards.forEach(({ card, completed, todoText, name }) => {
    const matchFilter =
      activeFilter === "all" ||
      (activeFilter === "completed" && completed) ||
      (activeFilter === "pending" && !completed);
    const matchSearch =
      !searchQuery ||
      todoText.toLowerCase().includes(searchQuery) ||
      name.toLowerCase().includes(searchQuery);

    if (matchFilter && matchSearch) {
      card.style.display = "";
      anyVisible = true;
    } else card.style.display = "none";
  });

  const existing = document.querySelector(".empty-state");
  if (existing) existing.remove();
  if (!anyVisible) {
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
        <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
      <p>No todos match your filter.</p>`;
    document.getElementById("output").appendChild(empty);
  }
}

/* ============================================
   MODAL
   ============================================ */
const modalBackdrop = document.getElementById("modalBackdrop");
const modalContent = document.getElementById("modalContent");
const modalClose = document.getElementById("modalClose");

modalClose.addEventListener("click", closeModal);
modalBackdrop.addEventListener("click", (e) => {
  if (e.target === modalBackdrop) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

function openModal() {
  modalBackdrop.classList.add("open");
  document.body.style.overflow = "hidden";
}
function closeModal() {
  modalBackdrop.classList.remove("open");
  document.body.style.overflow = "";
}

function renderModal(u) {
  const fullName = `${u.firstName} ${u.lastName}`;
  const initials = getInitials(u.firstName, u.lastName);
  const avatarHtml = u.image
    ? `<img src="${u.image}" alt="${fullName}"
         style="width:100%;height:100%;object-fit:cover;border-radius:16px;"
         onerror="this.parentElement.innerHTML='${initials}'">`
    : initials;

  const birthDate = u.birthDate
    ? new Date(u.birthDate).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "—";
  const hair = u.hair ? `${val(u.hair.color)} / ${val(u.hair.type)}` : "—";
  const addr = u.address || {};
  const coords = addr.coordinates
    ? `${addr.coordinates.lat}, ${addr.coordinates.lng}`
    : "—";
  const comp = u.company || {};
  const compAddr = comp.address
    ? `${val(comp.address.address)}, ${val(comp.address.city)}, ${val(comp.address.country)}`
    : "—";
  const bank = u.bank || {};
  const cardMasked = bank.cardNumber
    ? `•••• •••• •••• ${bank.cardNumber.slice(-4)}`
    : "—";
  const crypto = u.crypto || {};
  const uaShort = u.userAgent
    ? u.userAgent.substring(0, 65) + (u.userAgent.length > 65 ? "…" : "")
    : "—";

  modalContent.innerHTML = `
    <div class="modal-header">
      <div class="modal-avatar">${avatarHtml}</div>
      <div class="modal-title-block">
        <div class="modal-name">${fullName}</div>
        <div class="modal-handle">@${val(u.username)}</div>
      </div>
    </div>

    <div class="modal-section">
      <div class="modal-section-title">👤 Personal Info</div>
      <div class="detail-grid">
        ${di("Age", val(u.age))}
        ${di("Gender", u.gender ? u.gender[0].toUpperCase() + u.gender.slice(1) : "—")}
        ${di("Date of Birth", birthDate)}
        ${di("Blood Group", val(u.bloodGroup))}
        ${di("Height", u.height ? `${u.height} cm` : "—")}
        ${di("Weight", u.weight ? `${u.weight} kg` : "—")}
        ${di("Eye Color", val(u.eyeColor))}
        ${di("Hair", hair)}
        ${di("Role", val(u.role))}
        ${di("Maiden Name", val(u.maidenName))}
      </div>
    </div>

    <div class="modal-section">
      <div class="modal-section-title">📞 Contact</div>
      <div class="detail-grid">
        ${di("Email", `<a href="mailto:${u.email}">${val(u.email)}</a>`, true)}
        ${di("Phone", val(u.phone))}
        ${di("Username", `@${val(u.username)}`)}
      </div>
    </div>

    <div class="modal-section">
      <div class="modal-section-title">📍 Address</div>
      <div class="detail-grid">
        ${di("Street", val(addr.address), true)}
        ${di("City", val(addr.city))}
        ${di("State", val(addr.state))}
        ${di("State Code", val(addr.stateCode))}
        ${di("Country", val(addr.country))}
        ${di("Postal Code", val(addr.postalCode))}
        ${di("Coordinates", coords, true)}
      </div>
    </div>

    <div class="modal-section">
      <div class="modal-section-title">💼 Work & Education</div>
      <div class="detail-grid">
        ${di("Company", val(comp.name))}
        ${di("Department", val(comp.department))}
        ${di("Job Title", val(comp.title), true)}
        ${di("Company Address", compAddr, true)}
        ${di("University", val(u.university), true)}
      </div>
    </div>

    <div class="modal-section">
      <div class="modal-section-title">💳 Financial</div>
      <div class="detail-grid">
        ${di("Card Type", val(bank.cardType))}
        ${di("Card Number", cardMasked)}
        ${di("Expiry", val(bank.cardExpire))}
        ${di("Currency", val(bank.currency))}
        ${di("IBAN", val(bank.iban), true)}
      </div>
    </div>

    <div class="modal-section">
      <div class="modal-section-title">₿ Crypto</div>
      <div class="detail-grid">
        ${di("Coin", val(crypto.coin))}
        ${di("Network", val(crypto.network))}
        ${di("Wallet", val(crypto.wallet), true)}
      </div>
    </div>

    <div class="modal-section">
      <div class="modal-section-title">🖥️ Technical</div>
      <div class="detail-grid">
        ${di("IP Address", val(u.ip))}
        ${di("MAC Address", val(u.macAddress))}
        ${di("EIN", val(u.ein))}
        ${di("SSN", val(u.ssn))}
        ${di(
          "Website",
          u.domain
            ? `<a href="https://${u.domain}" target="_blank" rel="noopener">${u.domain}</a>`
            : "—",
          true,
        )}
        ${di("User Agent", uaShort, true)}
      </div>
    </div>`;
}

async function showUserDetails(userId) {
  openModal();

  // Instant render from cache — no spinner, no delay
  if (userMap[userId]) {
    renderModal(userMap[userId]);
    return;
  }

  // Fallback fetch if cache missed somehow
  modalContent.innerHTML = `
    <div class="modal-loading">
      <div class="modal-loader-ring"></div>
      <p>Loading profile…</p>
    </div>`;

  try {
    const resp = await axios.get(`https://dummyjson.com/users/${userId}`);
    userMap[userId] = resp.data;
    renderModal(resp.data);
  } catch (_) {
    modalContent.innerHTML = `
      <div class="modal-loading">
        <p style="color:var(--red);font-weight:600;">Failed to load user details.</p>
      </div>`;
  }
}

/* ============================================
   MAIN FETCH
   ============================================ */
const getData = async () => {
  try {
    const todosResp = await axios.get("https://dummyjson.com/todos?limit=150");
    const todos = todosResp.data.todos;

    // Stats
    const doneCount = todos.filter((t) => t.completed).length;
    document.querySelector("#totalStat .stat-num").textContent = todos.length;
    document.querySelector("#doneStat .stat-num").textContent = doneCount;
    document.querySelector("#pendingStat .stat-num").textContent =
      todos.length - doneCount;

    document.getElementById("loaderWrap").classList.add("hidden");
    const output = document.getElementById("output");

    // Pre-fetch all unique users → store in global userMap
    const uniqueIds = [...new Set(todos.map((t) => t.userId))];
    await Promise.all(
      uniqueIds.map(async (uid) => {
        try {
          const r = await axios.get(`https://dummyjson.com/users/${uid}`);
          userMap[uid] = r.data;
        } catch (_) {
          userMap[uid] = null;
        }
      }),
    );

    // Render cards
    todos.forEach((todo, index) => {
      const u = userMap[todo.userId];
      const fullName = u
        ? `${u.firstName} ${u.lastName}`
        : `User ${todo.userId}`;
      const email = u?.email || "—";
      const company = u?.company?.name || "";
      const jobTitle = u?.company?.title || "";
      const city = u?.address?.city || "";
      const initials = u
        ? getInitials(u.firstName, u.lastName)
        : `U${todo.userId}`;
      const avatarHtml = u?.image
        ? `<img src="${u.image}" alt="${fullName}"
             style="width:100%;height:100%;object-fit:cover;border-radius:12px;"
             onerror="this.parentElement.textContent='${initials}'">`
        : initials;

      const card = document.createElement("div");
      card.className = `card ${randomEntryClass(index)}`;
      card.style.transitionDelay = `${Math.min(index * 18, 300)}ms`;

      card.innerHTML = `
        <div class="card-strip ${todo.completed ? "done" : "pending"}"></div>

        <div class="user-row">
          <div class="avatar">${avatarHtml}</div>
          <div class="user-info">
            <div class="user-name">${fullName}</div>
            <div class="user-email">${email}</div>
          </div>
          <div class="user-id-badge">#${todo.userId}</div>
        </div>

        <p class="todo-text">${todo.todo}</p>

        ${
          company || jobTitle || city
            ? `
        <div class="info-chips">
          ${
            jobTitle
              ? `<div class="chip">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="7" width="20" height="14" rx="2"/>
              <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
            </svg>${jobTitle}</div>`
              : ""
          }
          ${
            company
              ? `<div class="chip">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            </svg>${company}</div>`
              : ""
          }
          ${
            city
              ? `<div class="chip">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
              <circle cx="12" cy="10" r="3"/>
            </svg>${city}</div>`
              : ""
          }
        </div>`
            : ""
        }

        <div class="meta-row">
          <span class="status-badge ${todo.completed ? "done" : "pending"}">
            ${todo.completed ? "Completed" : "Pending"}
          </span>
          <span class="todo-id-badge">Task #${todo.id}</span>
        </div>

        <div class="card-footer">
          <button class="details-btn">
            View Full Profile
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12 5 19 12 12 19"/>
            </svg>
          </button>
        </div>`;

      // Direct event listener on button (not data-attribute)
      card.querySelector(".details-btn").addEventListener("click", () => {
        showUserDetails(todo.userId);
      });

      output.appendChild(card);
      allCards.push({
        card,
        completed: todo.completed,
        todoText: todo.todo,
        name: fullName,
      });
      cardObserver.observe(card);
    });
  } catch (error) {
    console.error(error);
    document.getElementById("loaderWrap").innerHTML =
      `<p style="color:var(--red);font-size:14px;">Failed to fetch todos. Check your connection.</p>`;
  }
};

getData();
