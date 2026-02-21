// script.js
(function() {
    'use strict';

    // ---------- STATE & INITIAL DATA ----------
    let state = {
        currentPage: 'dashboard',
        users: [],
        filteredUsers: [],
        searchTerm: '',
        currentPageNum: 1,
        pageSize: 5,
        darkMode: false,
        profile: { name: 'John Doe', email: 'john@example.com' },
        sidebarCollapsed: false
    };

    // LocalStorage keys
    const STORAGE_KEYS = {
        USERS: 'adminpro_users',
        DARK_MODE: 'adminpro_darkMode',
        PROFILE: 'adminpro_profile'
    };

    // Default users
    const DEFAULT_USERS = [
        { id: '1', name: 'Alice Johnson', email: 'alice@company.com', role: 'Admin' },
        { id: '2', name: 'Bob Smith', email: 'bob@company.com', role: 'Editor' },
        { id: '3', name: 'Carol White', email: 'carol@company.com', role: 'Viewer' },
        { id: '4', name: 'David Brown', email: 'david@company.com', role: 'Editor' },
        { id: '5', name: 'Eva Green', email: 'eva@company.com', role: 'Admin' },
        { id: '6', name: 'Frank Moore', email: 'frank@company.com', role: 'Viewer' }
    ];

    // ---------- INITIALIZE FROM STORAGE ----------
    function loadState() {
        // Users
        const storedUsers = localStorage.getItem(STORAGE_KEYS.USERS);
        if (storedUsers) {
            state.users = JSON.parse(storedUsers);
        } else {
            state.users = [...DEFAULT_USERS];
        }
        applySearchAndFilter();

        // Dark mode
        const storedDark = localStorage.getItem(STORAGE_KEYS.DARK_MODE);
        if (storedDark !== null) {
            state.darkMode = storedDark === 'true';
        } else {
            state.darkMode = false; // default light
        }
        document.body.className = state.darkMode ? 'dark-mode' : 'light-mode';

        // Profile
        const storedProfile = localStorage.getItem(STORAGE_KEYS.PROFILE);
        if (storedProfile) {
            state.profile = JSON.parse(storedProfile);
        } else {
            state.profile = { name: 'John Doe', email: 'john@example.com' };
        }
        document.querySelector('.user-name').textContent = state.profile.name.split(' ')[0] || 'User';
    }

    // Save users to localStorage
    function persistUsers() {
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(state.users));
    }

    // ---------- SEARCH & PAGINATION HELPERS ----------
    function applySearchAndFilter() {
        const term = state.searchTerm.toLowerCase();
        state.filteredUsers = state.users.filter(u => 
            u.name.toLowerCase().includes(term) || 
            u.email.toLowerCase().includes(term) || 
            u.role.toLowerCase().includes(term)
        );
        state.currentPageNum = 1; // reset to first page on search
    }

    function getPaginatedUsers() {
        const start = (state.currentPageNum - 1) * state.pageSize;
        return state.filteredUsers.slice(start, start + state.pageSize);
    }

    function totalPages() {
        return Math.ceil(state.filteredUsers.length / state.pageSize);
    }

    // ---------- RENDER PAGE BASED ON CURRENT PAGE ----------
    function renderContent() {
        const contentDiv = document.getElementById('content');
        if (state.currentPage === 'dashboard') {
            contentDiv.innerHTML = renderDashboard();
            initCharts();
        } else if (state.currentPage === 'users') {
            contentDiv.innerHTML = renderUsersPage();
            attachUsersEventListeners();
        } else if (state.currentPage === 'orders') {
            contentDiv.innerHTML = '<h1>Orders</h1><p>Manage orders (demo placeholder).</p>';
        } else if (state.currentPage === 'products') {
            contentDiv.innerHTML = '<h1>Products</h1><p>Product catalog (demo).</p>';
        } else if (state.currentPage === 'reports') {
            contentDiv.innerHTML = '<h1>Reports</h1><p>Analytics reports (demo).</p>';
        } else if (state.currentPage === 'settings') {
            contentDiv.innerHTML = renderSettings();
            attachSettingsListeners();
        } else if (state.currentPage === 'profile') {
            // Profile is same as settings? We'll reuse settings
            state.currentPage = 'settings';
            renderContent();
        }
        // Highlight active sidebar
        document.querySelectorAll('.sidebar-nav li').forEach(li => {
            li.classList.toggle('active', li.dataset.page === state.currentPage);
        });
    }

    // ---------- DASHBOARD HTML + CHARTS ----------
    function renderDashboard() {
        return `
            <div class="stats-grid">
                <div class="stat-card"><div class="stat-title">Total Users</div><div class="stat-value">${state.users.length}</div><div class="stat-change">+12%</div></div>
                <div class="stat-card"><div class="stat-title">Orders</div><div class="stat-value">156</div><div class="stat-change">+8%</div></div>
                <div class="stat-card"><div class="stat-title">Revenue</div><div class="stat-value">$45.2K</div><div class="stat-change">+18%</div></div>
                <div class="stat-card"><div class="stat-title">Products</div><div class="stat-value">32</div><div class="stat-change">+5%</div></div>
            </div>
            <div class="charts-row">
                <div class="chart-card"><canvas id="barChart" width="400" height="200"></canvas></div>
                <div class="chart-card"><canvas id="lineChart" width="400" height="200"></canvas></div>
            </div>
            <div class="table-container">
                <h3>Recent Activity</h3>
                <table>
                    <thead><tr><th>User</th><th>Action</th><th>Time</th></tr></thead>
                    <tbody>
                        <tr><td>Alice</td><td>Created invoice</td><td>2 min ago</td></tr>
                        <tr><td>Bob</td><td>Updated product</td><td>15 min ago</td></tr>
                        <tr><td>Carol</td><td>Deleted order</td><td>1 hour ago</td></tr>
                        <tr><td>David</td><td>Logged in</td><td>3 hours ago</td></tr>
                    </tbody>
                </table>
            </div>
        `;
    }

    function initCharts() {
        // Simple bar chart using canvas
        const barCtx = document.getElementById('barChart')?.getContext('2d');
        if (barCtx) {
            const data = [30, 45, 60, 35, 50, 70];
            const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
            const width = barCtx.canvas.width;
            const height = barCtx.canvas.height;
            barCtx.clearRect(0, 0, width, height);
            const barWidth = 40;
            const startX = 40;
            const max = Math.max(...data);
            for (let i = 0; i < data.length; i++) {
                const barHeight = (data[i] / max) * 150;
                const x = startX + i * 60;
                const y = height - 40 - barHeight;
                barCtx.fillStyle = '#3b82f6';
                barCtx.fillRect(x, y, barWidth, barHeight);
                barCtx.fillStyle = '#64748b';
                barCtx.font = '10px sans-serif';
                barCtx.fillText(labels[i], x, height - 20);
            }
        }

        // Line chart
        const lineCtx = document.getElementById('lineChart')?.getContext('2d');
        if (lineCtx) {
            const points = [20, 45, 30, 60, 55, 80];
            lineCtx.clearRect(0, 0, lineCtx.canvas.width, lineCtx.canvas.height);
            lineCtx.beginPath();
            lineCtx.strokeStyle = '#10b981';
            lineCtx.lineWidth = 2;
            const xStep = 50;
            let startX = 40;
            const baseY = 150;
            for (let i = 0; i < points.length; i++) {
                const x = startX + i * xStep;
                const y = baseY - points[i] * 1.2;
                if (i === 0) lineCtx.moveTo(x, y);
                else lineCtx.lineTo(x, y);
            }
            lineCtx.stroke();
        }
    }

    // ---------- USERS PAGE ----------
    function renderUsersPage() {
        const paginated = getPaginatedUsers();
        const pages = totalPages();
        let rows = '';
        paginated.forEach(u => {
            rows += `<tr>
                <td>${u.name}</td><td>${u.email}</td><td>${u.role}</td>
                <td>
                    <button class="btn-icon edit-user" data-id="${u.id}">✏️</button>
                    <button class="btn-icon delete-user" data-id="${u.id}">🗑️</button>
                </td>
            </tr>`;
        });

        let paginationBtns = '';
        for (let i = 1; i <= pages; i++) {
            paginationBtns += `<button class="page-btn ${i === state.currentPageNum ? 'active' : ''}" data-page="${i}">${i}</button>`;
        }

        return `
            <div class="table-container">
                <div style="display:flex; justify-content:space-between; margin-bottom:1rem;">
                    <h2>Users</h2>
                    <button class="btn-primary" id="addUserBtn">➕ Add User</button>
                </div>
                <div style="margin-bottom:1rem;">
                    <input type="text" id="searchUsers" placeholder="Search users..." value="${state.searchTerm}">
                </div>
                <table>
                    <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Actions</th></tr></thead>
                    <tbody>${rows || '<tr><td colspan="4">No users found</td></tr>'}</tbody>
                </table>
                <div class="pagination">${paginationBtns}</div>
            </div>
        `;
    }

    function attachUsersEventListeners() {
        const searchInput = document.getElementById('searchUsers');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                state.searchTerm = e.target.value;
                applySearchAndFilter();
                renderContent(); // re-render users
            });
        }

        document.querySelectorAll('.page-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                state.currentPageNum = parseInt(e.target.dataset.page);
                renderContent();
            });
        });

        // Edit/delete buttons (delegation via content click)
        document.getElementById('content').addEventListener('click', (e) => {
            const target = e.target;
            if (target.classList.contains('edit-user')) {
                const id = target.dataset.id;
                const user = state.users.find(u => u.id === id);
                if (user) openUserModal(user);
            } else if (target.classList.contains('delete-user')) {
                const id = target.dataset.id;
                document.getElementById('deleteModal').style.display = 'flex';
                document.getElementById('confirmDelete').onclick = () => {
                    state.users = state.users.filter(u => u.id !== id);
                    persistUsers();
                    applySearchAndFilter();
                    renderContent();
                    document.getElementById('deleteModal').style.display = 'none';
                };
            }
        });

        document.getElementById('addUserBtn')?.addEventListener('click', () => openUserModal(null));
    }

    // ---------- MODAL LOGIC ----------
    function openUserModal(user = null) {
        const modal = document.getElementById('userModal');
        document.getElementById('modalTitle').textContent = user ? 'Edit User' : 'Add User';
        document.getElementById('userId').value = user ? user.id : '';
        document.getElementById('userName').value = user ? user.name : '';
        document.getElementById('userEmail').value = user ? user.email : '';
        document.getElementById('userRole').value = user ? user.role : 'Admin';
        modal.style.display = 'flex';
    }

    function closeModals() {
        document.getElementById('userModal').style.display = 'none';
        document.getElementById('deleteModal').style.display = 'none';
    }

    // ---------- SETTINGS PAGE ----------
    function renderSettings() {
        return `
            <div class="settings-card">
                <h2>Settings</h2>
                <div class="theme-toggle">
                    <label>Dark Mode</label>
                    <input type="checkbox" id="darkModeToggle" ${state.darkMode ? 'checked' : ''}>
                </div>
                <h3>Profile Information</h3>
                <form id="profileForm">
                    <div class="form-group"><label>Name</label><input type="text" id="profileName" value="${state.profile.name}"></div>
                    <div class="form-group"><label>Email</label><input type="email" id="profileEmail" value="${state.profile.email}"></div>
                    <button type="submit" class="btn-primary">Update Profile</button>
                </form>
            </div>
        `;
    }

    function attachSettingsListeners() {
        const toggle = document.getElementById('darkModeToggle');
        if (toggle) {
            toggle.checked = state.darkMode;
            toggle.addEventListener('change', (e) => {
                state.darkMode = e.target.checked;
                document.body.className = state.darkMode ? 'dark-mode' : 'light-mode';
                localStorage.setItem(STORAGE_KEYS.DARK_MODE, state.darkMode);
            });
        }

        document.getElementById('profileForm')?.addEventListener('submit', (e) => {
            e.preventDefault();
            state.profile = {
                name: document.getElementById('profileName').value,
                email: document.getElementById('profileEmail').value
            };
            localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(state.profile));
            document.querySelector('.user-name').textContent = state.profile.name.split(' ')[0] || 'User';
            alert('Profile updated');
        });
    }

    // ---------- SIDEBAR & NAVIGATION ----------
    function initSidebar() {
        document.querySelectorAll('.sidebar-nav li').forEach(li => {
            li.addEventListener('click', (e) => {
                e.preventDefault();
                const page = li.dataset.page;
                if (page) {
                    state.currentPage = page;
                    renderContent();
                }
                // on mobile close sidebar
                if (window.innerWidth <= 768) {
                    document.getElementById('sidebar').classList.remove('mobile-open');
                }
            });
        });

        // Collapse
        document.getElementById('collapseBtn').addEventListener('click', () => {
            document.getElementById('sidebar').classList.toggle('collapsed');
        });

        // Mobile menu
        document.getElementById('mobileMenuBtn').addEventListener('click', () => {
            document.getElementById('sidebar').classList.toggle('mobile-open');
        });

        // User dropdown
        const userDropdown = document.getElementById('userDropdown');
        userDropdown.addEventListener('click', (e) => {
            e.stopPropagation();
            userDropdown.classList.toggle('active');
        });
        document.addEventListener('click', () => userDropdown.classList.remove('active'));

        // Logout
        document.getElementById('logoutBtn').addEventListener('click', (e) => {
            e.preventDefault();
            alert('Logged out (demo)');
        });

        // Notifications
        document.getElementById('notifications').addEventListener('click', () => {
            alert('🔔 No new notifications');
        });

        // Global search
        document.getElementById('globalSearch').addEventListener('input', (e) => {
            if (state.currentPage === 'users') {
                state.searchTerm = e.target.value;
                applySearchAndFilter();
                renderContent();
            } else {
                // just demo
            }
        });
    }

    // ---------- MODAL CLOSE ----------
    function initModals() {
        document.querySelectorAll('.close-modal, #cancelDelete').forEach(el => {
            el.addEventListener('click', closeModals);
        });
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) closeModals();
        });

        // User form submit
        document.getElementById('userForm').addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('userId').value;
            const userData = {
                id: id || Date.now().toString(),
                name: document.getElementById('userName').value,
                email: document.getElementById('userEmail').value,
                role: document.getElementById('userRole').value
            };
            if (id) {
                const index = state.users.findIndex(u => u.id === id);
                if (index !== -1) state.users[index] = userData;
            } else {
                state.users.push(userData);
            }
            persistUsers();
            applySearchAndFilter();
            renderContent();
            closeModals();
        });
    }

    // ---------- BOOTSTRAP ----------
    document.addEventListener('DOMContentLoaded', () => {
        loadState();
        renderContent();
        initSidebar();
        initModals();
    });

})();