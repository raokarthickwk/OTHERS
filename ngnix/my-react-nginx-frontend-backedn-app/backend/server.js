const express = require('express');
const app = express();
const PORT = 5000;

// Sample backend data endpoint
app.get('/api/v1/status', (req, res) => {
    res.json({
        status: "Healthy",
        timestamp: new Date(),
        message: "Hello from the secure Node.js backend container!"
    });
});

app.listen(PORT, () => {
    console.log(`Backend service processing traffic on port ${PORT}`);
});