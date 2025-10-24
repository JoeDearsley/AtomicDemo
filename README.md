# AtomicDemo - Task Management System

A full-stack task management application built with .NET Core API and React frontend, demonstrating modern development practices and tooling.

## 🚀 Quick Start

### Prerequisites

- .NET Core SDK
- Node.js and npm
- Visual Studio or VS Code

### Setup Instructions

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd AtomicDemo
   ```

2. **Start the API**

   - Open the API project in Visual Studio
   - Run the project and note the URL it's running on (e.g., `https://localhost:7262`)

3. **Configure the Frontend**

   - Navigate to the `TasksFrontEnd` folder
   - Edit the `.env` file and set the `VITE_BASE_URL` variable to your API URL:
     ```env
     VITE_BASE_URL=https://localhost:7262
     ```

4. **Start the Frontend**
   ```bash
   cd TasksFrontEnd
   npm install
   npm run dev
   ```

The application should now be running and accessible in your browser.

## 🏗️ Architecture

### Backend (API)

- **Framework**: .NET Core with minimal APIs
- **Architecture**: Clean architecture with dependency injection
- **Features**: Full CRUD operations with filtering, sorting, and pagination
- **Documentation**: Scalar API documentation with OpenAPI spec generation
- **Structure**: Modular design with separated controllers, services, and models

### Frontend (React)

- **Framework**: React 18 with Vite
- **State Management**: React Hooks (useState, useEffect, useCallback)
- **API Integration**: Orval for TypeScript client generation from OpenAPI specs
- **Styling**: Component-based CSS
- **Testing**: Playwright for end-to-end testing

## 🔧 Key Features

### API Capabilities

- ✅ Complete CRUD operations for tasks
- ✅ Advanced filtering and sorting
- ✅ Server-side pagination
- ✅ Input validation and error handling
- ✅ OpenAPI/Swagger documentation
- ✅ Modular, extensible architecture

### Frontend Features

- ✅ Responsive task management interface
- ✅ Real-time task creation, editing, and deletion
- ✅ Status toggle functionality
- ✅ Advanced filtering and search
- ✅ Pagination support
- ✅ Form validation with character limits
- ✅ Type-safe API integration

## 🛠️ Technology Stack

### Backend

- .NET Core
- Dependency Injection
- Scalar (API Documentation)
- OpenAPI Specification

### Frontend

- React 18
- Vite (Build tool)
- Orval (API client generation)
- Playwright (E2E Testing)
- Modern CSS

### Development Tools

- TypeScript for type safety
- ESLint for code quality
- Auto-generated API clients from OpenAPI specs

## 📁 Project Structure

```
AtomicDemo/
├── API/                    # .NET Core API project
│   ├── Controllers/        # API controllers
│   ├── Services/          # Business logic layer
│   └── Models/            # Data models
└── TasksFrontEnd/         # React frontend
    ├── src/
    │   ├── components/    # React components
    │   ├── services/      # API service layer
    │   └── gen/           # Auto-generated API clients
    └── tests/             # Playwright tests
```

## 🔮 Future Enhancements

- **Security**: Bearer token authentication and authorization
- **Performance**: Rate limiting and caching
- **Features**: Task categories, due date notifications, bulk operations
- **Testing**: Increased test coverage and unit tests
- **UI/UX**: Enhanced styling and user experience improvements

## 📝 Development Notes

This project was developed as a demonstration of modern full-stack development practices, utilizing AI assistance (GitHub Copilot) for rapid development while maintaining code quality and architectural best practices.

The Orval integration provides a seamless developer experience by auto-generating TypeScript clients from the API specification, ensuring type safety and reducing manual API integration work.
