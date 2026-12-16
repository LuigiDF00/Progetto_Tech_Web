import { Sequelize } from 'sequelize';
import path from 'path';
import fs from 'fs';
import env from '../config/env';

const dbPath = env.dbPath;

if (dbPath !== ':memory:') {
  const dbDir = path.dirname(dbPath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
}

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: dbPath,
  logging: env.isTest ? false : console.log,
  define: {
    timestamps: true,
    underscored: true
  }
});

export default sequelize;
