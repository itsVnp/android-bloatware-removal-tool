# CleanMobile - Android Bloatware Remover

<div align="center">

![CleanMobile Banner](https://img.shields.io/badge/CleanMobile-Android_Debloater-667eea?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)
![Node](https://img.shields.io/badge/Node.js-18+-43853d?style=for-the-badge&logo=node.js)
![ADB](https://img.shields.io/badge/ADB-Required-orange?style=for-the-badge)

**A powerful, web-based Android bloatware removal tool with an intuitive UI**

[Features](#features) • [Screenshots](#screenshots) • [Setup](#setup) • [Usage](#usage) • [Safety](#safety)

</div>

---

## 📸 Screenshots

### Main Interface - Side-by-Side Layout
![CleanMobile Interface](./screenshots/main_interface.png)
*Modern dark theme with app list and real-time activity log displayed side-by-side*

### App List with Sizes and Badges
![App List](./screenshots/app_sizes.png)
*Each app shows name, package, size, and safety badges (User/System/Bloatware/Important)*

### Disclaimer and Footer
![Disclaimer](./screenshots/disclaimer_footer.png)
*Important safety warnings and helpful resources*

---

## ✨ Features

### 🎯 Core Functionality
- **Automatic Device Detection** - Instantly detects connected Android devices via ADB
- **Smart Bloatware Detection** - Uses the official [Universal Android Debloater (UAD)](https://github.com/Universal-Debloater-Alliance/universal-android-debloater-next-generation) database with 42,000+ packages
- **Safety Levels** - Apps categorized as Safe, Recommended, Advanced, or Unsafe to remove
- **App Size Display** - Shows actual APK sizes (MB/KB) for each application
- **Batch Uninstall** - Select multiple apps and remove them in one operation
- **Important App Protection** - Critical system apps are marked and protected from removal

### 🎨 Modern UI/UX
- **Side-by-Side Layout** - App list (left) and activity log (right) for efficient workflow
- **Real-time Activity Log** - Monitor all operations with timestamped entries
- **Advanced Filtering** - Filter by: All Apps, User Apps, System Apps, Bloatware, or Recommended
- **Search Functionality** - Quickly find apps by name or package
- **Responsive Design** - Adapts to desktop, tablet, and mobile screens
- **Dark Theme** - Premium dark mode with gradient accents

### 🛡️ Safety Features
- **Prominent Disclaimer** - Clear warnings about risks and best practices
- **Confirmation Dialogs** - Double-check before any uninstall operation
- **No Root Required** - Uses ADB for safe app removal without rooting

---

## 🚀 Setup

### Prerequisites

Before you begin, ensure you have the following installed:

1. **Node.js** (v18 or higher)
   ```bash
   node --version  # Should show v18.x.x or higher
   ```
   Download from: https://nodejs.org/

2. **ADB (Android Debug Bridge)**
   - **macOS**: `brew install android-platform-tools`
   - **Windows**: Download from [Android SDK Platform Tools](https://developer.android.com/tools/releases/platform-tools)
   - **Linux**: `sudo apt install android-tools-adb`

   Verify installation:
   ```bash
   adb version
   ```

3. **Android Device** with USB Debugging enabled

### Installation Steps

1. **Clone or Download the Project**
   ```bash
   cd /path/to/CleanMobile
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```
   This installs:
   - `express` - Web server
   - `cors` - Cross-origin resource sharing

3. **Verify UAD Database**
   Ensure `universal-android-debloater.json` exists in the project root. This file contains the bloatware database.

4. **Start the Server**
   ```bash
   npm start
   ```
   
   You should see:
   ```
   🚀 CleanMobile Server running on http://localhost:3000

   📱 Instructions:
      1. Enable USB Debugging on your Android device
      2. Connect your device via USB
      3. Accept USB debugging authorization on your device
      4. Open http://localhost:3000 in your browser
   ```

5. **Open in Browser**
   Navigate to: **http://localhost:3000**

---

## 📱 Android Device Setup

### Enable USB Debugging

1. **Enable Developer Options**
   - Go to **Settings** → **About Phone**
   - Tap **Build Number** 7 times
   - You'll see "You are now a developer!"

2. **Enable USB Debugging**
   - Go to **Settings** → **System** → **Developer Options**
   - Enable **USB Debugging**
   - (Optional) Enable **USB Debugging (Security Settings)** for system apps

3. **Connect Device**
   - Connect your Android device to your computer via USB cable
   - On your device, tap **Allow** when prompted for USB debugging authorization
   - Check "Always allow from this computer" (recommended)

4. **Verify Connection**
   ```bash
   adb devices
   ```
   You should see your device listed:
   ```
   List of devices attached
   ABC123XYZ    device
   ```

---

## 🎮 Usage

### Basic Workflow

1. **Start the Application**
   ```bash
   npm start
   ```

2. **Connect Your Device**
   - Open http://localhost:3000 in your browser
   - Click **"Detect Device"** button
   - Wait for device detection and app loading

3. **Browse Apps**
   - View all 460+ apps with their sizes and categories
   - Use the search bar to find specific apps
   - Use filters to show specific app types

4. **Select Apps to Remove**
   - Check individual apps, or
   - Use **"Select All"** for bulk selection
   - Apps marked as **IMPORTANT** cannot be selected

5. **Uninstall**
   - Click **"Uninstall Selected"**
   - Confirm the action in the dialog
   - Monitor progress in the Activity Log

### Filter Options

- **All Apps** - Shows every installed application
- **User Apps** - Only user-installed apps (safe to remove)
- **System Apps** - Pre-installed system applications
- **Potential Bloatware** - Apps identified as bloatware by UAD database
- **Recommended to Remove** - Safe and recommended bloatware only

### Understanding Badges

| Badge | Meaning | Safety |
|-------|---------|--------|
| 🟢 **USER** | User-installed app | Safe to remove |
| 🔵 **SYSTEM** | System app | Caution advised |
| 🟠 **BLOATWARE** | Identified bloatware | Check description |
| 🔴 **IMPORTANT** | Critical system app | **Never remove** |

---

## ⚠️ Safety Guidelines

### ⚡ Important Warnings

- **Use at your own risk!** Uninstalling system apps may cause device instability
- **Never remove IMPORTANT apps** - They are critical for device functionality
- **Research before removing** - Check app descriptions and online resources
- **Create a backup** - Back up your device before making changes
- **Some apps require root** - This tool uses ADB, which has limitations

### 🛡️ Best Practices

1. **Start Conservative** - Begin with apps marked as "Safe" or "Recommended"
2. **One at a Time** - For system apps, uninstall one and test before continuing
3. **Keep Notes** - Document what you remove in case you need to restore
4. **Factory Reset Option** - You can always factory reset to restore all apps
5. **Check UAD Database** - Review app descriptions at [UAD GitHub](https://github.com/Universal-Debloater-Alliance/universal-android-debloater-next-generation)

### 🔄 If Something Goes Wrong

If you accidentally remove a critical app:

1. **Reinstall via ADB** (if you have the APK):
   ```bash
   adb install /path/to/app.apk
   ```

2. **Factory Reset** (last resort):
   - Settings → System → Reset → Factory Reset
   - ⚠️ This will erase all data!

---

## 🏗️ Project Structure

```
CleanMobile/
├── server.js                          # Express server & ADB integration
├── bloatware-db.js                    # UAD database loader & checker
├── universal-android-debloater.json   # UAD bloatware database (42K+ packages)
├── index.html                         # Main UI
├── styles.css                         # Styling & responsive design
├── script.js                          # Frontend logic
├── package.json                       # Dependencies
└── README.md                          # This file
```

---

## 🔧 Technical Details

### Technologies Used

- **Backend**: Node.js, Express
- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Database**: Universal Android Debloater JSON (42,000+ packages)
- **Device Communication**: ADB (Android Debug Bridge)
- **Design**: Custom dark theme with gradient accents

### API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/device/detect` | GET | Detect connected device and retrieve info |
| `/api/apps/list` | GET | List all installed apps with metadata |
| `/api/apps/uninstall` | POST | Uninstall specified app |
| `/api/brands` | GET | Get list of supported device brands |

### Performance

- **App Loading**: ~20 seconds for 460 apps (includes size fetching)
- **Size Calculation**: Uses `stat` command for fast file size retrieval
- **Bloatware Detection**: O(1) lookup in UAD database hash map
- **Memory Usage**: ~50MB for server + database

---

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. **Report Bugs** - Open an issue with details
2. **Suggest Features** - Share your ideas
3. **Update UAD Database** - Submit PRs with new bloatware entries
4. **Improve Documentation** - Help make this README better

---

## 📄 License

This project is released under the **MIT License**.

```
MIT License

Copyright (c) 2026 CleanMobile

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 🙏 Acknowledgments

- **[Universal Android Debloater](https://github.com/Universal-Debloater-Alliance/universal-android-debloater-next-generation)** - For the comprehensive bloatware database
- **Android Open Source Project** - For ADB tools
- **Community Contributors** - For bloatware identification and testing

---

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/CleanMobile/issues)
- **UAD Database**: [UAD GitHub](https://github.com/Universal-Debloater-Alliance/universal-android-debloater-next-generation)
- **ADB Documentation**: [Android Developers](https://developer.android.com/tools/adb)

---

<div align="center">

**⚠️ DISCLAIMER ⚠️**

This tool is provided as-is without any warranty. The developers are not responsible for any damage caused by using this software. Always research apps before removing them and create backups of your device.

**Use at your own risk!**

---

Made with ❤️ for the Android community

</div>
