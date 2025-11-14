# 🎨 Timeless Love - Brand Kit

**Version:** 1.0  
**Last Updated:** November 11, 2024  
**Brand Mission:** Preserve precious family memories with warmth, security, and timeless elegance

---

## 📖 Table of Contents

1. [Brand Overview](#brand-overview)
2. [Color Palette](#color-palette)
3. [Typography](#typography)
4. [Logo & Identity](#logo--identity)
5. [Iconography](#iconography)
6. [Visual Style](#visual-style)
7. [Voice & Tone](#voice--tone)
8. [Messaging Framework](#messaging-framework)
9. [Design Patterns](#design-patterns)
10. [Usage Guidelines](#usage-guidelines)
11. [Code Snippets](#code-snippets)
12. [Brand Applications](#brand-applications)

---

## 🎯 Brand Overview

### **Brand Name**
**Timeless Love**

### **Tagline**
"Preserve precious memories for your children"

### **Brand Essence**
A family-centered memory preservation platform that creates emotional connections across generations through secure, scheduled delivery of photos, videos, and messages.

### **Brand Personality**
- **Warm:** Like a parent's embrace
- **Trustworthy:** Secure and reliable
- **Nostalgic:** Celebrating cherished moments
- **Hopeful:** Building bridges to the future
- **Gentle:** Calm and soothing experience

### **Target Audience**

#### **Primary: Parents (25-45 years old)**
- New parents to parents of teens
- Tech-comfortable but privacy-conscious
- Value family connections
- Want to preserve memories for future
- Willing to pay for peace of mind

#### **Secondary: Adult Children (18-30 years old)**
- Receiving memories from parents
- Appreciating family heritage
- Emotionally engaged with content
- Sharing with own families

---

## 🎨 Color Palette

### **Primary Colors**

#### **Soft Blue** (Trust & Calm)
```
Name: Soft Blue
Hex: #5b8fa3
RGB: rgb(91, 143, 163)
HSL: hsl(196, 29%, 50%)
CMYK: c:44 m:12 y:0 k:36

Usage: Primary actions, navigation, parent features
Emotion: Trust, stability, calm, protection
```

#### **Coral** (Warmth & Love)
```
Name: Coral
Hex: #ff9f7f (Primary)
Hex Alt: #FF9B85 (Variation)
Hex Alt 2: #e07856 (Darker)
RGB: rgb(255, 159, 127)
HSL: hsl(15, 100%, 75%)
CMYK: c:0 m:38 y:50 k:0

Usage: Accents, CTAs, child features, highlights
Emotion: Warmth, love, joy, energy
```

#### **Cream** (Comfort & Nostalgia)
```
Name: Cream / Warm White
Hex: #f8f5f1
Hex Alt: #fef7f4 (Lighter variation)
RGB: rgb(248, 245, 241)
HSL: hsl(34, 37%, 96%)
CMYK: c:0 m:1 y:3 k:3

Usage: Backgrounds, surfaces, cards
Emotion: Comfort, nostalgia, warmth, softness
```

### **Secondary Colors**

#### **Charcoal** (Clarity & Readability)
```
Name: Charcoal
Hex: #2c2c2c
RGB: rgb(44, 44, 44)
HSL: hsl(0, 0%, 17%)

Usage: Primary text, headings
```

#### **Muted Text**
```
Name: Muted Text
Hex: #6b7280 (Light mode)
Hex: #9ca3af (Dark mode)

Usage: Secondary text, descriptions
```

### **Accent Colors**

#### **Soft Sky Blue** (Highlights)
```
Name: Soft Sky Blue
Hex: #A7C7E7
RGB: rgb(167, 199, 231)
HSL: hsl(210, 60%, 78%)

Usage: Highlights, icons, decorative elements
```

#### **Pale Coral** (Subtle Backgrounds)
```
Name: Pale Coral
Hex: #ffe4d9
RGB: rgb(255, 228, 217)

Usage: Alert backgrounds, subtle highlights
```

### **Semantic Colors**

#### **Success**
```
Hex: #10b981 (Green)
Usage: Success messages, confirmations
```

#### **Warning**
```
Hex: #f59e0b (Amber)
Usage: Warnings, cautions
```

#### **Error**
```
Hex: #ef4444 (Red)
Usage: Errors, destructive actions
```

#### **Info**
```
Hex: #3b82f6 (Blue)
Usage: Information, neutral notifications
```

---

### **Color Combinations**

#### **Parent Portal**
```
Primary: #5b8fa3 (Soft Blue)
Accent: #ff9f7f (Coral)
Background: #f8f5f1 (Cream)
Text: #2c2c2c (Charcoal)
```

#### **Child Portal**
```
Primary: #ff9f7f (Coral)
Accent: #A7C7E7 (Soft Sky Blue)
Background: #fef7f4 (Lighter Cream)
Text: #2c2c2c (Charcoal)
```

#### **Marketing Pages**
```
Hero: #5b8fa3 (Soft Blue)
CTA: #e07856 (Darker Coral)
Background: #ffffff (White)
Accent: #f8f5f1 (Cream)
```

---

### **Accessibility Guidelines**

#### **Contrast Ratios**
- Text on Cream (#f8f5f1): Use Charcoal (#2c2c2c) - ✅ WCAG AAA
- Text on Soft Blue (#5b8fa3): Use White (#ffffff) - ✅ WCAG AA
- Text on Coral (#ff9f7f): Use Charcoal (#2c2c2c) - ✅ WCAG AA

#### **Color Blindness Considerations**
- Never use color alone to convey information
- Always pair with icons, text, or patterns
- Test with Color Oracle or Stark plugin

---

## 🔤 Typography

### **Font Philosophy**
Typography should feel **warm, readable, and timeless** - balancing modern clarity with emotional warmth.

### **Primary Font Family**

#### **For Web (Default System Fonts)**
```css
font-family: 
  -apple-system, 
  BlinkMacSystemFont, 
  "Segoe UI", 
  Roboto, 
  "Helvetica Neue", 
  Arial, 
  sans-serif;
```

**Why system fonts:**
- Fast loading (already on device)
- Familiar to users
- Excellent readability
- Native feel on each platform

### **Recommended Custom Fonts** (Optional)

#### **Headings**
```
Font: Outfit, Inter, or Poppins
Weights: 500 (Medium), 600 (Semibold), 700 (Bold)
Style: Clean, modern, friendly
Google Fonts: https://fonts.google.com/specimen/Outfit
```

#### **Body Text**
```
Font: Inter, Source Sans Pro, or System Default
Weights: 400 (Regular), 500 (Medium)
Style: Readable, clean, neutral
Google Fonts: https://fonts.google.com/specimen/Inter
```

#### **Emotional/Display**
```
Font: Crimson Text, Lora, or Merriweather (serif)
Usage: Quotes, testimonials, emotional moments
Weights: 400 (Regular), 600 (Semibold)
```

---

### **Type Scale**

#### **Desktop Scale**
```
Display XL:  60px / 3.75rem  (Hero headings)
Display L:   48px / 3rem     (Page titles)
Heading 1:   36px / 2.25rem  (Section headings)
Heading 2:   30px / 1.875rem (Subsections)
Heading 3:   24px / 1.5rem   (Card titles)
Heading 4:   20px / 1.25rem  (Small headings)
Body Large:  18px / 1.125rem (Lead paragraphs)
Body:        16px / 1rem     (Default text)
Body Small:  14px / 0.875rem (Secondary text)
Caption:     12px / 0.75rem  (Labels, captions)
```

#### **Mobile Scale** (Scaled down ~20%)
```
Display XL:  48px / 3rem
Display L:   36px / 2.25rem
Heading 1:   30px / 1.875rem
Heading 2:   24px / 1.5rem
Heading 3:   20px / 1.25rem
Heading 4:   18px / 1.125rem
Body Large:  16px / 1rem
Body:        16px / 1rem
Body Small:  14px / 0.875rem
Caption:     12px / 0.75rem
```

---

### **Line Heights**

```
Headings:    1.2 - 1.3  (tight for impact)
Body:        1.6 - 1.7  (comfortable reading)
Captions:    1.4 - 1.5  (compact but readable)
```

### **Font Weights**

```
Regular:     400  (Body text)
Medium:      500  (Emphasis, buttons)
Semibold:    600  (Headings, important text)
Bold:        700  (Strong emphasis, rarely used)
```

### **Letter Spacing**

```
Headings:    -0.02em  (slightly tighter)
Body:        0        (normal)
Uppercase:   0.05em   (looser for readability)
```

---

### **Typography Examples**

#### **Hero Section**
```
Font: Outfit / System
Size: 60px (desktop) / 48px (mobile)
Weight: 600 (Semibold)
Color: #2c2c2c (Charcoal)
Line Height: 1.2

Example: "Timeless Love"
```

#### **Section Heading**
```
Font: Outfit / System
Size: 36px (desktop) / 30px (mobile)
Weight: 600
Color: #2c5f7b (Darker blue variant)
Line Height: 1.3

Example: "How It Works"
```

#### **Body Text**
```
Font: Inter / System
Size: 16px
Weight: 400
Color: #2c2c2c
Line Height: 1.6

Example: "Preserve precious memories for your children..."
```

#### **Button Text**
```
Font: Inter / System
Size: 16px
Weight: 500 (Medium)
Color: #ffffff (on colored buttons)
Letter Spacing: 0.01em

Example: "Get Started"
```

---

## 🎨 Logo & Identity

### **Logo Concept**

Since Timeless Love doesn't have a custom logo yet, here's the brand mark specification:

#### **Primary Brand Mark**
```
Symbol: Heart icon (filled)
Icon Library: Lucide React
Icon: Heart
Color: #ffffff (on colored backgrounds)
Color: #5b8fa3 (on light backgrounds)
Size: Proportional to text (0.8-1x text height)

Circle Background:
  Color: #5b8fa3 (Soft Blue)
  Size: 2x icon size
  Padding: 0.5x icon size
```

#### **Wordmark**
```
Text: "Timeless Love"
Font: Outfit Semibold / System Semibold
Size: Scale with context
Color: #2c2c2c (Charcoal) or #5b8fa3 (Soft Blue)
Letter Spacing: -0.02em
```

---

### **Logo Variations**

#### **Full Logo (Horizontal)**
```
[Heart Icon in Circle] Timeless Love
```

#### **Stacked Logo (Vertical)**
```
    [Heart Icon in Circle]
       Timeless Love
```

#### **Icon Only** (for apps, favicons)
```
[Heart Icon in Circle]
```

#### **Wordmark Only** (for constrained spaces)
```
Timeless Love
```

---

### **Logo Usage Guidelines**

#### **Minimum Size**
- Full Logo: 120px width (digital), 1 inch (print)
- Icon Only: 32px (digital), 0.25 inch (print)

#### **Clear Space**
- Maintain minimum clear space of 0.5x icon height around logo
- Never crowd logo with other elements

#### **Do's**
✅ Use approved color variations  
✅ Maintain aspect ratio  
✅ Use on appropriate backgrounds  
✅ Scale proportionally  

#### **Don'ts**
❌ Don't distort or stretch  
❌ Don't rotate  
❌ Don't add effects (shadows, glows)  
❌ Don't change colors outside palette  
❌ Don't recreate or modify  

---

### **Logo Color Variations**

#### **Primary** (Default)
```
Icon: #ffffff (White)
Circle: #5b8fa3 (Soft Blue)
Text: #2c2c2c (Charcoal)
Background: Light (cream, white)
```

#### **Inverse** (Dark backgrounds)
```
Icon: #ffffff (White)
Circle: #5b8fa3 (Soft Blue)
Text: #ffffff (White)
Background: Dark
```

#### **Monochrome** (Single color)
```
Everything: #2c2c2c (Charcoal)
Background: Light
```

#### **White** (Dark backgrounds)
```
Everything: #ffffff (White)
Background: Dark
```

---

## 🎯 Iconography

### **Icon Library**
**Primary:** Lucide React (https://lucide.dev)

**Why Lucide:**
- Clean, modern, consistent design
- Perfect for family/emotional themes
- Open source and customizable
- React-native support

### **Icon Style**

```
Stroke Width: 2px (default)
Corner Radius: Rounded (not sharp)
Style: Outlined (not filled, except heart)
Size Range: 16px - 48px
Color: Inherits from context
```

---

### **Key Icons**

#### **Navigation & UI**
```typescript
import { 
  Heart,          // Love, favorites
  Home,           // Home/dashboard
  Camera,         // Photos/media
  Video,          // Video content
  Image,          // Images
  Calendar,       // Scheduling
  Clock,          // Time/delivery
  Bell,           // Notifications
  Settings,       // Settings
  Menu,           // Navigation menu
  X,              // Close
  ChevronRight,   // Forward/next
  ChevronLeft,    // Back
  ChevronDown,    // Dropdown
  Search,         // Search
  Filter,         // Filtering
  Upload,         // Upload content
} from 'lucide-react';
```

#### **User & Family**
```typescript
import {
  User,           // User profile
  Users,          // Multiple users
  Baby,           // Child
  UserPlus,       // Add user
  Shield,         // Security
  Lock,           // Privacy/locked
  Unlock,         // Unlocked content
} from 'lucide-react';
```

#### **Actions**
```typescript
import {
  Plus,           // Add new
  Trash2,         // Delete
  Edit,           // Edit
  Save,           // Save
  Download,       // Download
  Share2,         // Share
  Send,           // Send
  Check,          // Complete/confirm
  AlertCircle,    // Alert
  Info,           // Information
  HelpCircle,     // Help
} from 'lucide-react';
```

#### **Emotions & Features**
```typescript
import {
  Heart,          // Love (filled variant)
  Star,           // Favorites/special
  Gift,           // Surprises/rewards
  Sparkles,       // Magic/AI features
  MessageCircle,  // Messages
  Mail,           // Email
  FileText,       // Documents/notes
} from 'lucide-react';
```

---

### **Icon Usage Guidelines**

#### **Sizes**
```
Extra Small: 16px (inline, dense layouts)
Small:       20px (buttons, labels)
Medium:      24px (default, standard UI)
Large:       32px (feature cards, emphasis)
Extra Large: 48px (hero sections, illustrations)
```

#### **Colors**
```
Primary:   #5b8fa3 (Soft Blue)
Accent:    #ff9f7f (Coral)
Default:   #6b7280 (Muted)
Hover:     #4a7a8c (Darker blue)
Disabled:  #d1d5db (Light gray)
```

#### **Usage**
```tsx
// Standard icon
<Camera className="w-6 h-6 text-[#5b8fa3]" />

// With background circle
<div className="w-12 h-12 bg-[#5b8fa3]/10 rounded-full flex items-center justify-center">
  <Camera className="w-6 h-6 text-[#5b8fa3]" />
</div>

// Special: Heart (filled)
<Heart className="w-6 h-6 text-[#ff9f7f] fill-[#ff9f7f]" />
```

---

## 🖼️ Visual Style

### **Design Principles**

#### **1. Warm Minimalism**
- Clean layouts with generous white space
- Warm color palette (cream, soft blues, coral)
- Rounded corners (not sharp)
- Soft shadows (not harsh)

#### **2. Emotional Connection**
- Use imagery that evokes family moments
- Authentic photos (not overly polished stock)
- Show intergenerational connections
- Capture genuine emotions

#### **3. Trust & Security**
- Professional, polished design
- Clear information hierarchy
- Transparent communication
- Security indicators visible

---

### **Layout Principles**

#### **Spacing Scale** (Tailwind-based)
```
0.5: 2px    (tight spacing)
1:   4px    (minimal)
2:   8px    (compact)
3:   12px   (cozy)
4:   16px   (comfortable - default)
6:   24px   (relaxed)
8:   32px   (spacious)
12:  48px   (generous)
16:  64px   (section breaks)
24:  96px   (major sections)
```

#### **Border Radius**
```
sm:   4px   (buttons, inputs)
md:   8px   (cards, containers)
lg:   12px  (feature cards)
xl:   16px  (major elements)
2xl:  24px  (hero cards, special)
3xl:  32px  (decorative)
full: 9999px (circles, pills)
```

#### **Shadows**
```
Small:  0 1px 3px rgba(0,0,0,0.1)     (subtle depth)
Medium: 0 4px 6px rgba(0,0,0,0.1)     (cards)
Large:  0 10px 15px rgba(0,0,0,0.1)   (modals, emphasis)
XL:     0 20px 25px rgba(0,0,0,0.1)   (hero cards)
```

---

### **Photography Style**

#### **Do's** ✅
- Real families in natural settings
- Warm, soft lighting (golden hour preferred)
- Candid moments, genuine emotions
- Intergenerational (grandparents, parents, children)
- Focus on connections (hands holding, embraces)
- Natural colors (not oversaturated)
- Slight grain or film-like quality (nostalgic)

#### **Don'ts** ❌
- Overly posed studio shots
- Generic stock photography
- Cold, clinical lighting
- Isolated individuals
- Heavy filters or artificial colors
- Perfect, airbrushed subjects

#### **Image Treatment**
```
Aspect Ratios:
  Hero:     16:9 (landscape)
  Cards:    4:3 or 1:1 (square)
  Profile:  1:1 (circular crop)

Filters:
  Warmth:   +5-10% (subtle)
  Contrast: +5% (gentle)
  Clarity:  +10% (definition)
  Grain:    +5% (nostalgic feel)
```

---

### **Illustration Style** (If using)

#### **Characteristics**
- Hand-drawn feel (not geometric)
- Warm color palette
- Simple, approachable
- Family-focused themes
- Emotional resonance

#### **Color Usage**
- Primary: #5b8fa3 (Soft Blue)
- Accent: #ff9f7f (Coral)
- Backgrounds: #f8f5f1 (Cream)
- Details: #A7C7E7 (Soft Sky Blue)

---

## 🗣️ Voice & Tone

### **Brand Voice Attributes**

#### **1. Warm** 🤗
- Like a caring parent or grandparent
- Emotionally present and engaged
- Nurturing and supportive
- Never cold or transactional

**Examples:**
- ✅ "Welcome home! Let's preserve your precious memories."
- ❌ "User authentication successful. Proceed to dashboard."

---

#### **2. Trustworthy** 🛡️
- Reliable and consistent
- Transparent about processes
- Security-conscious
- Never casual about privacy

**Examples:**
- ✅ "Your memories are encrypted and stored securely. We'll never share your data."
- ❌ "Don't worry, your stuff is safe with us!"

---

#### **3. Encouraging** ✨
- Celebrates small wins
- Motivates action
- Positive reinforcement
- Never pushy or aggressive

**Examples:**
- ✅ "Great job! You've preserved your first memory for Emily."
- ❌ "Upload more memories NOW to get value!"

---

#### **4. Nostalgic** 🕰️
- References cherished moments
- Connects past, present, future
- Appreciates family traditions
- Never overly sentimental

**Examples:**
- ✅ "Capture today's moments, tomorrow's treasures."
- ❌ "Create everlasting eternal bonds that transcend time..."

---

#### **5. Simple** 💭
- Clear, concise communication
- No jargon or technical terms
- Accessible to all ages
- Never dumbed down or patronizing

**Examples:**
- ✅ "Schedule when your child will receive this memory."
- ❌ "Configure temporal delivery parameters for content dissemination."

---

### **Tone Variations by Context**

#### **Marketing (Inspiring)**
```
Energy Level: High
Emotion: Excited, hopeful
Language: Aspirational but authentic
Call-to-Action: Strong but not pushy

Example: "Imagine your child opening a message from you 
on their 18th birthday. That moment is priceless. 
Let's preserve it together."
```

#### **Onboarding (Welcoming)**
```
Energy Level: Medium-High
Emotion: Warm, encouraging
Language: Friendly, helpful
Call-to-Action: Gentle guidance

Example: "Welcome to Timeless Love! We're here to help 
you create lasting memories for your family. 
Let's start by adding your first child."
```

#### **Product (Helpful)**
```
Energy Level: Medium
Emotion: Supportive, patient
Language: Clear, instructive
Call-to-Action: Actionable, specific

Example: "Upload a photo, add a message, and choose 
when your child will receive it. It's that simple."
```

#### **Support (Reassuring)**
```
Energy Level: Calm
Emotion: Patient, understanding
Language: Clear, empathetic
Call-to-Action: Solution-focused

Example: "We're here to help. Let's get this sorted 
out together so you can get back to preserving memories."
```

#### **Error Messages (Calm & Helpful)**
```
Energy Level: Low-Medium
Emotion: Apologetic, solution-focused
Language: Clear, non-technical
Call-to-Action: Next steps provided

Example: "Oops! That photo is too large to upload. 
Try a smaller version (under 10MB) and we'll get it uploaded."
```

#### **Security (Serious but Reassuring)**
```
Energy Level: Low
Emotion: Professional, trustworthy
Language: Clear, specific
Call-to-Action: Action required, urgency respected

Example: "We noticed a login from a new device. 
If this was you, you're all set. If not, 
please reset your password immediately."
```

---

## 📢 Messaging Framework

### **Brand Positioning**

**For:** Parents who want to preserve precious memories for their children

**Timeless Love is:** A secure memory preservation platform

**That:** Enables scheduled delivery of photos, videos, and messages to children at the perfect moment

**Unlike:** Generic cloud storage or social media

**We:** Combine emotional storytelling with privacy-first technology and thoughtful timing

---

### **Value Propositions**

#### **For Parents**

**1. Preserve What Matters**
```
Headline: "Capture Today, Treasure Forever"
Message: Upload photos, videos, and messages that capture 
your love and create a lasting legacy for your children.
```

**2. Perfect Timing**
```
Headline: "Delivered at Just the Right Moment"
Message: Schedule memories to arrive on birthdays, 
graduations, or when your child reaches a certain age. 
Every surprise is perfectly timed.
```

**3. Secure & Private**
```
Headline: "Your Memories, Protected"
Message: Bank-level encryption, private storage, 
and complete control. Your family's moments are safe with us.
```

**4. AI-Enhanced** (Premium)
```
Headline: "Memories Enhanced by AI"
Message: Automatically improve photos, generate summaries, 
and discover connections across your family's story.
```

---

#### **For Children**

**1. Discover Your Story**
```
Headline: "Unwrap Memories from Your Parents"
Message: Receive special messages, photos, and videos 
at just the right time in your life.
```

**2. Safe & Age-Appropriate**
```
Headline: "Content Just for You"
Message: Everything you see is chosen by your parents 
and delivered when you're ready.
```

**3. Beautiful Timeline**
```
Headline: "Your Family Story, Beautifully Presented"
Message: Explore your memories in a beautiful, 
easy-to-use timeline designed just for you.
```

---

### **Key Messages**

#### **Core Message**
"Timeless Love helps families preserve precious memories and deliver them at the perfect moment, creating emotional connections that last generations."

#### **Supporting Messages**
1. "Capture today's moments, tomorrow's treasures"
2. "Every memory, perfectly timed and safely preserved"
3. "Building bridges between generations"
4. "Where your family's story lives forever"
5. "Privacy-first memory preservation"

---

### **Feature Descriptions**

#### **Memory Upload**
```
Short: "Upload photos, videos, and messages"
Long: "Easily upload and organize your family's most precious 
moments. Add context, emotions, and personal notes that bring 
each memory to life."
```

#### **Scheduled Delivery**
```
Short: "Deliver memories at the perfect time"
Long: "Schedule memories to be revealed on special birthdays, 
graduations, or life milestones. You choose the moment; 
we handle the delivery."
```

#### **Secure Storage**
```
Short: "Bank-level security for your memories"
Long: "Your family's memories are encrypted, privately stored, 
and never shared with third parties. Complete peace of mind."
```

#### **AI Enhancement** (Premium)
```
Short: "AI-powered memory enhancement"
Long: "Automatically improve photo quality, generate emotional 
summaries, and discover connections across your family's story 
with advanced AI capabilities."
```

---

### **Call-to-Actions (CTAs)**

#### **Primary CTAs**
```
Get Started
Start Free Trial
Create Account
Join the Waitlist (pre-launch)
Preserve Your First Memory
```

#### **Secondary CTAs**
```
Learn More
See How It Works
View Pricing
Explore Features
Read Our Story
Contact Us
```

#### **Tertiary CTAs**
```
Sign In
View Demo
Read FAQ
Browse Help Center
```

---

## 🎨 Design Patterns

### **Buttons**

#### **Primary Button**
```css
Background: #5b8fa3 (Soft Blue)
Text: #ffffff (White)
Font Weight: 500 (Medium)
Padding: 12px 24px
Border Radius: 8px
Hover: #4a7a8c (Darker)
Shadow: 0 2px 4px rgba(0,0,0,0.1)

Usage: Primary actions (signup, submit, create)
```

```tsx
<button className="bg-[#5b8fa3] hover:bg-[#4a7a8c] text-white font-medium px-6 py-3 rounded-lg shadow-sm transition-colors">
  Get Started
</button>
```

#### **Secondary Button**
```css
Background: Transparent
Text: #5b8fa3 (Soft Blue)
Font Weight: 500
Padding: 12px 24px
Border: 2px solid #5b8fa3
Border Radius: 8px
Hover: Background #5b8fa3/10

Usage: Secondary actions (cancel, learn more)
```

```tsx
<button className="border-2 border-[#5b8fa3] text-[#5b8fa3] font-medium px-6 py-3 rounded-lg hover:bg-[#5b8fa3]/10 transition-colors">
  Learn More
</button>
```

#### **Accent Button** (Coral)
```css
Background: #ff9f7f (Coral)
Text: #ffffff (White)
Font Weight: 500
Padding: 12px 24px
Border Radius: 8px
Hover: #ff8c66 (Darker)
Shadow: 0 2px 4px rgba(0,0,0,0.1)

Usage: Child features, special actions
```

---

### **Cards**

#### **Standard Card**
```css
Background: #ffffff (White)
Border: 1px solid #e5e7eb
Border Radius: 16px
Padding: 24px
Shadow: 0 4px 6px rgba(0,0,0,0.05)
Hover: 0 8px 12px rgba(0,0,0,0.1) (lift effect)
```

```tsx
<div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
  {/* Card content */}
</div>
```

#### **Feature Card**
```css
Background: #ffffff (White)
Border: 2px solid [accent-color]
Border Radius: 16px
Padding: 32px
Shadow: 0 4px 6px rgba(0,0,0,0.05)
Icon Background: [accent-color]/10
Icon Color: [accent-color]
```

```tsx
<div className="bg-white rounded-2xl p-8 border-2 border-[#5b8fa3] shadow-sm">
  <div className="w-12 h-12 bg-[#5b8fa3]/10 rounded-xl flex items-center justify-center mb-4">
    <Camera className="w-6 h-6 text-[#5b8fa3]" />
  </div>
  <h3>Capture Moments</h3>
  <p>Upload photos and videos...</p>
</div>
```

---

### **Forms**

#### **Input Field**
```css
Background: #ffffff (White)
Border: 1px solid #d1d5db
Border Radius: 8px
Padding: 12px 16px
Font Size: 16px
Focus Border: 2px solid #5b8fa3
Focus Shadow: 0 0 0 3px rgba(91,143,163,0.1)
```

```tsx
<input
  type="text"
  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#5b8fa3] focus:border-[#5b8fa3]"
  placeholder="Enter your email"
/>
```

#### **Label**
```css
Font Size: 14px
Font Weight: 500 (Medium)
Color: #2c2c2c (Charcoal)
Margin Bottom: 8px
```

```tsx
<label className="block text-sm font-medium text-[#2c2c2c] mb-2">
  Email Address
</label>
```

---

### **Badges & Tags**

#### **Status Badge**
```css
Background: [color]/10
Text: [color]
Font Size: 12px
Font Weight: 500
Padding: 4px 12px
Border Radius: 9999px (full pill)
```

```tsx
<span className="inline-flex items-center px-3 py-1 bg-[#10b981]/10 text-[#10b981] text-xs font-medium rounded-full">
  Active
</span>
```

---

### **Loading States**

#### **Spinner**
```tsx
<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#5b8fa3]"></div>
```

#### **Skeleton**
```tsx
<div className="animate-pulse">
  <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
</div>
```

---

### **Modals**

#### **Standard Modal**
```css
Background: #ffffff (White)
Border Radius: 16px
Padding: 32px
Max Width: 500px
Shadow: 0 20px 25px rgba(0,0,0,0.15)
Backdrop: rgba(0,0,0,0.5) (overlay)
```

```tsx
<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
  <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-xl">
    <h2 className="text-2xl font-semibold mb-4">Modal Title</h2>
    <p className="text-gray-600 mb-6">Modal content...</p>
    <div className="flex gap-3">
      <button className="flex-1 border-2 border-gray-300 px-4 py-2 rounded-lg">
        Cancel
      </button>
      <button className="flex-1 bg-[#5b8fa3] text-white px-4 py-2 rounded-lg">
        Confirm
      </button>
    </div>
  </div>
</div>
```

---

### **Notifications / Toasts**

#### **Success Toast**
```css
Background: #10b981
Text: #ffffff (White)
Icon: CheckCircle
Border Radius: 12px
Padding: 16px 20px
Shadow: 0 4px 6px rgba(0,0,0,0.1)
```

#### **Error Toast**
```css
Background: #ef4444
Text: #ffffff (White)
Icon: AlertCircle
```

#### **Info Toast**
```css
Background: #3b82f6
Text: #ffffff (White)
Icon: Info
```

---

## 📐 Usage Guidelines

### **Do's and Don'ts**

#### **Colors**
✅ **DO:**
- Use primary colors for main actions
- Maintain high contrast for readability
- Use cream backgrounds for warmth
- Test for accessibility (WCAG AA minimum)

❌ **DON'T:**
- Don't use colors outside the palette
- Don't use coral for error states (use red)
- Don't use pure black (#000000)
- Don't rely on color alone for meaning

---

#### **Typography**
✅ **DO:**
- Use hierarchy to guide attention
- Keep line lengths readable (50-75 characters)
- Use ample line height (1.6-1.7 for body)
- Scale appropriately for mobile

❌ **DON'T:**
- Don't use more than 3 font sizes on a page
- Don't use justified text alignment
- Don't use long paragraphs (break into chunks)
- Don't use all caps for long text

---

#### **Imagery**
✅ **DO:**
- Use real family photos when possible
- Show authentic emotions
- Include diverse families
- Use warm, natural lighting

❌ **DON'T:**
- Don't use generic stock photos
- Don't use cold, clinical imagery
- Don't use overly edited photos
- Don't show isolated individuals

---

#### **Language**
✅ **DO:**
- Use "you" and "your" (direct address)
- Be specific and actionable
- Use active voice
- Show empathy

❌ **DON'T:**
- Don't use jargon or technical terms
- Don't be overly casual or unprofessional
- Don't use passive voice
- Don't make assumptions

---

## 💻 Code Snippets

### **Tailwind Configuration**

```javascript
// tailwind.config.js
module.exports = {
  theme: {
    extend: {
      colors: {
        // Primary
        'soft-blue': {
          DEFAULT: '#5b8fa3',
          light: '#7db3c7',
          dark: '#4a7a8c',
        },
        coral: {
          DEFAULT: '#ff9f7f',
          alt: '#FF9B85',
          dark: '#e07856',
          light: '#ffe4d9',
        },
        cream: {
          DEFAULT: '#f8f5f1',
          light: '#fef7f4',
        },
        // Accent
        'soft-sky': '#A7C7E7',
        charcoal: '#2c2c2c',
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        'xl': '16px',
        '2xl': '24px',
        '3xl': '32px',
      },
    },
  },
}
```

---

### **CSS Variables (Alternative)**

```css
/* styles/globals.css */
:root {
  /* Primary Colors */
  --color-soft-blue: #5b8fa3;
  --color-soft-blue-light: #7db3c7;
  --color-soft-blue-dark: #4a7a8c;
  
  --color-coral: #ff9f7f;
  --color-coral-alt: #FF9B85;
  --color-coral-dark: #e07856;
  
  --color-cream: #f8f5f1;
  --color-cream-light: #fef7f4;
  
  /* Accent Colors */
  --color-soft-sky: #A7C7E7;
  --color-charcoal: #2c2c2c;
  
  /* Semantic Colors */
  --color-success: #10b981;
  --color-warning: #f59e0b;
  --color-error: #ef4444;
  --color-info: #3b82f6;
  
  /* Spacing */
  --space-xs: 4px;
  --space-sm: 8px;
  --space-md: 16px;
  --space-lg: 24px;
  --space-xl: 32px;
  --space-2xl: 48px;
  
  /* Border Radius */
  --radius-sm: 8px;
  --radius-md: 12px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  
  /* Shadows */
  --shadow-sm: 0 1px 3px rgba(0,0,0,0.1);
  --shadow-md: 0 4px 6px rgba(0,0,0,0.1);
  --shadow-lg: 0 10px 15px rgba(0,0,0,0.1);
}
```

---

### **React Components**

#### **Brand Button**
```tsx
import { ButtonHTMLAttributes } from 'react';

interface BrandButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent';
  size?: 'sm' | 'md' | 'lg';
}

export function BrandButton({ 
  variant = 'primary', 
  size = 'md',
  children,
  className = '',
  ...props 
}: BrandButtonProps) {
  const baseClasses = 'font-medium rounded-lg transition-all duration-200';
  
  const variantClasses = {
    primary: 'bg-[#5b8fa3] hover:bg-[#4a7a8c] text-white shadow-sm hover:shadow-md',
    secondary: 'border-2 border-[#5b8fa3] text-[#5b8fa3] hover:bg-[#5b8fa3]/10',
    accent: 'bg-[#ff9f7f] hover:bg-[#ff8c66] text-white shadow-sm hover:shadow-md',
  };
  
  const sizeClasses = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg',
  };
  
  return (
    <button 
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
```

#### **Brand Card**
```tsx
import { ReactNode } from 'react';

interface BrandCardProps {
  icon?: ReactNode;
  iconBgColor?: string;
  iconColor?: string;
  title: string;
  description: string;
  borderColor?: string;
}

export function BrandCard({
  icon,
  iconBgColor = '#5b8fa3',
  iconColor = '#5b8fa3',
  title,
  description,
  borderColor,
}: BrandCardProps) {
  return (
    <div 
      className={`bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow ${
        borderColor ? `border-2` : 'border border-gray-200'
      }`}
      style={borderColor ? { borderColor } : undefined}
    >
      {icon && (
        <div 
          className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
          style={{ backgroundColor: `${iconBgColor}1A` }} // 10% opacity
        >
          <div style={{ color: iconColor }}>
            {icon}
          </div>
        </div>
      )}
      <h3 className="text-[#2c2c2c] text-xl font-semibold mb-2">{title}</h3>
      <p className="text-gray-600 leading-relaxed">{description}</p>
    </div>
  );
}
```

---

## 🎨 Brand Applications

### **Website / Landing Page**

```
Header:
  Background: #ffffff (White)
  Logo: Full horizontal logo
  Navigation: #2c2c2c (Charcoal text)
  CTA Button: Primary button (#5b8fa3)

Hero Section:
  Background: #f8f5f1 (Cream) gradient to white
  Headline: 60px, Semibold, #2c2c2c
  Subhead: 20px, Regular, #6b7280
  CTA: Primary button
  Image: Warm family photo (16:9)

Feature Section:
  Background: #ffffff (White)
  Cards: Feature cards with icons
  Border: #A7C7E7 (parent) / #ff9f7f (child)

Footer:
  Background: #2c5f7b (Darker blue)
  Text: #ffffff (White)
  Links: #A7C7E7 (hover)
```

---

### **Email Templates**

```
Header:
  Background: #5b8fa3
  Logo: White wordmark
  Padding: 32px

Body:
  Background: #f8f5f1
  Content Container: #ffffff, max-width 600px
  Padding: 24px
  Font: 16px, #2c2c2c

CTA Button:
  Full-width or centered
  Primary button style
  Min-width: 200px

Footer:
  Background: #f8f5f1
  Text: 14px, #6b7280
  Links: #5b8fa3
  Padding: 24px
```

---

### **Social Media**

#### **Profile Image**
```
Format: Icon only (heart in circle)
Size: 400x400px minimum
Background: #5b8fa3
Icon: #ffffff
```

#### **Cover Image** (Facebook, LinkedIn)
```
Dimensions: 1200x630px
Background: Gradient from #f8f5f1 to #ffffff
Logo: Left-aligned
Tagline: "Preserve precious memories for your children"
Font: Large, #2c2c2c
```

#### **Post Graphics**
```
Dimensions: 1080x1080px (Instagram), 1200x630px (Twitter/LinkedIn)
Background: #f8f5f1 or image with overlay
Logo: Top corner
Headline: Bold, #2c2c2c
Body: Regular, #6b7280
```

---

### **Mobile App**

```
Tab Bar:
  Background: #ffffff
  Active Color: #5b8fa3
  Inactive Color: #9ca3af
  Icons: 24px

Navigation Bar:
  Background: #ffffff
  Title: #2c2c2c, 20px, Semibold
  Buttons: #5b8fa3

Content:
  Background: #f8f5f1
  Cards: #ffffff with shadow
  Text: #2c2c2c (primary), #6b7280 (secondary)
```

---

### **Presentations**

```
Title Slide:
  Background: Gradient (#f8f5f1 to #ffffff)
  Logo: Centered
  Title: Large, #2c2c2c
  Subtitle: #5b8fa3

Content Slides:
  Background: #ffffff
  Heading: #5b8fa3, Left-aligned
  Body: #2c2c2c
  Accent: #ff9f7f for highlights

Image Slides:
  Full-bleed family photos
  Text overlay: #ffffff with dark overlay
```

---

## 📄 Brand Assets Checklist

### **Essential Assets**

- [ ] Logo variations (horizontal, stacked, icon only)
- [ ] Logo in multiple formats (SVG, PNG, PDF)
- [ ] Color palette swatches
- [ ] Typography specimen sheet
- [ ] Icon set documentation
- [ ] Photography guidelines
- [ ] Email templates
- [ ] Social media templates
- [ ] Presentation template
- [ ] Brand guidelines PDF

---

## 🔄 Brand Evolution

### **Version History**

**Version 1.0** (Current)
- Initial brand system
- Core color palette defined
- Typography guidelines established
- Voice and tone documented

### **Future Considerations**

- Custom logo design (professional designer)
- Extended color palette for seasonal campaigns
- Animation guidelines (motion design)
- Illustration library
- Brand photography library
- Video style guidelines

---

## 📞 Brand Contact

**Questions about brand usage?**
- Email: [brand@timelesslove.app]
- Design Team: [design@timelesslove.app]

**Approval required for:**
- Logo modifications
- New color additions
- External partnerships
- Co-branding opportunities

---

## ✅ Quick Reference

### **Primary Colors**
- Soft Blue: `#5b8fa3`
- Coral: `#ff9f7f`
- Cream: `#f8f5f1`

### **Key Sizes**
- Body Text: `16px / 1rem`
- Heading: `36px / 2.25rem`
- Button Padding: `12px 24px`
- Border Radius: `8px` (buttons), `16px` (cards)

### **Core Message**
"Preserve precious memories for your children"

### **Brand Personality**
Warm • Trustworthy • Nostalgic • Hopeful • Gentle

---

**Document Version:** 1.0  
**Last Updated:** November 11, 2024  
**Status:** ✅ Ready for use across all applications

---

**Let's build something timeless together!** ❤️
