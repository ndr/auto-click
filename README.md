# Auto-Click Chrome Extension

A Chrome extension that automatically clicks specified elements when you hover over browser pages. Perfect for automation, testing, and accessibility assistance.

## Features

- 🖱️ **Automatic Element Clicking**: Hover over any browser page to trigger clicks
- 🎯 **CSS Selector Support**: Use any valid CSS selector to target elements
- 🌐 **Domain Filtering**: Configure selectors for specific domains or globally
- ⏱️ **Debounce Control**: Configurable delay to prevent accidental triggers
- 🎨 **Toast Notifications**: Visual feedback with configurable positioning
- 🔧 **Easy Management**: Intuitive popup and options page interface
- 📤 **Import/Export**: Backup and share your configurations

## Installation

### From Source

1. **Download or Clone** this repository to your local machine
2. **Open Chrome** and navigate to `chrome://extensions/`
3. **Enable Developer Mode** by toggling the switch in the top right
4. **Click "Load unpacked"** and select the extension folder
5. **Pin the extension** to your toolbar for easy access

### Usage

1. **Click the extension icon** to open the popup
2. **Toggle "Enable Auto-Click"** to activate the extension
3. **Click "Open Settings"** to configure CSS selectors
4. **Add selectors** using the "Add Selector" button
5. **Hover over any webpage** to trigger automatic clicking

## Configuration

### General Settings

- **Enable Extension**: Master on/off switch
- **Hover Debounce Delay**: Time to wait after hover before clicking (default: 1000ms)
- **Toast Position**: Where success/error notifications appear

### CSS Selectors

Add CSS selectors to target specific elements:

- **Selector**: Any valid CSS selector (e.g., `.cta-button`, `#submit-btn`)
- **Domain**: Optional domain restriction (e.g., `example.com`)
- **Enabled**: Toggle individual selectors on/off

### Examples

| Selector | Description |
|----------|-------------|
| `.cta-button` | Elements with class "cta-button" |
| `#submit-btn` | Element with ID "submit-btn" |
| `button[type="submit"]` | All submit buttons |
| `a.download-link` | Links with class "download-link" |
| `.modal .close-button` | Close buttons inside modals |

## How It Works

1. **Hover Detection**: The extension detects when you move your mouse over a browser page
2. **Debounce Wait**: After the configured delay, it searches for matching elements
3. **Priority System**: Domain-specific selectors are tried first, then global ones
4. **Element Clicking**: The first matching, clickable element is clicked
5. **User Feedback**: A toast notification shows the result

## Permissions

The extension requires these permissions:

- **Active Tab**: Access to the currently active tab
- **Tabs**: Tab management and querying
- **Storage**: Save your settings persistently
- **Scripting**: Inject content scripts for clicking functionality
- **Host Permissions**: Access websites to perform clicks

## Development

### Project Structure

```
├── manifest.json              # Extension configuration
├── background/
│   └── service-worker.js      # Background script
├── content/
│   └── content-script.js      # Content script for clicking
├── popup/
│   ├── popup.html            # Extension popup
│   ├── popup.css             # Popup styles
│   └── popup.js              # Popup functionality
├── options/
│   ├── options.html          # Settings page
│   ├── options.css           # Settings styles
│   └── options.js            # Settings functionality
└── assets/
    └── icons/                # Extension icons
```

### Architecture

- **Background Script**: Manages settings, tab monitoring, and message routing
- **Content Script**: Handles hover detection, element clicking, and toast notifications
- **Popup Interface**: Quick enable/disable and status display
- **Options Page**: Comprehensive settings management

## Troubleshooting

### Common Issues

**Extension not clicking elements:**
- Verify the CSS selector is correct
- Check that elements are visible and clickable
- Ensure the extension is enabled
- Check domain filtering settings

**Toast notifications not appearing:**
- Verify toast position setting
- Check browser console for errors
- Ensure content script is injected

**Settings not saving:**
- Check Chrome storage permissions
- Try disabling and re-enabling the extension
- Check browser console for errors

### Debug Mode

1. Open Chrome DevTools (F12)
2. Check the Console tab for error messages
3. Use the popup's "Test Click" button to verify functionality

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly across different websites
5. Submit a pull request

## License

This project is open source and available under the MIT License.

## Support

For issues, feature requests, or questions:
- Create an issue in the repository
- Check existing issues for solutions
- Review the troubleshooting section above

---

**Note**: This extension is designed for legitimate automation and accessibility purposes. Please use responsibly and in accordance with website terms of service.
