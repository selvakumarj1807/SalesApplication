
const pages = ['dashboard', 'add-salesperson', 'manage-salesperson', 'add-product', 'manage-product', 'orders', 'callbacks', 'profile', 'edit-profile'];
const titles = { dashboard: 'Dashboard', 'add-salesperson': 'Add Sales Person', 'manage-salesperson': 'Manage Sales Persons', 'add-product': 'Add Product', 'manage-product': 'Manage Products', orders: 'Orders', callbacks: 'Callbacks', profile: 'Admin Profile', 'edit-profile': 'Edit Profile' };

function navigate(pg) {
    window.location.href = 'admin-' + pg + '.html';
}

function doLogin() {
    window.location.href = 'admin-dashboard.html';
}
function doLogout() {
    window.location.href = 'admin-login.html';
}

// On page load, fix active state and title
document.addEventListener('DOMContentLoaded', () => {
    const p = window.location.pathname;
    let pg = 'dashboard';
    const match = p.match(/admin-([^.]+)\.html/);
    if (match) {
        pg = match[1];
    }
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(n => {
        if (n.getAttribute('onclick') && n.getAttribute('onclick').includes("'" + pg + "'")) n.classList.add('active');
    });
    const headerTitle = document.getElementById('header-title');
    if (headerTitle && titles[pg]) {
        headerTitle.textContent = titles[pg];
    }
});

let sidebarOpen = false;
function toggleSidebar() { sidebarOpen = !sidebarOpen; document.getElementById('sidebar').classList.toggle('open', sidebarOpen); document.getElementById('sidebar-overlay').classList.toggle('show', sidebarOpen); }
function closeSidebar() { sidebarOpen = false; document.getElementById('sidebar').classList.remove('open'); document.getElementById('sidebar-overlay').classList.remove('show'); }

let toastTimer;
function showToast(msg, type = 'success') {
    const t = document.getElementById('toast');
    const icon = t.querySelector('i');
    document.getElementById('toast-msg').textContent = msg;
    t.className = 'toast show ' + type;
    icon.className = type === 'success' ? 'fas fa-circle-check' : 'fas fa-circle-xmark';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
}

// Add salesperson
function addSalesperson() {
    const fn = document.getElementById('sp-fname').value;
    const ln = document.getElementById('sp-lname').value;
    const em = document.getElementById('sp-email').value;
    const region = document.getElementById('sp-region').value;
    if (!fn || !ln || !em || region === '-- Select Region --') { showToast('Please fill all required fields', 'error'); return; }
    const initials = (fn[0] + ln[0]).toUpperCase();
    const colors = ['linear-gradient(135deg,var(--accent),var(--purple))', 'linear-gradient(135deg,var(--blue),var(--green))', 'linear-gradient(135deg,var(--purple),#e879f9)', 'linear-gradient(135deg,var(--green),var(--blue))'];
    const bg = colors[Math.floor(Math.random() * colors.length)];
    const row = document.createElement('tr');
    row.dataset.status = 'active';
    row.innerHTML = `<td><div class="td-name"><div class="avatar" style="width:32px;height:32px;font-size:12px;background:${bg}">${initials}</div><div><div style="font-weight:600">${fn} ${ln}</div><div style="font-size:11px;color:var(--text3)">${em}</div></div></div></td><td>${region}</td><td>$0</td><td><span style="color:var(--yellow);font-weight:700">⭐ 0</span></td><td><span class="badge active"><span class="badge-dot"></span>Active</span></td><td><div style="display:flex;gap:6px"><button class="btn btn-outline btn-sm" onclick="viewSP(this)"><i class="fas fa-eye"></i></button><button class="btn btn-outline btn-sm" onclick="editSP(this)"><i class="fas fa-pen"></i></button><button class="btn btn-danger btn-sm" onclick="deleteSP(this)"><i class="fas fa-trash"></i></button></div></td>`;
    document.getElementById('sp-table').prepend(row);
    const cnt = parseInt(document.getElementById('sp-count').textContent) + 1;
    document.getElementById('sp-count').textContent = cnt;
    resetAddSP();
    showToast(fn + ' ' + ln + ' added successfully!', 'success');
    setTimeout(() => navigate('manage-salesperson'), 800);
}

function resetAddSP() { ['sp-fname', 'sp-lname', 'sp-email', 'sp-phone', 'sp-pass', 'sp-pass2', 'sp-notes'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; }); document.getElementById('sp-region').selectedIndex = 0; document.getElementById('sp-comm').value = ''; }

function filterSP(q) {
    const status = document.getElementById('sp-status-filter').value;
    let visible = 0;
    document.querySelectorAll('#sp-table tr').forEach(row => {
        const name = row.querySelector('div[style*="font-weight:600"]')?.textContent?.toLowerCase() || '';
        const rowStatus = row.dataset.status || '';
        const matchQ = name.includes(q.toLowerCase());
        const matchS = !status || rowStatus === status;
        const show = matchQ && matchS;
        row.style.display = show ? '' : 'none';
        if (show) visible++;
    });
    document.getElementById('sp-showing').textContent = 'Showing ' + visible + ' results';
}

function viewSP(btn) {
    const row = btn.closest('tr');
    const name = row.querySelector('div[style*="font-weight:600"]').textContent;
    const email = row.querySelector('div[style*="font-size:11px"]').textContent;
    const region = row.cells[1].textContent;
    const sales = row.cells[2].textContent;
    const pts = row.querySelector('.lb-points')?.textContent || row.cells[3].textContent;
    const status = row.querySelector('.badge').textContent.trim();
    document.getElementById('sp-modal-title').textContent = name;
    document.getElementById('sp-modal-body').innerHTML = `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">
        <div><p style="font-size:12px;color:var(--text3);margin-bottom:4px">EMAIL</p><p style="font-size:14px;font-weight:600">${email}</p></div>
        <div><p style="font-size:12px;color:var(--text3);margin-bottom:4px">REGION</p><p style="font-size:14px;font-weight:600">${region}</p></div>
        <div><p style="font-size:12px;color:var(--text3);margin-bottom:4px">TOTAL SALES</p><p style="font-size:14px;font-weight:600;color:var(--accent)">${sales}</p></div>
        <div><p style="font-size:12px;color:var(--text3);margin-bottom:4px">STATUS</p><p style="font-size:14px;font-weight:600">${status}</p></div>
      </div>
      <div style="margin-top:20px;display:flex;gap:10px;flex-wrap:wrap">
        <button class="btn btn-accent btn-sm" onclick="showToast('Message sent!','success');closeSPModal()"><i class="fas fa-envelope"></i> Send Message</button>
        <button class="btn btn-outline btn-sm" onclick="closeSPModal()">Close</button>
      </div>`;
    document.getElementById('sp-modal').classList.add('show');
}

function editSP(btn) { showToast('Edit form opened', 'success'); }
function deleteSP(btn) {
    if (confirm('Delete this sales person?')) {
        btn.closest('tr').remove();
        const cnt = Math.max(0, parseInt(document.getElementById('sp-count').textContent) - 1);
        document.getElementById('sp-count').textContent = cnt;
        showToast('Sales person removed', 'success');
    }
}
function closeSPModal() { document.getElementById('sp-modal').classList.remove('show'); }

// Add product
function addProduct() {
    const name = document.getElementById('p-name').value;
    const price = document.getElementById('p-price').value;
    const cat = document.getElementById('p-cat').value;
    if (!name || !price || cat === '-- Select Category --') { showToast('Please fill all required fields', 'error'); return; }
    const colors = ['purple-bg', 'blue-bg', 'green-bg', 'orange-bg'];
    const icons = ['fa-chart-pie', 'fa-database', 'fa-robot', 'fa-file-chart-column', 'fa-headset', 'fa-money-bill-trend-up'];
    const iconColors = ['#7c3aed', '#2563eb', '#059669', '#ea580c', '#7c3aed', '#2563eb'];
    const ci = Math.floor(Math.random() * icons.length);
    const card = document.createElement('div');
    card.className = 'product-card';
    card.innerHTML = `
      <div class="product-card-img ${colors[Math.floor(Math.random() * colors.length)]}"><i class="fas ${icons[ci]}" style="color:${iconColors[ci]};font-size:48px"></i></div>
      <div class="product-card-body">
        <div style="display:flex;justify-content:space-between;align-items:start"><div class="product-card-name">${name}</div><span class="badge software">${cat.split(' ')[0]}</span></div>
        <div class="product-card-meta"><span class="product-card-price">$${price}</span><span style="font-size:12px;color:var(--text2)">0 sold</span></div>
        <div class="product-card-actions"><button class="btn btn-outline btn-sm" style="flex:1" onclick="showToast('Edit product opened','success')"><i class="fas fa-pen"></i> Edit</button><button class="btn btn-danger btn-sm" onclick="deleteProduct(this)"><i class="fas fa-trash"></i></button></div>
      </div>`;
    document.getElementById('products-grid').prepend(card);
    const cnt = parseInt(document.getElementById('prod-count').textContent) + 1;
    document.getElementById('prod-count').textContent = cnt;
    resetAddProduct();
    showToast(name + ' added successfully!', 'success');
    setTimeout(() => navigate('manage-product'), 800);
}
function resetAddProduct() { ['p-name', 'p-price', 'p-comm', 'p-pts', 'p-desc', 'p-ver'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; }); document.getElementById('p-cat').selectedIndex = 0; document.getElementById('p-lic').selectedIndex = 0; }
function deleteProduct(btn) {
    if (confirm('Remove this product?')) {
        btn.closest('.product-card').remove();
        const cnt = Math.max(0, parseInt(document.getElementById('prod-count').textContent) - 1);
        document.getElementById('prod-count').textContent = cnt;
        showToast('Product removed', 'success');
    }
}

function filterAdminOrders(status) {
    document.querySelectorAll('#admin-orders-tbody tr').forEach(row => {
        row.style.display = (!status || row.dataset.status === status) ? '' : 'none';
    });
}

function exportOrders() { showToast('Orders exported to CSV!', 'success'); }

function filterCallbacks(status) {
    document.querySelectorAll('#admin-callbacks-list .callback-card').forEach(card => {
        const cardStatus = card.dataset.status || '';
        const match = !status || cardStatus === status || (status === 'resolved' && cardStatus === 'resolved') || (status === 'pending' && cardStatus === 'pending');
        card.style.display = match ? '' : 'none';
    });
}

function assignCallback(btn) {
    const card = btn.closest('.callback-card');
    card.dataset.status = 'resolved';
    const badge = card.querySelector('.badge');
    badge.className = 'badge active';
    badge.textContent = 'Resolved';
    btn.outerHTML = '<button class="btn btn-outline btn-sm" disabled style="opacity:.5">Done</button>';
    const cnt = Math.max(0, parseInt(document.getElementById('callbacks-badge').textContent || 0) - 1);
    document.getElementById('callbacks-badge').textContent = cnt;
    showToast('Callback assigned!', 'success');
}

function globalSearch(q) { if (q.length > 2) showToast('Search: "' + q + '"', 'success'); }

function saveAdminProfile() {
    showToast('Profile updated successfully!', 'success');
    setTimeout(() => navigate('profile'), 800);
}

// Close modal on outside click
document.getElementById('sp-modal').addEventListener('click', function (e) {
    if (e.target === this) closeSPModal();
});
