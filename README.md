# COMP3123 Assignment 1
**Programmer:** Becky Pollard

**Student ID:** 100996193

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

## API

## Authentication

## Authorization

## Security

## Logging

## Health Check

## Unfinished Requirements
