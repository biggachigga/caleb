# SproutOS - Smart Growing Operating System

## Overview
SproutOS (formerly AgroIntel) is an AI-powered agricultural intelligence platform for farmers and home gardeners, offering crop advisory, pest detection, and expense tracking. Its core purpose is to provide simplified, minimal, and AI-driven farming assistance without overwhelming complexity, featuring a modern design optimized for agricultural professionals. The platform aims to be a comprehensive solution for agricultural professionals and enthusiasts, leveraging AI for personalized insights and efficient farm management.

## Recent Changes (January 2025)
- **Complete Rebranding**: Transitioned from AgroIntel to SproutOS with new visual identity
- **Logo Design**: Implemented sprouting plant icon with sun symbol in top corner throughout UI
- **Enhanced Profile System**: Added camera capture and gallery selection for profile pictures
- **Camera Integration**: Direct photo capture through app for profile pictures with modal interface
- **Farm Selection Fix**: Removed problematic "Continue to Dashboard" button, added auto-navigation
- **Storage Updates**: All localStorage keys updated to "sproutos" prefix for consistency
- **Native App Permissions**: Added comprehensive permission system for camera, notifications, and location
- **Permission Modal**: Created mobile app-style permission requests with privacy explanations
- **Brand Consistency**: Updated all page titles, headers, and iconography to reflect SproutOS branding
- **Bug Fixes (January 2025)**: Fixed all unresponsive button issues by completing localStorage key migration
  - Updated all remaining "agroai_" and "agrointel-" keys to "sproutos_" prefix
  - Fixed logo inconsistency on home page to use proper SproutOS sprouting plant design
  - Completed notification system localStorage key updates
  - Updated data sync, app updates, and user preferences with consistent key naming
  - Resolved mode selection and farm type selection localStorage access issues
- **Security Enhancement (January 2025)**: Added comprehensive firewall system for privacy protection
  - Implemented rate limiting (general, authentication, and API-specific)
  - Added IP filtering with automatic blocking of suspicious IPs
  - Request validation for malicious patterns (XSS, SQL injection, path traversal)
  - Security headers with Content Security Policy and HSTS
  - CORS configuration for cross-origin protection
  - Speed limiting with gradual slowdown for excessive requests
  - Suspicious activity logging and monitoring
  - Admin interface for firewall management at /admin/firewall
- **Application Fixes (January 2025)**: Fixed critical application functionality issues
  - **Budget Tracker Fix**: Corrected API endpoint routing from `/expenses` to `/expense-tracker` with dual route support
  - **Month Indexing Fix**: Fixed month filtering bug by converting JavaScript 0-based months to 1-based months for backend compatibility
  - **API Verification**: Confirmed all CRUD operations work correctly for expense tracking and budget insights
  - **Route Navigation**: Fixed navigation consistency across all AI application pages
  - **Auto-Location Enhancement**: Improved weather analysis page with automatic location detection and text box filling
  - **Premium Subscription Fix**: Resolved premium detection after discount code usage - bottom navigation now properly hides premium button when subscribed
- **Complete AI Personalization (January 2025)**: Enhanced all AI agents with comprehensive farm type awareness
  - **Universal AI Context**: All AI services now receive and utilize user's specific farm type for targeted advice
  - **Pest Detection AI**: Enhanced to provide farm-type-specific pest identification and treatment recommendations
  - **Budget Insights AI**: Updated to offer farm-type-targeted financial advice and cost optimization strategies
  - **Weather Analysis AI**: Improved to deliver specialized weather insights based on specific farming operations
  - **Marketplace AI**: Enhanced recommendations engine to suggest equipment and supplies specific to farm type
  - **Chat Advisor AI**: Upgraded with specialized expertise for each farm operation type (grain-crop, dairy, vegetable, etc.) 
  - **Frontend Integration**: All frontend components updated to pass farm type context in API calls
  - **Backend Services**: Complete DeepSeek service integration with farm type parameters across all functions
  - **Schema Fixes**: Resolved user creation issues and improved data validation throughout the system
- **User Profile Management Enhancement (January 2025)**: Streamlined user information management
  - **Settings-Based Profile Management**: Moved all user profile fields (full name, address, location, farm type) to settings page
  - **Clean Dashboard Design**: Removed profile information card from dashboard to maintain clean, focused interface
  - **Enhanced Profile Fields**: Added comprehensive profile fields including full name and detailed address
  - **Data Persistence**: Proper saving and loading of all user profile information in settings
  - **Schema Updates**: Extended user schema to support additional profile fields for signup and profile management
- **Ecosystem Platform Transformation (January 2025)**: Complete transformation into comprehensive agricultural ecosystem
  - **Ecosystem Dashboard**: New integrated dashboard connecting all farming aspects with holistic analytics
  - **Farm Management**: Complete farm operations management with fields, crops, equipment, and IoT integration
  - **Network Collaboration**: Farmer networks, resource sharing, and knowledge exchange platform
  - **Supply Chain Integration**: Traceability and value chain optimization with market intelligence
  - **Sustainability Metrics**: Comprehensive environmental and efficiency scoring system
  - **AI-Powered Ecosystem Analysis**: Deep ecosystem insights for optimization and growth
  - **Resource Sharing Marketplace**: Equipment, labor, and expertise sharing within farmer communities
  - **Knowledge Base**: Collaborative knowledge articles and best practices sharing
- **Functional Ecosystem Implementation (January 2025)**: Transformed ecosystem from visual mock-up to fully functional system
  - **Real Data Persistence**: Created ecosystem-storage.ts with in-memory storage for all farm data
  - **Full CRUD Operations**: Complete Create, Read, Update, Delete functionality for fields, crops, equipment, tasks
  - **Interactive Farm Manager**: New /ecosystem/manager page with tabbed interface for managing farm operations
  - **Live Data Integration**: Real-time data flow between storage, API endpoints, and user interface
  - **Functional Ecosystem Routes**: Complete API implementation with actual data manipulation capabilities
  - **Farm Operations Management**: Users can now actually add, edit, and manage their farm data
  - **Task Management System**: Interactive task tracking with status updates and priority management
  - **Equipment Maintenance**: Real equipment tracking with operating hours and maintenance scheduling
  - **Collaborative Features**: Working resource sharing and knowledge base with real data storage
- **Ecosystem Dashboard Enhancement (January 2025)**: Fixed critical ecosystem dashboard tabs to use real backend services
  - **Network Tab**: Connected to real network recommendations API for farmer collaboration opportunities
  - **Supply Chain Tab**: Integrated with actual supply chain insights service for market analysis and optimization
  - **Resources Tab**: Connected to ecosystem storage for real equipment sharing and resource management
  - **Knowledge Tab**: Implemented farm type-specific knowledge base with real article filtering
  - **Real Data Integration**: Removed all placeholder/fake data and connected to authentic backend services
  - **Functional Mutations**: All tabs now use proper API calls with loading states and error handling
  - **Farm Type Context**: All ecosystem services now receive user's specific farm type for targeted insights

## User Preferences
- **Communication style**: Simple, everyday language
- **App complexity**: Minimal and streamlined - keep features simple and focused
- **Target users**: Both commercial farmers and regular home gardeners/people
- **Core features**: AI crop advisor, pest detection, expense tracking

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS with Shadcn/ui
- **Routing**: Wouter
- **State Management**: TanStack Query (React Query)
- **Build Tool**: Vite
- **Design Principles**: Mobile-first, responsive layout with bottom navigation. Consistent UI animations (0.3s cubic-bezier timing).
- **UI Components**: Radix UI for accessible primitives, Lucide React for icons, React Hook Form for validation, Date-fns for date utilities.

### Backend
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API endpoints
- **Error Handling**: Centralized middleware

### Data Storage & Management
- **Database**: Firebase Firestore (NoSQL cloud database) for real-time capabilities.
- **Schema**: TypeScript interfaces with Zod validation.
- **Data Sync & Backup**: Automatic data synchronization every 5 minutes, manual sync, export/import, backup file generation, and restoration. Persistence via LocalStorage.

### Authentication and Authorization
- **System**: Mandatory sign-up/login requirement before app access.
- **User Profile**: Comprehensive user profile display with location, farm type, ratings, reviews, and bio management.
- **Session Management**: Ready for future integration for PostgreSQL sessions.

### Key Features & Implementations
- **Crop Advisory System**: AI-powered recommendations (crop type, soil analysis, size, location, commercial vs. home farming) using DeepSeek AI.
- **Pest Detection Service**: Image analysis for pest/disease identification with treatment recommendations and confidence scoring. Utilizes Multer for image uploads.
- **Expense Tracking Module**: Categorized expense tracking, monthly analysis, and AI-powered budget insights.
- **User Mode System**: Personalizes experience (Commercial Farm/Home Garden/House Plants) with preferences persisted in LocalStorage. Expanded commercial farm types (grain, vegetable, fruit, specialty crops, livestock, dairy, orchard, vineyard, aquaculture, greenhouse, ranch, mixed, organic, permaculture).
- **AI Financial Advisor**: Personalized budget planning and investment advice.
- **Equipment Marketplace**: Facebook-style interface with advanced search, user profiles (ratings, reviews), messaging, item detail views, and CRUD operations. Exclusive access for AgroIntel users.
- **Chat-based AI Crop Advisor**: For detailed plant guidance and conversations.
- **Weather Integration**: Combined weather data with AI commentary.
- **Notification System**: Real-time push notifications (system, weather, crop, marketplace, financial) with categories, filtering, and local storage persistence.
- **Personalization**: Profile picture upload, theme switching (Light, Dark, System) with persistence.
- **Feedback & Support**: Multi-category feedback submission and integrated help center access.
- **Automated Updates**: Automatic update checking, notifications, and one-click installation.
- **User Preference Tracking**: Comprehensive system to save preferences, learn interests, and personalize recommendations.
- **Activity Tracking**: Detailed user activity logging.
- **Learning Algorithm**: Tracks topics viewed, features used, and user patterns.

## External Dependencies

### AI Services
- **DeepSeek AI**: Primary AI model for text generation, crop advisory, pest identification, and budget insights. Configured with `DEEPSEEK_API_KEY` (using OpenAI-compatible API interface) and `DEEPSEEK1` API key. Premium users access faster `deepseek-r1-distill-llama-70b` models.

### Database Services
- **Firebase Firestore**: NoSQL cloud database for primary data storage.
- **Neon Database**: Serverless PostgreSQL provider (mentioned in original, but switched to Firestore).

### Development Tools
- **Replit Integration**: Special handling for the Replit development environment.
- **Cartographer Plugin**: Development-only code mapping for Replit.
- **Runtime Error Overlay**: Enhanced error reporting in development.

### Payment Gateway
- **Stripe**: For subscription management and premium features.