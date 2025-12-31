# Bima Agentic AI Tester

An intelligent automation system for testing insurance portals using Gemini 1.5 Flash AI and Playwright browser automation.

## 🎯 Project Overview

This agentic AI system automates the testing of insurance portals by:
- Logging into UAT portals
- Filling PSM (Premium Sum Assured) forms
- Selecting insurance products (Kotak Gain, HDFC Sanchay Par, etc.)
- Testing all product variants and combinations
- Monitoring API calls and validating responses
- Generating comprehensive test reports

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    User Configuration                        │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                     Orchestrator                             │
│  • Reads config & credentials                                │
│  • Initializes Browser Controller                            │
│  • Sets up network monitoring                                │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
┌─────────────────────────────────────────────────────────────┐
│                Intelligence Layer (Gemini 1.5 Flash)         │
│  • Vision-based element detection                            │
│  • Decision making for form filling                          │
│  • Pattern recognition                                       │
└──────────────────────┬──────────────────────────────────────┘
                       │
        ┌──────────────┴──────────────┬──────────────┐
        ▼                             ▼              ▼
┌──────────────┐            ┌──────────────┐  ┌──────────────┐
│ Login Phase  │            │  PSM Phase   │  │ Quote Phase  │
│              │            │              │  │              │
│ • Navigate   │ ────────▶  │ • Fill forms │─▶│ • Select     │
│ • Auth       │            │ • Validate   │  │   product    │
│ • Verify     │            │ • Navigate   │  │ • Fill quote │
└──────────────┘            └──────────────┘  │ • Monitor API│
                                               └──────┬───────┘
                                                      │
                                                      ▼
                                            ┌──────────────────┐
                                            │ Validation Phase │
                                            │ • Check errors   │
                                            │ • Verify data    │
                                            └────────┬─────────┘
                                                     │
                                                     ▼
                                            ┌──────────────────┐
                                            │ Reporting Phase  │
                                            │ • Aggregate logs │
                                            │ • Generate HTML  │
                                            │ • Save artifacts │
                                            └──────────────────┘
```

## 📁 Project Structure

```
Orch_Agent/
├── src/
│   ├── browser/
│   │   └── BrowserController.js      # Playwright browser management
│   ├── orchestrator/
│   │   ├── LoginOrchestrator.js      # Login flow handler
│   │   ├── PSMOrchestrator.js        # PSM form handler (TODO)
│   │   └── QuoteOrchestrator.js      # Quote form handler (TODO)
│   ├── intelligence/
│   │   ├── GeminiClient.js           # Gemini API integration (TODO)
│   │   └── VisionAnalyzer.js         # Vision-based analysis (TODO)
│   ├── utils/
│   │   ├── logger.js                 # Winston logging
│   │   └── helpers.js                # Utility functions (TODO)
│   ├── index.js                      # Main entry point (TODO)
│   └── test-login.js                 # Login test script
├── config/
│   └── test-scenarios.json           # Test scenarios configuration
├── logs/                             # Log files (auto-generated)
├── screenshots/                      # Screenshots (auto-generated)
├── reports/                          # HTML reports (auto-generated)
├── .env                              # Environment variables (create from .env.example)
├── .env.example                      # Environment template
├── package.json                      # Dependencies
└── README.md                         # This file
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- Git installed
- UAT portal credentials

### Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Install Playwright browsers:**
   ```bash
   npm run install:browsers
   ```

3. **Configure environment variables:**
   ```bash
   # Copy the example file
   cp .env.example .env
   
   # Edit .env and add your credentials
   # Required fields:
   # - UAT_PORTAL_URL
   # - UAT_USERNAME
   # - UAT_PASSWORD
   # - GEMINI_API_KEY (for AI features)
   ```

### Running the Login Test

Test the basic login functionality:

```bash
npm run test:login
```

This will:
- Launch a browser (visible by default)
- Navigate to your UAT portal
- Attempt to log in with your credentials
- Take screenshots at each step
- Generate detailed logs

### Configuration

#### Browser Settings (`.env`)

```env
HEADLESS=false              # Set to true for headless mode
BROWSER_TIMEOUT=30000       # Timeout in milliseconds
VIEWPORT_WIDTH=1920         # Browser width
VIEWPORT_HEIGHT=1080        # Browser height
```

#### Test Scenarios (`config/test-scenarios.json`)

Define your test scenarios with product variants:

```json
{
  "scenarios": [
    {
      "id": "kotak-gain-all-variants",
      "insurer": "Kotak",
      "product": "Kotak Gain",
      "variants": [
        { "name": "Assured Income" },
        { "name": "Wealth Creation" },
        { "name": "Second Income" }
      ],
      "psmFields": {
        "annualPremium": "50000",
        "policyTerm": "10"
      }
    }
  ]
}
```

## 📊 Logging

The system generates multiple log files:

- `logs/combined.log` - All logs
- `logs/error.log` - Error logs only
- `logs/session-{sessionId}.log` - Session-specific logs

Log levels: `error`, `warn`, `info`, `debug`

## 🔧 Development

### Current Status

✅ **Completed:**
- Project structure
- Browser controller with Playwright
- Network monitoring (API capture)
- Screenshot automation
- Login orchestrator with intelligent element detection
- Comprehensive logging system
- Test scenarios configuration

🚧 **In Progress:**
- Login flow testing and refinement

📋 **TODO:**
- Gemini AI integration
- PSM form orchestrator
- Quote form orchestrator
- Validation engine
- Combinatorial test generator
- HTML report generator

### Next Steps

1. **Test the login flow** with your actual UAT credentials
2. **Update selectors** in `LoginOrchestrator.js` based on your portal's HTML structure
3. **Integrate Gemini AI** for intelligent form detection
4. **Build PSM orchestrator** for form filling
5. **Implement quote phase** with API monitoring

## 🤖 AI Integration (Coming Soon)

The system will use Gemini 1.5 Flash for:
- **Vision Analysis**: Screenshot analysis to detect form fields
- **Decision Making**: Determine what values to fill
- **Validation**: Verify form submissions and error messages
- **Pattern Learning**: Learn from successful/failed attempts

## 📝 Customization

### Adding New Selectors

If the login test fails, update selectors in `src/orchestrator/LoginOrchestrator.js`:

```javascript
const usernameSelectors = [
  'input[name="username"]',
  '#your-custom-username-id',  // Add your selector here
  // ... more selectors
];
```

### Adding New Test Scenarios

Edit `config/test-scenarios.json` to add more products and variants.

## 🐛 Troubleshooting

**Browser doesn't launch:**
```bash
npm run install:browsers
```

**Login fails:**
1. Check screenshots in `screenshots/` folder
2. Review logs in `logs/session-*.log`
3. Update selectors in `LoginOrchestrator.js`

**Environment variables not loaded:**
- Ensure `.env` file exists in project root
- Check for typos in variable names

## 📄 License

ISC

## 👤 Author

Built for automated insurance portal testing with AI assistance.

---

**Note:** This is Phase 1 (Foundation). More features will be added incrementally.
