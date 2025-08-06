// Configuration
const API_BASE_URL = 'http://localhost:8000/api'; // Sesuaikan dengan URL backend Anda
const POLLING_INTERVAL = 5000; // 5 detik

// DOM Elements
const currentQueueNumber = document.getElementById('currentQueueNumber');
const currentQueueInfo = document.getElementById('currentQueueInfo');
const currentQueueTime = document.getElementById('currentQueueTime');
const currentLoading = document.getElementById('currentLoading');
const waitingQueueList = document.getElementById('waitingQueueList');
const listLoading = document.getElementById('listLoading');
const lastUpdate = document.getElementById('lastUpdate');

// Navigation Elements
const navBtns = document.querySelectorAll('.nav-btn');
const pages = document.querySelectorAll('.page');

// Admin Elements
const loginForm = document.getElementById('loginForm');
const loginError = document.getElementById('loginError');
const loginSection = document.getElementById('login-section');
const dashboardSection = document.getElementById('dashboard-section');
const logoutBtn = document.getElementById('logoutBtn');

// Queue Control Elements
const nextBtn = document.getElementById('nextBtn');
const previousBtn = document.getElementById('previousBtn');
const adminCurrentQueue = document.getElementById('adminCurrentQueue');
const addQueueForm = document.getElementById('addQueueForm');
const searchQueue = document.getElementById('searchQueue');
const statusFilter = document.getElementById('statusFilter');
const queueList = document.getElementById('queueList');

// State
let currentData = null;
let waitingData = [];
let isLoggedIn = false;
let adminToken = null;

// Navigation Functions
function showPage(pageName) {
    pages.forEach(page => page.classList.remove('active'));
    navBtns.forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(pageName + '-page').classList.add('active');
    document.querySelector(`[data-page="${pageName}"]`).classList.add('active');
}

// Utility Functions
function formatDateTime(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('id-ID', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

function showLoading(element) {
    element.classList.add('show');
}

function hideLoading(element) {
    element.classList.remove('show');
}

function updateLastUpdate() {
    const now = new Date();
    lastUpdate.textContent = formatDateTime(now);
}

function showError(element, message) {
    element.textContent = message;
    element.style.display = 'block';
    setTimeout(() => {
        element.style.display = 'none';
    }, 5000);
}

// API Functions
async function fetchCurrentQueue() {
    try {
        const response = await fetch(`${API_BASE_URL}/public/queue/now`);
        const data = await response.json();
        
        if (data.success) {
            return data.data;
        } else {
            console.error('Error fetching current queue:', data.message);
            return null;
        }
    } catch (error) {
        console.error('Network error fetching current queue:', error);
        return null;
    }
}

async function fetchWaitingQueues() {
    try {
        const response = await fetch(`${API_BASE_URL}/public/queue/list`);
        const data = await response.json();
        
        if (data.success) {
            return data.data || [];
        } else {
            console.error('Error fetching waiting queues:', data.message);
            return [];
        }
    } catch (error) {
        console.error('Network error fetching waiting queues:', error);
        return [];
    }
}

// Admin API Functions
async function adminLogin(email, password) {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || ''
            },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (response.ok && data.success) {
            return { success: true };
        } else {
            return { success: false, message: data.errors?.email?.[0] || 'Login gagal' };
        }
    } catch (error) {
        console.error('Login error:', error);
        return { success: false, message: 'Koneksi error' };
    }
}

async function adminLogout() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/logout`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || ''
            }
        });
        
        return response.ok;
    } catch (error) {
        console.error('Logout error:', error);
        return false;
    }
}

async function fetchAdminCurrentQueue() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/queues/current`);
        const data = await response.json();
        
        if (response.ok) {
            return data.current;
        } else {
            console.error('Error fetching admin current queue:', data);
            return null;
        }
    } catch (error) {
        console.error('Network error fetching admin current queue:', error);
        return null;
    }
}

async function callNextQueue() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/queues/next`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || ''
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.success) {
            return { success: true, message: data.message };
        } else {
            return { success: false, message: data.message || 'Gagal memanggil antrian berikutnya' };
        }
    } catch (error) {
        console.error('Call next queue error:', error);
        return { success: false, message: 'Koneksi error' };
    }
}

async function callPreviousQueue() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/queues/previous`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || ''
            }
        });
        
        const data = await response.json();
        
        if (response.ok && data.success) {
            return { success: true, message: data.message };
        } else {
            return { success: false, message: data.message || 'Gagal kembali ke antrian sebelumnya' };
        }
    } catch (error) {
        console.error('Call previous queue error:', error);
        return { success: false, message: 'Koneksi error' };
    }
}

async function addNewQueue(name) {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/queues`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || ''
            },
            body: JSON.stringify({ name })
        });
        
        const data = await response.json();
        
        if (response.ok && data.success) {
            return { success: true, message: data.message, queue: data.queue };
        } else {
            return { success: false, message: data.message || 'Gagal menambah antrian' };
        }
    } catch (error) {
        console.error('Add queue error:', error);
        return { success: false, message: 'Koneksi error' };
    }
}

async function fetchQueueList(search = '', status = '') {
    try {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (status) params.append('status', status);
        
        const response = await fetch(`${API_BASE_URL}/admin/queues?${params}`);
        const data = await response.json();
        
        if (response.ok) {
            return data.data || [];
        } else {
            console.error('Error fetching queue list:', data);
            return [];
        }
    } catch (error) {
        console.error('Network error fetching queue list:', error);
        return [];
    }
}

// UI Update Functions
function updateCurrentQueue(data) {
    const display = currentQueueNumber.querySelector('.number');
    const nameElement = currentQueueInfo.querySelector('.name');
    const timeElement = currentQueueInfo.querySelector('.time');
    
    if (data) {
        display.textContent = data.queue_number;
        nameElement.textContent = data.name || 'Nama tidak tersedia';
        timeElement.textContent = `Dipanggil: ${formatDateTime(data.updated_at)}`;
        
        // Add highlight effect
        currentQueueNumber.parentElement.classList.add('active');
        
        // Add fade-in animation
        currentQueueNumber.parentElement.classList.add('fade-in');
        setTimeout(() => {
            currentQueueNumber.parentElement.classList.remove('fade-in');
        }, 500);
    } else {
        display.textContent = '--';
        nameElement.textContent = 'Belum ada antrian yang dipanggil';
        timeElement.textContent = '-';
        currentQueueNumber.parentElement.classList.remove('active');
    }
}

function updateWaitingQueues(queues) {
    if (queues.length === 0) {
        waitingQueueList.innerHTML = `
            <div class="empty-state">
                <p>Tidak ada antrian yang menunggu</p>
            </div>
        `;
        return;
    }
    
    const queueItems = queues.map(queue => `
        <div class="queue-item fade-in">
            <div class="number">${queue.queue_number}</div>
            <div class="info">
                <div class="name">${queue.name || 'Nama tidak tersedia'}</div>
                <div class="time">Masuk: ${formatDateTime(queue.created_at)}</div>
            </div>
        </div>
    `).join('');
    
    waitingQueueList.innerHTML = queueItems;
    
    // Remove fade-in class after animation
    setTimeout(() => {
        const items = waitingQueueList.querySelectorAll('.queue-item');
        items.forEach(item => item.classList.remove('fade-in'));
    }, 500);
}

function updateAdminCurrentQueue(data) {
    const numberElement = adminCurrentQueue.querySelector('.queue-number');
    const nameElement = adminCurrentQueue.querySelector('.queue-name');
    
    if (data) {
        numberElement.textContent = data.queue_number;
        nameElement.textContent = data.name || 'Nama tidak tersedia';
    } else {
        numberElement.textContent = '--';
        nameElement.textContent = 'Belum ada antrian';
    }
}

function updateQueueTable(queues) {
    if (queues.length === 0) {
        queueList.innerHTML = `
            <div class="empty-state">
                <p>Tidak ada antrian</p>
            </div>
        `;
        return;
    }
    
    const tableHTML = `
        <table>
            <thead>
                <tr>
                    <th>No. Antrian</th>
                    <th>Nama</th>
                    <th>Status</th>
                    <th>Waktu Masuk</th>
                </tr>
            </thead>
            <tbody>
                ${queues.map(queue => `
                    <tr>
                        <td>${queue.queue_number}</td>
                        <td>${queue.name || 'Nama tidak tersedia'}</td>
                        <td><span class="status-badge status-${queue.status}">${getStatusLabel(queue.status)}</span></td>
                        <td>${formatDateTime(queue.created_at)}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
    
    queueList.innerHTML = tableHTML;
}

function getStatusLabel(status) {
    const labels = {
        'waiting': 'Menunggu',
        'active': 'Aktif',
        'completed': 'Selesai',
        'cancelled': 'Dibatalkan'
    };
    return labels[status] || status;
}

// Main Polling Function
async function updateQueueData() {
    // Show loading states
    showLoading(currentLoading);
    showLoading(listLoading);
    
    try {
        // Fetch data concurrently
        const [currentQueue, waitingQueues] = await Promise.all([
            fetchCurrentQueue(),
            fetchWaitingQueues()
        ]);
        
        // Update UI
        updateCurrentQueue(currentQueue);
        updateWaitingQueues(waitingQueues);
        
        // Update last update time
        updateLastUpdate();
        
        // Store data for comparison
        currentData = currentQueue;
        waitingData = waitingQueues;
        
    } catch (error) {
        console.error('Error updating queue data:', error);
    } finally {
        // Hide loading states
        hideLoading(currentLoading);
        hideLoading(listLoading);
    }
}

// Admin Functions
async function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    
    const result = await adminLogin(email, password);
    
    if (result.success) {
        isLoggedIn = true;
        loginSection.classList.add('hidden');
        dashboardSection.classList.remove('hidden');
        
        // Load admin data
        await loadAdminData();
    } else {
        showError(loginError, result.message);
    }
}

async function handleLogout() {
    const success = await adminLogout();
    if (success) {
        isLoggedIn = false;
        loginSection.classList.remove('hidden');
        dashboardSection.classList.add('hidden');
        
        // Clear form
        document.getElementById('email').value = '';
        document.getElementById('password').value = '';
    }
}

async function loadAdminData() {
    // Load current queue for admin
    const currentQueue = await fetchAdminCurrentQueue();
    updateAdminCurrentQueue(currentQueue);
    
    // Load queue list
    await loadQueueList();
}

async function loadQueueList() {
    const search = searchQueue.value;
    const status = statusFilter.value;
    
    const queues = await fetchQueueList(search, status);
    updateQueueTable(queues);
}

async function handleNextQueue() {
    const result = await callNextQueue();
    
    if (result.success) {
        // Reload admin data
        await loadAdminData();
        // Also update public display
        await updateQueueData();
    } else {
        alert(result.message);
    }
}

async function handlePreviousQueue() {
    const result = await callPreviousQueue();
    
    if (result.success) {
        // Reload admin data
        await loadAdminData();
        // Also update public display
        await updateQueueData();
    } else {
        alert(result.message);
    }
}

async function handleAddQueue(event) {
    event.preventDefault();
    
    const name = document.getElementById('customerName').value;
    
    const result = await addNewQueue(name);
    
    if (result.success) {
        // Clear form
        document.getElementById('customerName').value = '';
        
        // Reload data
        await loadQueueList();
        await updateQueueData();
        
        alert(result.message);
    } else {
        alert(result.message);
    }
}

// Event Listeners
function setupEventListeners() {
    // Navigation
    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            showPage(btn.dataset.page);
        });
    });
    
    // Login
    loginForm.addEventListener('submit', handleLogin);
    logoutBtn.addEventListener('click', handleLogout);
    
    // Queue Control
    nextBtn.addEventListener('click', handleNextQueue);
    previousBtn.addEventListener('click', handlePreviousQueue);
    addQueueForm.addEventListener('submit', handleAddQueue);
    
    // Queue List Filters
    searchQueue.addEventListener('input', loadQueueList);
    statusFilter.addEventListener('change', loadQueueList);
    
    // Network status
    window.addEventListener('online', () => {
        console.log('Network connection restored');
        updateQueueData();
    });
    
    window.addEventListener('offline', () => {
        console.log('Network connection lost');
        currentQueueInfo.querySelector('.name').textContent = 'Koneksi terputus';
        waitingQueueList.innerHTML = `
            <div class="empty-state">
                <p>Koneksi terputus. Mencoba menghubungkan kembali...</p>
            </div>
        `;
    });
}

// Initialize
function init() {
    console.log('Queue Display System Initialized');
    console.log(`Polling every ${POLLING_INTERVAL / 1000} seconds`);
    
    // Setup event listeners
    setupEventListeners();
    
    // Initial load
    updateQueueData();
    
    // Start polling
    setInterval(updateQueueData, POLLING_INTERVAL);
}

// Start the application when DOM is loaded
document.addEventListener('DOMContentLoaded', init);

// Export for testing (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        fetchCurrentQueue,
        fetchWaitingQueues,
        updateCurrentQueue,
        updateWaitingQueues,
        updateQueueData,
        adminLogin,
        handleNextQueue,
        handlePreviousQueue
    };
} 