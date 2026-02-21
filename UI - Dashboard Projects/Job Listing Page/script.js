// ========== MOCK DATA ==========
const mockJobs = [
  {
    id: 1,
    title: "Frontend Developer",
    company: "TechCorp",
    location: "San Francisco, CA",
    salaryMin: 90000,
    salaryMax: 130000,
    type: "Full-time",
    experience: "Mid",
    description: "Build modern web applications with React.",
    postedDate: "2025-02-15",
    logo: "🏢",
  },
  {
    id: 2,
    title: "UX Designer",
    company: "DesignStudio",
    location: "Remote",
    salaryMin: 70000,
    salaryMax: 95000,
    type: "Remote",
    experience: "Entry",
    description: "Create user-centered designs.",
    postedDate: "2025-02-18",
    logo: "🎨",
  },
  {
    id: 3,
    title: "Backend Engineer",
    company: "CloudInc",
    location: "Austin, TX",
    salaryMin: 110000,
    salaryMax: 160000,
    type: "Full-time",
    experience: "Senior",
    description: "Design scalable APIs.",
    postedDate: "2025-02-10",
    logo: "⚙️",
  },
  {
    id: 4,
    title: "Product Manager",
    company: "InnovateLabs",
    location: "New York, NY",
    salaryMin: 120000,
    salaryMax: 170000,
    type: "Full-time",
    experience: "Senior",
    description: "Lead product strategy.",
    postedDate: "2025-02-12",
    logo: "📱",
  },
  {
    id: 5,
    title: "DevOps Engineer",
    company: "SysAdmin Pro",
    location: "Seattle, WA",
    salaryMin: 100000,
    salaryMax: 145000,
    type: "Full-time",
    experience: "Mid",
    description: "Manage cloud infrastructure.",
    postedDate: "2025-02-14",
    logo: "☁️",
  },
  {
    id: 6,
    title: "Marketing Specialist",
    company: "GrowthHub",
    location: "Chicago, IL",
    salaryMin: 55000,
    salaryMax: 75000,
    type: "Part-time",
    experience: "Entry",
    description: "Drive brand awareness.",
    postedDate: "2025-02-16",
    logo: "📈",
  },
  {
    id: 7,
    title: "Data Scientist",
    company: "Analytics Co",
    location: "Remote",
    salaryMin: 115000,
    salaryMax: 155000,
    type: "Remote",
    experience: "Mid",
    description: "Build ML models.",
    postedDate: "2025-02-11",
    logo: "📊",
  },
  {
    id: 8,
    title: "HR Generalist",
    company: "PeopleFirst",
    location: "Denver, CO",
    salaryMin: 60000,
    salaryMax: 80000,
    type: "Full-time",
    experience: "Entry",
    description: "Support recruitment.",
    postedDate: "2025-02-17",
    logo: "👥",
  },
  {
    id: 9,
    title: "Security Analyst",
    company: "SecureNet",
    location: "Washington, DC",
    salaryMin: 95000,
    salaryMax: 125000,
    type: "Full-time",
    experience: "Mid",
    description: "Monitor security threats.",
    postedDate: "2025-02-13",
    logo: "🔒",
  },
  {
    id: 10,
    title: "Sales Representative",
    company: "SalesForce",
    location: "Miami, FL",
    salaryMin: 45000,
    salaryMax: 65000,
    type: "Part-time",
    experience: "Entry",
    description: "Generate leads.",
    postedDate: "2025-02-09",
    logo: "📞",
  },
  {
    id: 11,
    title: "Technical Writer",
    company: "DocuMint",
    location: "Remote",
    salaryMin: 65000,
    salaryMax: 90000,
    type: "Remote",
    experience: "Entry",
    description: "Write documentation.",
    postedDate: "2025-02-08",
    logo: "✍️",
  },
  {
    id: 12,
    title: "QA Tester",
    company: "QualitySoft",
    location: "Portland, OR",
    salaryMin: 50000,
    salaryMax: 70000,
    type: "Full-time",
    experience: "Entry",
    description: "Test software quality.",
    postedDate: "2025-02-07",
    logo: "🐞",
  },
];

// ========== STATE ==========
let allJobs = mockJobs.map(job => ({ ...job, saved: false })); // add saved flag
let filteredJobs = [...allJobs];
let currentPage = 1;
const jobsPerPage = 6;
let savedJobIds = new Set(); // track saved job ids
let currentView = "jobs"; // 'jobs', 'saved', 'profile'

// DOM elements
const jobsView = document.getElementById("jobsView");
const savedJobsView = document.getElementById("savedJobsView");
const profileSettingsView = document.getElementById("profileSettingsView");
const jobsContainer = document.getElementById("jobsContainer");
const savedJobsContainer = document.getElementById("savedJobsContainer");
const paginationDiv = document.getElementById("pagination");
const searchInput = document.getElementById("searchInput");
const locationInput = document.getElementById("locationInput");
const companyFilter = document.getElementById("companyFilter");
const sortSelect = document.getElementById("sortSelect");
const filterCheckboxes = document.querySelectorAll(".filter-type, .filter-exp");
const salaryRadios = document.querySelectorAll(".filter-salary");
const homeLogo = document.getElementById("homeLogo");
const viewSavedLink = document.getElementById("viewSavedJobsLink");
const viewProfileLink = document.getElementById("viewProfileSettingsLink");
const logoutMock = document.getElementById("logoutMock");
const saveProfileBtn = document.getElementById("saveProfileMock");
const applyModal = document.getElementById("applyModal");
const closeModal = document.querySelector(".close-modal");
const applyForm = document.getElementById("applyForm");
const modalJobTitle = document.getElementById("modalJobTitle");
const applyName = document.getElementById("applyName");
const applyEmail = document.getElementById("applyEmail");
const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");
const profileLocation = document.getElementById("profileLocation");
const menuToggle = document.getElementById("menuToggle");
const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("overlay");

// ========== INIT ==========
document.addEventListener("DOMContentLoaded", () => {
  renderCurrentView();
  attachEventListeners();
  prefillApplyModal();
});

// ========== EVENT LISTENERS ==========
function attachEventListeners() {
  // Filters & search
  searchInput.addEventListener("input", filterAndRender);
  locationInput.addEventListener("input", filterAndRender);
  companyFilter.addEventListener("input", filterAndRender);
  filterCheckboxes.forEach(cb => cb.addEventListener("change", filterAndRender));
  salaryRadios.forEach(radio => radio.addEventListener("change", filterAndRender));
  sortSelect.addEventListener("change", filterAndRender);

  // Pagination (delegation)
  paginationDiv.addEventListener("click", e => {
    if (e.target.tagName === "BUTTON") {
      const page = parseInt(e.target.dataset.page);
      if (!isNaN(page)) {
        currentPage = page;
        renderJobsForCurrentPage();
        updatePaginationButtons();
      }
    }
  });

  // Navigation
  homeLogo.addEventListener("click", () => switchView("jobs"));
  viewSavedLink.addEventListener("click", e => {
    e.preventDefault();
    switchView("saved");
    renderSavedJobs();
  });
  viewProfileLink.addEventListener("click", e => {
    e.preventDefault();
    switchView("profile");
  });
  logoutMock.addEventListener("click", e => {
    e.preventDefault();
    switchView("jobs");
    // mock logout – just reset to jobs view
  });

  // Profile mock update
  saveProfileBtn.addEventListener("click", () => {
    alert("Profile updated (mock). Changes are not persisted.");
    prefillApplyModal(); // update apply modal with new values
  });

  // Modal
  closeModal.addEventListener("click", () => {
    applyModal.classList.remove("show");
  });
  window.addEventListener("click", e => {
    if (e.target === applyModal) {
      applyModal.classList.remove("show");
    }
  });

  applyForm.addEventListener("submit", e => {
    e.preventDefault();
    alert(`Application submitted for ${modalJobTitle.textContent}! (mock)`);
    applyModal.classList.remove("show");
    applyForm.reset();
  });

  // Hamburger menu
  menuToggle.addEventListener("click", toggleSidebar);
  overlay.addEventListener("click", closeSidebar);
  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) {
      closeSidebar();
    }
  });
}

// ========== FILTERING & RENDERING ==========
function filterAndRender() {
  if (currentView !== "jobs") return; // only filter when on jobs view
  applyFilters();
  sortJobs();
  currentPage = 1;
  renderJobsForCurrentPage();
  updatePagination();
}

function applyFilters() {
  const searchTerm = searchInput.value.toLowerCase();
  const locationTerm = locationInput.value.toLowerCase();
  const companyTerm = companyFilter.value.toLowerCase();

  // Job type checkboxes
  const selectedTypes = Array.from(document.querySelectorAll(".filter-type:checked")).map(cb => cb.value);
  // Experience checkboxes
  const selectedExp = Array.from(document.querySelectorAll(".filter-exp:checked")).map(cb => cb.value);
  // Salary radio
  let salaryRange = "all";
  document.querySelectorAll(".filter-salary:checked").forEach(radio => {
    salaryRange = radio.value;
  });

  filteredJobs = allJobs.filter(job => {
    // Search in title & description
    const matchesSearch = searchTerm === "" ||
      job.title.toLowerCase().includes(searchTerm) ||
      job.description.toLowerCase().includes(searchTerm);
    // Location
    const matchesLocation = locationTerm === "" ||
      job.location.toLowerCase().includes(locationTerm);
    // Company
    const matchesCompany = companyTerm === "" ||
      job.company.toLowerCase().includes(companyTerm);
    // Type
    const matchesType = selectedTypes.length === 0 || selectedTypes.includes(job.type);
    // Experience
    const matchesExp = selectedExp.length === 0 || selectedExp.includes(job.experience);
    // Salary
    let matchesSalary = true;
    if (salaryRange !== "all") {
      const avgSalary = (job.salaryMin + job.salaryMax) / 2;
      if (salaryRange === "0-50k") matchesSalary = avgSalary <= 50000;
      else if (salaryRange === "50k-80k") matchesSalary = avgSalary > 50000 && avgSalary <= 80000;
      else if (salaryRange === "80k-120k") matchesSalary = avgSalary > 80000 && avgSalary <= 120000;
      else if (salaryRange === "120k+") matchesSalary = avgSalary > 120000;
    }
    return matchesSearch && matchesLocation && matchesCompany && matchesType && matchesExp && matchesSalary;
  });
}

function sortJobs() {
  const sortValue = sortSelect.value;
  if (sortValue === "date-desc") {
    filteredJobs.sort((a, b) => new Date(b.postedDate) - new Date(a.postedDate));
  } else if (sortValue === "salary-asc") {
    filteredJobs.sort((a, b) => (a.salaryMin + a.salaryMax) / 2 - (b.salaryMin + b.salaryMax) / 2);
  } else if (sortValue === "salary-desc") {
    filteredJobs.sort((a, b) => (b.salaryMin + b.salaryMax) / 2 - (a.salaryMin + a.salaryMax) / 2);
  }
}

function renderJobsForCurrentPage() {
  const start = (currentPage - 1) * jobsPerPage;
  const end = start + jobsPerPage;
  const jobsToRender = filteredJobs.slice(start, end);
  jobsContainer.innerHTML = jobsToRender.map(job => createJobCard(job)).join("");
  attachJobCardEvents();
}

function createJobCard(job) {
  const savedClass = job.saved ? "saved" : "";
  const savedIcon = job.saved ? "fa-bookmark" : "fa-regular fa-bookmark";
  return `
    <div class="job-card" data-id="${job.id}">
      <div class="card-header">
        <span style="font-size: 2rem;">${job.logo}</span>
        <span class="tag">${job.type}</span>
      </div>
      <h3 class="job-title">${job.title}</h3>
      <div class="company">${job.company}</div>
      <div class="job-details">
        <span><i class="fas fa-map-marker-alt"></i> ${job.location}</span>
        <span><i class="fas fa-briefcase"></i> ${job.experience}</span>
        <span><i class="fas fa-dollar-sign"></i> $${job.salaryMin.toLocaleString()} - $${job.salaryMax.toLocaleString()}</span>
      </div>
      <div class="job-tags">
        <span class="tag"><i class="far fa-calendar"></i> ${new Date(job.postedDate).toLocaleDateString()}</span>
      </div>
      <div class="card-actions">
        <button class="btn-save ${savedClass}" data-id="${job.id}"><i class="${savedIcon}"></i> Save</button>
        <button class="btn-apply" data-id="${job.id}"><i class="fas fa-paper-plane"></i> Apply</button>
      </div>
    </div>
  `;
}

function attachJobCardEvents() {
  // Save buttons
  document.querySelectorAll(".btn-save").forEach(btn => {
    btn.addEventListener("click", e => {
      e.stopPropagation();
      const jobId = parseInt(btn.dataset.id);
      toggleSaveJob(jobId);
    });
  });

  // Apply buttons
  document.querySelectorAll(".btn-apply").forEach(btn => {
    btn.addEventListener("click", e => {
      e.stopPropagation();
      const jobId = parseInt(btn.dataset.id);
      const job = allJobs.find(j => j.id === jobId);
      openApplyModal(job);
    });
  });
}

// ========== SAVED JOBS ==========
function toggleSaveJob(jobId) {
  const job = allJobs.find(j => j.id === jobId);
  if (job) {
    job.saved = !job.saved;
    if (job.saved) {
      savedJobIds.add(jobId);
    } else {
      savedJobIds.delete(jobId);
    }
    // Update UI based on current view
    if (currentView === "jobs") {
      // Re-render current page to update save button state
      renderJobsForCurrentPage();
    } else if (currentView === "saved") {
      renderSavedJobs();
    }
  }
}

function renderSavedJobs() {
  const savedJobs = allJobs.filter(job => job.saved);
  if (savedJobs.length === 0) {
    savedJobsContainer.innerHTML = "";
    document.getElementById("emptySavedMsg").style.display = "block";
  } else {
    document.getElementById("emptySavedMsg").style.display = "none";
    savedJobsContainer.innerHTML = savedJobs.map(job => createJobCard(job)).join("");
    attachJobCardEvents(); // attach events for saved view buttons
  }
}

// ========== PAGINATION ==========
function updatePagination() {
  const totalPages = Math.ceil(filteredJobs.length / jobsPerPage);
  let paginationHtml = "";
  if (totalPages > 1) {
    paginationHtml += `<button ${currentPage === 1 ? "disabled" : ""} data-page="${currentPage - 1}"><i class="fas fa-chevron-left"></i></button>`;
    for (let i = 1; i <= totalPages; i++) {
      paginationHtml += `<button class="${i === currentPage ? "active" : ""}" data-page="${i}">${i}</button>`;
    }
    paginationHtml += `<button ${currentPage === totalPages ? "disabled" : ""} data-page="${currentPage + 1}"><i class="fas fa-chevron-right"></i></button>`;
  }
  paginationDiv.innerHTML = paginationHtml;
}

function updatePaginationButtons() {
  const buttons = paginationDiv.querySelectorAll("button");
  buttons.forEach(btn => {
    const page = parseInt(btn.dataset.page);
    if (btn.dataset.page) {
      if (page === currentPage) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
      if (page < 1 || page > Math.ceil(filteredJobs.length / jobsPerPage)) {
        btn.disabled = true;
      } else {
        btn.disabled = false;
      }
    }
  });
}

// ========== VIEW SWITCHING ==========
function switchView(view) {
  currentView = view;
  jobsView.classList.add("hidden");
  savedJobsView.classList.add("hidden");
  profileSettingsView.classList.add("hidden");

  if (view === "jobs") {
    jobsView.classList.remove("hidden");
    filterAndRender(); // reapply filters and render
  } else if (view === "saved") {
    savedJobsView.classList.remove("hidden");
    renderSavedJobs();
  } else if (view === "profile") {
    profileSettingsView.classList.remove("hidden");
  }

  // Close sidebar on mobile after navigation
  if (window.innerWidth <= 768) {
    closeSidebar();
  }
}

// ========== MODAL ==========
function openApplyModal(job) {
  modalJobTitle.textContent = job.title;
  // Pre-fill from profile
  applyName.value = profileName.value;
  applyEmail.value = profileEmail.value;
  applyModal.classList.add("show");
}

function prefillApplyModal() {
  // called when profile updates
  // (already reading from inputs when opening)
}

// ========== HAMBURGER SIDEBAR ==========
function toggleSidebar() {
  sidebar.classList.toggle("show-sidebar");
  overlay.classList.toggle("show");
  document.body.style.overflow = sidebar.classList.contains("show-sidebar") ? "hidden" : "";
}

function closeSidebar() {
  sidebar.classList.remove("show-sidebar");
  overlay.classList.remove("show");
  document.body.style.overflow = "";
}

// ========== HELPER FOR RENDER ==========
function renderCurrentView() {
  switchView("jobs");
}