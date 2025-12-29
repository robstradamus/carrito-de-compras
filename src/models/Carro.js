const Sequelize = require('sequelize');
const db = require('../config/database');

const Carro = db.con_sequelize.define('carro',{
    id:{
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: 'id_carro'
    },
    id_usuario:{
        type: Sequelize.INTEGER,
        allowNull: false,
        references:{
            model: 'usuario',
            key: 'id_usuario'
        }
    },
    fecha:{
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
    },
    estado:{
        type: Sequelize.ENUM('activo','confirmado'),
        allowNull: false,
        defaultValue: 'activo'
    }
},{
    tableName: 'carro',
    timestamps: false,
    freezeTableName: true
});

module.exports = Carro;