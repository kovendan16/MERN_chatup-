# Text Me Up

A modern, real-time chat and video calling web application built with the MERN stack.

![Text Me Up](https://via.placeholder.com/800x400?text=Text+Me+Up)

## Features

### Core Features
- **Real-time Messaging** - Instant one-to-one and group messaging with Socket.io
- **Video & Audio Calls** - High-quality WebRTC-based video and audio calls
- **Group Chats** - Create groups, add members, and manage conversations
- **Random Chat** - Anonymous chat with random users worldwide
- **Private Rooms** - Create invite-only rooms for private conversations

### User Features
- **Email Authentication** - Secure registration with email verification
- **User Profiles** - Customizable avatars, status messages
- **Contact Management** - Add, remove, and block contacts
- **Message Features** - Edit, delete, reply, reactions, and file sharing
- **Search** - Search users, groups, and messages

### Security Features
- JWT-based authentication
- Password hashing with bcrypt
- Email verification
- Block and report system
- Admin moderation dashboard
- Rate limiting and input validation

### UI/UX Features
- Fully responsive design (mobile, tablet, desktop)
- Dark/Light mode toggle
- Smooth animations and transitions
- Touch-friendly interface
- PWA support

## Tech Stack

### Frontend
- React 18 with Vite
- Redux Toolkit for state management
- Tailwind CSS for styling
- Socket.io-client for real-time communication
- Simple-Peer for WebRTC

### Backend
- Node.js with Express
- MongoDB with Mongoose
- Socket.io for real-time events
- JWT for authentication
- Cloudinary for file uploads
- Nodemailer for email services

## Project Structure

```
text-me-up/
├── server/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── messageController.js
│   │   ├── groupController.js
│   │   ├── reportController.js
│   │   ├── callController.js
│   │   └── roomController.js
│   ├── middleware/
│   │   ├── auth.js
│   │   ├── errorHandler.js
│   │   ├── upload.js
│   │   └── validation.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Message.js
│   │   ├── Group.js
│   │   ├── Room.js
│   │   ├── Report.js
│   │   └── Call.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── users.js
│   │   ├── messages.js
│   │   ├── groups.js
│   │   ├── reports.js
│   │   ├── calls.js
│   │   └── rooms.js
│   ├── sockets/
│   │   ├── socketHandler.js
│   │   └── socketAuth.js
│   ├── utils/
│   │   ├── jwt.js
│   │   └── email.js
│   ├── server.js
│   └── package.json
│
└── client/
    ├── src/
    │   ├── components/
    │   │   ├── chat/
    │   │   │   ├── ChatList.jsx
    │   │   │   ├── ChatWindow.jsx
    │   │   │   ├── EmptyState.jsx
    │   │   │   └── SearchModal.jsx
    │   │   ├── call/
    │   │   │   ├── CallModal.jsx
    │   │   │   └── IncomingCallModal.jsx
    │   │   ├── common/
    │   │   │   ├── Button.jsx
    │   │   │   ├── Input.jsx
    │   │   │   ├── Avatar.jsx
    │   │   │   ├── Modal.jsx
    │   │   │   ├── ProtectedRoute.jsx
    │   │   │   └── AdminRoute.jsx
    │   │   └── layout/
    │   │       ├── MainLayout.jsx
    │   │       ├── AuthLayout.jsx
    │   │       ├── Sidebar.jsx
    │   │       ├── MobileNav.jsx
    │   │       ├── Header.jsx
    │   │       └── NotificationsModal.jsx
    │   ├── hooks/
    │   │   ├── useSocket.jsx
    │   │   └── useWebRTC.js
    │   ├── pages/
    │   │   ├── Login.jsx
    │   │   ├── Register.jsx
    │   │   ├── VerifyEmail.jsx
    │   │   ├── ForgotPassword.jsx
    │   │   ├── ResetPassword.jsx
    │   │   ├── Chat.jsx
    │   │   ├── Groups.jsx
    │   │   ├── Calls.jsx
    │   │   ├── Contacts.jsx
    │   │   ├── Profile.jsx
    │   │   ├── Settings.jsx
    │   │   ├── RandomChat.jsx
    │   │   ├── PrivateRoom.jsx
    │   │   ├── AdminDashboard.jsx
    │   │   └── NotFound.jsx
    │   ├── redux/
    │   │   ├── store.js
    │   │   └── slices/
    │   │       ├── authSlice.js
    │   │       ├── chatSlice.js
    │   │       ├── userSlice.js
    │   │       ├── groupSlice.js
    │   │       ├── callSlice.js
    │   │       └── uiSlice.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── postcss.config.js
```

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB Atlas account or local MongoDB
- Cloudinary account (for file uploads)
- SMTP server (for email - Gmail recommended)

### Installation

1. Clone the repository
```bash
git clone https://github.com/yourusername/text-me-up.git
cd text-me-up
```

2. Install server dependencies
```bash
cd server
npm install
```

3. Install client dependencies
```bash
cd ../client
npm install
```

4. Configure environment variables

Server (.env):
```env
NODE_ENV=development
PORT=5000
CLIENT_URL=http://localhost:5173
MONGODB_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
JWT_EXPIRE=7d
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_EMAIL=your_email@gmail.com
SMTP_PASSWORD=your_app_password
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Client (.env):
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

5. Start the development servers

Server:
```bash
cd server
npm run dev
```

Client:
```bash
cd client
npm run dev
```

## Deployment

### Backend (Render)
1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Set environment variables
4. Deploy

### Frontend (Vercel)
1. Install Vercel CLI: `npm i -g vercel`
2. Run: `vercel`
3. Set environment variables in Vercel dashboard

### Database (MongoDB Atlas)
1. Create a cluster on MongoDB Atlas
2. Configure network access
3. Get connection string
4. Add to environment variables

## API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/verify-email` - Verify email
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Users
- `GET /api/users` - Get all users (admin)
- `GET /api/users/search` - Search users
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/profile` - Update profile
- `PUT /api/users/avatar` - Upload avatar
- `POST /api/users/block/:id` - Block user
- `POST /api/users/unblock/:id` - Unblock user

### Messages
- `GET /api/messages/:userId` - Get messages with user
- `POST /api/messages` - Send message
- `PUT /api/messages/:id` - Edit message
- `DELETE /api/messages/:id` - Delete message
- `POST /api/messages/:id/reactions` - Add reaction

### Groups
- `GET /api/groups` - Get user's groups
- `POST /api/groups` - Create group
- `GET /api/groups/:id` - Get group details
- `PUT /api/groups/:id` - Update group
- `DELETE /api/groups/:id` - Delete group
- `POST /api/groups/:id/members` - Add member

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Acknowledgments

- Inspired by WhatsApp, Telegram, and Discord
- Built with modern web technologies
- Designed for performance and scalability

---

Made with ❤️ by the Text Me Up Team
