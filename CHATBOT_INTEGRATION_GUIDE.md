# 🎯 Zenith Chatbot Integration into MLR-Hack Project

## Overview
Integrate the Zenith chatbot into the MLR-Hack project with:
- ✅ Red theme matching (#D50000)
- ✅ Bottom-left floating button (as shown in image)
- ✅ No changes to existing MLR-Hack functionality
- ✅ Preserve both backend systems

---

## Project Analysis

### MLR-Hack Project (Target)
**Theme Colors:**
- Primary: `#D50000` (Red)
- Gradients: `from-primary-600 to-primary-700`
- Styling: Tailwind CSS with custom primary colors

**Existing ChatBot:**
- Already has a `ChatBot.jsx` component
- Used in `Onboarding`, `PlacementsPage`, `DepartmentPage`
- Props: `apiEndpoint`, `title`, `subtitle`, `position`
- Current API: `http://localhost:8000/chat`

### Zenith Chatbot (Source)
**Features:**
- Conversation history support
- Markdown rendering
- Image display
- Source citations
- Category detection
- Custom theme: Blue/Purple gradients

**API Endpoint:**
- `http://localhost:8000/api/v1/chat/`
- Requires conversation history
- Returns: answer, sources, images, category

---

## Integration Strategy

### Option 1: Replace Existing ChatBot ✅ RECOMMENDED
**Pros:**
- Clean replacement
- Single chatbot across site
- Consistent UI/UX

**Cons:**
- Need to update all imports
- Must test all pages

### Option 2: Add as Separate Component
**Pros:**
- No risk to existing code
- Can run in parallel

**Cons:**
- Two chatbots (confusing)
- Duplicate functionality

---

## Step-by-Step Integration

### 1. Prepare Zenith Backend

**Update CORS in `backend/app/main.py`:**
```python
# Add MLR-Hack frontend URL
origins = [
    "http://localhost:3000",
    "http://localhost:5173",  # MLR-Hack Vite dev server
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5173",
]
```

### 2. Theme-Matched Zenith ChatBot

Create: `mlr-hack/frontend/src/components/ZenithChatBot.jsx`

**Key Changes from Original:**
1. **Colors:** Blue → Red (#D50000)
   ```jsx
   // OLD (Zenith):
   className="bg-gradient-to-r from-primary-600 to-secondary-600"
   
   // NEW (MLR-Hack):
   className="bg-gradient-to-r from-primary-600 to-primary-700"
   ```

2. **API Endpoint:**
   ```jsx
   // NEW:
   const API_URL = 'http://localhost:8000/api/v1/chat/';
   ```

3. **Position:** Bottom-left floating button
   ```jsx
   position="bottom-left" // Match image requirement
   ```

4. **Title/Branding:**
   ```jsx
   title="MLRIT Smart Assistant"
   subtitle="Your AI-powered campus guide"
   ```

### 3. Copy Required Services

**From Zenith to MLR-Hack:**

`mlr-hack/frontend/src/services/zenithChatService.js`:
```javascript
export const sendChatMessage = async (message, includeHistory = true, conversationHistory = []) => {
  const response = await fetch('http://localhost:8000/api/v1/chat/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      question: message,
      conversation_history: includeHistory ? conversationHistory : []
    }),
  });

  if (!response.ok) throw new Error('Failed to send message');
  return await response.json();
};
```

### 4. Integration Points

**Pages to Update:**

1. **Onboarding.jsx:**
```jsx
// REPLACE:
import ChatBot from '../components/ChatBot';

// WITH:
import ZenithChatBot from '../components/ZenithChatBot';

// USAGE:
<ZenithChatBot 
  position="bottom-left"
  title="MLRIT Smart Assistant"
  subtitle="Ask me anything about academics!"
/>
```

2. **PlacementsPage.jsx:**
```jsx
<ZenithChatBot 
  position="bottom-left"
  title="MLRIT Placement Assistant"
  subtitle="Ask me about placements!"
/>
```

3. **DepartmentPage.jsx:**
```jsx
<ZenithChatBot 
  position="bottom-left"
  title="MLRIT Academic Assistant"
  subtitle="Ask about departments!"
/>
```

### 5. Install Dependencies

```bash
cd mlr-hack/frontend

# Zenith chatbot uses:
npm install framer-motion
npm install react-markdown
npm install react-hot-toast
```

### 6. Update .env (MLR-Hack Frontend)

```env
VITE_ZENITH_CHAT_API=http://localhost:8000/api/v1/chat/
```

---

## File Structure After Integration

```
mlr-hack/
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatBot.jsx           # OLD (keep for reference)
│   │   │   └── ZenithChatBot.jsx     # NEW (your themed chatbot)
│   │   ├── services/
│   │   │   └── zenithChatService.js  # NEW
│   │   └── pages/
│   │       ├── Onboarding.jsx        # UPDATED (import ZenithChatBot)
│   │       ├── PlacementsPage.jsx    # UPDATED
│   │       └── DepartmentPage.jsx    # UPDATED
│   └── package.json                  # UPDATED (new dependencies)
└── backend/                          # NOT TOUCHED (keep MLR-Hack backend)
```

---

## Backend Setup

### Run Both Backends Simultaneously

**Zenith Backend (Port 8000):**
```powershell
cd d:\Projects\Zenith\backend
uvicorn app.main:app --reload --port 8000
```

**MLR-Hack Backend (Port 8001):**
```powershell
cd mlr-hack/backend
uvicorn app.main:app --reload --port 8001
```

**Update MLR-Hack Frontend:**
```javascript
// In mlr-hack/frontend/.env
VITE_API=http://localhost:8001  # MLR-Hack API
VITE_ZENITH_CHAT_API=http://localhost:8000/api/v1/chat/  # Zenith Chat
```

---

## Theme Customization Details

### Color Mapping

| Zenith (Blue) | MLR-Hack (Red) |
|---------------|----------------|
| `from-blue-600` | `from-primary-600` |
| `to-purple-600` | `to-primary-700` |
| `bg-blue-50` | `bg-red-50` |
| `text-blue-600` | `text-primary-600` |
| `bg-blue-100` | `bg-primary-100` |
| `border-blue-200` | `border-primary-200` |

### Button Styling
```jsx
// Floating button (bottom-left)
<button className="fixed bottom-6 left-6 w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full shadow-2xl hover:shadow-primary-500/50 transition-all">
  <MessageCircle className="w-8 h-8 text-white" />
</button>
```

### Chat Header
```jsx
<div className="bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-4">
  <div className="flex items-center gap-3">
    <AiOutlineRobot className="text-white text-3xl" />
    <div>
      <h1 className="text-xl font-bold text-white">MLRIT Smart Assistant</h1>
      <p className="text-sm text-red-100">Your AI-powered campus guide</p>
    </div>
  </div>
</div>
```

---

## Testing Checklist

### Frontend Testing
- [ ] Floating button appears bottom-left
- [ ] Red theme (#D50000) applied
- [ ] Button opens chat window
- [ ] Chat window styled correctly
- [ ] Messages send successfully
- [ ] Conversation history works
- [ ] Images display properly
- [ ] Markdown renders correctly
- [ ] Sources/citations show
- [ ] Quick actions work

### Integration Testing
- [ ] Onboarding page: Chatbot works
- [ ] Placements page: Chatbot works
- [ ] Department page: Chatbot works
- [ ] No conflicts with existing code
- [ ] MLR-Hack features still work
- [ ] Original ChatBot removed/replaced

### Backend Testing
- [ ] Zenith backend runs on 8000
- [ ] MLR-Hack backend runs on 8001
- [ ] CORS allows localhost:5173
- [ ] Chat API responds correctly
- [ ] Conversation history tracked
- [ ] Category detection works
- [ ] Image retrieval works

---

## Quick Start Commands

```powershell
# Terminal 1: Zenith Backend
cd d:\Projects\Zenith\backend
uvicorn app.main:app --reload --port 8000

# Terminal 2: MLR-Hack Backend
cd mlr-hack/backend
uvicorn app.main:app --reload --port 8001

# Terminal 3: MLR-Hack Frontend
cd mlr-hack/frontend
npm install
npm run dev
```

**Access:**
- MLR-Hack Site: http://localhost:5173
- Zenith Chat API: http://localhost:8000/api/v1/chat/
- MLR-Hack API: http://localhost:8001

---

## Rollback Plan

If integration fails:

1. **Restore Original ChatBot:**
```jsx
// Revert imports back to:
import ChatBot from '../components/ChatBot';
```

2. **Remove New Files:**
```bash
rm frontend/src/components/ZenithChatBot.jsx
rm frontend/src/services/zenithChatService.js
```

3. **Uninstall Dependencies (optional):**
```bash
npm uninstall framer-motion react-markdown
```

---

## Next Steps

1. ✅ Clone MLR-Hack repo: `git clone https://github.com/gowthamvetri/mlr-hack.git`
2. ✅ Create `ZenithChatBot.jsx` with red theme
3. ✅ Create `zenithChatService.js`
4. ✅ Install dependencies
5. ✅ Update Onboarding, Placements, Department pages
6. ✅ Run both backends
7. ✅ Test integration
8. ✅ Deploy

---

## Support & Documentation

- **Zenith Chat API:** `http://localhost:8000/docs`
- **MLR-Hack API:** `http://localhost:8001/docs`
- **Theme Reference:** `mlr-hack/frontend/tailwind.config.js`
- **Component Docs:** `mlr-hack/frontend/src/components/`

---

**Ready to integrate!** 🚀
