# CRUD API

Simple CRUD API with in-memory database built with Node.js and TypeScript.

## Features

- In-memory database for user management
- RESTful API endpoints
- UUID validation
- TypeScript for type safety
- ESLint for code quality
- Prettier for code formatting

## Requirements

- Node.js >= 24.10.0

## Installation

```bash
npm install
```

## Environment Setup

Copy `.env.example` to `.env` and configure:

```bash
PORT=4000
NODE_ENV=development
```

## Available Scripts

### Development Mode
- `npm run start:dev` - Start development server with auto-reload (ts-node-dev)
- `npm run dev` - Alias for start:dev

### Production Mode
- `npm run start:prod` - Run tests, build and start production server
- `npm run start:multi` - Run tests, build and start multi-instance cluster mode with load balancer
- `npm run build` - Run tests and build the project (recommended)
- `npm run build:only` - Build without running tests
- `npm run build:full` - Explicitly run tests then build
- `npm start` - Start production server (requires prior build)

### Code Quality
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors
- `npm run format` - Format code with Prettier

### Testing
- `npm test` - Run all tests
- `npm run test:watch` - Run tests in watch mode

## API Endpoints

### Get All Users
- **GET** `/api/users`
- **Response**: 200 OK with array of users

### Get User by ID
- **GET** `/api/users/{userId}`
- **Response**: 
  - 200 OK with user object
  - 400 Bad Request if userId is invalid (not UUID)
  - 404 Not Found if user doesn't exist

### Create User
- **POST** `/api/users`
- **Body**: 
```json
{
  "username": "string",
  "age": number,
  "hobbies": ["string"]
}
```
- **Response**:
  - 201 Created with created user object
  - 400 Bad Request if required fields are missing

### Update User
- **PUT** `/api/users/{userId}`
- **Body**: 
```json
{
  "username": "string",
  "age": number,
  "hobbies": ["string"]
}
```
- **Response**:
  - 200 OK with updated user object
  - 400 Bad Request if userId is invalid (not UUID)
  - 404 Not Found if user doesn't exist

### Delete User
- **DELETE** `/api/users/{userId}`
- **Response**:
  - 204 No Content if user deleted successfully
  - 400 Bad Request if userId is invalid (not UUID)
  - 404 Not Found if user doesn't exist

## Project Structure

```
CRUD-API/
├── src/
│   ├── __tests__/
│   │   └── api.test.ts
│   ├── controllers/
│   │   ├── userController.ts
│   │   └── clusterUserController.ts
│   ├── services/
│   │   ├── userService.ts
│   │   └── clusterUserService.ts
│   ├── models/
│   │   └── user.ts
│   ├── database/
│   │   ├── db.ts
│   │   └── clusterDb.ts
│   ├── router.ts
│   ├── clusterRouter.ts
│   ├── app.ts
│   ├── clusterApp.ts
│   ├── index.ts
│   └── cluster.ts
├── dist/
├── .env
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
├── eslint.config.mjs
├── jest.config.js
├── README.md
└── CLUSTER_MODE.md
```

## Development

Start the development server with auto-reload:

```bash
npm run start:dev
# or
npm run dev
```

The server will start on http://localhost:4000 (or the port specified in .env)

Changes to TypeScript files will automatically restart the server.

## Building for Production

Build and run in production mode (tests run automatically):

```bash
npm run start:prod
```

Or build and run separately:

```bash
# Build with tests (recommended)
npm run build
npm start

# Build without tests (skip validation)
npm run build:only
npm start
```

**Note:** The `build` command automatically runs all tests before building. If tests fail, the build will not proceed. This ensures code quality before deployment.

## Horizontal Scaling (Cluster Mode)

Run the application with horizontal scaling using Node.js Cluster API:

```bash
npm run start:multi
```

### How it works:

- **Load Balancer** listens on `PORT` (default: 4000)
- **Worker Instances** (count = CPU cores - 1) listen on `PORT+1`, `PORT+2`, etc.
- **Round-robin** algorithm distributes requests across workers
- **Shared database state** via IPC ensures consistency

### Example with 4 CPU cores:

```
Load Balancer:    http://localhost:4000/api
Worker 1:         http://localhost:4001/api
Worker 2:         http://localhost:4002/api
Worker 3:         http://localhost:4003/api
```

### Database consistency:

All workers share the same database state through the master process:
- POST to Worker 1 creates a user
- GET to Worker 2 returns the created user
- DELETE to Worker 3 deletes the user
- GET to Worker 1 returns 404 for deleted user

**📖 For detailed cluster mode documentation, see [CLUSTER_MODE.md](CLUSTER_MODE.md)**

## Running Tests

The project includes comprehensive API tests covering multiple scenarios:

### Test Scenarios

**Scenario 1: Complete CRUD Workflow**
1. Get all users (empty array expected)
2. Create a new user
3. Get user by ID
4. Update user
5. Delete user
6. Try to get deleted user (404 expected)

**Scenario 2: Validation Tests**
- Missing required fields (400 expected)
- Invalid UUID format (400 expected)
- Invalid data types

**Scenario 3: Error Handling**
- Non-existent user operations (404 expected)
- Non-existing endpoints (404 expected)

**Scenario 4: Multiple Users Management**
- Create and retrieve multiple users
- Partial updates
- Empty hobbies array handling

### Run Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch
```

### Test Results

All 17 tests pass successfully:
- ✓ CRUD operations
- ✓ UUID validation
- ✓ Error handling
- ✓ Data validation
- ✓ Multiple users management

