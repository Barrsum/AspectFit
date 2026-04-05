# 🖼️ AspectFit - Bulk Image Ratio Formatter

![License](https://img.shields.io/badge/License-MIT-blue.svg) ![React](https://img.shields.io/badge/React-18-blue) ![Vite](https://img.shields.io/badge/Vite-Fast-yellow) ![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC) ![HTML5 Canvas](https://img.shields.io/badge/Engine-HTML5%20Canvas-orange)

**Day 05 / 30 - April Vibe Coding Challenge**

## Try the live demo - [Demo](https://aspect-fit.vercel.app/)

**AspectFit** is a premium, lightning-fast utility designed to solve a universal problem: social media platforms forcefully cropping your photos. 

Instead of letting Instagram or YouTube ruin your composition, AspectFit allows you to bulk-upload images, instantly preview custom padding, and export perfectly formatted files that will never be auto-cropped.

Built with a high-end "Soft Studio" and "Premium Slate" dark-mode aesthetic, it feels like a native desktop application right in your browser.

## Screenshots

![Project Screenshot](/public/home-01.png) 
![Project Screenshot](/public/home-02.png) 
![Project Screenshot](/public/home-03.png) 


## ✨ Features

*   **⚡ 100% Client-Side Engine:** Powered entirely by the native HTML5 `<canvas>` API. Your images are processed instantly in your browser and *never* uploaded to a server, guaranteeing absolute privacy and speed.
*   **👁️ Live Preview Workspace:** Adjust ratios and padding colors, and watch the dynamic UI morph in real-time to show you exactly how your final exports will look.
*   **📏 Custom Dimensions:** Choose from standard social presets (1:1, 4:5, 9:16, 16:9) or enter exact custom Width x Height pixel values for complete control.
*   **📦 Bulk Processing & Export:** Upload dozens of images at once, apply a unified style, and download the entire formatted batch with a single click.
*   **🎨 Premium Slate UI:** A beautifully engineered interface featuring a flawless Light Mode and a deep "Slate Gray" Dark Mode toggle for a professional, fatigue-free experience.

## 🛠️ Tech Stack

*   **Frontend Framework:** React 18 + Vite
*   **Styling:** Tailwind CSS (Custom dynamic aspect-ratio classes, deep dark mode support)
*   **Processing Engine:** Vanilla HTML5 `<canvas>` API
*   **Icons:** Lucide React

## 🚀 Getting Started

Because AspectFit is 100% client-side, running it is incredibly simple. No backend required!

### 1. Clone the Repository
```bash
git clone https://github.com/Barrsum/AspectFit.git
cd AspectFit
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run the App
```bash
npm run dev
```
The app will launch locally on `http://localhost:5173`. 

## 🛡️ Architecture Insights

*   **State Pipeline:** The app uses a strict 3-tier state pipeline (`Staged` -> `Preview` -> `Processed`). This prevents UI clutter by dynamically rendering only the workspace the user currently needs.
*   **Canvas Math:** The engine calculates the aspect ratio of the raw file (`img.width / img.height`) against the target ratio. It mathematically determines whether to apply horizontal pillar-boxing or vertical letter-boxing, draws the background matte, and layers the raw image perfectly in the center.

## 👤 Author

**Ram Bapat**
*   [LinkedIn](https://www.linkedin.com/in/ram-bapat-barrsum-diamos)
*   [GitHub](https://github.com/Barrsum)

---
*Part of the April 2026 Vibe Coding Challenge.*