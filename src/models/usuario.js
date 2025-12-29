const Sequelize = require('sequelize');
const db = require('../config/database');

const Usuario = db.con_sequelize.define('usuario', {
    id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: 'id_usuario'
    },
    nombre: {
        type: Sequelize.STRING(100),
        allowNull: false
    },
    apellido: {
        type: Sequelize.STRING(100),
        allowNull: false
    },
    email: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true,
        validate: {
            isEmail: true
        }
    },
    password: {
        type: Sequelize.STRING(50),
        allowNull: false,
        field: 'pass'
    }
}, {
    tableName: 'usuario',
    timestamps: false
});

module.exports = Usuario;