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
        selectors: []
      };

      this.hoverTimer = null;
      this.isHovering = false;
      this.toastContainer = null;
      this.overlayButton = null;

      this.init();
    }

  async init() {
    // Get initial settings
    await this.loadSettings();

    // Setup hover detection
    this.setupHoverDetection();

    // Setup message listener
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      this.handleMessage(message, sender, sendResponse);
      return true;
    });

    // Create toast container
    this.createToastContainer();

    // Create overlay button
    this.createOverlayButton();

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

        // Hide overlay if disabled
        if (!this.settings.enabled) {
          this.hideOverlay();
        }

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
        if (!this.isHovering) {
          console.log('Auto-Click: Mouse entered page');
          this.isHovering = true;
          this.startHoverTimer();
        }
        mouseEnterTimeout = null;
      }, 50);
    });

    document.addEventListener('mouseleave', () => {
      // Clear any pending mouseenter timeout
      if (mouseEnterTimeout) {
        clearTimeout(mouseEnterTimeout);
        mouseEnterTimeout = null;
      }

      console.log('Auto-Click: Mouse left page');
      this.isHovering = false;
      this.hideOverlay();
      this.clearHoverTimer();
    });
  }

  startHoverTimer() {
    // Prevent multiple timers
    if (this.hoverTimer) {
      console.log('Auto-Click: Timer already running, skipping...');
      return;
    }

    console.log(`Auto-Click: Starting timer for ${this.settings.debounceMs}ms`);

    this.hoverTimer = setTimeout(() => {
      if (this.isHovering && this.settings.enabled) {
        console.log('Auto-Click: Timer triggered, showing overlay...');
        this.showOverlay();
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

  createOverlayButton() {
    if (this.overlayButton) return;

    this.overlayButton = document.createElement('div');
    this.overlayButton.id = 'auto-click-overlay-button';
    this.overlayButton.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100vw;
      height: 100vh;
      background: rgba(59, 130, 246, 0.3);
      z-index: 2147483647;
      display: none;
      cursor: pointer;
      backdrop-filter: blur(2px);
      -webkit-backdrop-filter: blur(2px);
    `;

    // Create centered text
    const buttonText = document.createElement('div');
    buttonText.style.cssText = `
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: rgba(59, 130, 246, 0.95);
      color: white;
      padding: 30px 60px;
      border-radius: 16px;
      font-size: 32px;
      font-weight: bold;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
      pointer-events: none;
      user-select: none;
    `;
    buttonText.textContent = 'Click to Auto-Click';

    this.overlayButton.appendChild(buttonText);

    // Handle click on overlay
    this.overlayButton.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      console.log('Auto-Click: Overlay clicked, triggering auto-click');
      this.hideOverlay();
      this.triggerAutoClick();
    });

    document.body.appendChild(this.overlayButton);
  }

  showOverlay() {
    if (!this.overlayButton) {
      this.createOverlayButton();
    }
    this.overlayButton.style.display = 'block';
    console.log('Auto-Click: Overlay shown');
  }

  hideOverlay() {
    if (this.overlayButton) {
      this.overlayButton.style.display = 'none';
      console.log('Auto-Click: Overlay hidden');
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
    const errors = [];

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
          const element = elements[0];

          if (this.isElementClickable(element)) {
            console.log(`Auto-Click: Clicking element with selector: ${selectorConfig.selector}`);
            element.click();
            this.showToast(`Successfully clicked: ${selectorConfig.selector}`, 'success');

            // Report success to background
            try {
              chrome.runtime.sendMessage({
                type: 'CLICK_RESULT',
                payload: {
                  success: true,
                  selector: selectorConfig.selector,
                  domain: window.location.hostname,
                  tabId: null
                }
              });
            } catch (error) {
              console.log('Auto-Click: Could not send message to background (extension context invalidated)');
            }

            console.log('Auto-Click: Successfully clicked, returning early');
            return;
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
      z-index: 2147483648;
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
