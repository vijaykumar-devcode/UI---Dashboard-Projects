// ===== DATA MODEL =====
let expenses = [];
let categories = ["Food", "Transport", "Entertainment", "Bills", "Shopping", "Other"];

// Load from localStorage or initialize with sample data
function loadExpenses() {
  const stored = localStorage.getItem("fintrack_expenses");
  if (stored) {
    expenses = JSON.parse(stored);
  } else {
    // Sample expenses
    expenses = [
      { id: 1, description: "Lunch", amount: 15.50, category: "Food", date: "2025-02-18" },
      { id: 2, description: "Uber", amount: 22.00, category: "Transport", date: "2025-02-17" },
      { id: 3, description: "Movie", amount: 12.00, category: "Entertainment", date: "2025-02-16" },
      { id: 4, description: "Electricity", amount: 85.00, category: "Bills", date: "2025-02-15" },
      { id: 5, description: "Groceries", amount: 56.75, category: "Shopping", date: "2025-02-14" },
    ];
  }
  saveExpenses();
}

function saveExpenses() {
  localStorage.setItem("fintrack_expenses", JSON.stringify(expenses));
}

// Helper to generate new ID
function nextId() {
  return expenses.length ? Math.max(...expenses.map(e => e.id)) + 1 : 1;
}

// ===== STATE =====
let currentView = "dashboard"; // dashboard, add, categories, analytics, reports, settings
let isDarkMode = localStorage.getItem("fintrack_theme") === "dark";

// ===== DOM ELEMENTS =====
const contentDiv = document.getElementById("content");
const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("overlay");
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const pageTitle = document.getElementById("pageTitle");
const navItems = document.querySelectorAll(".nav-item");
const headerLinks = document.querySelectorAll(".header-link");
const logoutBtn = document.getElementById("logoutBtn");
const profileLink = document.getElementById("profileLink");
const toastDiv = document.getElementById("toast");

// ===== INIT =====
document.addEventListener("DOMContentLoaded", () => {
  loadExpenses();
  applyTheme();
  renderView(currentView);
  attachEventListeners();
});

function attachEventListeners() {
  // Sidebar navigation
  navItems.forEach(item => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      const view = item.dataset.view;
      switchView(view);
    });
  });

  // Header navigation
  headerLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const view = link.dataset.view;
      switchView(view);
    });
  });

  // Mobile menu
  mobileMenuBtn.addEventListener("click", toggleSidebar);
  overlay.addEventListener("click", closeSidebar);

  // Logout mock
  logoutBtn.addEventListener("click", (e) => {
    e.preventDefault();
    showToast("Logged out (mock)", "info");
    // In a real app, redirect or clear session
  });

  // Profile mock
  profileLink.addEventListener("click", (e) => {
    e.preventDefault();
    showToast("Profile page - mock", "info");
  });

  // Window resize: close sidebar on desktop
  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) {
      closeSidebar();
    }
  });
}

// ===== VIEW SWITCHING =====
function switchView(view) {
  currentView = view;

  // Update active classes in sidebar
  navItems.forEach(item => {
    if (item.dataset.view === view) {
      item.classList.add("active");
    } else {
      item.classList.remove("active");
    }
  });

  // Update active classes in header (if applicable)
  headerLinks.forEach(link => {
    if (link.dataset.view === view) {
      link.classList.add("active");
    } else {
      link.classList.remove("active");
    }
  });

  // Set page title
  const titles = {
    dashboard: "Dashboard",
    add: "Add Expense",
    categories: "Categories",
    analytics: "Analytics",
    reports: "Reports",
    settings: "Settings",
  };
  pageTitle.textContent = titles[view] || "Dashboard";

  // Render the view
  renderView(view);

  // Close sidebar on mobile after navigation
  if (window.innerWidth <= 768) {
    closeSidebar();
  }
}

function renderView(view) {
  switch (view) {
    case "dashboard":
      renderDashboard();
      break;
    case "add":
      renderAddExpense();
      break;
    case "categories":
      renderCategories();
      break;
    case "analytics":
      renderAnalytics();
      break;
    case "reports":
      renderReports();
      break;
    case "settings":
      renderSettings();
      break;
    default:
      renderDashboard();
  }
}

// ===== DASHBOARD VIEW =====
function renderDashboard() {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0).toFixed(2);
  const avg = expenses.length ? (total / expenses.length).toFixed(2) : "0.00";
  const categoriesCount = new Set(expenses.map(e => e.category)).size;
  const recent = [...expenses].sort((a,b) => new Date(b.date) - new Date(a.date)).slice(0,5);

  let html = `
    <div class="dashboard-stats">
      <div class="stat-card">
        <h3>Total Expenses</h3>
        <div class="stat-number">$${total}</div>
      </div>
      <div class="stat-card">
        <h3>Average Expense</h3>
        <div class="stat-number">$${avg}</div>
      </div>
      <div class="stat-card">
        <h3>Categories Used</h3>
        <div class="stat-number">${categoriesCount}</div>
      </div>
      <div class="stat-card">
        <h3>Total Items</h3>
        <div class="stat-number">${expenses.length}</div>
      </div>
    </div>
    <div class="recent-expenses">
      <h2>Recent Expenses</h2>
  `;

  if (recent.length === 0) {
    html += `<p>No expenses yet. <a href="#" data-view="add" class="nav-item-link">Add one</a>.</p>`;
  } else {
    recent.forEach(exp => {
      html += `
        <div class="expense-item" data-id="${exp.id}">
          <div class="expense-info">
            <span class="expense-desc">${exp.description}</span>
            <span class="expense-category">${exp.category} · ${exp.date}</span>
          </div>
          <div class="expense-amount">$${exp.amount.toFixed(2)}</div>
          <div class="expense-actions">
            <button class="delete-expense" data-id="${exp.id}">🗑️</button>
          </div>
        </div>
      `;
    });
  }
  html += `</div>`;

  contentDiv.innerHTML = html;

  // Attach delete handlers
  document.querySelectorAll(".delete-expense").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = parseInt(btn.dataset.id);
      deleteExpense(id);
    });
  });

  // Attach "Add one" link if present
  document.querySelectorAll("[data-view='add']").forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      switchView("add");
    });
  });
}

// ===== ADD EXPENSE VIEW =====
function renderAddExpense() {
  const today = new Date().toISOString().split('T')[0];
  const categoryOptions = categories.map(cat => `<option value="${cat}">${cat}</option>`).join('');

  const html = `
    <div class="form-container">
      <h2>Add New Expense</h2>
      <form id="addExpenseForm">
        <div class="form-group">
          <label for="description">Description</label>
          <input type="text" id="description" class="form-control" required>
        </div>
        <div class="form-group">
          <label for="amount">Amount ($)</label>
          <input type="number" step="0.01" min="0.01" id="amount" class="form-control" required>
        </div>
        <div class="form-group">
          <label for="category">Category</label>
          <select id="category" class="form-control" required>
            ${categoryOptions}
          </select>
        </div>
        <div class="form-group">
          <label for="date">Date</label>
          <input type="date" id="date" class="form-control" value="${today}" required>
        </div>
        <button type="submit" class="btn">Add Expense</button>
      </form>
    </div>
  `;

  contentDiv.innerHTML = html;

  document.getElementById("addExpenseForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const description = document.getElementById("description").value.trim();
    const amount = parseFloat(document.getElementById("amount").value);
    const category = document.getElementById("category").value;
    const date = document.getElementById("date").value;

    if (!description || isNaN(amount) || amount <= 0) {
      showToast("Please fill all fields correctly", "error");
      return;
    }

    const newExpense = {
      id: nextId(),
      description,
      amount,
      category,
      date,
    };
    expenses.push(newExpense);
    saveExpenses();
    showToast("Expense added successfully!");
    switchView("dashboard");
  });
}

// ===== CATEGORIES VIEW =====
function renderCategories() {
  // Calculate totals per category
  const totals = {};
  categories.forEach(cat => totals[cat] = 0);
  expenses.forEach(exp => {
    if (totals.hasOwnProperty(exp.category)) {
      totals[exp.category] += exp.amount;
    } else {
      // If category not in list (should not happen), add it
      categories.push(exp.category);
      totals[exp.category] = exp.amount;
    }
  });

  let html = `
    <div class="categories-list">
      <h2>Categories & Spending</h2>
  `;

  for (let cat of categories) {
    html += `
      <div class="category-item">
        <span class="category-name">${cat}</span>
        <span class="category-total">$${totals[cat] ? totals[cat].toFixed(2) : "0.00"}</span>
      </div>
    `;
  }

  html += `</div>`;
  contentDiv.innerHTML = html;
}

// ===== ANALYTICS VIEW =====
function renderAnalytics() {
  // Calculate totals per category
  const totals = {};
  let max = 0;
  expenses.forEach(exp => {
    totals[exp.category] = (totals[exp.category] || 0) + exp.amount;
    if (totals[exp.category] > max) max = totals[exp.category];
  });

  const sortedCats = Object.keys(totals).sort((a,b) => totals[b] - totals[a]);

  let html = `
    <div class="chart-container">
      <h2>Spending by Category</h2>
  `;

  if (sortedCats.length === 0) {
    html += `<p>No data yet. Add some expenses.</p>`;
  } else {
    sortedCats.forEach(cat => {
      const amount = totals[cat];
      const percent = max ? (amount / max * 100) : 0;
      html += `
        <div class="chart-bar">
          <span class="chart-label">${cat}</span>
          <div class="chart-bar-fill" style="width: ${percent}%;"></div>
          <span class="chart-value">$${amount.toFixed(2)}</span>
        </div>
      `;
    });
  }

  html += `</div>`;
  contentDiv.innerHTML = html;
}

// ===== REPORTS VIEW =====
function renderReports() {
  // Default: show last 30 days
  const today = new Date();
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(today.getDate() - 30);
  const defaultStart = thirtyDaysAgo.toISOString().split('T')[0];
  const defaultEnd = today.toISOString().split('T')[0];

  const html = `
    <div class="reports-filters">
      <div class="form-group">
        <label for="startDate">From</label>
        <input type="date" id="startDate" class="form-control" value="${defaultStart}">
      </div>
      <div class="form-group">
        <label for="endDate">To</label>
        <input type="date" id="endDate" class="form-control" value="${defaultEnd}">
      </div>
      <button class="btn" id="filterReports">Filter</button>
    </div>
    <div class="reports-list" id="reportsList">
      <!-- populated by JS -->
    </div>
  `;

  contentDiv.innerHTML = html;

  document.getElementById("filterReports").addEventListener("click", () => {
    const start = document.getElementById("startDate").value;
    const end = document.getElementById("endDate").value;
    if (!start || !end) {
      showToast("Please select both dates", "error");
      return;
    }
    renderFilteredReports(start, end);
  });

  // Initial render with default dates
  renderFilteredReports(defaultStart, defaultEnd);
}

function renderFilteredReports(start, end) {
  const startDate = new Date(start);
  const endDate = new Date(end);
  endDate.setHours(23,59,59,999); // include end day

  const filtered = expenses.filter(exp => {
    const expDate = new Date(exp.date);
    return expDate >= startDate && expDate <= endDate;
  }).sort((a,b) => new Date(b.date) - new Date(a.date));

  const total = filtered.reduce((sum, e) => sum + e.amount, 0).toFixed(2);

  let html = `<h3>Expenses from ${start} to ${end}</h3>`;
  html += `<p><strong>Total: $${total}</strong> (${filtered.length} items)</p>`;

  if (filtered.length === 0) {
    html += `<p>No expenses in this period.</p>`;
  } else {
    filtered.forEach(exp => {
      html += `
        <div class="expense-item">
          <div class="expense-info">
            <span class="expense-desc">${exp.description}</span>
            <span class="expense-category">${exp.category} · ${exp.date}</span>
          </div>
          <div class="expense-amount">$${exp.amount.toFixed(2)}</div>
        </div>
      `;
    });
  }

  document.getElementById("reportsList").innerHTML = html;
}

// ===== SETTINGS VIEW =====
function renderSettings() {
  const html = `
    <div class="settings-card">
      <h2>Settings</h2>
      <div class="setting-item">
        <span>Dark Mode</span>
        <label class="switch">
          <input type="checkbox" id="darkModeToggle" ${isDarkMode ? "checked" : ""}>
          <span class="slider"></span>
        </label>
      </div>
      <div class="setting-item">
        <span>Currency</span>
        <select id="currencySelect" class="form-control" style="width: auto;">
          <option value="USD">USD ($)</option>
          <option value="EUR">EUR (€)</option>
          <option value="GBP">GBP (£)</option>
        </select>
      </div>
      <p style="margin-top: 1rem; color: var(--text-secondary);">*Changes are saved locally</p>
    </div>
  `;

  contentDiv.innerHTML = html;

  document.getElementById("darkModeToggle").addEventListener("change", (e) => {
    isDarkMode = e.target.checked;
    localStorage.setItem("fintrack_theme", isDarkMode ? "dark" : "light");
    applyTheme();
    showToast(`Dark mode ${isDarkMode ? "enabled" : "disabled"}`);
  });

  document.getElementById("currencySelect").addEventListener("change", (e) => {
    localStorage.setItem("fintrack_currency", e.target.value);
    showToast(`Currency set to ${e.target.value}`);
  });
}

function applyTheme() {
  if (isDarkMode) {
    document.body.classList.add("dark-mode");
    document.body.classList.remove("light-mode");
  } else {
    document.body.classList.add("light-mode");
    document.body.classList.remove("dark-mode");
  }
}

// ===== DELETE EXPENSE =====
function deleteExpense(id) {
  expenses = expenses.filter(e => e.id !== id);
  saveExpenses();
  showToast("Expense deleted");
  renderView(currentView); // re-render current view
}

// ===== TOAST =====
function showToast(message, type = "success") {
  toastDiv.textContent = message;
  toastDiv.className = `toast show ${type === "error" ? "error" : ""}`;
  setTimeout(() => {
    toastDiv.classList.remove("show");
  }, 3000);
}

// ===== SIDEBAR TOGGLE (mobile) =====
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