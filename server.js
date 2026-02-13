const express = require('express');
const cors = require('cors');
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);
const { normalizeBrand, checkBloatware, BRAND_ALIASES } = require('./bloatware-db');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Known bloatware packages (common across Android devices)
const BLOATWARE_PACKAGES = [
      'com.facebook.katana',
      'com.facebook.system',
      'com.facebook.appmanager',
      'com.facebook.services',
      'com.netflix.mediaclient',
      'com.netflix.partner.activation',
      'com.amazon.mShop.android.shopping',
      'com.amazon.avod.thirdpartyclient',
      'com.microsoft.office.excel',
      'com.microsoft.office.word',
      'com.microsoft.office.powerpoint',
      'com.linkedin.android',
      'com.spotify.music',
      'com.opera.browser',
      'com.opera.mini.native',
      'com.UCMobile.intl',
      'com.truecaller',
      'com.cleanmaster.mguard',
      'com.cheetahmobile.security',
      'com.duapps.cleaner',
      'com.samsung.android.game.gamehome',
      'com.samsung.android.game.gametools',
      'com.samsung.android.bixby.agent',
      'com.samsung.android.visionintelligence',
      'com.samsung.android.app.spage',
      'com.miui.analytics',
      'com.xiaomi.mipicks',
      'com.xiaomi.miplay_client',
      'com.miui.videoplayer',
      'com.miui.player',
      'com.android.browser'
];

// Important system apps that should not be uninstalled
const IMPORTANT_PACKAGES = [
      'com.android.systemui',
      'com.android.settings',
      'com.android.vending',
      'com.google.android.gms',
      'com.google.android.gsf',
      'com.android.phone',
      'com.android.contacts',
      'com.android.mms',
      'com.android.launcher',
      'android',
      'com.android.keychain',
      'com.android.providers.settings',
      'com.android.providers.contacts',
      'com.android.providers.telephony',
      'com.android.inputmethod'
];

// Execute ADB command
async function executeADB(command) {
      try {
            const { stdout, stderr } = await execPromise(`adb ${command}`);
            return { success: true, output: stdout, error: stderr };
      } catch (error) {
            return { success: false, error: error.message };
      }
}



// Check if package is bloatware for a specific brand
function isBrandBloatware(packageName, brand) {
      if (!brand || !BRAND_BLOATWARE[brand]) return null;

      const brandData = BRAND_BLOATWARE[brand];

      if (brandData.safe.some(pkg => packageName.includes(pkg))) {
            return 'safe';
      }
      if (brandData.recommended.some(pkg => packageName.includes(pkg))) {
            return 'recommended';
      }
      if (brandData.advanced.some(pkg => packageName.includes(pkg))) {
            return 'advanced';
      }

      return null;
}



// API Routes

// Detect Device
app.get('/api/device/detect', async (req, res) => {
      try {
            // Check if device is connected
            const devicesResult = await executeADB('devices');

            if (!devicesResult.success) {
                  return res.json({ success: false, message: 'ADB not available' });
            }

            const lines = devicesResult.output.split('\n').filter(line => line.trim() && !line.includes('List of devices'));

            if (lines.length === 0) {
                  return res.json({ success: false, message: 'No device connected' });
            }

            const deviceSerial = lines[0].split('\t')[0];

            // Get device info
            const modelResult = await executeADB('shell getprop ro.product.model');
            const versionResult = await executeADB('shell getprop ro.build.version.release');
            const batteryResult = await executeADB('shell dumpsys battery | grep level');
            const manufacturerResult = await executeADB('shell getprop ro.product.manufacturer');
            const brandResult = await executeADB('shell getprop ro.product.brand');

            const model = modelResult.output.trim();
            const androidVersion = versionResult.output.trim();
            const batteryMatch = batteryResult.output.match(/level: (\d+)/);
            const battery = batteryMatch ? batteryMatch[1] : null;
            const manufacturer = manufacturerResult.output.trim();
            const brandName = brandResult.output.trim();

            // Normalize brand
            const normalizedBrand = normalizeBrand(manufacturer || brandName);

            res.json({
                  success: true,
                  device: {
                        serial: deviceSerial,
                        model: model || 'Unknown',
                        androidVersion: androidVersion || 'Unknown',
                        battery: battery,
                        manufacturer: manufacturer || 'Unknown',
                        brand: normalizedBrand || manufacturer || brandName || 'Unknown'
                  }
            });
      } catch (error) {
            res.json({ success: false, message: error.message });
      }
});

// List Apps - OPTIMIZED VERSION with UAD Bloatware Detection
app.get('/api/apps/list', async (req, res) => {
      try {
            const brand = req.query.brand || null; // Get brand from query parameter
            console.log(`Fetching package list for brand: ${brand || 'any'}...`);
            // Get all packages
            const packagesResult = await executeADB('shell pm list packages -f');

            if (!packagesResult.success) {
                  return res.json({ success: false, message: 'Failed to list packages' });
            }

            const lines = packagesResult.output.split('\n').filter(line => line.trim());
            const apps = [];

            console.log(`Processing ${lines.length} packages...`);

            for (const line of lines) {
                  // Format: package:/path/to/apk=com.example.app
                  const match = line.match(/package:(.+)=(.+)/);
                  if (!match) continue;

                  const packageName = match[2].trim();
                  const apkPath = match[1].trim();

                  // Generate app name from package name (FAST - no ADB calls)
                  let appName = packageName;

                  // Try to extract a meaningful name from the package
                  const parts = packageName.split('.');
                  if (parts.length > 2) {
                        // Use the last part or second-to-last part as the app name
                        appName = parts[parts.length - 1];
                        // If last part is generic, try second-to-last
                        if (['app', 'client', 'android', 'mobile'].includes(appName.toLowerCase())) {
                              appName = parts[parts.length - 2];
                        }
                  }

                  // Determine if system app
                  const isSystem = apkPath.includes('/system/') ||
                        apkPath.includes('/vendor/') ||
                        apkPath.includes('/product/') ||
                        apkPath.includes('/system_ext/');

                  // Get app size (in bytes) using stat for faster performance
                  let size = 0;
                  try {
                        const sizeResult = await executeADB(`shell stat -c %s "${apkPath}" 2>/dev/null`);
                        if (sizeResult.success && sizeResult.output) {
                              const sizeValue = parseInt(sizeResult.output.trim());
                              if (!isNaN(sizeValue)) {
                                    size = sizeValue;
                              }
                        }
                  } catch (error) {
                        // Size fetch failed, continue without it
                  }

                  // Check if bloatware using UAD database
                  const bloatwareInfo = checkBloatware(packageName, brand);

                  // Check if important
                  const isImportant = IMPORTANT_PACKAGES.some(important =>
                        packageName.toLowerCase().includes(important.toLowerCase())
                  );

                  apps.push({
                        package: packageName,
                        name: formatAppName(appName),
                        isSystem,
                        size: size,
                        isBloatware: bloatwareInfo.isBloatware,
                        bloatwareLevel: bloatwareInfo.isBloatware ? bloatwareInfo.level : null,
                        bloatwareDescription: bloatwareInfo.isBloatware ? bloatwareInfo.description : null,
                        isBrandSpecific: bloatwareInfo.isBloatware ? bloatwareInfo.isBrandSpecific : false,
                        isImportant,
                        path: apkPath
                  });
            }

            // Sort apps: user apps first, then by name
            apps.sort((a, b) => {
                  if (a.isSystem !== b.isSystem) {
                        return a.isSystem ? 1 : -1;
                  }
                  return a.name.localeCompare(b.name);
            });

            console.log(`Returning ${apps.length} apps`);
            res.json({ success: true, apps, brand: brand });
      } catch (error) {
            console.error('Error listing apps:', error);
            res.json({ success: false, message: error.message });
      }
});

// Uninstall App
app.post('/api/apps/uninstall', async (req, res) => {
      try {
            const { package: packageName } = req.body;

            if (!packageName) {
                  return res.json({ success: false, message: 'Package name required' });
            }

            // Check if important
            const isImportant = IMPORTANT_PACKAGES.some(important =>
                  packageName.toLowerCase().includes(important.toLowerCase())
            );

            if (isImportant) {
                  return res.json({
                        success: false,
                        message: 'Cannot uninstall important system app'
                  });
            }

            console.log(`Uninstalling ${packageName}...`);

            // Try uninstall for current user first (safer for system apps)
            let result = await executeADB(`shell pm uninstall --user 0 ${packageName}`);

            // If that fails, try full uninstall
            if (!result.success || result.output.includes('Failure')) {
                  result = await executeADB(`uninstall ${packageName}`);
            }

            if (result.success && !result.output.includes('Failure')) {
                  console.log(`Successfully uninstalled ${packageName}`);
                  res.json({ success: true, message: 'App uninstalled successfully' });
            } else {
                  console.log(`Failed to uninstall ${packageName}:`, result.output);
                  res.json({
                        success: false,
                        message: result.error || result.output || 'Uninstall failed'
                  });
            }
      } catch (error) {
            console.error('Uninstall error:', error);
            res.json({ success: false, message: error.message });
      }
});

// Get list of supported brands
app.get('/api/brands', (req, res) => {
      const brands = Object.keys(BRAND_ALIASES).map(brand => ({
            id: brand,
            name: brand.charAt(0).toUpperCase() + brand.slice(1)
      }));
      res.json({ success: true, brands });
});

// Format app name
function formatAppName(name) {
      return name
            .split(/[._]/)
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ')
            .trim();
}

// Start server
app.listen(PORT, () => {
      console.log(`\n🚀 CleanMobile Server running on http://localhost:${PORT}`);
      console.log(`\n📱 Instructions:`);
      console.log(`   1. Enable USB Debugging on your Android device`);
      console.log(`   2. Connect your device via USB`);
      console.log(`   3. Accept USB debugging authorization on your device`);
      console.log(`   4. Open http://localhost:${PORT} in your browser\n`);
});
