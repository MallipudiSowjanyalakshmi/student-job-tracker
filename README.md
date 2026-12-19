# Trackwise – Student Job Application Tracker

## 1. Project Description

Trackwise is a web application developed to help students manage their job applications in one place. Students can add company and job details, update application statuses, and track their placement progress through a dashboard.

The main idea is to make job application tracking easier and more organized.

## 2. Features

- Student registration and login.
- Secure authentication.
- Dashboard with application statistics.
- Add, view, edit and delete job applications.
- Search applications by company name or job role.
- Filter applications based on status.
- Track Applied, Interview, Selected and Rejected applications.
- Students can access only their own application records.

## 3. Technologies Used

| Part | Technology |
|---|---|
| Frontend | React.js, HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Authentication | JWT, bcryptjs |
| Development Tool | VS Code, Code0 |
| Frontend Build Tool | Vite |

## 4. Application Architecture

Trackwise follows a MERN stack architecture.

**Application flow:**

```text
       Student
          |
          v
    React Frontend
          |
          v
    Express.js API
          |
          v
    Node.js Backend
          |
          v
       MongoDB
```

- **Frontend:** Provides the user interface for students.
- **Backend:** Handles requests, authentication and application management.
- **Database:** Stores student accounts and job application details.

## 5. Installation and Setup

### Requirements
- Node.js and npm
- MongoDB Atlas account or local MongoDB
- Git

### Step 1: Clone the repository

```bash
git clone https://github.com/MallipudiSowjanyalakshmi/student-job-tracker.git
```

### Step 2: Open the project folder

```bash
cd student-job-tracker
```

### Step 3: Install dependencies

```bash
npm install
npm install --prefix client
npm install --prefix server
```

### Step 4: Configure environment variables

Create a `.env` file inside the `server` folder.

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_secret
```

Use your own MongoDB connection string and a secure JWT secret. Do not upload this file to GitHub.

## 6. How to Run the Application

Open two terminals.

**Terminal 1 – Backend**

```bash
npm run dev --prefix server
```

**Terminal 2 – Frontend**

```bash
npm run dev --prefix client
```

Open the local URL displayed by Vite in your browser.

## 7. Screenshots and Demonstration

Screenshots of the following pages will be included:

1. Home page
2. Registration page
3. Login page
4. Student dashboard
5. Job applications page

**GitHub Repository:**  
https://github.com/MallipudiSowjanyalakshmi/student-job-tracker

**Live Demo:** Not deployed yet.

## 8. Testing

The following functionality was tested:

- Student registration and login.
- Adding job applications.
- Editing application details.
- Deleting applications.
- Searching by company and role.
- Filtering by application status.
- Dashboard statistics.

**Test results:**
- Backend automated tests: 10/10 passed.
- Frontend production build: Successful.
- Manual testing of the main application features: Successful.

## 9. AI Development Experience – Code0

I used Code0, a VS Code AI development extension, during the development of this project.

It helped me with different development tasks:

1. **Landing Page Development:** Used Code0 to create the Trackwise home page and its responsive layout.
2. **Authentication:** Used Code0 to implement student registration, login, password hashing and JWT authentication.
3. **Job Application Management:** Used Code0 to develop APIs and frontend functionality for adding, viewing, editing and deleting applications.
4. **Dashboard and Search:** Used Code0 to implement application statistics, search and status filtering.
5. **Debugging and Testing:** Used Code0 to identify and fix frontend routing and configuration issues and verify the application using tests and production builds.

I also manually tested the main features in the browser to check whether they worked as expected.

## 10. Future Enhancements

- Resume upload.
- Job recommendations.
- Interview reminders.
- Email notifications.
- Placement progress reports.

## 11. Conclusion

Trackwise provides a simple way for students to manage their job applications and monitor their placement progress. It brings important application details together in one platform and reduces the need for manual tracking.

## 12. Project Repository

**GitHub:** https://github.com/MallipudiSowjanyalakshmi/student-job-tracker

**Project Name:** Trackwise – Student Job Application Tracker

**Development Stack:** MERN Stack

## Screenshots

### Home Page
![Home Page](home.png)

### Registration Page
![Registration](register.png)

### Login Page
![Login](login.png)

### Dashboard
![Dashboard](dashboard.png)

### Applications Page
![Applications](applications.png)
