import env from './config/env';
import app from './app';
import { sequelize } from './models';

async function startServer() {
  try {
    await sequelize.authenticate();
    console.log('✅ Connessione al database SQLite stabilita tramite Sequelize (TypeScript).');

    await sequelize.sync();
    console.log('✅ Modelli Sequelize sincronizzati con successo.');

    app.listen(env.port, () => {
      console.log(`🚀 Server HTTP avviato sulla porta ${env.port} in ambiente ${env.nodeEnv}`);
    });
  } catch (err) {
    console.error('❌ Errore durante l\'avvio del server:', err);
    process.exit(1);
  }
}

startServer();
