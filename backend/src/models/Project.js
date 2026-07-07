const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const PLATFORM_VALUES = ['tiktok', 'shopee', 'tiktok_shopee', 'instagram'];

const Project = sequelize.define('Project', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true,
    defaultValue: DataTypes.UUIDV4,
  },
  owner_id: {
    type: DataTypes.STRING,
    allowNull: false,
    references: { model: 'users', key: 'id' },
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  platform: {
    type: DataTypes.STRING,
    defaultValue: 'tiktok_shopee',
    validate: { isIn: [PLATFORM_VALUES] },
  },
  product_name: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  product_link: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  style_reference: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'projects',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

Project.PLATFORM_VALUES = PLATFORM_VALUES;

module.exports = Project;
