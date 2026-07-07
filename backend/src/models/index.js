const User = require('./User');
const Project = require('./Project');
const Shot = require('./Shot');

// Associations
User.hasMany(Project, { foreignKey: 'owner_id', as: 'projects', onDelete: 'CASCADE' });
Project.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });

Project.hasMany(Shot, { foreignKey: 'project_id', as: 'shots', onDelete: 'CASCADE' });
Shot.belongsTo(Project, { foreignKey: 'project_id', as: 'project' });

module.exports = { User, Project, Shot };
