// Auto-Click Extension Options Page Script

class OptionsManager {
  constructor() {
    this.settings = {
      enabled: false,
      debounceMs: 1000,
      toastPosition: 'top-right',
      selectors: [],
      requireKeyPress: false,
      modifierKey: 'ctrl'
    };
    
    this.currentEditingId = null;
    
    this.init();
  }
  
  async init() {
    // Get DOM elements
    this.elements = {
      enabledToggle: document.getElementById('enabledToggle'),
      debounceInput: document.getElementById('debounceInput'),
      toastPositionSelect: document.getElementById('toastPositionSelect'),
      requireKeyToggle: document.getElementById('requireKeyToggle'),
      modifierKeySelect: document.getElementById('modifierKeySelect'),
      modifierKeyGroup: document.getElementById('modifierKeyGroup'),
      selectorsContainer: document.getElementById('selectorsContainer'),
      emptyState: document.getElementById('emptyState'),
      addSelectorBtn: document.getElementById('addSelectorBtn'),
      exportBtn: document.getElementById('exportBtn'),
      importBtn: document.getElementById('importBtn'),
      importFile: document.getElementById('importFile'),
      saveStatus: document.getElementById('saveStatus'),
      
      // Modal elements
      selectorModal: document.getElementById('selectorModal'),
      modalTitle: document.getElementById('modalTitle'),
      modalClose: document.getElementById('modalClose'),
      modalCancel: document.getElementById('modalCancel'),
      modalSave: document.getElementById('modalSave'),
      selectorInput: document.getElementById('selectorInput'),
      domainInput: document.getElementById('domainInput'),
      selectorEnabledInput: document.getElementById('selectorEnabledInput')
    };
    
    // Setup event listeners
    this.setupEventListeners();
    
    // Load settings
    await this.loadSettings();
    
    // Update UI
    this.updateUI();
  }
  
  setupEventListeners() {
    // General settings
    this.elements.enabledToggle.addEventListener('change', () => this.saveSettings());
    this.elements.debounceInput.addEventListener('input', () => this.saveSettings());
    this.elements.toastPositionSelect.addEventListener('change', () => this.saveSettings());
    this.elements.requireKeyToggle.addEventListener('change', () => {
      this.toggleModifierKeyGroup();
      this.saveSettings();
    });
    this.elements.modifierKeySelect.addEventListener('change', () => this.saveSettings());
    
    // Selector management
    this.elements.addSelectorBtn.addEventListener('click', () => this.openSelectorModal());
    
    // Import/Export
    this.elements.exportBtn.addEventListener('click', () => this.exportSettings());
    this.elements.importBtn.addEventListener('click', () => this.elements.importFile.click());
    this.elements.importFile.addEventListener('change', (e) => this.importSettings(e));
    
    // Modal
    this.elements.modalClose.addEventListener('click', () => this.closeSelectorModal());
    this.elements.modalCancel.addEventListener('click', () => this.closeSelectorModal());
    this.elements.modalSave.addEventListener('click', () => this.saveSelectorModal());
    
    // Close modal on overlay click
    this.elements.selectorModal.addEventListener('click', (e) => {
      if (e.target === this.elements.selectorModal) {
        this.closeSelectorModal();
      }
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.elements.selectorModal.classList.contains('active')) {
        this.closeSelectorModal();
      }
    });
  }
  
  async loadSettings() {
    try {
      const response = await chrome.runtime.sendMessage({ type: 'GET_SETTINGS' });
      if (response.success) {
        this.settings = response.data;
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  }
  
  async saveSettings() {
    // Get values from UI
    this.settings.enabled = this.elements.enabledToggle.checked;
    this.settings.debounceMs = parseInt(this.elements.debounceInput.value) || 1000;
    this.settings.toastPosition = this.elements.toastPositionSelect.value;
    this.settings.requireKeyPress = this.elements.requireKeyToggle.checked;
    this.settings.modifierKey = this.elements.modifierKeySelect.value;
    
    try {
      const response = await chrome.runtime.sendMessage({
        type: 'UPDATE_SETTINGS',
        payload: this.settings
      });
      
      if (response.success) {
        this.showSaveStatus();
        this.updateUI();
      }
    } catch (error) {
      console.error('Failed to save settings:', error);
    }
  }
  
  updateUI() {
    // Update form values
    this.elements.enabledToggle.checked = this.settings.enabled;
    this.elements.debounceInput.value = this.settings.debounceMs;
    this.elements.toastPositionSelect.value = this.settings.toastPosition;
    this.elements.requireKeyToggle.checked = this.settings.requireKeyPress;
    this.elements.modifierKeySelect.value = this.settings.modifierKey;
    
    // Show/hide modifier key group
    this.toggleModifierKeyGroup();
    
    // Update selectors display
    this.updateSelectorsDisplay();
  }
  
  toggleModifierKeyGroup() {
    const isVisible = this.elements.requireKeyToggle.checked;
    this.elements.modifierKeyGroup.style.display = isVisible ? 'block' : 'none';
  }
  
  updateSelectorsDisplay() {
    const container = this.elements.selectorsContainer;
    
    if (this.settings.selectors.length === 0) {
      this.elements.emptyState.style.display = 'flex';
      
      // Ensure the "Add Your First Selector" button has an event listener
      const addFirstBtn = document.getElementById('addFirstSelectorBtn');
      if (addFirstBtn && !addFirstBtn.hasAttribute('data-listener-added')) {
        addFirstBtn.addEventListener('click', () => this.openSelectorModal());
        addFirstBtn.setAttribute('data-listener-added', 'true');
      }
      return;
    }
    
    this.elements.emptyState.style.display = 'none';
    
    const selectorsHTML = this.settings.selectors
      .map(selector => this.createSelectorCard(selector))
      .join('');
    
    container.innerHTML = selectorsHTML;
    
    // Add event listeners to selector cards
    this.setupSelectorCardListeners();
  }
  
  createSelectorCard(selector) {
    return `
      <div class="selector-card ${!selector.enabled ? 'disabled' : ''}" data-id="${selector.id}">
        <div class="selector-header">
          <div class="selector-info">
            <h4>${this.escapeHtml(selector.selector)}</h4>
            <div class="selector-domain">
              ${selector.domain ? `Domain: ${this.escapeHtml(selector.domain)}` : 'All domains'}
            </div>
          </div>
          <div class="selector-actions">
            <button class="btn btn-small btn-secondary edit-selector" data-id="${selector.id}">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
              </svg>
              Edit
            </button>
            <button class="btn btn-small btn-danger delete-selector" data-id="${selector.id}">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="3,6 5,6 21,6"></polyline>
                <path d="M19,6v14a2,2,0,0,1-2,2H7a2,2,0,0,1-2-2V6m3,0V4a2,2,0,0,1,2-2h4a2,2,0,0,1,2,2V6"></path>
              </svg>
              Delete
            </button>
          </div>
        </div>
      </div>
    `;
  }
  
  setupSelectorCardListeners() {
    // Edit buttons
    document.querySelectorAll('.edit-selector').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.closest('button').dataset.id;
        this.editSelector(id);
      });
    });
    
    // Delete buttons
    document.querySelectorAll('.delete-selector').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = e.target.closest('button').dataset.id;
        this.deleteSelector(id);
      });
    });
  }
  
  openSelectorModal(selectorId = null) {
    this.currentEditingId = selectorId;
    
    if (selectorId) {
      // Edit mode
      const selector = this.settings.selectors.find(s => s.id === selectorId);
      if (selector) {
        this.elements.modalTitle.textContent = 'Edit CSS Selector';
        this.elements.selectorInput.value = selector.selector;
        this.elements.domainInput.value = selector.domain || '';
        this.elements.selectorEnabledInput.checked = selector.enabled;
      }
    } else {
      // Add mode
      this.elements.modalTitle.textContent = 'Add CSS Selector';
      this.elements.selectorInput.value = '';
      this.elements.domainInput.value = '';
      this.elements.selectorEnabledInput.checked = true;
    }
    
    this.elements.selectorModal.classList.add('active');
    this.elements.selectorInput.focus();
  }
  
  closeSelectorModal() {
    this.elements.selectorModal.classList.remove('active');
    this.currentEditingId = null;
  }
  
  async saveSelectorModal() {
    const selector = this.elements.selectorInput.value.trim();
    const domain = this.elements.domainInput.value.trim();
    const enabled = this.elements.selectorEnabledInput.checked;
    
    if (!selector) {
      alert('Please enter a CSS selector');
      return;
    }
    
    // Validate CSS selector
    try {
      document.querySelector(selector);
    } catch (error) {
      alert('Invalid CSS selector. Please check your syntax.');
      return;
    }
    
    if (this.currentEditingId) {
      // Edit existing selector
      const index = this.settings.selectors.findIndex(s => s.id === this.currentEditingId);
      if (index !== -1) {
        this.settings.selectors[index] = {
          ...this.settings.selectors[index],
          selector,
          domain: domain || null,
          enabled
        };
      }
    } else {
      // Add new selector
      const newSelector = {
        id: this.generateId(),
        selector,
        domain: domain || null,
        enabled
      };
      this.settings.selectors.push(newSelector);
    }
    
    await this.saveSettings();
    this.closeSelectorModal();
  }
  
  editSelector(id) {
    this.openSelectorModal(id);
  }
  
  async deleteSelector(id) {
    if (confirm('Are you sure you want to delete this selector?')) {
      this.settings.selectors = this.settings.selectors.filter(s => s.id !== id);
      await this.saveSettings();
    }
  }
  
  exportSettings() {
    const dataStr = JSON.stringify(this.settings, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = 'auto-click-settings.json';
    link.click();
    
    URL.revokeObjectURL(link.href);
  }
  
  async importSettings(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    try {
      const text = await file.text();
      const importedSettings = JSON.parse(text);
      
      // Validate imported settings
      if (this.validateSettings(importedSettings)) {
        this.settings = importedSettings;
        await this.saveSettings();
        alert('Settings imported successfully!');
      } else {
        alert('Invalid settings file format.');
      }
    } catch (error) {
      console.error('Import error:', error);
      alert('Failed to import settings. Please check the file format.');
    }
    
    // Reset file input
    event.target.value = '';
  }
  
  validateSettings(settings) {
    return (
      typeof settings.enabled === 'boolean' &&
      typeof settings.debounceMs === 'number' &&
      typeof settings.toastPosition === 'string' &&
      Array.isArray(settings.selectors) &&
      settings.selectors.every(s => 
        typeof s.id === 'string' &&
        typeof s.selector === 'string' &&
        typeof s.enabled === 'boolean' &&
        (s.domain === null || typeof s.domain === 'string')
      )
    );
  }
  
  showSaveStatus() {
    this.elements.saveStatus.classList.add('show');
    setTimeout(() => {
      this.elements.saveStatus.classList.remove('show');
    }, 2000);
  }
  
  generateId() {
    return 'selector_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }
  
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// Initialize options page when DOM is loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new OptionsManager());
} else {
  new OptionsManager();
}
