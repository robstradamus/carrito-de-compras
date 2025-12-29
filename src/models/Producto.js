const Sequelize = require('sequelize');
const db = require('../config/database');

const Producto = db.con_sequelize.define('producto',{
    id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: 'id_producto'
    },
    nombre: {
        type : Sequelize.STRING(100),
        allowNull: false,
        validate:{
            notEmpty:{
                msg: 'El nombre del producto es obligatorio'
            }
        }
    },
    precio:{
        type: Sequelize.DECIMAL(10,2),
        allowNull: false,
        validate: {
            min: {
                args:[0.01],
                msg: 'El precio debe ser mayor a cero'
            }
        }
    },
    stock:{
        type: Sequelize.INTEGER,
        allowNull: false,
        validate: {
            min:{
                args: [0],
                msg: 'El Stock no puede ser negativo'
            }
        }
    },
    stock_minimo: {
        type: Sequelize.INTEGER,
        allowNull: false,
        validate: {
            min:{
                args: [0],
                msg: 'El stock minimo no puede ser negativo'
            }
        }
    },
    imagen: {
        type: Sequelize.STRING(100),
        allowNull: true,
    },
    id_categoria:{
        type: Sequelize.INTEGER,
        allowNull: false,
        references:{
            model: 'categoria',
            key: 'id_categoria'
        }
    }
},{
    tableName: 'producto',
    timestamps: false,
    freezeTableName: true
});

module.exports = Producto;