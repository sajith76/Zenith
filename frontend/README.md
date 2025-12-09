# 🎨 MLRIT Campus Assistant - Frontend

Modern React-based frontend for the MLRIT Smart Campus & Placement Assistant chatbot with a beautiful UI and admin panel.

## ✨ Features

### 🤖 Chatbot Interface
- **Beautiful Chat UI**: Modern gradient design with smooth animations
- **Real-time Messaging**: Instant responses with typing indicators
- **RAG-Powered Search**: Context-aware answers from uploaded documents
- **Quick Actions**: Pre-defined questions for common queries
- **Source Attribution**: View document sources with confidence scores
- **Markdown Support**: Formatted responses with code blocks, lists, etc.
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile

### 📁 Admin Panel
- **Drag & Drop Upload**: Easy PDF file uploads with visual feedback
- **Multi-Category Support**: 8 different document categories (Events, Placements, Interviews, etc.)
- **Batch Upload**: Upload multiple PDFs at once
- **Real-time Progress**: See upload status for each file
- **Automatic Indexing**: Documents are automatically indexed for RAG search
- **File Validation**: Only accepts text-based PDFs with size limits

## 🛠️ Tech Stack

- **Framework**: React 18.2 with Hooks
- **Build Tool**: Vite 5.0 (lightning-fast HMR)
- **Styling**: TailwindCSS 3.3 with custom animations
- **Routing**: React Router DOM 6.20
- **HTTP Client**: Axios 1.6
- **Animations**: Framer Motion 10.16
- **File Upload**: React Dropzone 14.2
- **Notifications**: React Hot Toast 2.4
- **Icons**: React Icons 4.12
- **Markdown**: React Markdown 9.0

## 📁 Project Structure

```
frontend/
├── src/
│   ├── pages/
│   │   ├── ChatBot.jsx          # Main chatbot interface
│   │   └── AdminPanel.jsx       # PDF upload & management
│   ├── services/
│   │   ├── api.js               # Axios configuration
│   │   └── chatService.js       # API service methods
│   ├── styles/
│   │   └── index.css            # Global styles & animations
│   ├── App.jsx                  # Root component with routing
│   └── main.jsx                 # Entry point
├── public/                      # Static assets
├── index.html                   # HTML template
├── vite.config.js               # Vite configuration
├── tailwind.config.js           # TailwindCSS configuration
├── postcss.config.js            # PostCSS configuration
├── package.json                 # Dependencies
└── README.md                    # This file
```

## 🚀 Getting Started

### Prerequisites

- Node.js 16+ and npm/yarn
- Backend server running on http://localhost:8000

### Installation

1. **Install Dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Configure Backend URL** (Optional)
   
   The frontend is already configured to connect to `http://localhost:8000`.
   
   To change this, edit `vite.config.js`:
   ```javascript
   server: {
     proxy: {
       '/api': {
         target: 'http://your-backend-url:8000',
         changeOrigin: true,
       },
     },
   },
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

   The app will open at http://localhost:3000

4. **Build for Production**
   ```bash
   npm run build
   ```

   Production files will be in `dist/` folder.

## 🎨 UI Components

### ChatBot Component
Located in `src/pages/ChatBot.jsx`

**Features:**
- Gradient header with robot icon
- Message history with user/assistant avatars
- Animated message bubbles (slide-in effect)
- Typing indicator with bouncing dots
- Quick action buttons for common questions
- Source attribution display
- Auto-scroll to latest message
- Send on Enter, new line on Shift+Enter

**Styling:**
- User messages: Blue gradient, right-aligned
- Bot messages: White with shadow, left-aligned
- Smooth animations with Framer Motion
- Glass morphism effects

### AdminPanel Component
Located in `src/pages/AdminPanel.jsx`

**Features:**
- Category selector (8 namespaces)
- Drag & drop zone for PDFs
- File list with status indicators
- Upload progress tracking
- Success/error feedback
- Instructions and guidelines
- Responsive grid layout

**Categories:**
1. 📅 Events
2. 🎓 Placements
3. 💼 Interviews
4. 🚀 Internships
5. 📚 Skills
6. 📝 Resume Guides
7. 🎭 Clubs
8. 💰 Scholarships

## 🎯 API Integration

### Chat Service (`src/services/chatService.js`)

```javascript
// Send chat message
sendChatMessage(question, useRag = true)

// Upload PDF with metadata
uploadPDF(file, metadata)

// Index document for RAG
indexDocument(documentId, namespace)

// Get all documents
getDocuments()

// Delete document
deleteDocument(documentId)

// Get upcoming events
getUpcomingEvents()

// Get placement statistics
getPlacementStats()

// Health check
checkHealth()
```

## 🎨 Styling Guide

### Color Palette

**Primary Colors (Blue):**
- `primary-50` to `primary-950`: Blue shades
- Used for: Main buttons, links, accents

**Secondary Colors (Purple):**
- `secondary-50` to `secondary-950`: Purple shades
- Used for: Secondary buttons, highlights

**Gradients:**
```css
.gradient-text {
  background: linear-gradient(to right, #3b82f6, #a855f7);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}
```

### Custom Animations

**Typing Indicator:**
```css
@keyframes typing {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
}
```

**Slide In:**
```css
@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
```

**Gradient Animation:**
```css
@keyframes gradient {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
```

## 📱 Responsive Design

- **Mobile (< 768px)**: Single column layout, mobile menu
- **Tablet (768px - 1024px)**: Two column layout
- **Desktop (> 1024px)**: Full three column layout

All components are fully responsive with TailwindCSS breakpoints:
- `sm:` - 640px+
- `md:` - 768px+
- `lg:` - 1024px+
- `xl:` - 1280px+

## 🔧 Configuration

### Vite Config (`vite.config.js`)
```javascript
export default {
  server: {
    port: 3000,
    proxy: {
      '/api': 'http://localhost:8000',
    },
  },
}
```

### TailwindCSS Config (`tailwind.config.js`)
- Custom color palette (primary, secondary)
- Custom animations (typing, slideIn, gradient)
- Extended theme with custom spacing

## 🐛 Troubleshooting

### Backend Connection Issues

**Problem**: "Network Error" when sending messages

**Solution**:
1. Ensure backend is running on http://localhost:8000
2. Check CORS settings in backend (`main.py`)
3. Verify proxy configuration in `vite.config.js`

### PDF Upload Failures

**Problem**: "Failed to upload PDF"

**Solution**:
1. Ensure PDF is text-based (not scanned images)
2. Check file size (max 10MB)
3. Verify backend `/api/documents/upload` endpoint is working
4. Check network tab in browser DevTools for error details

### Styling Issues

**Problem**: Styles not applying

**Solution**:
1. Ensure TailwindCSS is properly installed
2. Check that `index.css` is imported in `main.jsx`
3. Clear browser cache and rebuild: `npm run dev`

### Build Errors

**Problem**: Build fails with module errors

**Solution**:
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install

# Clear Vite cache
rm -rf node_modules/.vite
npm run dev
```

## 🚀 Deployment

### Build for Production

```bash
npm run build
```

This creates optimized production files in `dist/` folder.

### Deploy to Vercel

1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```

2. Deploy:
   ```bash
   vercel --prod
   ```

3. Configure environment variables in Vercel dashboard:
   - `VITE_API_URL`: Your backend URL

### Deploy to Netlify

1. Build the project:
   ```bash
   npm run build
   ```

2. Deploy `dist/` folder to Netlify

3. Configure redirects in `netlify.toml`:
   ```toml
   [[redirects]]
     from = "/api/*"
     to = "https://your-backend-url.com/api/:splat"
     status = 200
     force = true
   
   [[redirects]]
     from = "/*"
     to = "/index.html"
     status = 200
   ```

## 📝 Development Tips

### Hot Module Replacement (HMR)

Vite provides instant HMR. Changes to React components will reflect immediately without full page reload.

### Code Splitting

React Router automatically code-splits routes. Each page component is loaded on demand.

### Performance Optimization

- Use `React.memo()` for expensive components
- Implement virtualization for long lists
- Lazy load images with `loading="lazy"`
- Optimize images with WebP format

### Debugging

1. **React DevTools**: Install browser extension
2. **Network Tab**: Monitor API calls
3. **Console Logs**: Check for errors in browser console

## 🎯 Future Enhancements

- [ ] Voice input/output support
- [ ] Dark mode toggle
- [ ] User authentication
- [ ] Chat history persistence
- [ ] Export chat as PDF
- [ ] Multi-language support
- [ ] File preview before upload
- [ ] Bulk document management
- [ ] Analytics dashboard
- [ ] Search within uploaded documents

## 📄 License

This project is part of the MLRIT Smart Campus initiative.

## 🤝 Contributing

1. Follow the existing code style
2. Use meaningful component and variable names
3. Add comments for complex logic
4. Test on multiple screen sizes
5. Ensure all API calls have error handling

## 📞 Support

For issues or questions:
- Check the troubleshooting section above
- Review backend logs for API errors
- Open an issue in the project repository

---

**Built with ❤️ for MLRIT Students**
