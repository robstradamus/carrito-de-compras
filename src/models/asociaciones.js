const Producto = require('./Producto.js');
const Categoria = require('./Categorias.js');
const Usuario = require('./usuario.js');
const Carro = require('./Carro.js');
const CarroItems = require('./CarroItems.js');

Producto.belongsTo(Categoria, {
    foreignKey: 'id_categoria',
    as : 'Categoria'
});
Categoria.hasMany(Producto, {
    foreignKey: 'id_producto',
    as: 'Productos'
});

Carro.belongsTo(Usuario, {
    foreignKey: 'id_usuario',
    as: 'Usuario'
});
Usuario.hasMany(Carro, {
    foreignKey: 'id_usuario',
    as: 'Carros'
});

Carro.hasMany(CarroItems, {
    foreignKey: 'id_carro',
    as: 'Items'
});
CarroItems.belongsTo(Carro, {
    foreignKey: 'id_carro',
    as: 'Carro'
});

CarroItems.belongsTo(Producto, {
    foreignKey: 'id_producto',
    as: 'Producto'
});
Producto.hasMany(CarroItems, {
    foreignKey: 'id_producto',
    as: 'CarroItems'
});

module.exports = {Producto, Categoria, Usuario, Carro, CarroItems};