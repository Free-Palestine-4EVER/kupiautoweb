# Kupi Auto 🚗

**The leading marketplace for used cars, motorcycles, and vans in Bosnia & Herzegovina**

A production-ready web application built with Next.js 14, TypeScript, Firebase, and AI-powered search functionality, specifically designed for the BiH automotive market.

## 🌟 Features

### Core Functionality
- **🔍 AI-Powered Search**: Natural language processing for vehicle searches in Bosnian, Croatian, Serbian, and English
- **🔐 Multi-Auth System**: Sign in with Apple, Google, Email/Password, or Phone (OTP + reCAPTCHA)
- **📱 Responsive Design**: Mobile-first design with dark/light theme support
- **🌍 Localization**: Full i18n support for bs, hr, sr-Latin, sr-Cyrillic, and English
- **💱 Currency Support**: BAM (primary), EUR, and USD with real-time conversion

### Vehicle Management
- **📋 Complete CRUD**: Create, read, update, and delete listings with image uploads
- **🏷️ Rich Taxonomy**: BiH-specific car brands and models database
- **📍 Location-Based**: Search by city and radius with BiH geographical data
- **🔄 Smart Filtering**: Advanced filters by price, year, mileage, fuel type, transmission
- **⭐ Favorites & Saved Searches**: Bookmark listings and save search criteria

### Communication & Moderation
- **💬 Real-time Chat**: Buyer-seller messaging system
- **🛡️ Admin Dashboard**: Moderation queue, user management, content approval
- **📊 Analytics**: Usage statistics and reporting
- **🚨 Reporting System**: Flag inappropriate content

### Technical Excellence
- **⚡ Performance**: Optimized with Next.js 14 App Router, server components
- **🔒 Security**: Firestore security rules, protected routes, data validation
- **🧪 Testing**: Unit tests with Vitest, E2E tests with Playwright
- **🚀 Deployment**: Vercel-ready with CI/CD pipeline

## 🏗️ Architecture

### Monorepo Structure
```
kupi-auto/
├── apps/
│   └── web/                 # Next.js 14 application
│       ├── src/
│       │   ├── app/         # App Router pages
│       │   ├── components/  # React components
│       │   ├── lib/         # Utilities and helpers
│       │   ├── providers/   # React context providers
│       │   └── hooks/       # Custom React hooks
│       ├── public/          # Static assets
│       └── package.json
├── packages/
│   ├── ui/                  # Shared UI components (shadcn/ui)
│   ├── lib/                 # Shared utilities and Firebase
│   └── types/               # TypeScript type definitions
├── scripts/                 # Database seeders and utilities
├── firestore.rules         # Firestore security rules
├── storage.rules           # Firebase Storage rules
├── firestore.indexes.json  # Firestore composite indexes
└── package.json            # Root package.json with workspaces
```

### Tech Stack
- **Frontend**: Next.js 14, React 18, TypeScript
- **UI**: Tailwind CSS, shadcn/ui, Radix UI
- **Backend**: Firebase (Firestore, Auth, Storage, Cloud Messaging)
- **State**: React Hook Form, Zod validation
- **Build**: Turbo (monorepo), pnpm workspaces
- **Testing**: Vitest, Playwright, React Testing Library
- **Deploy**: Vercel, Firebase Hosting

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and pnpm
- Firebase project with Firestore, Auth, and Storage enabled
- Vercel account (for deployment)

### 1. Clone and Install
```bash
git clone <repository-url>
cd kupi-auto
pnpm install
```

### 2. Firebase Setup

#### Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create new project: `kupi-auto-[environment]`
3. Enable Firestore, Authentication, and Storage
4. Add web app and copy configuration

#### Configure Authentication
Enable these providers in Firebase Console → Authentication → Sign-in method:
- ✅ Email/Password
- ✅ Phone
- ✅ Google (add OAuth 2.0 client)
- ✅ Apple (requires Apple Developer account)

#### Deploy Security Rules
```bash
# Install Firebase CLI
npm install -g firebase-tools

# Login and initialize
firebase login
firebase init

# Deploy rules and indexes
firebase deploy --only firestore:rules
firebase deploy --only firestore:indexes
firebase deploy --only storage
```

### 3. Environment Configuration
```bash
cp .env.example .env.local
```

Fill in your Firebase configuration:
```env
# Firebase (client)
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-XXXXXXX

# Currency conversion rates (optional)
NEXT_PUBLIC_EUR_TO_BAM=1.95583
NEXT_PUBLIC_USD_TO_BAM=1.80

# Feature flags
NEXT_PUBLIC_USE_LLM_NLP=false
```

### 4. Seed Database
```bash
# Seed vehicle taxonomy (required)
pnpm seed:taxonomy

# Seed sample listings (optional)
pnpm seed:listings
```

### 5. Development
```bash
# Start development server
pnpm dev

# Run tests
pnpm test

# Type checking
pnpm typecheck

# Linting
pnpm lint
```

Visit `http://localhost:3000` to see the application.

## 📊 Database Structure

### Collections

#### `users/{userId}`
```typescript
{
  displayName: string
  email?: string
  phone?: string
  photoURL?: string
  role: 'user' | 'admin'
  location: { city: string, country: string }
  verified: { email?: boolean, phone?: boolean }
  createdAt: Timestamp
  updatedAt: Timestamp
}
```

#### `listings/{listingId}`
```typescript
{
  title: string
  maker: string
  model: string
  category: 'car' | 'motorcycle' | 'van'
  bodyType?: string
  year: number
  mileageKm: number
  fuel: 'Petrol' | 'Diesel' | 'Electric' | 'Hybrid' | 'LPG' | 'CNG'
  transmission: 'Manual' | 'Automatic' | 'Semi-automatic'
  condition: 'New' | 'Used' | 'Damaged'
  price: number
  currency: 'BAM' | 'EUR' | 'USD'
  location: { geo: GeoPoint, city: string, country: string }
  images: string[]
  description: string
  ownerId: string
  status: 'pending' | 'approved' | 'rejected' | 'archived'
  createdAt: Timestamp
  updatedAt: Timestamp
}
```

#### Other Collections
- `favorites/{userId}/items/{listingId}` - User favorites
- `chats/{chatId}` - Chat conversations
- `chats/{chatId}/messages/{messageId}` - Chat messages
- `reports/{reportId}` - Content reports
- `taxonomies/{category}` - Vehicle brands and models
- `savedSearches/{userId}/items/{searchId}` - Saved search filters

## 🤖 AI Search Parser

The AI search parser can understand natural language queries in multiple languages:

### Supported Patterns
```typescript
// English examples
"golf 7 2015 under 15000 km within 50km of Sarajevo"
"bmw 2010-2020 diesel automatic"
"motorcycle yamaha under 10k eur"

// Bosnian examples
"golf 7 2015 do 120.000 km ispod 15.000 KM blizu Sarajeva"
"audi 2005 dizel automatik"
"motocikl yamaha do 10.000 KM"
```

### Extracted Filters
- **Maker/Model**: Brand and model detection
- **Year Range**: Single year or range (2015-2020)
- **Price**: Maximum price with currency detection
- **Mileage**: Maximum mileage in kilometers
- **Location**: City with optional radius
- **Fuel/Transmission**: Vehicle specifications

## 🔧 Development

### Project Scripts
```bash
# Development
pnpm dev              # Start development server
pnpm build            # Build for production
pnpm start            # Start production server

# Quality
pnpm lint             # Run ESLint
pnpm typecheck        # TypeScript checking
pnpm test             # Run unit tests
pnpm test:e2e         # Run E2E tests

# Database
pnpm seed:taxonomy    # Seed vehicle taxonomy
pnpm seed:listings    # Seed sample listings

# Utilities
pnpm clean            # Clean build artifacts
```

### Code Standards
- **TypeScript**: Strict mode enabled
- **ESLint**: Next.js configuration with custom rules
- **Prettier**: Code formatting
- **Husky**: Git hooks for quality checks
- **Conventional Commits**: Commit message standards

### Testing Strategy
```bash
# Unit tests (Vitest)
packages/lib/src/**/*.test.ts    # Utility functions
apps/web/src/**/*.test.tsx       # Component tests

# E2E tests (Playwright)
apps/web/tests/auth.spec.ts      # Authentication flows
apps/web/tests/listings.spec.ts  # Listing CRUD operations
apps/web/tests/search.spec.ts    # Search functionality
```

## 🚀 Deployment

### Vercel Deployment
1. **Connect Repository**: Link GitHub/GitLab repository to Vercel
2. **Environment Variables**: Add all `.env.local` variables to Vercel dashboard
3. **Build Settings**:
   - Build Command: `pnpm build`
   - Output Directory: `apps/web/.next`
   - Install Command: `pnpm install`
4. **Domains**: Configure custom domain and Firebase Auth domains

### Firebase Configuration
Update Firebase Authentication settings:
- Add your Vercel domain to authorized domains
- Configure Apple/Google OAuth redirect URIs
- Set up Firebase Hosting (optional) for static assets

### Performance Optimization
- **Images**: Next.js Image optimization with Firebase Storage
- **Caching**: Firestore offline persistence and query caching
- **Code Splitting**: Dynamic imports for large components
- **Bundle Analysis**: `pnpm build && pnpm analyze`

## 🌍 Localization

### Supported Locales
- **bs** (Bosnian) - Primary language
- **hr** (Croatian)
- **sr** (Serbian Latin)
- **sr-Cyrl** (Serbian Cyrillic)
- **en** (English)

### Adding Translations
```typescript
// apps/web/src/messages/bs.json
{
  "navigation": {
    "home": "Početna",
    "listings": "Oglasi",
    "sell": "Objavi oglas"
  },
  "search": {
    "placeholder": "Pretražite automobila...",
    "results": "Rezultati pretrage"
  }
}
```

## 🛡️ Security

### Firestore Security Rules
- **User Documents**: Users can only edit their own profiles
- **Listings**: Public read, authenticated create, owner/admin edit
- **Chat**: Only conversation participants can access
- **Admin**: Role-based access control

### Data Validation
- **Client-side**: Zod schemas for form validation
- **Server-side**: Firestore rules validate data structure
- **File Upload**: Size limits and type restrictions

### Privacy & GDPR
- **Data Minimization**: Only collect necessary data
- **User Consent**: Cookie and location permissions
- **Data Export**: User data download functionality
- **Right to Delete**: Account and data deletion

## 📈 Analytics & Monitoring

### Performance Monitoring
- **Vercel Analytics**: Page views and performance metrics
- **Firebase Performance**: App performance monitoring
- **Core Web Vitals**: LCP, FID, CLS tracking

### Error Tracking
- **Vercel Edge**: Runtime error monitoring
- **Firebase Crashlytics**: Crash reporting
- **Custom Logging**: Application-specific logs

## 🤝 Contributing

### Development Workflow
1. **Fork Repository**: Create personal fork
2. **Feature Branch**: `git checkout -b feature/new-feature`
3. **Development**: Follow code standards and testing requirements
4. **Pull Request**: Submit PR with description and tests

### Code Review Process
- **Automated Checks**: CI/CD pipeline validates code quality
- **Manual Review**: Code review by maintainers
- **Testing**: All tests must pass
- **Documentation**: Update relevant documentation

## 📄 License

This project is licensed under the MIT License. See [LICENSE](LICENSE) file for details.

## 📞 Support

### Documentation
- **API Reference**: `/docs/api`
- **Component Library**: `/docs/components`
- **Deployment Guide**: `/docs/deployment`

### Community
- **GitHub Issues**: Bug reports and feature requests
- **Discussions**: General questions and discussions
- **Discord**: Real-time community support

### Commercial Support
For enterprise deployments and custom development:
- **Email**: enterprise@kupi-auto.ba
- **Consulting**: Technical architecture consulting
- **Training**: Developer training programs

---

## 🎯 Roadmap

### Phase 1 (Current)
- ✅ Core marketplace functionality
- ✅ AI search parser
- ✅ Multi-auth system
- ✅ Admin dashboard

### Phase 2 (Next Quarter)
- 🔄 Mobile app (React Native)
- 🔄 Advanced analytics
- 🔄 Payment integration
- 🔄 Vehicle history reports

### Phase 3 (Future)
- 📋 Dealer management system
- 📋 Vehicle financing integration
- 📋 Insurance marketplace
- 📋 IoT vehicle data integration

---

**Built with ❤️ for the BiH automotive community**

For more information, visit [kupi-auto.ba](https://kupi-auto.ba) or contact our team at [info@kupi-auto.ba](mailto:info@kupi-auto.ba).