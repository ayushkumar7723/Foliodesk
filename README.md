# Foliodesk — Library Management System

Foliodesk is a full-stack library management system designed to simplify the management of books, categories, members, borrowing records, and returns through a centralised dashboard.

## Features

- Interactive dashboard with library statistics
- Book inventory and availability management
- Category management
- Library member management
- Book borrowing and return management
- Borrowing period extensions
- Overdue record tracking
- Search and filtering
- Soft deletion and restoration
- Light and dark themes
- Input validation and centralised exception handling
- Transaction-based inventory management

## Technology Stack

### Frontend

- React.js
- Vite
- JavaScript
- CSS
- Axios
- React Router
- Lucide React

### Backend

- Java
- Spring Boot
- Spring Data JPA
- Hibernate
- RESTful APIs
- Maven
- Bean Validation

### Database

- MySQL

## System Architecture

Foliodesk follows a layered architecture that separates the user interface, API communication, business logic, and database operations.

The React frontend communicates with the Spring Boot backend through RESTful APIs. The backend handles business logic, validation, exception handling, and database transactions using Spring Data JPA and Hibernate.

## Technical Highlights

- Data Transfer Objects (DTOs) for structured API communication
- Global exception handling for consistent error responses
- Transaction management for borrowing and return operations
- Database constraints for inventory consistency
- Soft deletion to preserve relevant historical records
- Environment-based database configuration

## Project Structure

- `backend/` — Spring Boot application
- `frontend/` — React application

## Getting Started

### Prerequisites

- Java 21 or later, compatible with the project configuration
- Node.js compatible with the frontend dependencies
- MySQL
- Git

### Backend Setup

Create a MySQL database named `library_management`.

Configure the following environment variables:

- `DB_USERNAME` — MySQL username
- `DB_PASSWORD` — MySQL password
- `DB_URL` — Optional database connection URL

Navigate to the backend directory and start the application using the Maven wrapper:

`.\mvnw.cmd spring-boot:run`

The backend runs on port 8080 by default.

### Frontend Setup

Navigate to the frontend directory and install the dependencies:

`npm install`

Start the development server:

`npm run dev`

Open `http://localhost:5173` in your browser.

## Future Improvements

- User authentication and role-based authorisation
- Automated unit and integration testing
- Improved mobile responsiveness
- Enhanced reporting and analytics
- Cloud deployment

## Project Status

Foliodesk is a functional academic and personal learning project under active development. It is currently intended for local development and demonstration rather than production use.

## Author

**Ayush Kumar**

Undergraduate Computer Science Student

GitHub: [ayushkumar7723](https://github.com/ayushkumar7723)