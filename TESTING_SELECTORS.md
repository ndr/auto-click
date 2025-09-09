# Testing Selectors for Auto-Click Extension

Here are 5 popular domains with their specific CSS selectors for manual testing. These selectors target common interactive elements on real websites.

## 1. GitHub (github.com)

### Common Selectors:
- **Sign In Button**: `.HeaderMenu-link--sign-in`
- **Search Button**: `.header-search-button`
- **Star Button**: `.js-toggler-target`
- **Watch Button**: `[data-ga-click*="watch"]`
- **Fork Button**: `.js-social-form button`
- **Code Button**: `.js-get-repo-select-menu`
- **Issues Tab**: `[data-tab-item="issues"]`
- **Pull Requests**: `[data-tab-item="pull-requests"]`

### Test Configuration:
```
Domain: github.com
Selector: .HeaderMenu-link--sign-in
Description: Clicks the sign-in button
```

## 2. YouTube (youtube.com)

### Common Selectors:
- **Search Button**: `#search-icon-legacy`
- **Subscribe Button**: `.ytd-subscribe-button-renderer button`
- **Like Button**: `ytd-toggle-button-renderer:first-child button`
- **Share Button**: `.ytd-button-renderer[aria-label*="Share"]`
- **Settings Button**: `.ytp-settings-button`
- **Fullscreen Button**: `.ytp-fullscreen-button`
- **Play/Pause Button**: `.ytp-play-button`
- **Menu Button**: `ytd-topbar-menu-button-renderer button`

### Test Configuration:
```
Domain: youtube.com
Selector: #search-icon-legacy
Description: Clicks the search button
```

## 3. Amazon (amazon.com)

### Common Selectors:
- **Search Button**: `#nav-search-submit-button`
- **Add to Cart**: `#add-to-cart-button`
- **Buy Now Button**: `#buy-now-button`
- **Sign In**: `#nav-link-accountList`
- **Cart Button**: `#nav-cart`
- **Menu Button**: `#nav-hamburger-menu`
- **Prime Button**: `#nav-link-prime`
- **Today's Deals**: `[data-csa-c-content-id="nav_cs_gb"]`

### Test Configuration:
```
Domain: amazon.com
Selector: #nav-search-submit-button
Description: Clicks the search button
```

## 4. Stack Overflow (stackoverflow.com)

### Common Selectors:
- **Ask Question**: `.js-ask-question-link`
- **Search Button**: `.s-btn[type="submit"]`
- **Login Button**: `.js-gps-track[data-gps-track*="login"]`
- **Vote Up**: `.js-vote-up-btn`
- **Vote Down**: `.js-vote-down-btn`
- **Add Comment**: `.js-add-link`
- **Tags Filter**: `.js-tag-selector`
- **Sort Button**: `.js-sort-preference-change`

### Test Configuration:
```
Domain: stackoverflow.com
Selector: .js-ask-question-link
Description: Clicks the "Ask Question" button
```

## 5. Twitter/X (twitter.com or x.com)

### Common Selectors:
- **Tweet Button**: `[data-testid="tweetButtonInline"]`
- **Search Button**: `[data-testid="SearchBox_Search_Button"]`
- **Login Button**: `[data-testid="loginButton"]`
- **Sign Up Button**: `[data-testid="signupButton"]`
- **Home Link**: `[data-testid="AppTabBar_Home_Link"]`
- **Profile Link**: `[data-testid="AppTabBar_Profile_Link"]`
- **Like Button**: `[data-testid="like"]`
- **Retweet Button**: `[data-testid="retweet"]`

### Test Configuration:
```
Domain: twitter.com
Selector: [data-testid="tweetButtonInline"]
Description: Clicks the tweet button
```

## Quick Setup Instructions

### Step 1: Install and Enable Extension
1. Load the extension in Chrome (`chrome://extensions/`)
2. Click the extension icon and enable it
3. Set debounce delay to 2000ms (2 seconds) for testing

### Step 2: Add Test Selectors
Open the extension options page and add these configurations:

```
1. Domain: github.com
   Selector: .HeaderMenu-link--sign-in
   Enabled: ✓

2. Domain: youtube.com
   Selector: #search-icon-legacy
   Enabled: ✓

3. Domain: amazon.com
   Selector: #nav-search-submit-button
   Enabled: ✓

4. Domain: stackoverflow.com
   Selector: .js-ask-question-link
   Enabled: ✓

5. Domain: twitter.com
   Selector: [data-testid="tweetButtonInline"]
   Enabled: ✓
```

### Step 3: Test Each Domain
1. Navigate to each website
2. Hover your mouse over the page
3. Wait for the debounce delay
4. Observe the automatic click and toast notification
5. Check that the correct element was clicked

## Additional Test Scenarios

### Global Selectors (No Domain)
Add these selectors without specifying a domain to test global functionality:

```
- Selector: .btn-primary
- Selector: .button
- Selector: input[type="submit"]
- Selector: .cta-button
- Selector: .close, .close-btn
```

### Toast Position Testing
Test different toast positions:
1. Set to "top-right" and test
2. Change to "bottom-left" and test
3. Try "center" position
4. Verify toasts appear in correct positions

### Debounce Testing
1. Set debounce to 500ms - test quick response
2. Set debounce to 3000ms - test delayed response
3. Hover and move mouse away quickly - should not click

## Expected Results

### ✅ Success Indicators:
- Green toast notification appears
- Correct element is clicked/highlighted
- Extension popup shows recent activity
- No console errors in browser DevTools

### ❌ Potential Issues:
- Red toast: "Element not found" or "Not clickable"
- No toast: Content script not injected or extension disabled
- Wrong element clicked: Selector matches multiple elements

## Troubleshooting Tips

1. **Open Browser DevTools** (F12) to check for errors
2. **Test selectors manually** in console: `document.querySelector('your-selector')`
3. **Check element visibility** and clickability
4. **Verify domain spelling** matches exactly
5. **Use the test page** first to verify extension works

## Safety Notes

⚠️ **Important**: These selectors are for testing purposes only. Be respectful of websites' terms of service and don't use automated clicking for:
- Spamming actions
- Bypassing rate limits
- Automated purchasing
- Creating fake engagement

Use responsibly and primarily for legitimate testing and accessibility purposes!

---

**Happy Testing!** 🧪 Start with one domain at a time and gradually add more selectors as you verify functionality.
