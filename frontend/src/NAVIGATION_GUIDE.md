# Navigation Guide - Coming Soon Page

## 🎯 How to Access the Coming Soon Page

The Coming Soon page can be accessed programmatically from any component that has access to navigation state.

---

## 🔗 Method 1: Direct URL Access

Currently, the app uses view-based routing. To navigate to the Coming Soon page:

### **From App.tsx**

```typescript
// Set the view state
setCurrentView('coming-soon');
```

### **From Landing Page or Other Components**

If you want to add a "Join Waitlist" button to the landing page:

1. **Update Landing.tsx props**
```typescript
interface LandingProps {
  onParentSignup: () => void;
  onChildSignup: () => void;
  onLogin: (role: UserRole) => void;
  onNavigate: (page: 'home' | 'about' | 'privacy' | 'pricing' | 'get-started' | 'app' | 'coming-soon') => void;
}
```

2. **Add a button in Landing.tsx**
```typescript
<Button
  onClick={() => onNavigate('coming-soon')}
  variant="outline"
  size="lg"
  className="border-[#5b8fa3] text-[#5b8fa3] hover:bg-[#5b8fa3] hover:text-white"
>
  Join the Waitlist
</Button>
```

3. **Update handleNavigate in App.tsx**
```typescript
const handleNavigate = (page: 'home' | 'about' | 'privacy' | 'pricing' | 'get-started' | 'app' | 'coming-soon') => {
  if (page === 'home') {
    setCurrentView('landing');
  } else if (page === 'get-started') {
    setCurrentView('get-started');
  } else if (page === 'coming-soon') {
    setCurrentView('coming-soon');
  } else if (page === 'app') {
    // ... existing code
  } else {
    setCurrentView(page);
  }
};
```

---

## 🎨 Recommended Placements

### **1. Add to Header Navigation**

In `/components/Header.tsx`:

```typescript
<nav className="hidden md:flex items-center gap-6">
  <button onClick={() => onNavigate('about')}>About</button>
  <button onClick={() => onNavigate('pricing')}>Pricing</button>
  <button onClick={() => onNavigate('coming-soon')}>Waitlist</button>
</nav>
```

### **2. Add to Landing Page Hero**

In `/components/Landing.tsx`:

```typescript
<div className="flex flex-col sm:flex-row gap-4 justify-center">
  <Button
    onClick={onParentSignup}
    size="lg"
    className="bg-[#5b8fa3] hover:bg-[#4a7a8f]"
  >
    Get Started
  </Button>
  
  {/* New button */}
  <Button
    onClick={() => onNavigate('coming-soon')}
    variant="outline"
    size="lg"
  >
    Join Waitlist
  </Button>
</div>
```

### **3. Add to Footer**

In `/components/Footer.tsx`:

```typescript
<div className="flex gap-6">
  <button onClick={() => onNavigate('about')}>About</button>
  <button onClick={() => onNavigate('privacy')}>Privacy</button>
  <button onClick={() => onNavigate('coming-soon')}>Waitlist</button>
</div>
```

---

## 🔄 Alternative: Pop-up Modal

If you prefer a modal/popup instead of a full page:

### **Create ComingSoonModal.tsx**

```typescript
import { Dialog, DialogContent } from './ui/dialog';

interface ComingSoonModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ComingSoonModal({ isOpen, onClose }: ComingSoonModalProps) {
  // Same form content as ComingSoon.tsx but in a dialog
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        {/* Form content here */}
      </DialogContent>
    </Dialog>
  );
}
```

### **Usage in Landing.tsx**

```typescript
const [showWaitlistModal, setShowWaitlistModal] = useState(false);

// In JSX
<Button onClick={() => setShowWaitlistModal(true)}>
  Join Waitlist
</Button>

<ComingSoonModal 
  isOpen={showWaitlistModal} 
  onClose={() => setShowWaitlistModal(false)} 
/>
```

---

## 🎯 For Testing

### **Quick Test Navigation**

To quickly access the Coming Soon page for testing:

1. Open browser console (F12)
2. Run this in console:
   ```javascript
   // This won't work directly, but you can trigger it from a button click
   ```

Or temporarily add a test button anywhere:

```typescript
<button onClick={() => setCurrentView('coming-soon')}>
  Test Coming Soon
</button>
```

---

## 📱 Mobile Considerations

The Coming Soon page is fully responsive. Test on:
- Desktop (1920px)
- Tablet (768px)
- Mobile (375px)

All form fields stack properly on mobile devices.

---

## 🔗 Deep Linking (Future Enhancement)

To enable direct URL access (e.g., `/coming-soon`), you would need to:

1. Install React Router:
```bash
npm install react-router-dom
```

2. Update App.tsx to use routes:
```typescript
import { BrowserRouter, Routes, Route } from 'react-router-dom';

<BrowserRouter>
  <Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/coming-soon" element={<ComingSoon />} />
    {/* Other routes */}
  </Routes>
</BrowserRouter>
```

For now, the view-based routing works well for this application.

---

## ✅ Summary

**Current Access:** Programmatic via `setCurrentView('coming-soon')`

**Recommended Next Steps:**
1. Add "Join Waitlist" button to Landing page hero
2. Add "Waitlist" link to Header navigation
3. Update handleNavigate to support 'coming-soon' route

**Files to Update:**
- `/components/Landing.tsx` - Add button
- `/components/Header.tsx` - Add nav link
- `/App.tsx` - Update handleNavigate function

This provides multiple entry points to the Coming Soon page!
