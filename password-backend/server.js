require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { ClerkExpressRequireAuth } = require('@clerk/clerk-sdk-node');

// Import the database blueprint we made earlier
const Password = require('./models/Password'); 

const app = express();

app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Successfully connected to MongoDB!'))
  .catch((error) => console.error('MongoDB connection error:', error));


// --- API ROUTES ---

// 1. POST Route: Save a new password
// The ClerkExpressRequireAuth middleware ensures only logged-in users can hit this route
app.post('/api/passwords', ClerkExpressRequireAuth(), async (req, res) => {
  try {
    // req.auth.userId comes securely from Clerk
    const { encryptedPassword, label } = req.body;
    const userId = req.auth.userId; 

    const newPassword = new Password({
      userId,
      encryptedPassword,
      label
    });

    const savedPassword = await newPassword.save();
    res.status(201).json(savedPassword);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to save password" });
  }
});

// 2. GET Route: Fetch a user's saved passwords
app.get('/api/passwords', ClerkExpressRequireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId;
    
    // Find all passwords that belong to this specific user
    const userPasswords = await Password.find({ userId: userId }).sort({ createdAt: -1 });
    
    res.status(200).json(userPasswords);

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to fetch passwords" });
  }
});


// 3. DELETE Route: Remove a saved password
app.delete('/api/passwords/:id', ClerkExpressRequireAuth(), async (req, res) => {
  try {
    const userId = req.auth.userId;
    const passwordId = req.params.id;

    // Find the password by ID and ensure it belongs to the logged-in user before deleting
    const deletedPassword = await Password.findOneAndDelete({ 
      _id: passwordId, 
      userId: userId 
    });

    if (!deletedPassword) {
      return res.status(404).json({ message: "Password not found or unauthorized" });
    }

    res.status(200).json({ message: "Password deleted successfully" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Failed to delete password" });
  }
});

// Test Route
app.get('/', (req, res) => {
  res.send('Password Generator API is running...');
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});