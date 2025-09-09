# Technical Context: Auto-Click Chrome Extension

## Technology Stack
- **Framework**: Vanilla JavaScript (for maximum compatibility and performance)
- **UI Framework**: Modern CSS with CSS Grid/Flexbox for settings page
- **Build Tools**: Webpack for bundling (if needed)
- **Extension API**: Chrome Extensions Manifest V3
- **Storage**: Chrome Storage API for persistent settings

## Chrome Extension Architecture
```
├── manifest.json          # Extension configuration
├── background/
│   └── service-worker.js   # Background script for window monitoring
├── content/
│   └── content-script.js   # Injected script for clicking and toasts
├── popup/
│   ├── popup.html         # Extension popup interface
│   ├── popup.js           # Popup logic
│   └── popup.css          # Popup styling
├── options/
│   ├── options.html       # Settings page
│   ├── options.js         # Settings logic
│   └── options.css        # Settings styling
└── assets/
    └── icons/             # Extension icons
```

## Required Permissions
- `activeTab`: Access to currently active tab
- `tabs`: Tab management and querying
- `storage`: Persistent settings storage
- `scripting`: Content script injection
- `host_permissions`: Access to specified domains or all sites

## Key Technical Challenges
1. **Cross-Window Hover Detection**: Browser security limits window focus detection
2. **Content Script Injection**: Dynamic injection into existing tabs
3. **Message Passing**: Communication between background, content, and popup scripts
4. **Toast Implementation**: Non-intrusive notifications in web pages
5. **Debouncing**: Preventing rapid-fire clicks from hover events

## Browser Limitations & Workarounds
- **Hover Detection**: Use `tabs.onActivated` and window focus events as proxies
- **Cross-Origin**: Handle CORS restrictions for different domains
- **Content Security Policy**: Ensure toast styles work across all sites
- **Performance**: Minimize background script resource usage

## Storage Schema
```json
{
  "enabled": boolean,
  "debounceMs": number,
  "selectors": [
    {
      "id": string,
      "selector": string,
      "domain": string (optional),
      "enabled": boolean
    }
  ]
}
```
