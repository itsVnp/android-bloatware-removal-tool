// Load and parse the Universal Android Debloater database
const fs = require('fs');
const path = require('path');

// Load the UAD database
let UAD_DATABASE = {};
try {
      const dbPath = path.join(__dirname, 'universal-android-debloater.json');
      const dbContent = fs.readFileSync(dbPath, 'utf8');
      UAD_DATABASE = JSON.parse(dbContent);
      console.log(`Loaded ${Object.keys(UAD_DATABASE).length} packages from UAD database`);
} catch (error) {
      console.error('Failed to load UAD database:', error.message);
}

// Map UAD removal levels to our safety levels
const REMOVAL_LEVEL_MAP = {
      'Recommended': 'safe',
      'Advanced': 'recommended',
      'Expert': 'advanced',
      'Unsafe': 'unsafe'
};

// Brand name normalization
const BRAND_ALIASES = {
      'samsung': ['samsung'],
      'xiaomi': ['xiaomi', 'redmi', 'poco'],
      'oppo': ['oppo'],
      'realme': ['realme'],
      'oneplus': ['oneplus'],
      'vivo': ['vivo'],
      'huawei': ['huawei', 'honor'],
      'motorola': ['motorola', 'moto'],
      'google': ['google'],
      'sony': ['sony'],
      'asus': ['asus'],
      'nokia': ['nokia', 'hmd'],
      'lg': ['lg'],
      'lenovo': ['lenovo']
};

// Get bloatware info for a package
function getBloatwareInfo(packageName, brand = null) {
      // Check if package exists in UAD database
      if (!UAD_DATABASE[packageName]) {
            return null;
      }

      const packageInfo = UAD_DATABASE[packageName];

      // Skip if marked as Unsafe (critical system packages)
      if (packageInfo.removal === 'Unsafe') {
            return null;
      }

      // Determine if it's brand-specific or common bloatware
      const list = packageInfo.list ? packageInfo.list.toLowerCase() : '';
      const description = packageInfo.description ? packageInfo.description.toLowerCase() : '';
      const packageLower = packageName.toLowerCase();

      // Check if it's brand-specific
      let isBrandSpecific = false;
      if (brand) {
            const brandLower = brand.toLowerCase();
            isBrandSpecific = packageLower.includes(brandLower) ||
                  description.includes(brandLower) ||
                  list === 'oem';
      }

      return {
            level: REMOVAL_LEVEL_MAP[packageInfo.removal] || 'advanced',
            description: packageInfo.description || '',
            list: packageInfo.list || 'Misc',
            isBrandSpecific: isBrandSpecific
      };
}

// Normalize brand name
function normalizeBrand(brandName) {
      if (!brandName) return null;
      const brand = brandName.toLowerCase().trim();
      for (const [normalizedBrand, aliases] of Object.entries(BRAND_ALIASES)) {
            if (aliases.some(alias => brand.includes(alias))) {
                  return normalizedBrand;
            }
      }
      return null;
}

// Check if package is bloatware
function checkBloatware(packageName, brand = null) {
      const info = getBloatwareInfo(packageName, brand);
      if (!info) return { isBloatware: false };

      return {
            isBloatware: true,
            level: info.level,
            description: info.description,
            isBrandSpecific: info.isBrandSpecific
      };
}

module.exports = {
      UAD_DATABASE,
      BRAND_ALIASES,
      normalizeBrand,
      checkBloatware,
      getBloatwareInfo
};
