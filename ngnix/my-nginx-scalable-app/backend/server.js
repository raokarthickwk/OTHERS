const express = require('express');
const app = express();
const PORT = 5000;

const instanceName = process.env.INSTANCE_NAME || "Default_Backend_Node";

app.get('/api/v1/status', (req, res) => {
    res.json({
        status: "Healthy",
        timestamp: new Date(),
        servedBy: instanceName,
        message: "Hello from a highly available load-balanced cluster!"
    });
});

app.listen(PORT, () => {
    console.log(`${instanceName} is processing traffic on port ${PORT}`);
});