# COMP3123 Assignment 1
**Programmer:** Becky Pollard

**Student ID:** 100996193

## Project Live Deployments and Repositories
* **Frontend (Netlify):** https://beckypollard-comp3123-assignment2.netlify.app
* **Frontend (GitHub Repo):** https://github.com/BeckyPollard/100996193_COMP3123_Assignment2
* **Backend API (Render):** https://one00996193-comp3123-assignment1.onrender.com/
* **API Health Check:** https://one00996193-comp3123-assignment1.onrender.com/health
* **Backend (GitHub Repo):** https://github.com/BeckyPollard/100996193_COMP3123_Assignment1

## Project
This application was created for learning purposes.

This is a secure employee management RESTful API, the purpose of the application is a database of employees managed by a user.

This is a backend-only project built using Node.js, Express.js, and MongoDB Atlas.

Other technologies used in this project include:
* **Runtime Env:** Node.js
* **Backend Framework:** Express.js
* **Database Driver:** Mongoose
* **Cloud Database Engine:** MongoDB Atlas
* **Security & Authentication:** JSON Web Token, bcrypt for password hashing, helmet for HTTP headers, Express' rate limit package to prevent endpoint abuse, and Express' validator to sanitize data.

<img width="788" height="412" alt="File tree of project" src="https://github.com/user-attachments/assets/219ece98-1319-41c1-b789-3f3c43568b91" />

(shout out to this [ASCII folder structure diagrams](https://tree.nathanfriend.com/) builder!)

## Installation
### 1. Clone the Repository
```
git clone https://github.com/BeckyPollard/100996193_COMP3123_Assignment1.git
```

### 2. Install Project Dependencies
```
npm i
```

### 3. Configure Environment Variables
Create a file named `.env` in the root folder of the project and enter your credentials à la `.env.example`:

### 4. Run the Application
Dev Mode - Auto-Refreshing on file change with Nodemon
```
npm run dev
```
Production/Standard Mode
```
npm start
```

### 5. Voilà

Verify:
* the log message `[SERVER] HELL YEAH! Application running on port PORT` outputs to your console terminal.
* the log message `[[SERVER] Success connect to mongoDB atlas server yahoo` outputs to your console terminal.

...and you're ready to go!

## Configuration
This project needs a file for environment variables `.env`

```
MONGODB_URI=___________________________________
JWT_SECRET=____________________________________
PORT=3000
ENV=development
```

You can create a strong JWT_SECRET key by running `node -e "console.log(require('crypto').randomBytes(32).toString('hex'));"` in your terminal and copying the result into the `JWT_SECRET` variable.

## API
API requests must use the following base URL paths:
* User Accounts: http://localhost:3000/api/v1/user
* Employee Management: http://localhost:3000/api/v1/emp
* System Health: http://localhost:3000/api/v1

## Authentication
This API enforces strict, stateless security to protect resources and manage user access control.

### Sign-up
Creating user accounts is accomplished sending a POST request to `/api/v1/user/signup` with a unique username, unique email, and a password which will be transformed with a cryptographic salt using **bcrypt** and written to the database property with a secure hash string. Passowrd hashes are never returned in API responses.

### Log-in
Users log-in with a POST request to `/api/v1/user/login`. The endpoint supports logging-in using either a username and password OR an email and password.

Upon successful login verification, the server issues a JWT to the session.

## Authorization
To hit protected routes clients need to send their issued JWT back to the server inside a request header in bearer scheme format. Every route under the `/api/v1/emp/employees` path is protected by the **authenticate.js** middleware.

## Security
Some key security features have been programmed into this project:
* Password hashing with **bcrypt**
* JSON Web Tokens
* Security Headers with **helmet**
* Rate limiting
* Input validation and sanitation with **express-validate**
* A local-only environment variable file to store our secret sauces.

### Password Hashing
The backend never stores or receives plain-text passwords. We use a 10-round cryptographic salt with `bcrypt.hash()` within the Mongoose pre-save middleware. This transforms the string into secure hash strings before (pre) it is sent to MongoDB.

### JSON Web Tokens
It's called JWT and it's fun. A token string is cryptographically concealed with the secret key from our environment file (JWT_SECRET). The server verifies every resource request using `jwt.verify()`, eliminating session storage tables. Our tokens enjoy a short 1-hour lifespan.

### Security Headers
We're using **helmet** at the very top of our server.js. Helmet injects HTTP response headers that hide system metadata. Helmet helps protect against a wide range of security threats by setting secure HTTP headers.

### Rate Limiting
This project has a little rate limiting middleware that prevents brute-force API endpoint abuses. It uses Express' **express-rate-limit** package and applies a limit to authentication routes. It limits clients to a maximum of 50 auth requests per 5-minute window. If the limiter is triggered the router rejects the caller with a 429 status code.

### Input Validation
This project uses **express-validator** before any database logic executes, so every input is checked. Strings are stripped of accidental leading/trailing spaces  and emails are forced to lowercase. If any check fails the API halts execution, logs a warning, and returns a 400 error.

## Logging
The project features a simple logger built with native Node.js core modules (fs and path). Errors, warnings, and info logs are printed to a local file with information about the triggering request.

## Health Check
The project has a health check endpoint that can be reached at `/api/v1/health` that allows access to the status of the API.

```
{
    "status": "UP",
    "database": "CONNECTED",
    "timestamp": "2026-10-16T02:37:37.560Z"
}
```

## Vercel
I tried deploying to Vercel but I got frustrated, gave up, and rolled back my GitHub repo to the state before I started troubleshooting Vercel 500 problems.
