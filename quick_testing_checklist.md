# Quick Testing Checklist - MiniMax AI Platform
**Test Time**: 10 minutes | **Priority**: Critical Features

## 🚀 Login & Authentication
- [ ] Navigate to: https://jwwnpe0f2s36.space.minimax.io
- [ ] Enter credentials: `yhnkkerk@minimax.com` / `M9uDQcgWCx`
- [ ] Click "Sign In" button
- [ ] ✅ **VERIFY**: Redirects to dashboard successfully
- [ ] ✅ **VERIFY**: No error messages displayed

## 🎬 Live Preview System
- [ ] Click "Create Workflow" button
- [ ] Drag an "AI Agent" step to canvas
- [ ] Click gear icon on the step to configure
- [ ] Enter a test prompt: "Generate a product description"
- [ ] Look for "Show Preview" button in header
- [ ] Click "Show Preview" 
- [ ] Click "Preview Workflow" button
- [ ] ✅ **VERIFY**: Simulation runs with progress bar (0% → 100%)
- [ ] ✅ **VERIFY**: Step shows "Pending" → "Running" → "Completed"
- [ ] ✅ **VERIFY**: Mock output appears for AI Agent
- [ ] ✅ **VERIFY**: Cost and time tracking works

## 📤 File Upload System
- [ ] In step configuration, scroll to "Upload Context File" section
- [ ] ✅ **VERIFY**: Drag-and-drop zone visible with dashed border
- [ ] Have a test image file ready (< 5MB)
- [ ] Drag file to upload zone OR click "click to upload"
- [ ] ✅ **VERIFY**: File name and size appear
- [ ] ✅ **VERIFY**: Upload progress bar animates (0% → 100%)
- [ ] ✅ **VERIFY**: Shows "Uploaded successfully ✓" (green)

## 🎚️ Parameter Controls
- [ ] Open AI Agent step configuration
- [ ] Scroll to "AI Behavior Controls" section
- [ ] ✅ **VERIFY**: 4 sliders visible (Creativity, Length, Style, Consistency)
- [ ] ✅ **VERIFY**: 4 preset buttons visible
- [ ] Move creativity slider left/right
- [ ] ✅ **VERIFY**: Label updates (Low/Medium/High)
- [ ] Click "High Creativity" preset button
- [ ] ✅ **VERIFY**: All sliders update instantly

## 🌓 Theme Toggle
- [ ] Look for Sun ☀️ or Moon 🌙 icon in header
- [ ] Click theme toggle icon
- [ ] ✅ **VERIFY**: Background changes (white → dark)
- [ ] ✅ **VERIFY**: Text color inverts (dark → light)
- [ ] ✅ **VERIFY**: Smooth transition animation
- [ ] Refresh page (F5)
- [ ] ✅ **VERIFY**: Theme persists after reload

## 👨‍💼 Admin Dashboard
- [ ] Click "Admin" button in header
- [ ] ✅ **VERIFY**: Admin dashboard page loads
- [ ] ✅ **VERIFY**: Shows metrics (Total Users, Active Workflows, etc.)
- [ ] Find "View All Users" button
- [ ] Click button
- [ ] ✅ **VERIFY**: User Management page loads
- [ ] ✅ **VERIFY**: User list displays

## 🎯 Result Gallery
- [ ] Click "Dashboard" in header
- [ ] Look for "Gallery" tab
- [ ] Click Gallery tab
- [ ] ✅ **VERIFY**: Gallery view loads with grid layout
- [ ] ✅ **VERIFY**: Assets displayed with thumbnails
- [ ] Try clicking filter tabs (All, Images, Videos, Text)

## ✅ Final Verification
- [ ] Navigate between all pages (Dashboard, Create Workflow, Admin)
- [ ] ✅ **VERIFY**: All navigation links work
- [ ] ✅ **VERIFY**: No broken pages or 404 errors
- [ ] Open browser console (F12 → Console)
- [ ] ✅ **VERIFY**: No JavaScript errors

## 🐛 If You Find Issues
**Document them like this:**

### Bug #[Number]: [Brief Description]
- **Severity**: Critical / High / Medium / Low
- **Feature**: Which feature (Live Preview, File Upload, etc.)
- **Steps to Reproduce**: 
  1. Step one
  2. Step two
  3. Step three
- **Expected Result**: What should happen
- **Actual Result**: What actually happened
- **Console Errors**: Copy from browser console (F12)

---
**Testing Complete!** ✅ All critical features should be working at this reference point.
