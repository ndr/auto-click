# Project Brief: Auto-Click Chrome Extension

## Core Requirements
A Chrome extension that automatically clicks specified elements when users hover over browser windows/tabs, with configurable settings and real-time feedback.

## Key Features
1. **Multi-Window Detection**: Detect when user hovers over any browser window/tab
2. **Programmatic Element Clicking**: Automatically click specified CSS selectors
3. **Settings Management UI**: Extension popup/options page for configuration
4. **Selector Configuration**: Add/remove CSS selectors with optional domain filtering
5. **Debounce Control**: Configurable delay to prevent accidental triggers
6. **Toast Notifications**: Success/error feedback in target tabs

## Technical Constraints
- Must work across multiple browser windows/tabs
- Requires Chrome extension permissions for tab access and content injection
- Needs cross-tab communication for hover detection
- Real-time UI updates for settings management

## Success Criteria
- Extension detects hover over any browser window reliably
- Clicks configured elements with appropriate debouncing
- Provides clear feedback via toast notifications
- Settings are persistent and easily manageable
- Works across different domains with optional filtering

## Architecture Considerations
- Background script for window/tab monitoring
- Content scripts for element interaction and toasts
- Popup/options page for settings management
- Storage for persistent configuration
- Message passing between components
