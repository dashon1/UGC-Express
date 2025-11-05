# Manual Testing Guide - MiniMax AI Platform
**Complete Step-by-Step Testing Instructions**

## 🚀 Quick Access
- **Production URL:** https://jwwnpe0f2s36.space.minimax.io
- **Test Credentials:** yhnkkerk@minimax.com / M9uDQcgWCx
- **Testing Time:** 30-45 minutes (full test) or 10 minutes (critical features only)

---

## 📋 Testing Status Tracker

### ✅ Before You Start
- [ ] Browser: Use Chrome, Firefox, or Edge (latest version)
- [ ] Network: Stable internet connection
- [ ] Files Ready: Have a small test image file (< 5MB) ready for upload testing
- [ ] Notes: Keep a notepad open to document any issues

### 🎯 Critical Features Testing Checklist
**Test these first** (Est. time: 10 minutes)

- [ ] ✅ Authentication & Login
- [ ] ✅ Live Preview System
- [ ] ✅ File Upload Functionality
- [ ] ✅ Parameter Controls
- [ ] ✅ Theme Toggle
- [ ] ✅ Admin Dashboard Access

### 📊 Comprehensive Testing Checklist
**Complete feature validation** (Est. time: 30-45 minutes)

- [ ] User Authentication Flow
- [ ] Dashboard Navigation
- [ ] Workflow Builder Interface
- [ ] Live Preview System
- [ ] File Upload System
- [ ] Parameter Controls & Presets
- [ ] Result Gallery
- [ ] Admin Dashboard
- [ ] User Management Page
- [ ] Theme Persistence
- [ ] Responsive Design

---

## 🧪 Test Pathway 1: Authentication & Navigation
**Priority:** CRITICAL | **Time:** 3 minutes

### Steps:
1. **Open Browser & Navigate**
   - Open: https://jwwnpe0f2s36.space.minimax.io
   - ✅ Verify: Login page loads without errors
   - ✅ Verify: No console errors (Press F12 → Console tab)

2. **Login**
   - Enter email: `yhnkkerk@minimax.com`
   - Enter password: `M9uDQcgWCx`
   - Click "Sign In" button
   - ✅ Verify: Successful redirect to Dashboard
   - ✅ Verify: No error messages displayed

3. **Check Header Navigation**
   - ✅ Verify header contains:
     - "Dashboard" link
     - "Create Workflow" button
     - Theme toggle icon (Sun/Moon)
     - "Admin" button
     - User profile/logout menu
   - Click each link to test navigation
   - ✅ Verify: All pages load correctly

### Expected Results:
- ✅ Login completes in < 2 seconds
- ✅ Dashboard displays with workflow stats
- ✅ All navigation links functional
- ✅ No 404 errors or broken pages

### 🐛 Common Issues to Check:
- ❌ Login button not responding → Check network tab for API errors
- ❌ "Invalid credentials" message → Verify password is exactly: M9uDQcgWCx
- ❌ Stuck on login page → Clear browser cache and retry

---

## 🎬 Test Pathway 2: Live Preview System
**Priority:** HIGH | **Time:** 8 minutes

### Steps:
1. **Navigate to Workflow Builder**
   - Click "Create Workflow" button in header
   - ✅ Verify: Workflow canvas loads with ReactFlow interface
   - ✅ Verify: Left sidebar shows available steps

2. **Build a Simple Workflow**
   - From left sidebar, drag "AI Agent" step to canvas
   - Drag "Image Generation" step to canvas
   - Connect AI Agent output to Image Generation input
   - ✅ Verify: Connection line appears between steps

3. **Configure Steps**
   - Click gear icon on AI Agent step
   - Enter prompt: "Generate a product description"
   - Click "Save" button
   - ✅ Verify: Modal closes, settings saved
   - Repeat for Image Generation step

4. **Open Live Preview Panel**
   - Look for "Show Preview" button in header area
   - Click "Show Preview"
   - ✅ Verify: Preview panel slides up from bottom
   - ✅ Verify: Panel shows workflow summary
   - ✅ Verify: "Preview Workflow" button visible

5. **Run Preview Simulation**
   - Click "Preview Workflow" button
   - **Observe carefully:**
     - ✅ Progress bar starts animating (0% → 100%)
     - ✅ Step 1 (AI Agent) status changes:
       - Gray "Pending" → Blue "Running" → Green "Completed"
     - ✅ Mock output appears for AI Agent (text response)
     - ✅ Cost accumulates (e.g., "$0.05")
     - ✅ Time tracker increments (e.g., "2.3s")
     - ✅ Step 2 (Image Generation) executes next
     - ✅ Placeholder image appears as output
     - ✅ Final cost and time displayed
   - ✅ Verify: Entire simulation takes 3-6 seconds

6. **Test Preview Controls**
   - Click "Hide Preview" button
   - ✅ Verify: Panel slides down smoothly
   - Click "Show Preview" again
   - ✅ Verify: Panel reopens with previous results
   - Click "Clear Results" (if available)
   - ✅ Verify: Results reset

### Expected Results:
- ✅ Preview panel appears within 0.5 seconds
- ✅ Workflow execution animates smoothly
- ✅ Each step shows realistic mock output:
  - **AI Agent:** Text paragraph (3-5 sentences)
  - **Image Generation:** Placeholder image with dimensions
  - **Video Generation:** Sample video thumbnail
  - **Data Processing:** Processing statistics
- ✅ Cost calculation is cumulative (increases per step)
- ✅ Time tracking is sequential (adds up)
- ✅ Status badges update in real-time

### 🐛 Common Issues to Check:
- ❌ Preview button not visible → Check if workflow has at least 1 step
- ❌ Simulation doesn't start → Check browser console for errors
- ❌ Steps don't execute sequentially → Check workflow connections
- ❌ No output displayed → Verify step types are configured correctly

---

## 📤 Test Pathway 3: File Upload System
**Priority:** HIGH | **Time:** 5 minutes

### Steps:
1. **Prepare Test File**
   - Have a small image file ready (JPEG, PNG, < 5MB)
   - Recommended: Use a screenshot or any test image

2. **Open Step Configuration**
   - In Workflow Builder, click gear icon on AI Agent step
   - Scroll down to find "Upload Context File" section
   - ✅ Verify: Upload zone visible with dashed border
   - ✅ Verify: Text says "Drag & drop file here, or click to upload"

3. **Test Drag-and-Drop Upload**
   - Drag test image file from desktop
   - Hover over upload zone
   - ✅ Verify: Border highlights (changes color/style)
   - Drop file
   - **Observe:**
     - ✅ File name appears
     - ✅ File size displays correctly
     - ✅ Preview thumbnail shows (for images)
     - ✅ Upload progress bar animates (0% → 100%)
     - ✅ "Uploading..." message appears
     - ✅ Changes to "Uploaded successfully ✓" (green)
   - ✅ Verify: Upload completes in < 3 seconds

4. **Test Click-to-Upload**
   - Click "Clear" button to remove previous file
   - Click "click to upload" link in upload zone
   - Select file from file picker dialog
   - ✅ Verify: Same upload process as drag-and-drop

5. **Test File Preview**
   - For image files:
     - ✅ Verify: Thumbnail preview shows actual image
   - For video files:
     - ✅ Verify: Video icon and filename displayed
   - For other files:
     - ✅ Verify: File icon and name/size shown

6. **Test File Size Validation**
   - Try uploading a file > 100MB (if available)
   - ✅ Verify: Error message appears
   - ✅ Verify: Upload is blocked

7. **Verify Storage Integration**
   - Open browser DevTools (F12)
   - Go to Network tab
   - Upload a file
   - Look for request to: `upload-handler`
   - ✅ Verify: Request status 200 (success)
   - ✅ Verify: Response contains file URL

### Expected Results:
- ✅ Drag-and-drop zone responds to hover/drag events
- ✅ Upload completes successfully
- ✅ Progress indicator visible during upload
- ✅ File preview shows correctly
- ✅ Clear button removes file
- ✅ File stored in Supabase storage (check Network tab)
- ✅ File metadata saved (file_id returned in response)

### 🐛 Common Issues to Check:
- ❌ Upload fails → Check Supabase storage bucket permissions
- ❌ Preview doesn't show → Verify file is a supported format
- ❌ Upload takes too long → Check file size (should be < 5MB for testing)
- ❌ "Upload failed" error → Check browser console for API errors

---

## 🎚️ Test Pathway 4: Parameter Controls
**Priority:** HIGH | **Time:** 6 minutes

### Steps:
1. **Open Parameter Controls**
   - Open AI Agent step configuration
   - Scroll to "AI Behavior Controls" section
   - ✅ Verify: 4 sliders visible (Creativity, Length, Style, Consistency)
   - ✅ Verify: 4 preset buttons visible

2. **Test Individual Sliders**
   - **Creativity Slider:**
     - Move slider to left (minimum)
     - ✅ Verify: Label shows "Low" or similar
     - ✅ Verify: Value displays (e.g., "0.2")
     - Move to middle
     - ✅ Verify: Label shows "Medium"
     - Move to right (maximum)
     - ✅ Verify: Label shows "High"
     - ✅ Verify: Slider moves smoothly without lag
   - **Repeat for other sliders:**
     - Length (Short/Medium/Long)
     - Style (Formal/Balanced/Creative)
     - Consistency (Varied/Moderate/Consistent)

3. **Test Preset Profiles**
   - Click "High Creativity" preset button
   - **Observe all sliders update instantly:**
     - ✅ Creativity → High (~0.8-0.9)
     - ✅ Length → Medium (~0.5)
     - ✅ Style → Creative (~0.8)
     - ✅ Consistency → Low (~0.3-0.4)
   - Click "Precise Control" preset
   - ✅ Verify: All sliders jump to low/precise values
   - Click "Fast Mode" preset
   - ✅ Verify: Settings optimize for speed
   - Click "Pro Mode" preset
   - ✅ Verify: Advanced settings enabled

4. **Test Advanced Settings**
   - Click "Advanced Settings" accordion/toggle
   - ✅ Verify: Section expands smoothly
   - Find "Temperature" slider
   - Adjust temperature (0.0 to 1.0)
   - ✅ Verify: Value updates in real-time
   - Find "Max Tokens" input field
   - Enter value: `2000`
   - ✅ Verify: Only numbers accepted
   - Try entering text: `abc`
   - ✅ Verify: Input rejected or ignored

5. **Test Settings Persistence**
   - Set custom values:
     - Creativity: 0.7
     - Length: 0.6
     - Max Tokens: 2000
   - Click "Save" button
   - Close modal
   - Reopen step configuration
   - ✅ Verify: All values retained exactly as set

6. **Test Preset Reset**
   - Set custom values
   - Click any preset button
   - ✅ Verify: Custom values overwritten by preset
   - Manually adjust one slider after preset
   - ✅ Verify: Other sliders keep preset values

### Expected Results:
- ✅ All sliders respond instantly (no lag)
- ✅ Labels update in real-time as sliders move
- ✅ Preset buttons apply all settings simultaneously
- ✅ Advanced settings toggle smoothly
- ✅ Max Tokens input validates numeric only
- ✅ Settings persist after save/reopen
- ✅ UI is intuitive and responsive

### 🐛 Common Issues to Check:
- ❌ Sliders don't move → Check for JavaScript errors in console
- ❌ Presets don't apply → Verify preset data is loading correctly
- ❌ Settings don't persist → Check if save button is being called
- ❌ Max Tokens accepts text → Input validation needs fixing

---

## 🖼️ Test Pathway 5: Result Gallery
**Priority:** MEDIUM | **Time:** 5 minutes

### Steps:
1. **Navigate to Gallery**
   - Click "Dashboard" in header
   - Find and click "Gallery" tab
   - ✅ Verify: Gallery view loads
   - ✅ Verify: Grid layout displays

2. **Check Gallery Content**
   - ✅ Verify: Assets displayed in grid (3-4 columns)
   - ✅ Verify: Each asset card shows:
     - Thumbnail/preview
     - Asset type badge (Image/Video/Text)
     - Creation date
     - Action buttons (Download, View, Delete)

3. **Test Filter Tabs**
   - Click "All" filter
   - ✅ Verify: All asset types shown
   - Click "Images" filter
   - ✅ Verify: Only images displayed
   - Click "Videos" filter
   - ✅ Verify: Only videos shown
   - Click "Text" filter
   - ✅ Verify: Only text assets visible
   - Click "Analytics" filter (if available)
   - ✅ Verify: Analytics data displayed

4. **Test Asset Actions**
   - **Download:**
     - Click download icon on an asset
     - ✅ Verify: File download initiates
     - ✅ Verify: File saves to downloads folder
   - **View (Images):**
     - Click view icon or image thumbnail
     - ✅ Verify: Modal opens with full-size image
     - Click outside modal or close button
     - ✅ Verify: Modal closes
   - **Delete:**
     - Click delete icon
     - ✅ Verify: Confirmation dialog appears
     - Click "Cancel"
     - ✅ Verify: Asset not deleted
     - Click delete again, then "Confirm"
     - ✅ Verify: Asset removed from gallery

5. **Test Video Playback**
   - Find a video asset
   - Click play button
   - ✅ Verify: Video plays in embedded player
   - ✅ Verify: Controls visible (play/pause, volume, fullscreen)

6. **Test Text Content Copy**
   - Find a text asset
   - Click "Copy" button (if available)
   - ✅ Verify: "Copied!" notification appears
   - Paste into notepad
   - ✅ Verify: Text content pasted correctly

### Expected Results:
- ✅ Gallery loads within 1-2 seconds
- ✅ Assets display in responsive grid
- ✅ Filters work instantly (no page reload)
- ✅ Download triggers file save
- ✅ View modal shows full asset
- ✅ Delete confirmation prevents accidents
- ✅ Video player functional
- ✅ Copy button works for text

### 🐛 Common Issues to Check:
- ❌ Gallery is empty → Check if test data exists in database
- ❌ Images don't load → Check Supabase storage public access
- ❌ Filters don't work → Check filter logic in console
- ❌ Download fails → Verify file URLs are accessible

---

## 👨‍💼 Test Pathway 6: Admin Dashboard & User Management
**Priority:** MEDIUM | **Time:** 7 minutes

### Steps:
1. **Access Admin Dashboard**
   - Click "Admin" button in header
   - ✅ Verify: Admin dashboard page loads
   - ✅ Verify: URL changes to `/admin`

2. **Check Dashboard Metrics**
   - **Top Stat Cards:**
     - ✅ Total Users count displayed (number)
     - ✅ Active Workflows count (number)
     - ✅ Total Executions count (number)
     - ✅ Platform Health status (percentage or indicator)
   - ✅ Verify: All numbers load (not "0" or "loading...")

3. **Check Support Tickets Section**
   - ✅ Verify: Support tickets list visible
   - ✅ Verify: Each ticket shows:
     - Ticket ID
     - Status badge (Open/In Progress/Closed)
     - Subject/title
     - Priority level

4. **Test Quick Actions**
   - Find "View All Users" button
   - Click button
   - ✅ Verify: Navigates to User Management page
   - ✅ Verify: URL is `/admin/users`

5. **Test Export Reports**
   - Go back to Admin Dashboard
   - Find "Export Reports" button
   - Click button
   - ✅ Verify: Report generation initiated
   - ✅ Verify: File downloads or modal appears with data

6. **Navigate to User Management**
   - Click "View All Users" or navigate to `/admin/users`
   - ✅ Verify: User Management page loads

7. **Check User List**
   - ✅ Verify: User table displays with columns:
     - Email
     - Created Date
     - Workflows Count
     - Executions Count
     - Status
   - ✅ Verify: Multiple users visible (at least test account)

8. **Test Search Functionality**
   - Find search input box
   - Type: `yhnkkerk`
   - ✅ Verify: User list filters in real-time
   - ✅ Verify: Only matching users shown
   - Clear search
   - ✅ Verify: Full list returns

9. **Test Export CSV**
   - Find "Export CSV" button
   - Click button
   - ✅ Verify: CSV file downloads
   - Open CSV in Excel/Notepad
   - ✅ Verify: Contains user data with proper formatting

10. **Check User Stats Summary**
    - Find summary cards at top
    - ✅ Verify: Shows aggregate stats:
      - Total Users
      - Active This Month
      - Average Workflows per User
      - Total System Usage

### Expected Results:
- ✅ Admin dashboard accessible
- ✅ All metrics load from database
- ✅ Support tickets display correctly
- ✅ Quick action buttons functional
- ✅ User management page loads user list
- ✅ Search filters in real-time
- ✅ CSV export generates valid file
- ✅ Reports contain accurate data
- ✅ Navigation between admin pages works

### 🐛 Common Issues to Check:
- ❌ "Access Denied" → Check if test user has admin role
- ❌ Metrics show 0 → Verify data exists in database tables
- ❌ User list empty → Check database query and RLS policies
- ❌ Search doesn't filter → Check search logic in console
- ❌ CSV export fails → Verify data transformation function

---

## 🌓 Test Pathway 7: Theme Toggle & Persistence
**Priority:** LOW | **Time:** 3 minutes

### Steps:
1. **Locate Theme Toggle**
   - Look in header for Sun ☀️ or Moon 🌙 icon
   - ✅ Verify: Icon visible and properly styled

2. **Toggle to Dark Mode**
   - Note current theme (likely Light)
   - Click theme toggle icon
   - **Observe transition:**
     - ✅ Background color changes (white → dark)
     - ✅ Text color inverts (dark → light)
     - ✅ Card backgrounds update
     - ✅ Transition is smooth (animated, not instant)
     - ✅ Icon switches (Sun → Moon or vice versa)
   - ✅ Verify: Entire UI updates within 0.3 seconds

3. **Navigate Between Pages**
   - Click "Dashboard"
   - ✅ Verify: Theme persists (still dark)
   - Click "Create Workflow"
   - ✅ Verify: Theme persists
   - Click "Admin"
   - ✅ Verify: Theme persists

4. **Test Persistence**
   - Refresh page (F5 or Ctrl+R)
   - ✅ Verify: Theme remains dark after reload
   - Close browser completely
   - Reopen and navigate to site
   - Login again
   - ✅ Verify: Theme still dark

5. **Toggle to Light Mode**
   - Click theme toggle again
   - ✅ Verify: UI switches back to light theme
   - ✅ Verify: Smooth transition
   - Refresh page
   - ✅ Verify: Light theme persists

6. **Check Theme in All Components**
   - Open various modals and panels
   - ✅ Verify: Modal backgrounds themed correctly
   - Open dropdown menus
   - ✅ Verify: Dropdowns match theme
   - Check form inputs
   - ✅ Verify: Input fields themed

### Expected Results:
- ✅ Theme toggles instantly on click
- ✅ Smooth CSS transition (0.2-0.3s)
- ✅ All UI elements update (no missed components)
- ✅ Theme persists across:
  - Page navigation
  - Browser refresh
  - Browser close/reopen
  - New sessions
- ✅ Theme stored in database/localStorage
- ✅ Theme applies to all pages and components

### 🐛 Common Issues to Check:
- ❌ Theme doesn't persist → Check localStorage or database save
- ❌ Some components don't update → Missing theme class in component
- ❌ No transition animation → Check CSS transition properties
- ❌ Icon doesn't change → Verify icon conditional rendering

---

## 📱 Test Pathway 8: Responsive Design
**Priority:** LOW | **Time:** 4 minutes

### Steps:
1. **Desktop View (Already Tested)**
   - ✅ Current screen size working

2. **Test Tablet View**
   - Open browser DevTools (F12)
   - Click responsive design mode (Ctrl+Shift+M)
   - Select "iPad" or set width to 768px
   - **Check each page:**
     - Dashboard: ✅ Cards stack properly
     - Workflow Builder: ✅ Sidebar collapsible
     - Admin: ✅ Tables scroll horizontally if needed
     - Gallery: ✅ Grid adjusts to 2 columns

3. **Test Mobile View**
   - Set width to 375px (iPhone size)
   - **Check navigation:**
     - ✅ Header collapses to hamburger menu
     - ✅ Menu opens on click
   - **Check Dashboard:**
     - ✅ Single column layout
     - ✅ Charts resize appropriately
   - **Check Workflow Builder:**
     - ✅ Canvas remains usable
     - ✅ Sidebar toggles via button
   - **Check Forms:**
     - ✅ Inputs full width
     - ✅ Buttons stack vertically

4. **Test Touch Interactions**
   - In mobile view, test:
     - ✅ Buttons tap correctly
     - ✅ Dropdowns work on touch
     - ✅ Modals can be dismissed
     - ✅ Sliders draggable on touch

### Expected Results:
- ✅ Layout adapts smoothly at all breakpoints
- ✅ No horizontal scroll at any size
- ✅ Text remains readable (not too small)
- ✅ Buttons and inputs touchable (min 44x44px)
- ✅ Images scale proportionally
- ✅ Tables scroll or stack as needed

---

## ✅ Final Verification Checklist

### Critical Features (MUST WORK)
- [ ] ✅ Users can login successfully
- [ ] ✅ Live preview executes and shows results
- [ ] ✅ File upload completes successfully
- [ ] ✅ Parameter controls are functional
- [ ] ✅ Theme toggle works and persists
- [ ] ✅ Admin dashboard loads data

### Important Features (SHOULD WORK)
- [ ] ✅ Gallery displays and filters assets
- [ ] ✅ User management shows user list
- [ ] ✅ CSV export generates file
- [ ] ✅ Workflow builder creates workflows
- [ ] ✅ All navigation links functional
- [ ] ✅ No console errors

### Nice-to-Have (COULD WORK)
- [ ] Animations smooth and polished
- [ ] Loading states for async operations
- [ ] Error messages helpful and clear
- [ ] Responsive on all devices
- [ ] Accessibility features present

---

## 🐛 Bug Reporting Template

**If you find issues, document them like this:**

### Bug #1: [Brief Description]
- **Severity:** Critical / High / Medium / Low
- **Pathway:** Which test pathway (1-8)
- **Steps to Reproduce:**
  1. Step one
  2. Step two
  3. Step three
- **Expected Result:** What should happen
- **Actual Result:** What actually happened
- **Screenshot:** [Attach if possible]
- **Console Errors:** [Copy from browser console]
- **Browser:** Chrome/Firefox/Edge + version

---

## 📊 Testing Summary Report

**After completing all tests, fill this out:**

### Test Execution Summary
- **Testing Date:** ___________
- **Tester:** ___________
- **Total Pathways:** 8
- **Pathways Tested:** ___ / 8
- **Pathways Passed:** ___ / 8
- **Bugs Found:** ___

### Feature Status
| Feature | Status | Notes |
|---------|--------|-------|
| Live Preview | ✅/⚠️/❌ | |
| File Upload | ✅/⚠️/❌ | |
| Parameter Controls | ✅/⚠️/❌ | |
| Result Gallery | ✅/⚠️/❌ | |
| Admin Dashboard | ✅/⚠️/❌ | |
| User Management | ✅/⚠️/❌ | |
| Theme Toggle | ✅/⚠️/❌ | |
| Responsive Design | ✅/⚠️/❌ | |

### Overall Assessment
- **Production Ready?** Yes / No / With Minor Fixes
- **Critical Issues:** [List any blocking issues]
- **Recommendations:** [What should be fixed first]

---

## 📞 Support & Next Steps

### If You Encounter Issues:
1. **Check browser console** (F12 → Console tab)
2. **Screenshot the error** for reporting
3. **Note the exact steps** that caused the issue
4. **Try in a different browser** to rule out browser-specific bugs

### After Testing:
1. **Document all findings** in the summary report
2. **Prioritize bugs** by severity
3. **Create a fixes list** if needed
4. **Report back** with test results

---

**Ready to test? Start with Pathway 1 (Authentication) and work through systematically. Good luck! 🚀**
