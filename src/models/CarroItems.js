const Sequelize = require('sequelize');
const db = require('../config/database');

const CarroItems = db.con_sequelize.define('CarroItems',{
    id:{
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: 'id_carroItems'
    },
    id_carro:{
        type: Sequelize.INTEGER,
        allowNull: false,
    },
    cantidad:{
        type: Sequelize.INTEGER,
        allowNull: false,
        validate: {
            min:{
                args: [1],
                msg: 'La cantidad debe ser al menos 1'
            }
        }
    },
    precio_actual:{
        type: Sequelize.DECIMAL(10,2),
        allowNull: false,
    }
},{
    tableName: 'carroItems',
    timestamps: false,
    freezeTableName: true
});

module.exports = CarroItems;