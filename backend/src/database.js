const { Sequelize } = require('sequelize');
const config = require('./config');

let sequelize;

if (config.databaseUrl.startsWith('sqlite:')) {
  const storagePath = config.databaseUrl.replace('sqlite:', '').replace('//', '');
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: storagePath || './storyboard.db',
    logging: false,
  });
} else {
  sequelize = new Sequelize(config.databaseUrl, {
    logging: false,
  });
}

module.exports = sequelize;
