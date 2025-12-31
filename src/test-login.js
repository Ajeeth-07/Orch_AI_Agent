import dotenv from 'dotenv';
import { BrowserController } from './browser/BrowserController.js';
import { LoginOrchestrator } from './orchestrator/LoginOrchestrator.js';
import logger from './utils/logger.js';
import { createSessionLogger } from './utils/logger.js';

// Load environment variables
dotenv.config();

/**
 * Test script for login functionality
 */
async function testLogin() {
  const sessionId = `login-test-${Date.now()}`;
  const { logger: sessionLogger, logPath } = createSessionLogger(sessionId);
  
  let browser = null;

  try {
    sessionLogger.info('=== Starting Login Test ===');
    sessionLogger.info(`Session ID: ${sessionId}`);
    sessionLogger.info(`Log file: ${logPath}`);

    // Validate environment variables
    if (!process.env.UAT_PORTAL_URL) {
      throw new Error('UAT_PORTAL_URL not set in .env file');
    }
    if (!process.env.UAT_USERNAME) {
      throw new Error('UAT_USERNAME not set in .env file');
    }
    if (!process.env.UAT_PASSWORD) {
      throw new Error('UAT_PASSWORD not set in .env file');
    }

    // Initialize browser
    browser = new BrowserController({
      headless: process.env.HEADLESS === 'true',
      timeout: parseInt(process.env.BROWSER_TIMEOUT) || 30000,
      viewportWidth: parseInt(process.env.VIEWPORT_WIDTH) || 1920,
      viewportHeight: parseInt(process.env.VIEWPORT_HEIGHT) || 1080
    });

    await browser.initialize(sessionId);
    sessionLogger.info('Browser initialized');

    // Setup credentials
    const credentials = {
      portalUrl: process.env.UAT_PORTAL_URL,
      username: process.env.UAT_USERNAME,
      password: process.env.UAT_PASSWORD
    };

    // Create login orchestrator
    const loginOrchestrator = new LoginOrchestrator(browser, credentials);

    // Execute login
    sessionLogger.info('Executing login...');
    const result = await loginOrchestrator.login();

    // Log results
    if (result.success) {
      sessionLogger.info('✅ Login test PASSED');
      sessionLogger.info(`Current URL: ${await loginOrchestrator.getCurrentUrl()}`);
      sessionLogger.info(`Page Title: ${await loginOrchestrator.getPageTitle()}`);
      
      // Keep browser open for a few seconds to see the result
      sessionLogger.info('Keeping browser open for 5 seconds...');
      await new Promise(resolve => setTimeout(resolve, 5000));
    } else {
      sessionLogger.error('❌ Login test FAILED');
      sessionLogger.error(`Reason: ${result.message}`);
    }

    // Display API logs if any
    const apiLogs = browser.getApiLogs();
    if (apiLogs.length > 0) {
      sessionLogger.info(`Captured ${apiLogs.length} API calls`);
      apiLogs.forEach((log, index) => {
        sessionLogger.info(`API Call ${index + 1}:`, {
          method: log.method,
          url: log.url,
          status: log.status
        });
      });
    }

  } catch (error) {
    sessionLogger.error('Test execution failed', {
      error: error.message,
      stack: error.stack
    });
  } finally {
    // Cleanup
    if (browser) {
      sessionLogger.info('Closing browser...');
      await browser.close();
    }
    sessionLogger.info('=== Login Test Complete ===');
    sessionLogger.info(`Full logs available at: ${logPath}`);
  }
}

// Run the test
testLogin().catch(console.error);
