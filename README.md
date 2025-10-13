# **WanderVista: Travel Vlogging & AI Trip Cost Estimation Platform**

## **Table of Contents**

1. [Overview](#overview)
2. [Features](#features)
3. [Tech Stack](#tech-stack)
4. [Installation and Setup](#installation-and-setup)
   - [Clone the Repository](#1-clone-the-repository)
   - [Setup Environment Variables](#2-setup-environment-variables)
   - [Setup the Client](#3-setup-the-client)
   - [Setup the API](#4-setup-the-api)
   - [Setup the Socket Server](#5-setup-the-socket-server)
   - [Run the Application](#6-run-the-application)
5. [Screenshots](#screenshots)

---

## **Overview**

**WanderVista** is a full-stack web application designed for travel enthusiasts to share, discover, and plan their adventures. It serves as a vlogging platform where users can post stories about their trips with rich text and images. The platform's standout feature is an **AI-powered Trip Planner** that provides real-time cost estimations for flights and hotels, helping users budget for their next journey.

---

## **Features**

- **Secure User Authentication**: Registration with OTP email verification, secure login, and JWT-based session management.
- **Account Recovery**: Includes "Forgot Password" and "Forgot Username" features that send secure recovery links via email.
- **Account Deletion**: Safe deletion process that anonymizes user data while preserving content integrity.
- **Travel Post Management**: Create, edit, and delete posts using a rich-text editor with Cloudinary image hosting.
- **Social & Interactive Features**: Like, save, comment, and rate posts.
- **Advanced Search & Discovery**: Filter posts by location/category with an interactive map.
- **AI-Powered Trip Planner**: Real-time trip cost estimations (Amadeus API).
- **Real-Time Messaging**: Chat via Socket.io.
- **User Profiles**: Dashboards with posts, saved trips, and account management.

---

## **Tech Stack**

- **Frontend**: React (Vite), Zustand, SASS, React Router
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Prisma ORM
- **Real-Time Communication**: Socket.io
- **Image/Video Hosting**: Cloudinary
- **Maps Integration**: React-Leaflet & Leaflet.js
- **Travel Data API**: Amadeus
- **Email Service**: Nodemailer

---

## **Installation and Setup**

### **1. Clone the Repository**

```bash
git clone https://github.com/debangshumukherjee/WanderVista.git
cd WanderVista
```

_(Replace `YOUR_USERNAME` with your GitHub username)_

### **2. Setup Environment Variables**

Create `.env` files inside **api/** and **client/**.

**API (api/.env):**

```env
DATABASE_URL="YOUR_MONGODB_CONNECTION_STRING"
JWT_SECRET_KEY="YOUR_JWT_SECRET"
CLIENT_URL="http://localhost:5173"
AMADEUS_API_KEY="YOUR_AMADEUS_API_KEY"
AMADEUS_API_SECRET="YOUR_AMADEUS_API_SECRET"
EMAIL_USER="YOUR_GMAIL_ADDRESS"
EMAIL_PASS="YOUR_GMAIL_APP_PASSWORD"
```

**Client (client/.env):**

```env
VITE_CLOUDINARY_CLOUD_NAME="YOUR_CLOUDINARY_CLOUD_NAME"
```

### **3. Setup the Client**

```bash
cd client
npm install
```

### **4. Setup the API**

```bash
cd ../api
npm install
npx prisma generate
npx prisma db push
```

### **5. Setup the Socket Server**

```bash
cd ../socket
npm install
```

### **6. Run the Application**

You need 3 terminals for each service:

**Client:**

```bash
cd client
npm run dev
```

**API:**

```bash
cd ../api
nodemon app.js
```

**Socket:**

```bash
cd ../socket
nodemon app.js
```

The app runs at **http://localhost:5173**.

---

## **Screenshots**

### Home Page

![HomePage](assets/HomePage.png)

### List Page

![ListPage](assets/ListPage.png)

### Single Post Page

![SinglePage](assets/SinglePage.png)

### AI Trip Planner

![PlanPage](assets/PlanPage.png)

### Login Page

![LoginPage](assets/LoginPage.png)

### Register Page

![RegisterPage](assets/RegisterPage.png)

### Forgot Username Page

![ForgotUsernamePage](assets/ForgotUsernamePage.png)

### Reset Password Page

![ResetPasswordPage](assets/ResetPasswordPage.png)

### Profile Page

![ProfilePage](assets/ProfilePage.png)

### New Post Page

![NewPostPage](assets/NewPostPage.png)
