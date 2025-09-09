# Installation Guide - Auto-Click Chrome Extension

## Quick Installation Steps

### 1. Prepare the Extension
- Ensure all files are in the project directory
- Verify that `manifest.json` is in the root folder

### 2. Load Extension in Chrome
1. Open Chrome browser
2. Navigate to `chrome://extensions/`
3. Enable **Developer mode** (toggle in top-right corner)
4. Click **"Load unpacked"**
5. Select this project folder (`/Users/andrii.cherepovskyi/nikita`)
6. The extension should appear in your extensions list

### 3. Pin Extension (Recommended)
1. Click the puzzle piece icon in Chrome toolbar
2. Find "Auto-Click Extension" in the list
3. Click the pin icon to pin it to your toolbar

### 4. Initial Setup
1. Click the extension icon in your toolbar
2. Click **"Open Settings"** to configure selectors
3. Add your first CSS selector (try `.cta-button` for testing)
4. Enable the extension using the toggle

### 5. Test the Extension
1. Open the included `test-page.html` in Chrome
2. Enable the extension via the popup
3. Hover over the test page
4. Watch for toast notifications and automatic clicks

## Configuration Examples

### Basic Selectors
- `.cta-button` - Elements with class "cta-button"
- `#submit-btn` - Element with ID "submit-btn"
- `button[type="submit"]` - All submit buttons

### Domain-Specific Setup
- **Selector**: `.buy-now`
- **Domain**: `example.com`
- **Result**: Only clicks `.buy-now` on example.com

### Global Setup
- **Selector**: `.close-modal`
- **Domain**: (leave empty)
- **Result**: Clicks `.close-modal` on any website

## Troubleshooting

### Extension Not Loading
- Check that `manifest.json` exists in root folder
- Verify Developer mode is enabled
- Try refreshing the extensions page

### Not Clicking Elements
- Verify extension is enabled (popup toggle)
- Check CSS selector syntax
- Ensure elements are visible and clickable
- Check domain filtering settings

### No Toast Notifications
- Check toast position setting in options
- Verify content script is injected (check browser console)
- Try refreshing the page

## Usage Tips

1. **Start Simple**: Begin with basic selectors like `.button` or `#submit`
2. **Test First**: Use the test page to verify your selectors work
3. **Domain Specific**: Use domain filtering for site-specific automation
4. **Debounce Timing**: Adjust delay if clicks happen too quickly/slowly
5. **Toast Position**: Choose a position that doesn't interfere with page content

## Next Steps

After installation:
1. Configure your first selector
2. Test on the provided test page
3. Add selectors for your target websites
4. Adjust debounce timing as needed
5. Export settings as backup

---

**Ready to use!** Your Auto-Click Chrome Extension is now installed and configured.
