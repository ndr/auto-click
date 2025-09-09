# Active Context: Auto-Click Chrome Extension

## Current Focus
Building a Chrome extension that automatically clicks elements when user hovers over browser page boundaries, with configurable selectors, domain filtering, and toast notifications.

## Clarified Requirements
1. **Hover Detection**: Mouse movement over browser window boundary (page area)
2. **Multiple Selectors**: Click only the first matching element found
3. **Toast Positioning**: Configurable (top-left, top-right, bottom-left, bottom-right, center)
4. **Domain Matching**: Exact domain matching only (`example.com`)
5. **Click Logic**: 
   - If user hovers and stays for debounce delay, click elements
   - Priority: Domain-specific selectors first, then fallback to non-domain selectors
   - Click first matching element from combined selector list
6. **UI**: Popup interface on extension icon click

## Implementation Strategy
- Use `mouseenter`/`mouseleave` events on document body for boundary detection
- Implement debounced clicking with configurable delay
- Domain-specific selector prioritization with fallback logic
- Configurable toast positioning system
- Chrome Storage API for persistent settings

## Key Technical Decisions
- **Manifest V3**: For future compatibility
- **Vanilla JavaScript**: Maximum performance and compatibility
- **Event-driven Architecture**: Message passing between components
- **Graceful Fallbacks**: Handle missing elements and failed clicks

## Active Development
Starting with project structure and core extension files, then building out functionality incrementally.