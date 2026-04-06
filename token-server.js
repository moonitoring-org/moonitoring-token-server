const express = require('express');
const cors = require('cors');
const { AccessToken } = require('livekit-server-sdk');

const app = express();
app.use(cors());

// Leer credenciales desde variables de entorno (configuradas en Render)
const API_KEY = process.env.LIVEKIT_API_KEY;
const API_SECRET = process.env.LIVEKIT_API_SECRET;

if (!API_KEY || !API_SECRET) {
    console.error('❌ Faltan LIVEKIT_API_KEY o LIVEKIT_API_SECRET en las variables de entorno');
    process.exit(1);
}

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
