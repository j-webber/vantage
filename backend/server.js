require('dotenv').config();
const express = require('express');
const cors = require('cors');
const analyzeRoute = require('./routes/analyze');

const app = express();
const PORT = process.env.PORT || 3001;

// CORS is only needed if the frontend is served from a different origin.
// In development, Vite's proxy makes this unnecessary — but it's harmless
// and removes friction if someone runs the backend standalone.
app.use(cors());

// 5mb limit to accommodate long enterprise call transcripts.
app.use(express.json({ limit: '5mb' }));

app.use('/api/analyze', analyzeRoute);

app.listen(PORT, () => {
  console.log(`Vantage backend running on http://localhost:${PORT}`);
});
