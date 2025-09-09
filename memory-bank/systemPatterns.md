# System Patterns: Auto-Click Chrome Extension

## Architecture Overview
The extension follows a distributed architecture with multiple components communicating via Chrome's message passing system.

```mermaid
graph TB
    BG[Background Script] --> CS[Content Scripts]
    BG --> P[Popup]
    BG --> O[Options Page]
    CS --> BG
    P --> BG
    O --> BG
    ST[Storage] --> BG
    BG --> ST
```

## Component Responsibilities

### Background Script (Service Worker)
- **Window/Tab Monitoring**: Track active tabs and window focus
- **Settings Management**: Centralized storage and retrieval
- **Message Routing**: Coordinate between popup, options, and content scripts
- **Content Script Injection**: Dynamically inject scripts into tabs

### Content Scripts
- **Element Clicking**: Execute CSS selector-based clicks
- **Toast Notifications**: Display success/error feedback
- **DOM Monitoring**: Ensure elements exist before clicking
- **Debounce Handling**: Prevent rapid-fire clicks

### Popup Interface
- **Quick Toggle**: Enable/disable extension
- **Status Display**: Show current settings and active selectors
- **Quick Actions**: Access to options page

### Options Page
- **Selector Management**: Add, edit, remove CSS selectors
- **Domain Configuration**: Optional domain filtering
- **Debounce Settings**: Configure delay timing
- **Import/Export**: Backup and restore configurations

## Message Passing Patterns

### Settings Updates
```javascript
// Options → Background → Content Scripts
{
  type: 'SETTINGS_UPDATED',
  payload: { enabled, debounceMs, selectors }
}
```

### Click Execution
```javascript
// Background → Content Script
{
  type: 'EXECUTE_CLICK',
  payload: { selectors, debounceMs }
}
```

### Feedback
```javascript
// Content Script → Background → Popup
{
  type: 'CLICK_RESULT',
  payload: { success, selector, error, tabId }
}
```

## Data Flow Patterns

### Initialization
1. Background script loads settings from storage
2. Content scripts injected into active tabs
3. Settings synchronized across all components

### User Interaction
1. User hovers over browser window (detected via tab activation)
2. Background script triggers click execution
3. Content script attempts element click with debouncing
4. Result communicated back via message passing
5. Toast notification displayed in target tab

### Configuration Changes
1. User modifies settings in options page
2. Settings saved to Chrome storage
3. Background script broadcasts updates
4. All components update their local state

## Error Handling Patterns
- **Graceful Degradation**: Continue working even if some selectors fail
- **User Feedback**: Always provide clear success/error messages
- **Retry Logic**: Attempt clicks multiple times for dynamic content
- **Validation**: Ensure CSS selectors are valid before execution
