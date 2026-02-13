// API Base URL
const API_URL = 'http://localhost:3000/api';

// State
let deviceConnected = false;
let allApps = [];
let filteredApps = [];
let selectedAppIds = new Set();

// DOM Elements
const detectDeviceBtn = document.getElementById('detectDeviceBtn');
const refreshDeviceBtn = document.getElementById('refreshDeviceBtn');
const connectionStatus = document.getElementById('connectionStatus');
const deviceInfo = document.getElementById('deviceInfo');
const deviceConnected_div = document.getElementById('deviceConnected');
const appsSection = document.getElementById('appsSection');
const logSection = document.getElementById('logSection');
const appsList = document.getElementById('appsList');
const searchInput = document.getElementById('searchInput');
const filterSelect = document.getElementById('filterSelect');
const selectAllBtn = document.getElementById('selectAllBtn');
const deselectAllBtn = document.getElementById('deselectAllBtn');
const uninstallSelectedBtn = document.getElementById('uninstallSelectedBtn');
const clearLogBtn = document.getElementById('clearLogBtn');
const confirmModal = document.getElementById('confirmModal');
const confirmBtn = document.getElementById('confirmBtn');
const cancelBtn = document.getElementById('cancelBtn');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    addLog('info', 'Application ready. Connect your Android device via USB.');
});

// Event Listeners
function setupEventListeners() {
    detectDeviceBtn.addEventListener('click', detectDevice);
    refreshDeviceBtn.addEventListener('click', detectDevice);
    searchInput.addEventListener('input', filterApps);
    filterSelect.addEventListener('change', filterApps);
    selectAllBtn.addEventListener('click', selectAll);
    deselectAllBtn.addEventListener('click', deselectAll);
    uninstallSelectedBtn.addEventListener('click', showUninstallConfirmation);
    clearLogBtn.addEventListener('click', clearLog);
    cancelBtn.addEventListener('click', hideModal);
    confirmBtn.addEventListener('click', uninstallSelected);
}

// Device Detection
async function detectDevice() {
    addLog('info', 'Detecting device...');

    try {
        const response = await fetch(`${API_URL}/device/detect`);
        const data = await response.json();

        if (data.success && data.device) {
            deviceConnected = true;
            updateConnectionStatus(true);
            displayDeviceInfo(data.device);
            addLog('success', `Device connected: ${data.device.model}`);
            await loadApps();
        } else {
            deviceConnected = false;
            updateConnectionStatus(false);
            addLog('error', 'No device detected. Please check USB connection and enable USB debugging.');
        }
    } catch (error) {
        addLog('error', `Error detecting device: ${error.message}`);
        updateConnectionStatus(false);
    }
}

// Update Connection Status
function updateConnectionStatus(connected) {
    if (connected) {
        connectionStatus.classList.add('connected');
        connectionStatus.querySelector('.status-text').textContent = 'Connected';
    } else {
        connectionStatus.classList.remove('connected');
        connectionStatus.querySelector('.status-text').textContent = 'Not Connected';
    }
}

// Display Device Info
function displayDeviceInfo(device) {
    document.getElementById('deviceModel').textContent = device.model || 'Unknown';
    document.getElementById('androidVersion').textContent = device.androidVersion || 'Unknown';
    document.getElementById('serialNumber').textContent = device.serial || 'Unknown';
    document.getElementById('batteryLevel').textContent = device.battery ? `${device.battery}%` : 'Unknown';

    document.querySelector('.no-device').classList.add('hidden');
    deviceConnected_div.classList.remove('hidden');
}

// Load Apps
async function loadApps() {
    addLog('info', 'Loading installed applications...');
    appsList.innerHTML = '<div class="loading"><div class="spinner"></div><p>Loading applications...</p></div>';

    // Show the content grid (which contains both apps and log sections)
    const contentGrid = document.getElementById('contentGrid');
    if (contentGrid) {
        contentGrid.classList.remove('hidden');
    }

    try {
        const response = await fetch(`${API_URL}/apps/list`);
        const data = await response.json();

        if (data.success && data.apps) {
            allApps = data.apps;
            filteredApps = [...allApps];
            displayApps();
            updateStats();
            addLog('success', `Loaded ${allApps.length} applications`);
        } else {
            addLog('error', 'Failed to load applications');
            appsList.innerHTML = '<div class="loading"><p>Failed to load applications</p></div>';
        }
    } catch (error) {
        addLog('error', `Error loading apps: ${error.message}`);
        appsList.innerHTML = '<div class="loading"><p>Error loading applications</p></div>';
    }
}

// Display Apps
function displayApps() {
    if (filteredApps.length === 0) {
        appsList.innerHTML = '<div class="loading"><p>No applications found</p></div>';
        return;
    }

    appsList.innerHTML = filteredApps.map(app => `
        <div class="app-item ${selectedAppIds.has(app.package) ? 'selected' : ''}" data-package="${app.package}">
            <input type="checkbox" class="app-checkbox" ${selectedAppIds.has(app.package) ? 'checked' : ''} 
                   onchange="toggleAppSelection('${app.package}')">
            <div class="app-icon">${getAppInitial(app.name)}</div>
            <div class="app-details">
                <div class="app-name">${app.name}</div>
                <div class="app-package">${app.package}</div>
                <div class="app-size">${formatFileSize(app.size)}</div>
            </div>
            <div class="app-badges">
                ${app.isSystem ? '<span class="badge badge-system">System</span>' : '<span class="badge badge-user">User</span>'}
                ${app.isBloatware ? '<span class="badge badge-bloatware">Bloatware</span>' : ''}
                ${app.isImportant ? '<span class="badge badge-important">Important</span>' : ''}
            </div>
            <div class="app-actions">
                <button class="btn-icon" onclick="uninstallSingleApp('${app.package}')" title="Uninstall">
                    <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                        <path d="M3 5H17M8 5V3H12V5M8 9V15M12 9V15M5 5L6 17H14L15 5" 
                              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </button>
            </div>
        </div>
    `).join('');
}

// Get App Initial
function getAppInitial(name) {
    return name.charAt(0).toUpperCase();
}

// Format File Size
function formatFileSize(bytes) {
    if (bytes === 0 || !bytes) return 'Unknown';
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
}

// Toggle App Selection
function toggleAppSelection(packageName) {
    if (selectedAppIds.has(packageName)) {
        selectedAppIds.delete(packageName);
    } else {
        selectedAppIds.add(packageName);
    }
    updateStats();
    updateUninstallButton();

    // Update UI
    const appItem = document.querySelector(`[data-package="${packageName}"]`);
    if (appItem) {
        appItem.classList.toggle('selected');
    }
}

// Select All
function selectAll() {
    filteredApps.forEach(app => {
        if (!app.isImportant) {
            selectedAppIds.add(app.package);
        }
    });
    displayApps();
    updateStats();
    updateUninstallButton();
}

// Deselect All
function deselectAll() {
    selectedAppIds.clear();
    displayApps();
    updateStats();
    updateUninstallButton();
}

// Filter Apps
function filterApps() {
    const searchTerm = searchInput.value.toLowerCase();
    const filterType = filterSelect.value;

    filteredApps = allApps.filter(app => {
        const matchesSearch = app.name.toLowerCase().includes(searchTerm) ||
            app.package.toLowerCase().includes(searchTerm);

        let matchesFilter = true;
        if (filterType === 'user') {
            matchesFilter = !app.isSystem;
        } else if (filterType === 'system') {
            matchesFilter = app.isSystem;
        } else if (filterType === 'bloatware') {
            matchesFilter = app.isBloatware;
        } else if (filterType === 'recommended') {
            matchesFilter = app.isBloatware && (app.bloatwareLevel === 'recommended' || app.bloatwareLevel === 'safe');
        }

        return matchesSearch && matchesFilter;
    });

    displayApps();
    updateStats();
}

// Update Stats
function updateStats() {
    const userAppsCount = allApps.filter(app => !app.isSystem).length;
    const systemAppsCount = allApps.filter(app => app.isSystem).length;

    document.getElementById('totalApps').textContent = allApps.length;
    document.getElementById('userApps').textContent = userAppsCount;
    document.getElementById('systemApps').textContent = systemAppsCount;
    document.getElementById('selectedApps').textContent = selectedAppIds.size;
}

// Update Uninstall Button
function updateUninstallButton() {
    uninstallSelectedBtn.disabled = selectedAppIds.size === 0;
}

// Show Uninstall Confirmation
function showUninstallConfirmation() {
    const count = selectedAppIds.size;
    const message = count === 1
        ? 'Are you sure you want to uninstall 1 selected app?'
        : `Are you sure you want to uninstall ${count} selected apps?`;

    document.getElementById('confirmMessage').textContent = message;
    confirmModal.classList.remove('hidden');
}

// Hide Modal
function hideModal() {
    confirmModal.classList.add('hidden');
}

// Uninstall Selected Apps
async function uninstallSelected() {
    hideModal();
    const packages = Array.from(selectedAppIds);

    addLog('info', `Starting uninstall of ${packages.length} app(s)...`);

    for (const packageName of packages) {
        await uninstallApp(packageName);
    }

    // Reload apps after uninstall
    selectedAppIds.clear();
    await loadApps();
}

// Uninstall Single App
async function uninstallSingleApp(packageName) {
    const app = allApps.find(a => a.package === packageName);

    if (app && app.isImportant) {
        addLog('warning', `Cannot uninstall ${app.name} - marked as important system app`);
        return;
    }

    const confirmed = confirm(`Uninstall ${app ? app.name : packageName}?`);
    if (confirmed) {
        await uninstallApp(packageName);
        await loadApps();
    }
}

// Uninstall App
async function uninstallApp(packageName) {
    try {
        addLog('info', `Uninstalling ${packageName}...`);

        const response = await fetch(`${API_URL}/apps/uninstall`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ package: packageName })
        });

        const data = await response.json();

        if (data.success) {
            addLog('success', `Successfully uninstalled ${packageName}`);
        } else {
            addLog('error', `Failed to uninstall ${packageName}: ${data.message}`);
        }
    } catch (error) {
        addLog('error', `Error uninstalling ${packageName}: ${error.message}`);
    }
}

// Add Log Entry
function addLog(type, message) {
    const logContent = document.getElementById('logContent');
    const time = new Date().toLocaleTimeString();

    const logEntry = document.createElement('div');
    logEntry.className = `log-entry ${type}`;
    logEntry.innerHTML = `
        <span class="log-time">${time}</span>
        <span class="log-message">${message}</span>
    `;

    logContent.appendChild(logEntry);
    logContent.scrollTop = logContent.scrollHeight;
}

// Clear Log
function clearLog() {
    const logContent = document.getElementById('logContent');
    logContent.innerHTML = '<div class="log-entry info"><span class="log-time">00:00:00</span><span class="log-message">Log cleared</span></div>';
}
