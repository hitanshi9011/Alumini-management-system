# AlumniMatrix - Professional Alumni Management System

A comprehensive web application for managing alumni information, built with Node.js, Express, MongoDB, and vanilla JavaScript.

## Features

- ✅ Add, view, search, and manage alumni records
- ✅ Responsive and accessible web interface
- ✅ RESTful API with MongoDB database
- ✅ Data validation and error handling
- ✅ Dashboard with statistics
- ✅ Search functionality

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14 or higher)
- **MongoDB** (v4.4 or higher) - [Download MongoDB](https://www.mongodb.com/try/download/community)
- **npm** (comes with Node.js)

## Installation

1. **Clone or navigate to the project directory**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   # Database Configuration
   MONGODB_URI=mongodb://localhost:27017/alumniDB
   
   # Server Configuration
   PORT=5000
   NODE_ENV=development
   
   # Database Options
   DB_NAME=alumniDB
   DB_HOST=localhost
   DB_PORT=27017
   ```

   **For MongoDB Atlas (Cloud):**
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/alumniDB
   ```

4. **Start MongoDB**
   
   Make sure MongoDB is running on your system:
   ```bash
   # On macOS with Homebrew
   brew services start mongodb-community
   
   # On Linux
   sudo systemctl start mongod
   
   # On Windows
   # MongoDB should start automatically as a service
   ```

5. **Seed the database (optional)**
   
   Populate the database with sample data:
   ```bash
   npm run seed
   ```

6. **Start the server**
   ```bash
   npm start
   ```
   
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

7. **Open the application**
   
   Open `index.html` in your web browser or use a local server:
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using Node.js http-server
   npx http-server
   ```

## Project Structure

```
alumni-matrix/
├── config/
│   └── database.js          # Database connection configuration
├── models/
│   └── Alumni.js            # Alumni data model/schema
├── scripts/
│   └── seedDatabase.js      # Database seeding script
├── index.html               # Main application page
├── add.html                 # Add alumni page
├── style.css                # Stylesheet
├── script.js                # Client-side JavaScript
├── server.js                # Express server and API routes
├── package.json             # Project dependencies
├── .env                     # Environment variables (create this)
└── README.md                # This file
```

## API Endpoints

### Base URL: `http://localhost:5000`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/alumni` | Get all alumni (with pagination) |
| GET | `/api/alumni/:id` | Get a single alumni by ID |
| GET | `/api/alumni/search?q=query` | Search alumni |
| GET | `/api/stats` | Get statistics |
| POST | `/api/alumni` | Create new alumni |
| PUT | `/api/alumni/:id` | Update alumni |
| DELETE | `/api/alumni/:id` | Delete alumni |

### Example API Usage

**Get all alumni:**
```bash
curl http://localhost:5000/api/alumni
```

**Create alumni:**
```bash
curl -X POST http://localhost:5000/api/alumni \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "batch": "2020",
    "email": "john@example.com",
    "profession": "Software Engineer",
    "dept": "Computer Science",
    "company": "TechCorp",
    "location": "New York"
  }'
```

**Search alumni:**
```bash
curl http://localhost:5000/api/alumni/search?q=john
```

## Database Schema

The Alumni model includes the following fields:

- `name` (String, required) - Full name
- `batch` (String, required) - Graduation year
- `email` (String, required, unique) - Email address
- `profession` (String, required) - Current profession
- `gender` (String, enum) - Gender
- `dob` (String) - Date of birth
- `dept` (String, required) - Department
- `company` (String, required) - Current company
- `location` (String, required) - Location
- `image` (String) - Profile image URL
- `createdAt` (Date, auto) - Creation timestamp
- `updatedAt` (Date, auto) - Last update timestamp

## Scripts

- `npm start` - Start the server
- `npm run dev` - Start server with nodemon (auto-reload)
- `npm run seed` - Seed database with sample data

## Troubleshooting

### MongoDB Connection Issues

1. **Check if MongoDB is running:**
   ```bash
   # Check MongoDB status
   brew services list  # macOS
   sudo systemctl status mongod  # Linux
   ```

2. **Verify connection string in `.env`:**
   - Default: `mongodb://localhost:27017/alumniDB`
   - Make sure MongoDB is running on port 27017

3. **Check MongoDB logs:**
   ```bash
   # macOS
   tail -f /usr/local/var/log/mongodb/mongo.log
   
   # Linux
   tail -f /var/log/mongodb/mongod.log
   ```

### Port Already in Use

If port 5000 is already in use, change it in `.env`:
```env
PORT=3000
```

### CORS Issues

The server is configured with CORS enabled. If you encounter CORS issues, make sure:
- The frontend is being served from a web server (not file://)
- The API URL in your frontend code matches the server URL

## Development

### Adding New Features

1. **Database Models:** Add new models in `models/` directory
2. **API Routes:** Add routes in `server.js`
3. **Frontend:** Update HTML/JS files as needed

### Environment Variables

All sensitive configuration should be stored in `.env` file:
- Database connection strings
- API keys
- Port numbers
- Environment (development/production)

## License

ISC

## Support

For issues or questions, please check:
- MongoDB documentation: https://docs.mongodb.com/
- Express.js documentation: https://expressjs.com/
- Mongoose documentation: https://mongoosejs.com/

