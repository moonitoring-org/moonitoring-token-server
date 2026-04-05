const express = require('express');
const cors = require('cors');
const { AccessToken } = require('livekit-server-sdk');

const app = express();

// CORS para permitir solicitudes desde tu dominio
app.use(cors({
    origin: ['https://moonitoring.org', 'https://www.moonitoring.org'],
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
    credentials: true
}));

const API_KEY = 'APIMsuC2uQLeg9p';
const API_SECRET = 'ma82EEzka4Jzlk4AVqznEE6PBUVdYmwpFQRfxmbc9Hb';

app.get('/token', (req, res) => {
    const { room, identity, name } = req.query;
    console.log('Solicitud de token:', { room, identity, name });

    if (!room || !identity) {
        return res.status(400).json({ error: 'Faltan room o identity' });
    }

    try {
        const at = new AccessToken(API_KEY, API_SECRET, {
            identity: identity,
            name: name || identity,
            ttl: 3600,
        });
        at.addGrant({ roomJoin: true, room: room, canPublish: true, canSubscribe: true });
        const token = at.toJwt();
        console.log('✅ Token generado para', identity);
        res.json({ token: token });
    } catch (err) {
        console.error('❌ Error generando token:', err);
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Token server running on port ${PORT}`);
    console.log(`   API Key: ${API_KEY.substring(0, 10)}...`);
});
