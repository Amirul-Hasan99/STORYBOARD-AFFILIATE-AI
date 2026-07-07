const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const SHOT_STATUS_VALUES = ['draft', 'prompt_ready', 'generated', 'approved'];

const Shot = sequelize.define('Shot', {
  id: {
    type: DataTypes.STRING,
    primaryKey: true,
    defaultValue: DataTypes.UUIDV4,
  },
  project_id: {
    type: DataTypes.STRING,
    allowNull: false,
    references: { model: 'projects', key: 'id' },
  },
  order_index: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  segment: {
    type: DataTypes.STRING,
    defaultValue: 'Hook',
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: '',
  },
  visual_description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  camera_angle: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  duration_seconds: {
    type: DataTypes.INTEGER,
    defaultValue: 3,
  },
  voiceover_script: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  on_screen_text: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  image_prompt: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  reference_image_path: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  generated_image_path: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'draft',
    validate: { isIn: [SHOT_STATUS_VALUES] },
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
}, {
  tableName: 'shots',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

Shot.SHOT_STATUS_VALUES = SHOT_STATUS_VALUES;

module.exports = Shot;
