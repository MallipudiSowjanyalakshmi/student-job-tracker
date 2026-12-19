# Trackwise – Student Job Application Tracker

## About the Project

Trackwise is a web application that helps students manage their job applications in one place. Students can add job details, update application status, and track their placement progress through a dashboard.

## Technologies Used

- **Frontend:** React.js, HTML, CSS, JavaScript
- **Backend:** Node.js, Express.js
- **Database:** MongoDB
- **Authentication:** JWT and bcryptjs

## Features

- Student registration and login.
- Dashboard to view application statistics.
- Add, view, edit and delete job applications.
- Search applications by company name or job role.
- Filter applications by status.
- Track Applied, Interview, Selected and Rejected applications.
- Secure student-specific application data.

## Project Structure

- `client` – Frontend application.
- `server` – Backend and API.
- `README.md` – Project documentation.

## How to Run

1. Clone the repository:

```bash
git clone https://github.com/MallipudiSowjanyalakshmi/student-job-tracker.git
```

2. Open the project folder and install dependencies:

```bash
npm install
npm install --prefix client
npm install --prefix server
```

3. Create a `.env` file inside the `server` folder and configure your MongoDB connection string and JWT secret.

4. Start the backend:

```bash
npm run dev --prefix server
```

5. Start the frontend in another terminal:

```bash
npm run dev --prefix client
```

6. Open the local URL shown in the terminal.

## Future Enhancements

- Resume upload.
- Job recommendations.
- Interview reminders.
- Email notifications.

## Conclusion

Trackwise makes it easier for students to organize their job applications and keep track of their placement journey without maintaining everything manually.

## GitHub Repository

https://github.com/MallipudiSowjanyalakshmi/student-job-tracker
