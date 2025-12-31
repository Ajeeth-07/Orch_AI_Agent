# Quick Setup Guide

## ✅ What's Been Done

1. **Project Structure Created**
   - All directories and files are in place
   - Dependencies installed (Playwright, Winston, Gemini AI client)
   - Playwright Chromium browser installed

2. **Core Components Built**
   - `BrowserController` - Manages browser automation
   - `LoginOrchestrator` - Handles login flow
   - Logger system with session tracking
   - Test scenarios configuration

## 🚀 Next Steps (Do This Now)

### 1. Create Your `.env` File

The `.env` file is gitignored for security. You need to create it manually:

```bash
# In the project root (Orch_Agent folder), create a file named .env
# Copy the contents from .env.example and fill in your credentials
```

**Required fields:**
```env
UAT_PORTAL_URL=https://your-uat-portal-url.com
UAT_USERNAME=your_username_here
UAT_PASSWORD=your_password_here
GEMINI_API_KEY=your_api_key_here  # Optional for now

# Keep these as-is
HEADLESS=false
BROWSER_TIMEOUT=30000
VIEWPORT_WIDTH=1920
VIEWPORT_HEIGHT=1080
LOG_LEVEL=info
```

### 2. Test the Login Flow

Once you've created the `.env` file, run:

```bash
npm run test:login
```

**What will happen:**
- Browser window will open (you'll see it)
- Navigate to your UAT portal
- Attempt to fill username and password
- Click login button
- Verify login success
- Take screenshots at each step
- Keep browser open for 5 seconds
- Generate detailed logs

### 3. Review the Results

After the test runs, check:

1. **Console output** - Shows success/failure and key events
2. **Screenshots** - `screenshots/` folder contains visual proof
3. **Logs** - `logs/session-*.log` has detailed execution log

## 🔧 If Login Test Fails

The `LoginOrchestrator` uses common selector patterns. If it can't find the login fields:

1. **Check the screenshots** to see where it stopped
2. **Look at the logs** for error messages
3. **Update selectors** in `src/orchestrator/LoginOrchestrator.js`:

```javascript
// Around line 20-40, you'll find these arrays:
const usernameSelectors = [
  'input[name="username"]',
  '#your-actual-username-field-id',  // Add your selector here
  // ...
];
```

We can customize the selectors together based on your portal's HTML structure.

## 📁 Project Structure Overview

```
Orch_Agent/
├── src/
│   ├── browser/
│   │   └── BrowserController.js      # ✅ Browser automation
│   ├── orchestrator/
│   │   └── LoginOrchestrator.js      # ✅ Login handler
│   ├── utils/
│   │   └── logger.js                 # ✅ Logging system
│   └── test-login.js                 # ✅ Test script
├── config/
│   └── test-scenarios.json           # ✅ Test configurations
├── .env.example                      # ✅ Template
├── .env                              # ⚠️ YOU NEED TO CREATE THIS
├── package.json                      # ✅ Dependencies
└── README.md                         # ✅ Full documentation
```

## 🎯 What's Next After Login Works

Once login is successful, we'll build:

1. **Gemini AI Integration** - Vision-based form detection
2. **PSM Orchestrator** - Fill premium/sum assured fields
3. **Product Selection** - Navigate to Kotak Gain, HDFC Sanchay Par, etc.
4. **Quote Phase** - Fill quotation forms and monitor APIs
5. **Combinatorial Testing** - Test all variants automatically
6. **HTML Reports** - Beautiful reports with logs and screenshots

## 💡 Tips

- **Headless mode**: Set `HEADLESS=true` in `.env` to run without visible browser
- **Debugging**: Set `LOG_LEVEL=debug` for more detailed logs
- **Screenshots**: All screenshots are saved with timestamps in `screenshots/`
- **API Monitoring**: All API calls are automatically captured and logged

## ❓ Need Help?

If you encounter any issues:
1. Share the error message from console
2. Share the latest screenshot from `screenshots/` folder
3. Share relevant lines from `logs/session-*.log`

I can help you debug and customize the selectors!
