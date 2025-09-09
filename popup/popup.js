// Auto-Click Extension Popup Script

class PopupManager {
  constructor() {
    this.settings = null;
    this.currentTab = null;
    this.activityLog = [];
    
    this.init();
  }
  
  async init() {
    // Get DOM elements
    this.elements = {
      enableToggle: document.getElementById('enableToggle'),
      statusDot: document.getElementById('statusDot'),
      statusText: document.getElementById('statusText'),
      selectorCount: document.getElementById('selectorCount'),
      debounceValue: document.getElementById('debounceValue'),
      currentDomain: document.getElementById('currentDomain'),
      keyRequired: document.getElementById('keyRequired'),
      openOptionsBtn: document.getElementById('openOptionsBtn'),
      testClickBtn: document.getElementById('testClickBtn'),
      activityList: document.getElementById('activityList')
    };
    
    // Setup event listeners
    this.setupEventListeners();
    
    // Load initial data
    await this.loadData();
    
    // Update UI
    this.updateUI();
  }
  
  setupEventListeners() {
    // Toggle enable/disable
    this.elements.enableToggle.addEventListener('change', (e) => {
      this.toggleExtension(e.target.checked);
    });
    
    // Open options page
    this.elements.openOptionsBtn.addEventListener('click', () => {
      chrome.runtime.openOptionsPage();
    });
    
    // Test click functionality
    this.elements.testClickBtn.addEventListener('click', () => {
      this.testClick();
    });
  }
  
  async loadData() {
    try {
      // Get current settings
      const settingsResponse = await chrome.runtime.sendMessage({ type: 'GET_SETTINGS' });
      if (settingsResponse.success) {
        this.settings = settingsResponse.data;
      }
      
      // Get current tab info
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tabs.length > 0) {
        this.currentTab = tabs[0];
      }
      
    } catch (error) {
      console.error('Failed to load popup data:', error);
      this.showError('Failed to load extension data');
    }
  }
  
  updateUI() {
    if (!this.settings) return;
    
    // Update toggle state
    this.elements.enableToggle.checked = this.settings.enabled;
    
    // Update status indicator
    this.elements.statusDot.classList.toggle('active', this.settings.enabled);
    this.elements.statusText.textContent = this.settings.enabled ? 'Enabled' : 'Disabled';
    
    // Update stats
    const activeSelectors = this.settings.selectors.filter(s => s.enabled);
    this.elements.selectorCount.textContent = activeSelectors.length;
    this.elements.debounceValue.textContent = `${this.settings.debounceMs}ms`;
    
    // Update key requirement
    if (this.settings.requireKeyPress) {
      this.elements.keyRequired.textContent = this.settings.modifierKey.toUpperCase();
      this.elements.keyRequired.style.color = '#f59e0b';
      this.elements.keyRequired.style.fontWeight = 'bold';
    } else {
      this.elements.keyRequired.textContent = 'No';
      this.elements.keyRequired.style.color = '#64748b';
      this.elements.keyRequired.style.fontWeight = 'normal';
    }
    
    // Update current domain
    if (this.currentTab && this.currentTab.url) {
      try {
        const url = new URL(this.currentTab.url);
        this.elements.currentDomain.textContent = url.hostname;
        
        // Check if current domain has specific selectors
        const domainSelectors = activeSelectors.filter(s => s.domain === url.hostname);
        if (domainSelectors.length > 0) {
          this.elements.currentDomain.style.color = '#10b981';
          this.elements.currentDomain.title = `${domainSelectors.length} selector(s) for this domain`;
        } else {
          this.elements.currentDomain.style.color = '#64748b';
          this.elements.currentDomain.title = 'No domain-specific selectors';
        }
      } catch (error) {
        this.elements.currentDomain.textContent = 'Invalid URL';
      }
    } else {
      this.elements.currentDomain.textContent = '-';
    }
    
    // Update test button state
    this.elements.testClickBtn.disabled = !this.settings.enabled || activeSelectors.length === 0;
    
    // Update activity log
    this.updateActivityLog();
  }
  
  async toggleExtension(enabled) {
    try {
      const updatedSettings = { ...this.settings, enabled };
      
      const response = await chrome.runtime.sendMessage({
        type: 'UPDATE_SETTINGS',
        payload: updatedSettings
      });
      
      if (response.success) {
        this.settings = updatedSettings;
        this.updateUI();
        this.addActivity(
          enabled ? 'Extension enabled' : 'Extension disabled',
          enabled ? 'success' : 'warning'
        );
      } else {
        throw new Error('Failed to update settings');
      }
    } catch (error) {
      console.error('Failed to toggle extension:', error);
      this.showError('Failed to toggle extension');
      // Revert toggle state
      this.elements.enableToggle.checked = this.settings?.enabled || false;
    }
  }
  
  async testClick() {
    if (!this.currentTab || !this.settings.enabled) return;
    
    try {
      this.elements.testClickBtn.disabled = true;
      this.elements.testClickBtn.textContent = 'Testing...';
      
      // Send test click message to current tab
      await chrome.tabs.sendMessage(this.currentTab.id, {
        type: 'EXECUTE_CLICK',
        payload: { test: true }
      });
      
      this.addActivity('Test click executed', 'info');
      
    } catch (error) {
      console.error('Failed to test click:', error);
      this.addActivity('Test click failed', 'error');
    } finally {
      setTimeout(() => {
        this.elements.testClickBtn.disabled = false;
        this.elements.testClickBtn.innerHTML = `
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 12l2 2 4-4"></path>
            <path d="M21 12c0 4.97-4.03 9-9 9s-9-4.03-9-9 4.03-9 9-9 9 4.03 9 9z"></path>
          </svg>
          Test Click
        `;
      }, 1000);
    }
  }
  
  addActivity(message, type = 'info') {
    const timestamp = new Date().toLocaleTimeString();
    this.activityLog.unshift({
      message,
      type,
      timestamp
    });
    
    // Keep only last 10 activities
    if (this.activityLog.length > 10) {
      this.activityLog = this.activityLog.slice(0, 10);
    }
    
    this.updateActivityLog();
  }
  
  updateActivityLog() {
    const activityList = this.elements.activityList;
    
    if (this.activityLog.length === 0) {
      activityList.innerHTML = '<div class="activity-item empty">No recent activity</div>';
      return;
    }
    
    activityList.innerHTML = this.activityLog
      .map(activity => `
        <div class="activity-item ${activity.type}">
          <div style="font-weight: 500;">${activity.message}</div>
          <div style="font-size: 11px; opacity: 0.8; margin-top: 2px;">${activity.timestamp}</div>
        </div>
      `)
      .join('');
  }
  
  showError(message) {
    this.addActivity(message, 'error');
  }
}

// Initialize popup when DOM is loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new PopupManager());
} else {
  new PopupManager();
}
