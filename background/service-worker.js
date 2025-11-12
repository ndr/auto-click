// Background service worker for Auto-Click Extension

class AutoClickManager {
  constructor() {
    this.defaultSettings = {
      enabled: false,
      debounceMs: 1000,
      toastPosition: 'top-right',
      selectors: []
    };

    this.init();
  }
  
  async init() {
    // Load settings on startup
    const settings = await this.getSettings();
    console.log('Auto-Click Extension initialized with settings:', settings);

    // Setup message listeners
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      this.handleMessage(message, sender, sendResponse);
      return true; // Keep message channel open for async responses
    });

    // Listen for tab updates to inject content script if needed
    chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
      if (changeInfo.status === 'complete' && tab.url && !tab.url.startsWith('chrome://')) {
        this.injectContentScriptIfNeeded(tabId);
      }
    });

    // Create context menu
    this.createContextMenu();
  }
  
  async handleMessage(message, sender, sendResponse) {
    try {
      switch (message.type) {
        case 'GET_SETTINGS':
          const settings = await this.getSettings();
          sendResponse({ success: true, data: settings });
          break;
          
        case 'UPDATE_SETTINGS':
          await this.updateSettings(message.payload);
          sendResponse({ success: true });
          break;
          
        case 'EXECUTE_CLICK':
          await this.executeClick(sender.tab.id, message.payload);
          sendResponse({ success: true });
          break;
          
        case 'CLICK_RESULT':
          // Forward click results to popup if open
          this.broadcastToPopup(message);
          sendResponse({ success: true });
          break;
          
        default:
          sendResponse({ success: false, error: 'Unknown message type' });
      }
    } catch (error) {
      console.error('Error handling message:', error);
      sendResponse({ success: false, error: error.message });
    }
  }
  
  async getSettings() {
    const result = await chrome.storage.sync.get(this.defaultSettings);
    return { ...this.defaultSettings, ...result };
  }
  
  async updateSettings(newSettings) {
    await chrome.storage.sync.set(newSettings);
    
    // Broadcast settings update to all content scripts
    const tabs = await chrome.tabs.query({});
    for (const tab of tabs) {
      if (!tab.url?.startsWith('chrome://')) {
        try {
          await chrome.tabs.sendMessage(tab.id, {
            type: 'SETTINGS_UPDATED',
            payload: newSettings
          });
        } catch (error) {
          // Tab might not have content script injected yet
          console.log('Could not send settings to tab:', tab.id);
        }
      }
    }
  }
  
  async executeClick(tabId, payload) {
    try {
      await chrome.tabs.sendMessage(tabId, {
        type: 'EXECUTE_CLICK',
        payload
      });
    } catch (error) {
      console.error('Failed to execute click in tab:', tabId, error);
    }
  }
  
  async injectContentScriptIfNeeded(tabId) {
    try {
      // Try to ping the content script
      await chrome.tabs.sendMessage(tabId, { type: 'PING' });
    } catch (error) {
      // Content script not present, inject it
      try {
        await chrome.scripting.executeScript({
          target: { tabId },
          files: ['content/content-script.js']
        });
      } catch (injectionError) {
        console.error('Failed to inject content script:', injectionError);
      }
    }
  }
  
  async broadcastToPopup(message) {
    // This would require maintaining popup connections
    // For now, we'll let the popup poll for status updates
    console.log('Broadcasting to popup:', message);
  }

  createContextMenu() {
    // Remove existing menu items first
    chrome.contextMenus.removeAll(() => {
      // Create context menu item
      chrome.contextMenus.create({
        id: 'toggle-autoclick',
        title: 'Enable Auto-Click Overlay',
        contexts: ['page', 'frame'],
        documentUrlPatterns: ['http://*/*', 'https://*/*']
      });

      // Listen for context menu clicks
      chrome.contextMenus.onClicked.addListener((info, tab) => {
        this.handleContextMenuClick(info, tab);
      });
    });
  }

  async handleContextMenuClick(info, tab) {
    if (info.menuItemId === 'toggle-autoclick') {
      const settings = await this.getSettings();
      const newEnabledState = !settings.enabled;

      // Update settings
      await this.updateSettings({ enabled: newEnabledState });

      // Update context menu title
      chrome.contextMenus.update('toggle-autoclick', {
        title: newEnabledState ? 'Disable Auto-Click Overlay' : 'Enable Auto-Click Overlay'
      });

      console.log(`Auto-Click ${newEnabledState ? 'enabled' : 'disabled'} for tab ${tab.id}`);
    }
  }
}

// Initialize the manager
new AutoClickManager();
