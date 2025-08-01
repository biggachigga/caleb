# AgroIntel - Agricultural Intelligence Platform

## Overview

AgroIntel is a farmer-friendly agricultural intelligence platform that provides AI-powered crop advisory services, pest detection capabilities, and expense tracking for both commercial farmers and home gardeners. The application features a modern yet practical design optimized for agricultural professionals, with both form-based tools and chat interfaces for detailed guidance.

**Key Philosophy**: This is a simplified, minimal version focused on core AI-driven farming assistance without overwhelming complexity.

## User Preferences

- **Communication style**: Simple, everyday language
- **App complexity**: Minimal and streamlined - keep features simple and focused
- **Target users**: Both commercial farmers and regular home gardeners/people
- **Core features**: AI crop advisor, pest detection, expense tracking

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS with Shadcn/ui component library
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management
- **Build Tool**: Vite for development and production builds
- **Mobile-First Design**: Responsive layout with bottom navigation for mobile users

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API endpoints
- **Development**: Hot reload with Vite integration in development mode
- **Error Handling**: Centralized error handling middleware

### Data Storage Solutions
- **Database**: Firebase Firestore (NoSQL cloud database)
- **Schema**: TypeScript interfaces with Zod validation
- **Storage Strategy**: Firestore collections with real-time capabilities
- **Authentication**: Firebase configuration integrated

### Authentication and Authorization
- **Current State**: No authentication system implemented
- **User Identification**: Simple user ID system for demo purposes
- **Session Management**: Ready for implementation with connect-pg-simple for PostgreSQL sessions

## Key Components

### 1. Crop Advisory System
- **Purpose**: Provides AI-powered farming recommendations
- **Features**: 
  - Crop type selection and soil analysis
  - Field/garden size considerations
  - Location-based advice
  - Different recommendations for commercial vs. home farming
- **AI Integration**: OpenAI GPT-4o for generating personalized advice

### 2. Pest Detection Service
- **Purpose**: Analyzes uploaded images to identify pests and diseases
- **Features**:
  - Camera capture with fallback to file upload
  - Image analysis using AI vision models
  - Treatment recommendations with severity levels
  - Confidence scoring for detections
- **File Handling**: Multer for image upload processing (10MB limit)

### 3. Expense Tracking Module
- **Purpose**: Budget management for agricultural expenses
- **Features**:
  - Categorized expense tracking (seeds, fertilizer, tools, etc.)
  - Monthly expense analysis
  - AI-powered budget insights and recommendations
  - Priority-based recommendations

### 4. User Mode System
- **Purpose**: Personalizes experience based on farming type
- **Modes**: 
  - Commercial Farm: Large-scale operations, field measurements in acres
  - Home Garden: Small-scale gardening for regular people, plot measurements in descriptive terms
- **Persistence**: LocalStorage for user preference retention
- **User Request**: Added home garden option for regular people, not just commercial farmers

## Data Flow

### 1. Crop Advisory Flow
1. User selects farming mode (commercial/home)
2. Form collects crop type, soil type, and size information
3. Data sent to `/api/crop-advisory` endpoint
4. OpenAI service generates personalized recommendations
5. Response stored and displayed to user

### 2. Pest Detection Flow
1. User captures image via camera or uploads file
2. Image sent to `/api/pest-detection` endpoint via FormData
3. AI service analyzes image for pest/disease identification
4. Results include detection, confidence, treatment, and severity
5. Results stored and displayed with actionable recommendations

### 3. Expense Management Flow
1. User inputs expense details (category, amount, description)
2. Data sent to `/api/expenses` endpoint
3. Monthly aggregation and analysis performed
4. AI generates budget insights and recommendations
5. Visual representation of spending patterns

## External Dependencies

### AI Services
- **DeepSeek AI**: Primary AI model for text generation and analysis (switched from OpenAI for better performance and lower costs)
- **Purpose**: Crop advisory, pest identification, and budget insights
- **Configuration**: Uses DEEPSEEK_API_KEY environment variable with OpenAI-compatible API interface

### Database Services
- **Neon Database**: Serverless PostgreSQL provider
- **Connection**: Uses DATABASE_URL environment variable
- **Features**: Automatic scaling and connection pooling

### Development Tools
- **Replit Integration**: Special handling for Replit development environment
- **Cartographer Plugin**: Development-only code mapping for Replit
- **Runtime Error Overlay**: Enhanced error reporting in development

### UI Libraries
- **Radix UI**: Accessible component primitives
- **Lucide React**: Icon library for consistent iconography
- **React Hook Form**: Form handling with validation
- **Date-fns**: Date manipulation utilities

## Deployment Strategy

### Development Environment
- **Start Command**: `npm run dev` - Runs TypeScript server with hot reload
- **Build Process**: Vite builds client, esbuild bundles server
- **Environment**: NODE_ENV=development enables development features

### Production Environment
- **Build Command**: `npm run build` - Creates optimized client and server bundles
- **Start Command**: `npm start` - Runs production server from dist directory
- **Output**: Client built to `dist/public`, server to `dist/index.js`

### Database Management
- **Migrations**: Drizzle-kit for schema migrations
- **Push Command**: `npm run db:push` - Applies schema changes
- **Schema Location**: `./shared/schema.ts` for shared type definitions

### Environment Configuration
- **Required Variables**: DATABASE_URL, OPENAI_API_KEY
- **Optional Variables**: VITE_OPENAI_API_KEY (for client-side access)
- **Development**: Supports both server and client environment variable patterns

The application is designed for easy deployment on platforms like Replit, with special considerations for their development environment while maintaining compatibility with standard Node.js hosting platforms.

## Recent Changes (August 1, 2025)

- ✅ Added home garden option for regular people alongside commercial farming
- ✅ Configured minimal app structure with AI crop advisor, pest detection, and expense tracking
- ✅ Set up OpenAI integration for all AI-powered features
- ✅ Fixed TypeScript compilation errors in storage and routes
- ✅ Implemented mobile-first design with bottom navigation
- ✅ Added user mode selection (commercial vs home garden)
- ✅ Created minimal, streamlined interface as requested
- ✅ Added terms of service and consent form for user registration/signup
- ✅ Implemented privacy policy and data usage consent for AI processing
- ✅ Migrated from PostgreSQL to Firebase Firestore for better scalability
- ✅ Set up Firestore collections with TypeScript interfaces and validation
- ✅ Added subscription page with Stripe integration for premium features
- ✅ Configured premium tiers with advanced AI analysis and priority processing
- ✅ Updated terms and privacy policy with US data storage disclosures for Canadian compliance
- ✅ Fixed terms consent navigation flow to properly progress to home page
- ✅ Successfully migrated database system from PostgreSQL to Firebase Firestore
- ✅ Fixed API validation errors with form submissions handling null values  
- ✅ Added demo response system for API quota limits to maintain functionality
- ✅ Migrated AI provider from OpenAI to DeepSeek for better performance and cost efficiency
- ✅ Added AI Financial Advisor with personalized budget planning and investment advice
- ✅ Created Equipment Marketplace with Facebook-style interface for farming equipment
- ✅ Implemented chat-based AI Crop Advisor for detailed plant guidance and conversations
- ✅ Enhanced navigation with new feature cards for financial advisor, marketplace, and chat
- ✅ All features working with DeepSeek AI integration and "Others" customization options
- ✅ Fixed marketplace functionality with exclusive access for AgroIntel app users only
- ✅ Enhanced farmer-friendly design with agricultural colors and professional interface
- ✅ Added user authentication system for marketplace exclusivity and community trust
- ✅ Integrated weather information with AI insights in single location
- ✅ Combined weather data with AI commentary for better user experience
- ✅ Enhanced premium design with modern gradients, shadows, and professional styling
- ✅ Updated subscription pricing to $15/month with 14-day free trial
- ✅ Added premium upgrade banner and call-to-action elements throughout the app
- ✅ Updated farm type selection with multiple commercial farm types (crop, livestock, orchard, mixed, organic)  
- ✅ Expanded to 11 commercial farm types: crop, livestock, dairy, orchard, vineyard, aquaculture, greenhouse, ranch, mixed, organic, permaculture
- ✅ Added house plants option alongside home gardening for indoor growing
- ✅ Separated commercial farms from home gardening with distinct categories
- ✅ Added premium features with faster DeepSeek R1 models for premium users
- ✅ Regular users get standard DeepSeek, premium users get faster R1 models
- ✅ Premium upgrade banner highlights faster AI responses and advanced processing
- ✅ Updated DeepSeek API to use v1 endpoint with enhanced configuration
- ✅ Migrated to DEEPSEEK1 API key with improved model access and performance
- ✅ Enhanced premium model to use deepseek-r1-distill-llama-70b for faster responses
- ✅ Added seller profile pictures to marketplace with gradient circles showing initials
- ✅ Cleaned up dashboard design with reduced spacing and more compact layout
- ✅ Expanded crop farm options into specialized categories: grain crops, vegetable crops, fruit crops, specialty crops
- ✅ Added household plants option alongside home gardening for comprehensive indoor growing support
- ✅ Enhanced farm type selection with detailed descriptions and examples for each category
- ✅ Updated home dashboard to support all new farm types with personalized titles and navigation
- ✅ **MANDATORY AUTHENTICATION SYSTEM**: Implemented complete sign-up/login requirement before app access
- ✅ **USER PREFERENCE TRACKING**: Added comprehensive system to save user preferences and learn interests
- ✅ **PERSONALIZED RECOMMENDATIONS**: Built AI-powered recommendation engine based on user behavior
- ✅ **ACTIVITY TRACKING**: Implemented detailed user activity logging throughout all app features
- ✅ **USER PROFILE SYSTEM**: Added user profile display with location, farm type, and logout functionality
- ✅ **LEARNING ALGORITHM**: Created system to track topics viewed, features used, and user patterns
- ✅ **DATA PERSISTENCE**: All user data, preferences, and activity history saved to localStorage
- ✅ **AUTHENTICATION FLOW**: Complete flow - Terms → Sign-Up/Login → Farm Selection → Home Dashboard
- ✅ **ADVANCED MARKETPLACE FEATURES**: Enhanced marketplace with comprehensive features:
  - ✅ Advanced search filters (category, condition, price range, location, sorting options)
  - ✅ User profile system with ratings, reviews, and bio management
  - ✅ Messaging system for buyer-seller communication and inquiries
  - ✅ Professional item detail views with seller profiles and contact forms
  - ✅ Grid and list view modes for browsing equipment
  - ✅ User dashboard showing personal listings, statistics, and activity
  - ✅ Enhanced UI with modern design, professional seller profiles with initials
  - ✅ Complete CRUD operations for marketplace items with real user data
- ✅ **COMPREHENSIVE NOTIFICATION SYSTEM**: Built complete push notification framework with:
  - ✅ Real-time notification management with bell icon and unread count display
  - ✅ Categorized notifications (system, weather, crop, marketplace, financial)
  - ✅ Sliding notification panel with filtering and management controls
  - ✅ Automatic notification generation for weather alerts, crop reminders, and marketplace updates
  - ✅ Local storage persistence with 100-notification limit for performance
- ✅ **DATA SYNC & BACKUP SYSTEM**: Implemented comprehensive data management with:
  - ✅ Automatic data synchronization every 5 minutes (configurable)
  - ✅ Manual sync, export, and import functionality for user data
  - ✅ Backup file generation and restoration capabilities
  - ✅ Real-time sync status display with last sync timestamp
  - ✅ Cross-device data consistency through localStorage and backup files
- ✅ **PERSONALIZATION FEATURES**: Added complete customization system including:
  - ✅ Profile picture upload with camera capture and file selection
  - ✅ Image cropping, validation, and local storage (5MB limit)
  - ✅ Theme switching: Light, Dark, and System modes with instant application
  - ✅ Theme persistence across sessions with CSS variable-based dark mode
  - ✅ Smooth theme transitions and automatic system preference detection
- ✅ **IN-APP FEEDBACK & SUPPORT SYSTEM**: Created comprehensive help framework with:
  - ✅ Multi-category feedback submission (suggestions, bug reports, feature requests, support)
  - ✅ Local feedback storage with timestamp and user tracking
  - ✅ Integrated support resources and help center access
  - ✅ Professional feedback collection with toast confirmations
- ✅ **AUTOMATED APP UPDATES & MAINTENANCE**: Built self-updating system featuring:
  - ✅ Automatic update checking every hour with configurable settings
  - ✅ Update availability notifications with release notes display
  - ✅ One-click update installation with app restart simulation
  - ✅ Maintenance tasks for cache cleanup and performance optimization
  - ✅ Version tracking with critical update prioritization
- ✅ **STANDARDIZED ANIMATIONS & TRANSITIONS**: Implemented consistent UI animations with:
  - ✅ Unified 0.3s cubic-bezier timing across all interactive elements
  - ✅ Card hover effects, button press animations, and smooth page transitions
  - ✅ Loading shimmer effects and toast notification slide-ins
  - ✅ Professional animation framework for enhanced user experience