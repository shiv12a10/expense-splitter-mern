# 💰 Expense Splitter - MERN Stack

A full-stack web application to split expenses among friends during trips, vacations, and group outings.

## 🎯 Features

✅ **User Authentication** - Secure JWT-based login/register  
✅ **Create Trips** - Organize trips and invite members  
✅ **Track Expenses** - Log every expense with description, amount, and category  
✅ **Smart Splitting** - Automatically split expenses equally among members  
✅ **Settlement Calculation** - See who owes whom at a glance  
✅ **Real-time Updates** - Instant balance recalculation  

## 🛠️ Tech Stack

### Backend
- **Node.js + Express** - REST API
- **MongoDB** - NoSQL Database
- **JWT** - Authentication
- **Bcryptjs** - Password Hashing
- **Cors** - Cross-Origin Support

### Frontend
- **React 18** - UI Library
- **Vite** - Build Tool (⚡ Super Fast)
- **Tailwind CSS** - Utility-first Styling
- **Axios** - HTTP Client
- **React Router** - Navigation

## 📦 Installation

### Prerequisites
- Node.js v16+
- MongoDB (local or Atlas)
- npm/yarn

### 1️⃣ Clone Repository

```bash
git clone https://github.com/shiv12a10/expense-splitter-mern.git
cd expense-splitter-mern
```

### 2️⃣ Setup Backend

```bash
cd server
npm install
```

Create `.env` file in server folder:
```
MONGODB_URI=mongodb://localhost:27017/expense-splitter
JWT_SECRET=your_super_secret_jwt_key_change_this
PORT=5000
CLIENT_URL=http://localhost:5173
```

Start MongoDB and run:
```bash
npm run dev
```

### 3️⃣ Setup Frontend

```bash
cd client
npm install
npm run dev
```

Visit: **http://localhost:5173**

## 🚀 Usage

1. **Register** - Create a new account
2. **Create Trip** - Start a new trip group
3. **Add Members** - Invite friends
4. **Log Expenses** - Record who spent what
5. **View Settlement** - See final calculations

## 📊 Example Scenario

**5 friends traveling together**

Expenses:
- Alice pays ₹500 for Hotel (split among all 5)
- Bob pays ₹300 for Transport (split among all 5)

Per Person Share:
- Hotel: ₹100/person
- Transport: ₹60/person
- **Total per person: ₹160**

Settlement:
- Alice gets ₹400 (spent ₹500, owes ₹100)
- Bob gets ₹240 (spent ₹300, owes ₹60)
- Others each owe ₹160

## 📁 Project Structure

```
expense-splitter-mern/
├── server/                 # Node.js + Express Backend
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   ├── package.json
│   └── .env
├── client/                 # React + Vite Frontend
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── context/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## 🔒 Security Features

✅ Passwords hashed with bcrypt  
✅ JWT authentication tokens  
✅ Protected API routes  
✅ CORS enabled for specific origin  
✅ Input validation on backend  

## 📝 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Trips
- `GET /api/trips` - Get all user's trips
- `POST /api/trips` - Create new trip
- `GET /api/trips/:tripId` - Get trip details
- `POST /api/trips/:tripId/members` - Add member to trip

### Expenses
- `POST /api/expenses` - Create expense
- `GET /api/expenses/trip/:tripId` - Get all expenses for trip
- `GET /api/expenses/trip/:tripId/settlements` - Calculate settlements

## 🎨 UI Features

- 📱 Fully responsive design
- 🎨 Modern Tailwind CSS styling
- ⚡ Smooth animations and transitions
- 🎯 Clean and intuitive interface
- 💬 Real-time updates

## 🐛 Troubleshooting

**MongoDB Connection Error:**
- Ensure MongoDB is running locally or update `MONGODB_URI` with your Atlas connection string

**Port Already in Use:**
- Backend: Change `PORT` in `.env`
- Frontend: Change `port` in `vite.config.js`

**CORS Issues:**
- Ensure `CLIENT_URL` in backend `.env` matches your frontend URL

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes

## 👨‍💻 Author

Created with ❤️ for hassle-free expense splitting

---

**GitHub:** https://github.com/shiv12a10/expense-splitter-mern