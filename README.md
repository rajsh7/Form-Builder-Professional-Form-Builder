# Form-Builder | Professional Form Builder

A powerful, modern form builder application with drag-and-drop interface, real-time analytics, and comprehensive form management capabilities.

## ✨ Features

### 🔐 Authentication & User Management
- Secure user authentication with NextAuth.js
- Email/password login
- Protected routes and session management
- User profile management

### 🎨 Form Builder
- Drag-and-drop form designer
- 9 input field types (Text, Email, Number, Textarea, Select, Radio, Checkbox, Date, File)
- 4 layout elements (Heading, Paragraph, Divider, Spacer)
- Real-time form preview
- Field property configuration
- Reorder fields with drag-and-drop

### 📊 Analytics & Insights
- Real-time submission statistics
- Unique visitor tracking
- Completion rate analytics
- Field-by-field response analysis
- Submissions over time graphs
- Response distribution charts

### 📋 Submission Management
- Paginated submissions table
- View detailed submission data
- Export to CSV
- Delete submissions
- IP address and timestamp tracking

### 🎯 Form Management
- Create unlimited forms
- Save as draft or publish
- Shareable public URLs
- Edit existing forms
- Delete forms
- Publish/unpublish toggle

### ✅ Validation
- Frontend and backend validation
- Required field validation
- Email format validation
- Number range validation (min/max)
- Text length validation
- Real-time error feedback
- Inline error messages

### 🎨 UI/UX Features
- Light/Dark/System theme support
- Fully responsive design (mobile, tablet, desktop)
- Accessible components (WCAG compliant)
- Loading states and animations
- Toast notifications
- Modern, clean interface
- Skip to content link for accessibility

## 🚀 Tech Stack

- **Framework:** Next.js 15.5.4 (App Router)
- **Language:** TypeScript
- **Styling:** TailwindCSS
- **UI Components:** Shadcn UI
- **Authentication:** NextAuth.js
- **Database:** PostgreSQL (Neon)
- **ORM:** Prisma
- **Drag & Drop:** @dnd-kit
- **Form Validation:** Zod
- **Date Handling:** date-fns
- **Deployment:** Vercel

## 📦 Installation

1. **Clone the repository:**
```bash
git clone https://github.com/yourusername/form-builder.git
cd formcraft
```

2. **Install dependencies:**
```bash
npm install
```

3. **Set up environment variables:**
```bash
cp .env.example .env.local
```

Edit `.env.local` with your credentials:
```env
DATABASE_URL="your-neon-database-url"
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"
```

4. **Generate Prisma client and push schema:**
```bash
npx prisma generate
npx prisma db push
```

5. **Seed the database (optional):**
```bash
npx prisma db seed
```

6. **Run the development server:**
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🗄️ Database Schema

The application uses the following main models:

- **User:** User accounts and authentication
- **Form:** Form configurations
- **FormField:** Individual form fields
- **FormSubmission:** User responses
- **Session/Account:** NextAuth session management

## 📝 Usage

### Creating a Form

1. Log in to your account
2. Click "Create New Form" from the dashboard
3. Add fields by clicking on field types in the left panel
4. Configure field properties in the right panel
5. Reorder fields by dragging
6. Click "Preview" to test your form
7. Click "Publish Form" when ready

### Viewing Analytics

1. Go to Dashboard
2. Click on a form's menu (three dots)
3. Select "Analytics"
4. View statistics, graphs, and field analytics
5. Click "Export CSV" to download submissions

### Managing Submissions

1. From analytics page, click "View Submissions"
2. Browse paginated submission table
3. Click "View Details" to see full responses
4. Use pagination controls to navigate
5. Delete submissions if needed

## 🎨 Theming

The application supports three theme modes:

- **Light Mode:** Clean, bright interface
- **Dark Mode:** Easy on the eyes
- **System:** Follows OS preference

Toggle theme from the navbar dropdown menu.

## ♿ Accessibility

FormCraft is built with accessibility in mind:

- Semantic HTML structure
- ARIA labels and roles
- Keyboard navigation support
- Focus indicators
- Screen reader friendly
- Skip to content link
- High contrast colors

## 🔒 Security Features

- Secure password hashing (bcrypt)
- Protected API routes
- CSRF protection
- SQL injection prevention (Prisma)
- XSS protection
- Environment variable security

## 📱 Responsive Design

Fully optimized for:
- Mobile devices (320px+)
- Tablets (768px+)
- Desktop (1024px+)
- Large screens (1440px+)

## 🚀 Deployment

### Deploy to Vercel

1. **Push to GitHub:**
```bash
git push origin main
```

2. **Import to Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your repository

3. **Configure Environment Variables:**
   - Add `DATABASE_URL`
   - Add `NEXTAUTH_URL`
   - Add `NEXTAUTH_SECRET`

4. **Deploy:**
   - Click "Deploy"
   - Wait for build to complete

### Post-Deployment

Update `NEXTAUTH_URL` to your production domain:
```
NEXTAUTH_URL=https://your-app.vercel.app
```

## 📊 Project Structure

```
form-Builder/
├── app/
│   ├── api/              # API routes
│   ├── dashboard/        # Dashboard page
│   ├── form-builder/     # Form builder page
│   ├── forms/            # Public forms & analytics
│   ├── login/            # Login page
│   └── layout.tsx        # Root layout
├── components/
│   ├── form-builder/     # Form builder components
│   ├── providers/        # Context providers
│   ├── ui/               # UI components (Shadcn)
│   └── navbar.tsx        # Navigation
├── lib/
│   ├── auth.ts           # Auth configuration
│   ├── prisma.ts         # Prisma client
│   └── validation.ts     # Validation schemas
├── prisma/
│   ├── schema.prisma     # Database schema
│   └── seed.ts           # Seed script
└── public/               # Static assets
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Authors

- **Your Name** - Initial work

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/)
- [Shadcn UI](https://ui.shadcn.com/)
- [Prisma](https://www.prisma.io/)
- [NextAuth.js](https://next-auth.js.org/)
- [Neon Database](https://neon.tech/)

## 📞 Support

For support, email rajsharmafullstackdev@gmail.com & rahulfullstack@gmail.com or open an issue on GitHub.

## 🗺️ Roadmap

- [ ] Email notifications for submissions
- [ ] Form templates library
- [ ] Conditional logic for fields
- [ ] File upload to cloud storage
- [ ] Team collaboration features
- [ ] Advanced analytics dashboard
- [ ] Webhook integrations
- [ ] API access for developers

## 📈 Status

![Build Status](https://img.shields.io/badge/build-passing-brightgreen)
![Version](https://img.shields.io/badge/version-1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)

---

Made By Raj Sharma & Rahul Gupta
