import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';
import logger from '../utils/logger.js';

/**
 * BrowserController - Manages browser lifecycle and interactions
 */
export class BrowserController {
  constructor(config = {}) {
    this.browser = null;
    this.context = null;
    this.page = null;
    this.config = {
      headless: config.headless ?? false,
      timeout: config.timeout ?? 30000,
      viewport: {
        width: config.viewportWidth ?? 1920,
        height: config.viewportHeight ?? 1080
      },
      screenshotDir: config.screenshotDir ?? path.join(process.cwd(), 'screenshots'),
      ...config
    };
    
    // Create screenshot directory
    if (!fs.existsSync(this.config.screenshotDir)) {
      fs.mkdirSync(this.config.screenshotDir, { recursive: true });
    }
    
    this.sessionId = null;
    this.apiLogs = [];
  }

  /**
   * Initialize browser and create new context
   */
  async initialize(sessionId) {
    try {
      this.sessionId = sessionId;
      logger.info('Initializing browser...', { sessionId });

      this.browser = await chromium.launch({
        headless: this.config.headless,
        args: ['--start-maximized']
      });

      this.context = await this.browser.newContext({
        viewport: this.config.viewport,
        recordVideo: this.config.recordVideo ? {
          dir: path.join(process.cwd(), 'videos'),
          size: this.config.viewport
        } : undefined
      });

      // Set default timeout
      this.context.setDefaultTimeout(this.config.timeout);

      // Setup network monitoring
      this.setupNetworkMonitoring();

      this.page = await this.context.newPage();
      
      logger.info('Browser initialized successfully', { sessionId });
      return this.page;
    } catch (error) {
      logger.error('Failed to initialize browser', { error: error.message, sessionId });
      throw error;
    }
  }

  /**
   * Setup network request/response monitoring
   */
  setupNetworkMonitoring() {
    this.context.on('request', (request) => {
      const url = request.url();
      // Log API calls (filter out static resources)
      if (url.includes('/api/') || url.includes('/service/')) {
        logger.debug('API Request', {
          method: request.method(),
          url: url,
          sessionId: this.sessionId
        });
      }
    });

    this.context.on('response', async (response) => {
      const url = response.url();
      // Capture API responses
      if (url.includes('/api/') || url.includes('/service/')) {
        try {
          const status = response.status();
          const body = await response.text().catch(() => 'Unable to read body');
          
          const apiLog = {
            timestamp: new Date().toISOString(),
            method: response.request().method(),
            url: url,
            status: status,
            statusText: response.statusText(),
            body: body
          };
          
          this.apiLogs.push(apiLog);
          
          logger.info('API Response', {
            url: url,
            status: status,
            sessionId: this.sessionId
          });
        } catch (error) {
          logger.warn('Failed to capture API response', { url, error: error.message });
        }
      }
    });
  }

  /**
   * Navigate to URL
   */
  async navigateTo(url, waitUntil = 'networkidle') {
    try {
      logger.info(`Navigating to ${url}`, { sessionId: this.sessionId });
      await this.page.goto(url, { waitUntil });
      await this.takeScreenshot('navigation');
      return true;
    } catch (error) {
      logger.error(`Navigation failed to ${url}`, { error: error.message, sessionId: this.sessionId });
      throw error;
    }
  }

  /**
   * Take screenshot with automatic naming
   */
  async takeScreenshot(name = 'screenshot') {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `${this.sessionId}_${name}_${timestamp}.png`;
      const filepath = path.join(this.config.screenshotDir, filename);
      
      await this.page.screenshot({ path: filepath, fullPage: true });
      logger.debug(`Screenshot saved: ${filename}`, { sessionId: this.sessionId });
      
      return filepath;
    } catch (error) {
      logger.warn('Failed to take screenshot', { error: error.message, sessionId: this.sessionId });
      return null;
    }
  }

  /**
   * Fill input field
   */
  async fillField(selector, value, options = {}) {
    try {
      await this.page.waitForSelector(selector, { timeout: 10000 });
      await this.page.fill(selector, value);
      logger.debug(`Filled field ${selector}`, { value, sessionId: this.sessionId });
      
      if (options.screenshot) {
        await this.takeScreenshot(`filled-${selector.replace(/[^a-zA-Z0-9]/g, '_')}`);
      }
      
      return true;
    } catch (error) {
      logger.error(`Failed to fill field ${selector}`, { error: error.message, sessionId: this.sessionId });
      throw error;
    }
  }

  /**
   * Click element
   */
  async click(selector, options = {}) {
    try {
      await this.page.waitForSelector(selector, { timeout: 10000 });
      await this.page.click(selector);
      logger.debug(`Clicked element ${selector}`, { sessionId: this.sessionId });
      
      if (options.screenshot) {
        await this.takeScreenshot(`clicked-${selector.replace(/[^a-zA-Z0-9]/g, '_')}`);
      }
      
      return true;
    } catch (error) {
      logger.error(`Failed to click element ${selector}`, { error: error.message, sessionId: this.sessionId });
      throw error;
    }
  }

  /**
   * Wait for element
   */
  async waitForElement(selector, timeout = 10000) {
    try {
      await this.page.waitForSelector(selector, { timeout });
      logger.debug(`Element found: ${selector}`, { sessionId: this.sessionId });
      return true;
    } catch (error) {
      logger.error(`Element not found: ${selector}`, { error: error.message, sessionId: this.sessionId });
      return false;
    }
  }

  /**
   * Get API logs
   */
  getApiLogs() {
    return this.apiLogs;
  }

  /**
   * Clear API logs
   */
  clearApiLogs() {
    this.apiLogs = [];
  }

  /**
   * Close browser
   */
  async close() {
    try {
      if (this.page) await this.page.close();
      if (this.context) await this.context.close();
      if (this.browser) await this.browser.close();
      logger.info('Browser closed', { sessionId: this.sessionId });
    } catch (error) {
      logger.error('Error closing browser', { error: error.message, sessionId: this.sessionId });
    }
  }
}
