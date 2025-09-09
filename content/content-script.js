// Content script for Auto-Click Extension

// Prevent multiple instances
if (window.autoClickExtensionLoaded) {
  console.log('Auto-Click: Extension already loaded, skipping...');
} else {
  window.autoClickExtensionLoaded = true;
  
  class AutoClickContent {
    constructor() {
      this.settings = {
        enabled: false,
        debounceMs: 1000,
        toastPosition: 'top-right',
        selectors: [],
        requireKeyPress: false,
        modifierKey: 'ctrl' // ctrl, alt, shift, or none
      };
      
      this.hoverTimer = null;
      this.isHovering = false;
      this.hasClickedInCurrentHover = false; // Flag to prevent multiple clicks per hover session
      this.toastContainer = null;
      this.keysPressed = new Set(); // Track pressed keys
      
      this.init();
    }
  
  async init() {
    // Get initial settings
    await this.loadSettings();
    
    // Setup hover detection
    this.setupHoverDetection();
    
    // Setup keyboard detection
    this.setupKeyboardDetection();
    
    // Setup message listener
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      this.handleMessage(message, sender, sendResponse);
      return true;
    });
    
    // Create toast container
    this.createToastContainer();
    
    console.log('Auto-Click content script initialized');
  }
  
  async loadSettings() {
    try {
      const response = await chrome.runtime.sendMessage({ type: 'GET_SETTINGS' });
      if (response && response.success) {
        this.settings = response.data;
        console.log('Auto-Click: Settings loaded:', this.settings);
      }
    } catch (error) {
      console.log('Auto-Click: Could not load settings (extension context may be invalidated)');
    }
  }
  
  handleMessage(message, sender, sendResponse) {
    switch (message.type) {
      case 'PING':
        sendResponse({ success: true });
        break;
        
      case 'SETTINGS_UPDATED':
        this.settings = { ...this.settings, ...message.payload };
        console.log('Auto-Click: Settings updated:', this.settings);
        sendResponse({ success: true });
        break;
        
      case 'EXECUTE_CLICK':
        this.executeClick(message.payload);
        sendResponse({ success: true });
        break;
        
      default:
        sendResponse({ success: false, error: 'Unknown message type' });
    }
  }
  
  setupHoverDetection() {
    let mouseEnterTimeout = null;
    
    // Use document listeners with debouncing to prevent rapid-fire events
    document.addEventListener('mouseenter', () => {
      if (!this.settings.enabled) return;
      
      // Clear any pending mouseenter timeout
      if (mouseEnterTimeout) {
        clearTimeout(mouseEnterTimeout);
      }
      
      // Debounce mouseenter to prevent rapid-fire events
      mouseEnterTimeout = setTimeout(() => {
        if (!this.isHovering) { // Only process if we're not already hovering
          console.log('Auto-Click: Mouse entered page');
          this.isHovering = true;
          this.hasClickedInCurrentHover = false; // Reset click flag for new hover session
          this.startHoverTimer();
        }
        mouseEnterTimeout = null;
      }, 50); // Small delay to debounce mouseenter events
    });
    
    document.addEventListener('mouseleave', () => {
      // Clear any pending mouseenter timeout
      if (mouseEnterTimeout) {
        clearTimeout(mouseEnterTimeout);
        mouseEnterTimeout = null;
      }
      
      console.log('Auto-Click: Mouse left page');
      this.isHovering = false;
      this.hasClickedInCurrentHover = false; // Reset click flag when leaving
      this.clearHoverTimer();
    });
  }
  
  setupKeyboardDetection() {
    // Track key presses
    document.addEventListener('keydown', (event) => {
      // Track modifier keys by their standard names
      if (event.ctrlKey) this.keysPressed.add('ctrl');
      if (event.altKey) this.keysPressed.add('alt');  
      if (event.shiftKey) this.keysPressed.add('shift');
      if (event.metaKey) this.keysPressed.add('meta'); // Cmd on Mac
      
      console.log(`Auto-Click: Key pressed - Keys now active: ${Array.from(this.keysPressed).join(', ')}`);
      console.log(`Auto-Click: Required key: ${this.settings.modifierKey}, Require key press: ${this.settings.requireKeyPress}`);
      
      // If hover timer is waiting and required key is now pressed, trigger immediately
      if (this.hoverTimer && this.settings.requireKeyPress && this.isRequiredKeyPressed()) {
        console.log('Auto-Click: Required key pressed, triggering click immediately');
        this.clearHoverTimer();
        if (this.isHovering && this.settings.enabled && !this.hasClickedInCurrentHover) {
          this.triggerAutoClick();
        }
      }
    });
    
    document.addEventListener('keyup', (event) => {
      // Remove modifier keys when released
      if (!event.ctrlKey) this.keysPressed.delete('ctrl');
      if (!event.altKey) this.keysPressed.delete('alt');
      if (!event.shiftKey) this.keysPressed.delete('shift');
      if (!event.metaKey) this.keysPressed.delete('meta');
      
      console.log(`Auto-Click: Key released - Keys now active: ${Array.from(this.keysPressed).join(', ')}`);
    });
  }
  
  isRequiredKeyPressed() {
    if (!this.settings.requireKeyPress) {
      console.log('Auto-Click: No key requirement, allowing click');
      return true;
    }
    
    const requiredKey = this.settings.modifierKey.toLowerCase();
    const hasKey = this.keysPressed.has(requiredKey);
    console.log(`Auto-Click: Checking for required key '${requiredKey}' - Found: ${hasKey}, Active keys: ${Array.from(this.keysPressed).join(', ')}`);
    return hasKey;
  }
  
  startHoverTimer() {
    // Prevent multiple timers
    if (this.hoverTimer) {
      console.log('Auto-Click: Timer already running, skipping...');
      return;
    }
    
    console.log(`Auto-Click: Starting timer for ${this.settings.debounceMs}ms, hasClicked: ${this.hasClickedInCurrentHover}`);
    
    this.hoverTimer = setTimeout(() => {
      const keyRequirementMet = this.isRequiredKeyPressed();
      
      if (this.isHovering && this.settings.enabled && !this.hasClickedInCurrentHover && keyRequirementMet) {
        console.log('Auto-Click: Timer triggered, executing click...');
        this.triggerAutoClick();
      } else {
        console.log(`Auto-Click: Timer expired but not clicking - hovering: ${this.isHovering}, enabled: ${this.settings.enabled}, hasClicked: ${this.hasClickedInCurrentHover}, keyPressed: ${keyRequirementMet}`);
        
        // If key requirement not met, show helpful message
        //if (this.settings.requireKeyPress && !keyRequirementMet) {
          //this.showToast(`Hold ${this.settings.modifierKey.toUpperCase()} key while hovering to click`, 'info');
        //}
      }
      this.hoverTimer = null;
    }, this.settings.debounceMs);
  }
  
  clearHoverTimer() {
    if (this.hoverTimer) {
      clearTimeout(this.hoverTimer);
      this.hoverTimer = null;
    }
  }
  
  triggerAutoClick() {
    const currentDomain = window.location.hostname;
    
    // Find selectors for current domain
    const domainSelectors = this.settings.selectors.filter(s => 
      s.enabled && s.domain === currentDomain
    );
    
    // Find selectors without domain restriction
    const globalSelectors = this.settings.selectors.filter(s => 
      s.enabled && !s.domain
    );
    
    let selectorsToTry = [];
    
    // Priority: domain-specific selectors first
    if (domainSelectors.length > 0) {
      selectorsToTry = domainSelectors;
    } else if (globalSelectors.length > 0) {
      selectorsToTry = globalSelectors;
    }
    
    if (selectorsToTry.length === 0) {
      this.showToast('No matching selectors for this domain', 'warning');
      return;
    }
    
    // Try to click the first matching element
    this.clickFirstMatchingElement(selectorsToTry);
  }
  
  clickFirstMatchingElement(selectorsToTry) {
    console.log(`Auto-Click: Trying to click from ${selectorsToTry.length} selectors`);
    const errors = []; // Collect errors instead of showing them immediately
    
    for (const selectorConfig of selectorsToTry) {
      console.log(`Auto-Click: Trying selector: ${selectorConfig.selector}`);
      try {
        // First try regular DOM search
        let elements = document.querySelectorAll(selectorConfig.selector);
        console.log(`Auto-Click: Found ${elements.length} elements in main DOM for selector: ${selectorConfig.selector}`);
        
        // If not found in main DOM, search in shadow roots and iframes
        if (elements.length === 0) {
          console.log(`Auto-Click: Searching in shadow DOM and iframes...`);
          elements = this.findElementsInShadowAndIframes(selectorConfig.selector);
          console.log(`Auto-Click: Found ${elements.length} elements in shadow/iframe for selector: ${selectorConfig.selector}`);
        }
        
        if (elements.length > 0) {
          const element = elements[0]; // Click only the first one found
          
          if (this.isElementClickable(element)) {
            console.log(`Auto-Click: Clicking element with selector: ${selectorConfig.selector}`);
            element.click();
            this.hasClickedInCurrentHover = true; // Mark that we've clicked in this hover session
            this.showToast(`Successfully clicked: ${selectorConfig.selector}`, 'success');
            
            // Report success to background (with error handling)
            try {
              chrome.runtime.sendMessage({
                type: 'CLICK_RESULT',
                payload: {
                  success: true,
                  selector: selectorConfig.selector,
                  domain: window.location.hostname,
                  tabId: null // Will be set by background script
                }
              });
            } catch (error) {
              console.log('Auto-Click: Could not send message to background (extension context invalidated)');
            }
            
            console.log('Auto-Click: Successfully clicked, returning early');
            return; // Stop after first successful click - don't show any errors
          } else {
            console.log(`Auto-Click: Element not clickable: ${selectorConfig.selector}`);
            errors.push(`Element not clickable: ${selectorConfig.selector}`);
          }
        } else {
          console.log(`Auto-Click: Element not found anywhere: ${selectorConfig.selector}`);
          errors.push(`Element not found: ${selectorConfig.selector}`);
        }
      } catch (error) {
        console.error('Error with selector:', selectorConfig.selector, error);
        errors.push(`Invalid selector: ${selectorConfig.selector}`);
      }
    }
    
    // Only show error if NO selectors worked
    console.log('Auto-Click: No clickable elements found, showing error');
    this.showToast('No clickable elements found', 'error');
    
    try {
      chrome.runtime.sendMessage({
        type: 'CLICK_RESULT',
        payload: {
          success: false,
          error: 'No clickable elements found',
          domain: window.location.hostname,
          tabId: null
        }
      });
    } catch (error) {
      console.log('Auto-Click: Could not send message to background (extension context invalidated)');
    }
  }
  
  findElementsInShadowAndIframes(selector) {
    const foundElements = [];
    
    // Search in shadow roots
    this.searchInShadowRoots(document, selector, foundElements);
    
    // Search in iframes
    this.searchInIframes(selector, foundElements);
    
    return foundElements;
  }
  
  searchInShadowRoots(rootNode, selector, foundElements) {
    // Find all elements with shadow roots
    const allElements = rootNode.querySelectorAll('*');
    
    for (const element of allElements) {
      if (element.shadowRoot) {
        console.log(`Auto-Click: Searching in shadow root of ${element.tagName}`);
        try {
          // Search within this shadow root
          const shadowElements = element.shadowRoot.querySelectorAll(selector);
          foundElements.push(...shadowElements);
          console.log(`Auto-Click: Found ${shadowElements.length} elements in shadow root`);
          
          // Recursively search for nested shadow roots
          this.searchInShadowRoots(element.shadowRoot, selector, foundElements);
        } catch (error) {
          console.log(`Auto-Click: Error searching shadow root:`, error);
        }
      }
    }
  }
  
  searchInIframes(selector, foundElements) {
    const iframes = document.querySelectorAll('iframe');
    console.log(`Auto-Click: Found ${iframes.length} iframes to search`);
    
    for (const iframe of iframes) {
      try {
        // Check if iframe is accessible (same-origin)
        if (iframe.contentDocument) {
          console.log(`Auto-Click: Searching in iframe: ${iframe.src || 'inline'}`);
          const iframeElements = iframe.contentDocument.querySelectorAll(selector);
          foundElements.push(...iframeElements);
          console.log(`Auto-Click: Found ${iframeElements.length} elements in iframe`);
          
          // Also search for shadow roots within the iframe
          this.searchInShadowRoots(iframe.contentDocument, selector, foundElements);
        } else {
          console.log(`Auto-Click: Cannot access iframe (cross-origin): ${iframe.src}`);
        }
      } catch (error) {
        console.log(`Auto-Click: Error accessing iframe:`, error.message);
      }
    }
  }
  
  isElementClickable(element) {
    // Check if element is visible and not disabled
    const rect = element.getBoundingClientRect();
    const style = window.getComputedStyle(element);
    
    return rect.width > 0 && 
           rect.height > 0 && 
           style.visibility !== 'hidden' && 
           style.display !== 'none' &&
           !element.disabled &&
           !element.hasAttribute('disabled');
  }
  
  createToastContainer() {
    if (this.toastContainer) return;
    
    this.toastContainer = document.createElement('div');
    this.toastContainer.id = 'auto-click-toast-container';
    this.toastContainer.style.cssText = `
      position: fixed;
      z-index: 10000;
      pointer-events: none;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    `;
    
    this.updateToastPosition();
    document.body.appendChild(this.toastContainer);
  }
  
  updateToastPosition() {
    if (!this.toastContainer) return;
    
    const positions = {
      'top-left': 'top: 20px; left: 20px;',
      'top-right': 'top: 20px; right: 20px;',
      'bottom-left': 'bottom: 20px; left: 20px;',
      'bottom-right': 'bottom: 20px; right: 20px;',
      'center': 'top: 50%; left: 50%; transform: translate(-50%, -50%);'
    };
    
    const positionStyle = positions[this.settings.toastPosition] || positions['top-right'];
    this.toastContainer.style.cssText += positionStyle;
  }
  
  showToast(message, type = 'info') {
    if (!this.toastContainer) this.createToastContainer();
    
    const toast = document.createElement('div');
    const colors = {
      success: '#10B981',
      error: '#EF4444',
      warning: '#F59E0B',
      info: '#3B82F6'
    };
    
    toast.style.cssText = `
      background: ${colors[type] || colors.info};
      color: white;
      padding: 12px 16px;
      border-radius: 6px;
      margin-bottom: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      font-size: 14px;
      font-weight: 500;
      max-width: 300px;
      word-wrap: break-word;
      opacity: 0;
      transform: translateX(${this.settings.toastPosition.includes('right') ? '100px' : '-100px'});
      transition: all 0.3s ease;
    `;
    
    toast.textContent = message;
    this.toastContainer.appendChild(toast);
    
    // Trigger animation
    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateX(0)';
    });
    
    // Remove toast after 4 seconds
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = `translateX(${this.settings.toastPosition.includes('right') ? '100px' : '-100px'})`;
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    }, 4000);
  }
  }

  // Initialize content script
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => new AutoClickContent());
  } else {
    new AutoClickContent();
  }
}
