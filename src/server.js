const { createApp } = require('./app');

const PORT = process.env.PORT || 3000;
createApp().listen(PORT, () => console.log(`TaskFlow démarré sur le port ${PORT}`));
