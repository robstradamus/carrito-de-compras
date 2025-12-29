const Sequelize = require('sequelize');
const db = require('../config/database');

const Categoria = db.con_sequelize.define('categoria', 
    {
        id:{
            type: Sequelize.INTEGER,
            primaryKey: true,
            autoIncrement: true,
            field: 'id_categoria'
        },
        nombre: {
            type: Sequelize.STRING(100),
            allowNull: false,
            unique: { msg: 'El nombre de la categoría ya existe' }
        }
    },
    {
        tableName: 'categoria',
        timestamps: false,
        freezeTableName: true
    }
);

module.exports = Categoria;