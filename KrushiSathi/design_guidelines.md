# Krushi Sathi - Design Guidelines

## Design Approach
**Reference-Based + Material Design Hybrid**: Drawing from Airbnb's marketplace trust patterns, LinkedIn's profile systems, and Material Design's mobile-first principles to create a utilitarian agriculture platform prioritizing clarity and accessibility.

## Core Design Principles
1. **Mobile-First Dominance**: Every design decision prioritizes small screens (320px-428px)
2. **Touch-Optimized**: Minimum 48px tap targets, generous spacing between interactive elements
3. **Visual Hierarchy for Quick Scanning**: Farmers and laborers need rapid information access
4. **Trust Signals**: Verification badges, clear pricing, equipment availability status

---

## Typography System

**Font Stack**: Inter (via Google Fonts) - exceptional readability on small screens
- **Headers (H1)**: text-3xl font-bold (Dashboards, Section Titles)
- **Headers (H2)**: text-2xl font-semibold (Card Headers, Form Sections)
- **Headers (H3)**: text-xl font-medium (List Items, Equipment Names)
- **Body Text**: text-base (Product descriptions, profile details)
- **Captions/Meta**: text-sm text-gray-600 (Timestamps, prices, availability)
- **Buttons**: text-base font-semibold (All CTAs)

---

## Layout System

**Spacing Primitives**: Use Tailwind units of 4, 6, 8, 12, 16 exclusively
- Component padding: p-4 (cards), p-6 (sections)
- Stack spacing: space-y-4 (lists), space-y-6 (sections)
- Grid gaps: gap-4 (product grids), gap-6 (equipment cards)

**Container Strategy**:
- Mobile: px-4 max-w-screen-xl mx-auto
- Desktop: px-6 to px-8
- Form containers: max-w-md mx-auto (centered, readable)

**Grid Patterns**:
- Mobile: Single column (grid-cols-1) for all content
- Tablet+: grid-cols-2 for equipment/product cards
- Desktop: grid-cols-3 maximum for marketplace items

---

## Navigation Architecture

**Bottom Tab Bar** (Mobile Primary - Always Visible):
- 4-5 tabs maximum based on role
- Icons + Labels (Lucide React icons)
- Active state: filled icon, bolder text
- Height: h-16 with safe-area-inset-bottom
- Farmer: Home, Marketplace, Rentals, Labor, Profile
- Seller: Dashboard, Equipment, Bookings, Profile
- Laborer: Jobs, Profile, Availability

**Top App Bar** (Secondary):
- Left: Back button or Menu (if needed)
- Center: Page title (text-lg font-semibold)
- Right: Notifications bell (badge for counts)
- Height: h-14, fixed position with shadow

---

## Component Library

### Cards (Primary Content Container)
- Rounded corners: rounded-lg
- Shadow: shadow-md on white background
- Padding: p-4
- Border: Optional subtle border-gray-200 for definition
- Equipment Card: Image (aspect-video), Title, Price/Hour, Availability badge, CTA button
- Product Card: Square image, Name, Price, Quick-add button
- Laborer Profile Card: Avatar (circular), Name, Skills tags, Daily wage, Contact button

### Buttons
**Primary CTA** (Booking, Hire, Add Equipment):
- Large: py-3 px-6 rounded-lg
- Full-width on mobile: w-full
- Text: font-semibold text-base
- Icon + Text combination encouraged

**Secondary Actions**:
- py-2 px-4 rounded-md
- Outlined style with border

**Button Hierarchy**:
- Solid filled: Critical actions (Book Now, Accept Request)
- Outlined: Secondary actions (View Details, Cancel)
- Text-only: Tertiary (Edit, Delete)

### Forms
**Input Fields**:
- Height: h-12 (touch-friendly)
- Padding: px-4
- Border: rounded-lg with focus ring
- Labels: text-sm font-medium above input with mb-2
- Error states: Red border + error message below

**Role Selection** (Registration):
- Large radio cards (not tiny radio buttons)
- Each role as a selectable card with icon, title, description
- Active state with visual feedback

### Status Badges
- Rounded-full px-3 py-1 text-sm
- Equipment: Available (green), Booked (orange), Maintenance (gray)
- Booking Status: Pending (yellow), Approved (green), Rejected (red)
- Laborer: Available (green badge), Offline (gray)

### Lists & Tables
- Dividers between items (divide-y)
- Row padding: py-4
- Mobile: Stacked information (no horizontal scroll)
- Desktop: Subtle table layout if needed

---

## Role-Specific Dashboard Layouts

### Farmer Dashboard
1. **Weather Widget** (Top): Full-width card with icon, temperature, condition
2. **Quick Actions**: 2-column grid (Browse Equipment, Find Labor)
3. **Nearby Equipment**: Horizontal scroll carousel of equipment cards
4. **Available Laborers**: List view with quick "Contact" CTAs

### Seller Dashboard
1. **Stats Row**: 3 metric cards (Total Equipment, Active Bookings, Revenue)
2. **Add Equipment** CTA: Prominent floating action button (bottom-right) or top banner
3. **My Equipment**: Grid of equipment cards with Edit/Delete options
4. **Pending Requests**: List with Accept/Reject action buttons

### Laborer Dashboard
1. **Availability Toggle**: Large switch at top (ON/OFF for work)
2. **Profile Completion**: Progress bar encouraging profile completion
3. **Job Requests**: Card list of incoming farmer requests
4. **Earnings Summary**: Simple metrics card

---

## Images Strategy

**Large Hero Image**: NO - This is a utility app, not marketing. Landing page uses illustration + role cards instead.

**Product/Equipment Images**:
- Equipment cards: aspect-video (16:9) ratio
- Product thumbnails: Square (aspect-square)
- Laborer avatars: Circular, 80px on profiles, 48px in lists
- Image placeholders: Gray background with icon when no image provided

**Where Images Appear**:
- Equipment listings (prominent)
- Product marketplace (thumbnails)
- Laborer profiles (avatar)
- Landing page: Illustration showing farmer, tractor, laborer (single hero illustration, NOT full-screen photo)

---

## Interaction Patterns

**Loading States**: Skeleton screens for cards (shimmer effect)
**Empty States**: Icon + message + CTA ("No equipment yet. Add your first item!")
**Toasts**: Bottom position (above tab bar), auto-dismiss in 3s, success/error colors
**Modals**: Bottom sheet style on mobile (slides up), centered on desktop
**Pull-to-Refresh**: Supported on list views (mobile)

---

## Accessibility & Polish

- Consistent focus states: ring-2 ring-offset-2
- Form validation: Real-time for phone format
- Disabled states: Reduced opacity + cursor-not-allowed
- All interactive elements 48px minimum
- Adequate contrast ratios (WCAG AA)
- Icons always paired with labels on primary actions