# News Explorer API

Backend API for the News Explorer application.

## API Endpoints

### Authentication
- `POST /signup` - Register a new user
- `POST /signin` - Login and receive JWT token

### Users
- `GET /users/me` - Get current user info (protected)

### Articles
- `GET /articles` - Get all saved articles for current user (protected)
- `POST /articles` - Save a new article (protected)
- `DELETE /articles/:articleId` - Delete a saved article (protected)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Update `.env` with your values:
- `JWT_SECRET` - Your secret key for JWT
- `MONGODB_URI` - Your MongoDB connection string

4. Start the server:
```bash
# Development
npm run dev

# Production
npm start
```

## Technologies

- Node.js & Express
- MongoDB & Mongoose
- JWT Authentication
- Celebrate & Joi validation
- Winston logging
- Helmet security
- Rate limiting

## Deployment

API is deployed at: `https://hanewsexplorerapi.mooo.com`
