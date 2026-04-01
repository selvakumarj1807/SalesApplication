const pages = ['dashboard', 'products', 'product-detail', 'callbacks', 'orders', 'points', 'referral', 'profile', 'edit-profile'];
const titles = { dashboard: 'Dashboard', products: 'Browse Products', 'product-detail': 'Product Detail', callbacks: 'My Callbacks', orders: 'My Orders', points: 'My Points', referral: 'Refer a Friend', profile: 'My Profile', 'edit-profile': 'Edit Profile' };
let notifOpen = false;

function navigate(pg) {
    window.location.href = 'sales-' + pg + '.html';
}

function doSignup() {
    window.location.href = 'sales-login.html';
}
function doLogin() {
    window.location.href = 'sales-dashboard.html';
}
function doLogout() {
    window.location.href = 'sales-login.html';
}
function showLogin() { window.location.href = 'sales-login.html'; }
function showSignup() { window.location.href = 'sales-signup.html'; }

document.addEventListener('DOMContentLoaded', () => {
    const match = window.location.pathname.match(/sales-([^.]+)\.html/);
    let pg = match ? match[1] : 'dashboard';
    let title = titles[pg] || pg;
    const headerTitle = document.getElementById('header-title');
    if (headerTitle) headerTitle.textContent = title;

    document.querySelectorAll('.nav-item').forEach(n => {
        n.classList.remove('active');
        if (n.getAttribute('onclick') && n.getAttribute('onclick').includes("'" + pg + "'")) {
            n.classList.add('active');
        }
    });
});

let sidebarOpen = false;
function toggleSidebar() { sidebarOpen = !sidebarOpen; document.getElementById('sidebar').classList.toggle('open', sidebarOpen); document.getElementById('sidebar-overlay').classList.toggle('show', sidebarOpen); }
function closeSidebar() { sidebarOpen = false; document.getElementById('sidebar').classList.remove('open'); document.getElementById('sidebar-overlay').classList.remove('show'); }

function toggleNotif() {
    notifOpen = !notifOpen;
    document.getElementById('notif-panel').classList.toggle('show', notifOpen);
    if (notifOpen) { document.getElementById('notif-dot').style.display = 'none'; }
}
function markAllRead() { document.getElementById('notif-dot').style.display = 'none'; showToast('All notifications read', 'success'); toggleNotif(); }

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

function filterProducts(q) {
    const cat = document.getElementById('cat-filter').value;
    document.querySelectorAll('#product-grid .product-card').forEach(card => {
        const name = card.querySelector('.product-card-name').textContent.toLowerCase();
        const cardCat = card.dataset.cat || '';
        const matchQ = name.includes(q.toLowerCase());
        const matchCat = cat === 'All Categories' || cardCat === cat;
        card.style.display = (matchQ && matchCat) ? '' : 'none';
    });
}

function openProductDetail(card) {
    const name = card.querySelector('.product-card-name').textContent;
    const desc = card.querySelector('.product-card-desc').textContent;
    const price = card.querySelector('.product-price').textContent;
    localStorage.setItem('pd_name', name);
    localStorage.setItem('pd_desc', desc);
    localStorage.setItem('pd_price', price);
    navigate('product-detail');
}

// Set the product detail content on load if on that page
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('sales-product-detail.html')) {
        const pdname = localStorage.getItem('pd_name');
        if (pdname) {
            document.getElementById('pd-name').textContent = pdname;
            document.getElementById('pd-desc').textContent = localStorage.getItem('pd_desc');
            document.getElementById('pd-price').textContent = localStorage.getItem('pd_price');
        }
    }
});

function requestCallback(product) {
    // If not string, get it from localstorage or element
    if (typeof product !== 'string') {
        product = document.getElementById('pd-name').textContent;
    }
    localStorage.setItem('cb_product', product + ' ($' + ({
        'SalesCRM Pro': '299', 'DataSync AI': '149', 'AutoFlow Pro': '199', 'ReportBuilder X': '99', 'SupportDesk Elite': '249', 'FinTrack Pro': '179'
    }[product] || '0') + ')');

    // Check if we are on callbacks page
    if (window.location.pathname.includes('sales-callbacks.html')) {
        document.getElementById('cb-product').value = localStorage.getItem('cb_product');
        openCallbackModal();
    } else {
        localStorage.setItem('open_cb_modal', 'true');
        navigate('callbacks');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.includes('sales-callbacks.html') && localStorage.getItem('open_cb_modal') === 'true') {
        setTimeout(() => {
            document.getElementById('cb-product').value = localStorage.getItem('cb_product');
            openCallbackModal();
            localStorage.removeItem('open_cb_modal');
        }, 200);
    }
});

function openCallbackModal() { document.getElementById('callback-modal').classList.add('show'); }
function closeCallbackModal() { document.getElementById('callback-modal').classList.remove('show'); }

function addCallback() {
    const cust = document.getElementById('cb-cust').value;
    const phone = document.getElementById('cb-phone').value;
    const product = document.getElementById('cb-product').value;
    const notes = document.getElementById('cb-notes').value;
    if (!cust || !phone) { showToast('Please fill in customer details', 'error'); return; }
    const html = `<div class="cb-card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px">
        <div style="display:flex;gap:14px;align-items:flex-start">
          <div style="width:42px;height:42px;border-radius:10px;background:rgba(245,158,11,.1);color:var(--yellow);display:flex;align-items:center;justify-content:center;font-size:16px;flex-shrink:0"><i class="fas fa-phone-flip"></i></div>
          <div>
            <div style="font-size:14px;font-weight:700;margin-bottom:3px">${cust} <span style="font-size:12px;color:var(--text3)">— ${phone}</span></div>
            <div style="font-size:13px;color:var(--accent);margin-bottom:4px">${product}</div>
            <div style="font-size:12px;color:var(--text2)">${notes || 'No notes added.'}</div>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;align-items:flex-end;gap:8px">
          <span style="font-size:11px;color:var(--text3)">Just now</span>
          <span class="badge pending">Pending</span>
          <div style="display:flex;gap:6px">
            <button class="btn btn-green btn-sm" onclick="resolveCallback(this)"><i class="fas fa-check"></i> Done</button>
            <button class="btn btn-danger btn-sm" onclick="deleteCallback(this)"><i class="fas fa-trash"></i></button>
          </div>
        </div>
      </div>
    </div>`;
    document.getElementById('callbacks-list').insertAdjacentHTML('afterbegin', html);
    const badge = document.getElementById('cb-badge');
    badge.textContent = parseInt(badge.textContent || 0) + 1;
    ['cb-cust', 'cb-phone', 'cb-notes'].forEach(id => document.getElementById(id).value = '');
    closeCallbackModal();
    showToast('Callback added!', 'success');
}

function resolveCallback(btn) {
    const card = btn.closest('.cb-card');
    card.querySelector('.badge').className = 'badge completed';
    card.querySelector('.badge').textContent = 'Resolved';
    btn.closest('div').innerHTML = '<button class="btn btn-outline btn-sm" disabled style="opacity:.5">Done</button>';
    card.style.borderColor = 'rgba(16,185,129,.2)';
    const badge = document.getElementById('cb-badge');
    const cnt = Math.max(0, parseInt(badge.textContent || 0) - 1);
    badge.textContent = cnt;
    showToast('Callback marked as resolved!', 'success');
}

function deleteCallback(btn) {
    btn.closest('.cb-card').remove();
    showToast('Callback deleted', 'success');
}

function filterOrders(status) {
    document.querySelectorAll('#orders-tbody tr').forEach(row => {
        row.style.display = (!status || row.dataset.status === status) ? '' : 'none';
    });
}

let currentPts = 1420;
function redeemReward(name, pts) {
    if (currentPts < pts) { showToast('Not enough points!', 'error'); return; }
    currentPts -= pts;
    document.getElementById('pts-display').textContent = currentPts.toLocaleString();
    if (document.getElementById('header-pts')) document.getElementById('header-pts').textContent = currentPts.toLocaleString();
    showToast(name + ' redeemed! 🎉', 'success');
}

function copyReferralCode() {
    navigator.clipboard?.writeText('REF-MARCUS42').catch(() => { });
    showToast('Referral code copied! 📋', 'success');
}
function shareWhatsApp() { showToast('Opening WhatsApp…', 'success'); }
function shareEmail() { showToast('Opening email client…', 'success'); }
function sendInvite() {
    const email = document.getElementById('ref-email').value;
    const name = document.getElementById('ref-name').value;
    if (!email) { showToast('Please enter an email address', 'error'); return; }
    document.getElementById('ref-email').value = '';
    document.getElementById('ref-name').value = '';
    showToast('Invite sent to ' + (name || email) + '!', 'success');
}

function saveProfile() {
    showToast('Profile updated successfully!', 'success');
    setTimeout(() => navigate('profile'), 800);
}

// Close notif panel on outside click
document.addEventListener('click', e => {
    if (notifOpen && !e.target.closest('#notif-panel') && !e.target.closest('.header-btn')) {
        notifOpen = false;
        const np = document.getElementById('notif-panel');
        if (np) np.classList.remove('show');
    }
});
