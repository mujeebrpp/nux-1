/**
 * @type {import('@playwright/test').PlaywrightTestConfig}
 *
 * The local domains normally resolve through the Windows hosts file. Playwright
 * launches Chromium with `--host-resolver-rules=MAP * ~NOTFOUND`, which makes
 * every hostname deliberately unresolvable so that typos fail loudly instead
 * of leaking to the internet.
 *
 * The suite therefore re-declares the two platform domains explicitly, using
 * the address the hosts file currently points them at (127.0.0.1 or ::1). The
 * catch-all `MAP * ~NOTFOUND` stays behind them, because the first matching
 * rule wins in Chromium, so only the platform domains are mapped and any other
 * hostname still fails instead of leaking to the internet.
 *
 * Set NUX_E2E_HOST to map the domains to a different address instead, for
 * example when the hosts file has not been updated yet.
 */
const fs = require('fs');
const path = require('path');

const HOSTS_FILE = path.join(
  process.env.SystemRoot || 'C:\\Windows',
  'System32',
  'drivers',
  'etc',
  'hosts'
);

const DOMAINS = ['app.nux.localdev', 'api.nux.localdev'];
const CATCH_ALL = 'MAP * ~NOTFOUND, EXCLUDE localhost';

function readHostsAddress(domain) {
  try {
    const contents = fs.readFileSync(HOSTS_FILE, 'utf8');
    for (const rawLine of contents.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) {
        continue;
      }
      const parts = line.split(/\s+/);
      if (parts.length < 2 || !parts.slice(1).includes(domain)) {
        continue;
      }
      const address = parts[0];
      // Chromium wants IPv6 literals in brackets.
      return address.includes(':') ? `[${address}]` : address;
    }
  } catch (error) {
    console.warn(`Could not read ${HOSTS_FILE}: ${error.message}`);
  }
  return null;
}

function buildResolverRules() {
  const override = process.env.NUX_E2E_HOST;
  const rules = [];

  if (override) {
    for (const domain of DOMAINS) {
      rules.push(`MAP ${domain} ${override}`);
    }
  } else {
    for (const domain of DOMAINS) {
      const address = readHostsAddress(domain);
      if (!address) {
        console.warn(
          `No hosts file entry for ${domain}. Add it with scripts/setup-hosts.ps1, ` +
            'or set NUX_E2E_HOST to run the suite against a different address.'
        );
        continue;
      }
      rules.push(`MAP ${domain} ${address}`);
    }
  }

  return [`--host-resolver-rules=${[...rules, CATCH_ALL].join(', ')}`];
}

module.exports = {
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'list',
  use: {
    baseURL: 'https://app.nux.localdev',
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        browserName: 'chromium',
        launchOptions: { args: buildResolverRules() },
      },
    },
  ],
};
