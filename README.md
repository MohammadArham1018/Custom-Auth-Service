## Custom Auth Service - Assignment 3
This project is a Node.js-based backend system for user authentication using:

- Google OAuth login

- Manual login with password + OTP

- Role-based access control

- Protected API routes

## Technologies Used
- Node.js

- Express.js

- MongoDB with Mongoose

- JWT for token authentication

- Google OAuth2

- Postman for testing

## How to Run This Project

- Install dependencies

npm install

-  Set up .env file

  Create a .env file in the root and add: 

## PORT=5000

## MONGO_URI=your_mongo_uri_here

## JWT_SECRET=your_jwt_secret_here

## GOOGLE_CLIENT_ID=your_google_client_id_here

## GOOGLE_CLIENT_SECRET=your_google_client_secret_here



- Run the server
npm run dev

 - You should see:
Server is running on port 5000
Connected to MongoDB


## API Routes ## - - - - - - - - - -

## Register (for normal users)
POST /api/auth/register

## Login with OTP
POST /api/auth/login
Returns OTP in console

POST /api/auth/verify-otp
Verifies OTP and returns token

## Google Login
GET /api/auth/google
Starts Google login

GET /api/auth/google/callback
Google redirects here

## Protected Routes
GET /api/auth/dashboard
Requires token (for all users)

GET /api/auth/admin
Requires token and admin role

GET /api/auth/report
Protected chart/report data

## Output Screenshots
Screenshot 1: OTP login flow using Postman and OTP in console

Screenshot 2: Role-Based Access Control — shows access denied for non-admin users