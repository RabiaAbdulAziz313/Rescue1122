# 🚨 Rescue 1122 – Smart Emergency Response System

A modern, responsive, and offline-first emergency alert application designed to help users request emergency assistance even in areas with weak or no internet connectivity.

The project aims to provide a simple, accessible, and reliable emergency communication experience through multiple fallback mechanisms.

## 🌟 Project Overview

Rescue 1122 is a React-based emergency response system designed for both web and mobile devices.

The main objective is to develop an emergency alert application that can store SOS alerts locally when internet connectivity is unavailable and synchronize them when connectivity is restored.

The application focuses on accessibility, responsive design, offline functionality, and future IoT integration.

## ✨ Current Features

- **Responsive UI/UX:** Modern interface for desktop, tablet, and mobile devices.
- **Emergency SOS:** Press-and-hold SOS button to trigger an emergency alert.
- **Offline Alert Storage:** Save emergency alerts locally using IndexedDB.
- **GPS Location:** Capture the user's current geographical location.
- **Local Alarm:** Audible emergency alarm and device vibration where supported.
- **Emergency Categories:** Medical emergencies, fire incidents, road accidents, and rescue assistance.
- **Connection Status:** Display internet connectivity status.
- **Alert History:** View previously saved emergency alerts.
- **Alert Management:** Update emergency alert status.
- **Urdu & English:** Language switching support.
- **PWA Foundation:** Progressive Web App support for an installable experience.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| Vite | Development environment |
| JavaScript | Application functionality |
| CSS3 | Responsive UI/UX |
| IndexedDB | Offline data storage |
| Service Worker | Offline application support |
| Geolocation API | GPS location |
| Lucide React | Interface icons |

## 📡 Planned Features (Future Development)

The following features are planned but are not yet implemented:

- **Bluetooth Community Siren:** ESP32-based Bluetooth communication to activate a nearby community siren.
- **IoT Integration:** Hardware integration using ESP32, buzzer, and warning lights.
- **SMS Fallback:** Emergency notifications through SMS when internet connectivity is unavailable.
- **Backend API:** Synchronize locally stored alerts with a remote server.
- **Rescue Admin Dashboard:** Monitor incoming emergency alerts and user locations.
- **Automatic Retry:** Automatically synchronize pending alerts when internet connectivity returns.
- **LoRa Communication:** Long-range communication through community relay devices.
- **Android Application:** Native Android integration for improved hardware access.

## 🔄 Emergency Alert Workflow

1. User opens the application.
2. User selects an emergency category.
3. User presses and holds the SOS button.
4. The application captures GPS location when permission and GPS are available.
5. A local alarm is triggered.
6. Emergency information is saved in IndexedDB.
7. When internet connectivity is restored, saved alerts will be synchronized through the planned backend API.
8. Future IoT integration will allow nearby community sirens to receive emergency alerts.

## 💻 Installation & Setup

### Prerequisites

- Node.js (LTS version)
- npm
- Visual Studio Code
- Modern web browser

### Step 1: Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
```

### Step 2: Navigate to the Project

```bash
cd Rescue1122
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Start Development Server

```bash
npm run dev
```

### Step 5: Open in Browser

```text
http://localhost:5173
```

### Step 6: Build for Production

```bash
npm run build
```

## 📱 Offline Testing

1. Open the application while connected to the internet.
2. Allow the application to load.
3. Enable airplane mode.
4. Reopen the application after its offline resources have been cached.
5. Trigger the SOS button.
6. Verify that the alert is saved locally.
7. Restore internet connectivity.

**Note:** Automatic server synchronization is planned and requires backend API integration.

## 🎯 Project Goals

- Improve emergency communication in low-connectivity areas.
- Provide an easy-to-use emergency interface.
- Support offline emergency alert storage.
- Explore alternative communication technologies.
- Develop an affordable community-based emergency alert solution.

## ⚠️ Current Limitations

This project is currently under development and is a university prototype.

- It is not officially connected to the government Rescue 1122 dispatch system.
- Bluetooth ESP32 integration is planned, not yet implemented.
- SMS integration is planned, not yet implemented.
- Backend synchronization is not yet configured.
- GPS requires device permission and browser support.
- Local alert storage does not automatically notify another device.

**This application must not be used as a replacement for official emergency services.**

## 👩‍💻 Developer

**Rabia Abdul Aziz**



## 📌 Project Status

**Currently in Development**

Frontend and offline storage prototype implemented. Backend, IoT, Bluetooth siren, SMS fallback, and advanced emergency communication features are planned for future development.

---

⭐ If you find this project interesting, feel free to explore the repository and follow its development.

**Rescue 1122 – Smart Emergency Response System**  
*Emergency Assistance. Even Without Internet.*
