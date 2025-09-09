# Product Context: Auto-Click Chrome Extension

## Problem Statement
Users need an automated way to interact with web elements across multiple browser windows/tabs when hovering over them, without manual clicking. This is particularly useful for:
- Automated testing workflows
- Accessibility assistance
- Productivity automation
- User experience testing

## User Journey
1. **Setup**: User installs extension and opens settings page
2. **Configuration**: User adds CSS selectors (e.g., `.cta-button`) with optional domains
3. **Activation**: User enables the extension and sets debounce timing
4. **Usage**: User hovers over browser windows, extension automatically clicks configured elements
5. **Feedback**: User receives immediate toast notifications about success/failure

## User Experience Goals
- **Intuitive Setup**: Clear, simple interface for managing selectors
- **Reliable Operation**: Consistent clicking behavior across all tabs/windows
- **Immediate Feedback**: Real-time notifications about click results
- **Safety**: Debounce protection against accidental triggers
- **Flexibility**: Domain-specific rules and easy enable/disable controls

## Key Use Cases
1. **Development Testing**: Automatically trigger buttons/links during development
2. **Accessibility**: Assist users with motor difficulties
3. **Workflow Automation**: Streamline repetitive web interactions
4. **A/B Testing**: Automated interaction with different page variants

## Success Metrics
- Extension reliably detects hover events
- Click success rate > 95% for valid selectors
- User can easily manage multiple selector rules
- Toast notifications appear within 500ms of click attempts
- Zero false positives with proper debouncing
