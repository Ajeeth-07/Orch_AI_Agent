import logger from '../utils/logger.js';

/**
 * LoginOrchestrator - Handles login flow for the UAT portal
 */
export class LoginOrchestrator {
  constructor(browserController, credentials) {
    this.browser = browserController;
    this.credentials = credentials;
  }

  /**
   * Execute login flow
   */
  async login() {
    try {
      logger.info('Starting login process...', { sessionId: this.browser.sessionId });

      // Navigate to portal
      await this.browser.navigateTo(this.credentials.portalUrl);
      
      // Wait for login page to load
      await this.browser.page.waitForLoadState('networkidle');
      await this.browser.takeScreenshot('login-page-loaded');

      // TODO: Update these selectors based on actual portal structure
      // For now, using common selector patterns
      const usernameSelectors = [
        'input[name="username"]',
        'input[type="text"]',
        'input[id*="username"]',
        'input[id*="user"]',
        '#username',
        '#email'
      ];

      const passwordSelectors = [
        'input[name="password"]',
        'input[type="password"]',
        'input[id*="password"]',
        'input[id*="pass"]',
        '#password'
      ];

      const loginButtonSelectors = [
        'button[type="submit"]',
        'button:has-text("Login")',
        'button:has-text("Sign In")',
        'input[type="submit"]',
        '#login-button',
        '.login-button'
      ];

      // Try to find and fill username field
      const usernameField = await this.findElement(usernameSelectors);
      if (!usernameField) {
        throw new Error('Username field not found. Please update selectors.');
      }
      await this.browser.fillField(usernameField, this.credentials.username);
      logger.info('Username filled');

      // Try to find and fill password field
      const passwordField = await this.findElement(passwordSelectors);
      if (!passwordField) {
        throw new Error('Password field not found. Please update selectors.');
      }
      await this.browser.fillField(passwordField, this.credentials.password);
      logger.info('Password filled');

      await this.browser.takeScreenshot('credentials-filled');

      // Try to find and click login button
      const loginButton = await this.findElement(loginButtonSelectors);
      if (!loginButton) {
        throw new Error('Login button not found. Please update selectors.');
      }
      
      await this.browser.click(loginButton);
      logger.info('Login button clicked');

      // Wait for navigation after login
      await this.browser.page.waitForLoadState('networkidle', { timeout: 30000 });
      await this.browser.takeScreenshot('after-login');

      // Verify login success
      const isLoggedIn = await this.verifyLoginSuccess();
      
      if (isLoggedIn) {
        logger.info('Login successful!', { sessionId: this.browser.sessionId });
        return { success: true, message: 'Login successful' };
      } else {
        logger.error('Login verification failed', { sessionId: this.browser.sessionId });
        return { success: false, message: 'Login verification failed' };
      }

    } catch (error) {
      logger.error('Login process failed', { 
        error: error.message, 
        stack: error.stack,
        sessionId: this.browser.sessionId 
      });
      
      await this.browser.takeScreenshot('login-error');
      
      return { 
        success: false, 
        message: error.message,
        error: error 
      };
    }
  }

  /**
   * Try to find element from multiple selectors
   */
  async findElement(selectors) {
    for (const selector of selectors) {
      try {
        const element = await this.browser.page.$(selector);
        if (element) {
          logger.debug(`Found element with selector: ${selector}`);
          return selector;
        }
      } catch (error) {
        // Continue to next selector
        continue;
      }
    }
    return null;
  }

  /**
   * Verify login was successful
   */
  async verifyLoginSuccess() {
    try {
      // Common indicators of successful login
      const successIndicators = [
        // Check if URL changed (not on login page anymore)
        async () => {
          const currentUrl = this.browser.page.url();
          return !currentUrl.includes('login') && currentUrl !== this.credentials.portalUrl;
        },
        // Check for dashboard/home elements
        async () => {
          const dashboardSelectors = [
            '[class*="dashboard"]',
            '[id*="dashboard"]',
            '[class*="home"]',
            'nav',
            '.navbar',
            '#main-content'
          ];
          
          for (const selector of dashboardSelectors) {
            const element = await this.browser.page.$(selector);
            if (element) return true;
          }
          return false;
        },
        // Check for logout button (indicates logged in state)
        async () => {
          const logoutSelectors = [
            'button:has-text("Logout")',
            'a:has-text("Logout")',
            'button:has-text("Sign Out")',
            'a:has-text("Sign Out")'
          ];
          
          for (const selector of logoutSelectors) {
            const element = await this.browser.page.$(selector);
            if (element) return true;
          }
          return false;
        }
      ];

      // Try each verification method
      for (const check of successIndicators) {
        const result = await check();
        if (result) {
          logger.debug('Login verified successfully');
          return true;
        }
      }

      // If none of the checks passed, login might have failed
      logger.warn('Could not verify login success with standard checks');
      
      // Take a screenshot for manual verification
      const screenshotPath = await this.browser.takeScreenshot('login-verification');
      logger.info(`Please manually verify login status from screenshot: ${screenshotPath}`);
      
      return false;

    } catch (error) {
      logger.error('Error during login verification', { error: error.message });
      return false;
    }
  }

  /**
   * Get current page title
   */
  async getPageTitle() {
    return await this.browser.page.title();
  }

  /**
   * Get current URL
   */
  async getCurrentUrl() {
    return this.browser.page.url();
  }
}
