## Getting Started

Follow these steps to run the Vidly project locally.

### 1. Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/)
- [Git](https://git-scm.com/)
- [MongoDB Community Server](https://www.mongodb.com/try/download/community)
- [MongoDB Compass](https://www.mongodb.com/try/download/compass) (Optional)
- [Postman](https://www.postman.com/downloads/) (Optional)

MongoDB Compass allows you to explore and manage your database visually.

### 2. Clone the Repository

```bash
git clone <repository-url>
cd nodejs-learning-lab
```

### 3. Navigate to the Vidly Project

```bash
cd vidly
```

### 4. Install Dependencies

```bash
npm install
```

### 5. Configure Environment Variables

Create a `.env` file inside the `vidly` directory.

Add the following environment variables:

```env
PORT=3000
VIDLY_JWT_PRIVATE_KEY=my_super_secret_key
```

- `PORT`: The port on which the Express server runs.
- `VIDLY_JWT_PRIVATE_KEY`: The secret key used to sign and verify JWT tokens.

These values are for local development only.
Never expose your production secret keys.

### 6. Configure MongoDB

Make sure your local MongoDB server is running.

Open MongoDB Compass and connect using:

```text
mongodb://localhost:27017
```

### 7. Run the Application

```bash
node index.js
```

The application should be available at:

```text
http://localhost:3000
```

### 8. Run Automated Tests

```bash
npm test
```

The project includes:

- Unit Testing with Jest.
- Integration Testing with Supertest.
- Authentication and authorization testing.
- API validation testing.
- Database integration testing.

Make sure integration tests use a separate test database to avoid deleting development data.

## Course Reference

This repository contains my personal implementations, experiments,
and learning notes based on Mosh Hamedani's Node.js course.

[The Complete Node.js Course](https://www.udemy.com/course/nodejs-master-class/)
