const { Carro, CarroItems, Producto } = require('../models/asociaciones.js');
 
const carroController = {
    createForm: async (request, response) => {
        const usuarioId = request.session.user.id;
        try {
            const carro = await Carro.findOne({ 
                where: { id_usuario: usuarioId, estado: 'activo'},
                include: [{model: CarroItems, as: 'Items',
                    include: [{
                        model: Producto, 
                        as: 'Producto',
                        attributes: ['id', 'nombre', 'precio', 'imagen', 'stock']}]
                    }
                ]
            });
            let total = 0;
            let cartItemsCount = 0
            if (carro && carro.Items) {
                carro.Items.forEach(item => {
                    total += item.cantidad * item.precio_actual;
                    cartItemsCount += item.cantidad;
                });
            }
            return response.render('carro/carro', {
                carro: carro || null,
                total: total.toFixed(2),
                cartItemsCount: cartItemsCount 
            });
        } catch (error) {
            console.error('Error al cargar el carrito:', error);
            request.flash('varEstiloMensaje', 'danger');
            request.flash('varMensaje', [{ msg: 'Error al cargar el carrito' }]);
            return response.redirect('/dashboard');
        }
    },
    agregarProducto: async (request, response) => {
        try {
            const usuarioId = request.session.user.id;
            const { id_producto, cantidad = 1 } = request.body;

            if (!id_producto) {
                request.flash('varEstiloMensaje', 'danger');
                request.flash('varMensaje', [{ msg: 'Especifique un producto' }]);
                return response.redirect('/catalogo');
            }
            const producto = await Producto.findByPk(id_producto);
            if (!producto) {
                request.flash('varEstiloMensaje', 'danger');
                request.flash('varMensaje', [{ msg: 'Producto no encontrado' }]);
                return response.redirect('/catalogo');
            }
            if (producto.stock < cantidad) {
                request.flash('varEstiloMensaje', 'danger');
                request.flash('varMensaje', [{ msg: 'Stock insuficiente' }]);
                return response.redirect('/catalogo');
            }
            let carro = await Carro.findOne({
                where: { 
                    id_usuario: usuarioId, 
                    estado: 'activo' 
                }
            });
            if (!carro) {
                carro = await Carro.create({
                    id_usuario: usuarioId,
                    fecha: new Date(),
                    estado: 'activo'
                });
            }
            let itemExistente = await CarroItems.findOne({
                where: { 
                    id_carro: carro.id, 
                    id_producto: id_producto 
                }
            });
            if (itemExistente) {
                const nuevaCantidad = itemExistente.cantidad + parseInt(cantidad);
                
                if (producto.stock < nuevaCantidad) {
                    request.flash('varEstiloMensaje', 'danger');
                    request.flash('varMensaje', [{ msg: 'Stock insuficiente' }]);
                    return response.redirect('/catalogo');
                }
                itemExistente.cantidad = nuevaCantidad;
                await itemExistente.save();
            } else {
                await CarroItems.create({
                    id_carro: carro.id,
                    id_producto: id_producto,
                    cantidad: parseInt(cantidad),
                    precio_actual: producto.precio
                });
            }
            request.flash('varEstiloMensaje', 'success');
            request.flash('varMensaje', [{ msg: 'Producto agregado al carrito correctamente' }]);
            return response.redirect('/catalogo');
        } catch (error) {
            console.error('Error al agregar producto al carrito:', error);
            request.flash('varEstiloMensaje', 'danger');
            request.flash('varMensaje', [{ msg: 'Error al agregar producto al carrito' }]);
            return response.redirect('/catalogo');
        }
    },
    actualizarCantidad: async (request, response) => {
        try {
            const { id_item } = request.params;
            const { cantidad } = request.body;
            if (cantidad < 1) {
                request.flash('varEstiloMensaje', 'danger');
                request.flash('varMensaje', [{ msg: 'La cantidad debe ser al menos 1' }]);
                return response.redirect('/carro');
            }
            const item = await CarroItems.findByPk(id_item, {
                include: [{model: Producto, as: 'Producto'}]
            });
            if (!item) {
                request.flash('varEstiloMensaje', 'danger');
                request.flash('varMensaje', [{ msg: 'Item no encontrado en el carrito' }]);
                return response.redirect('/carro');
            }
            if (item.Producto.stock < cantidad) {
                request.flash('varEstiloMensaje', 'danger');
                request.flash('varMensaje', [{ msg: 'Stock insuficiente' }]);
                return response.redirect('/carro');
            }
            item.cantidad = parseInt(cantidad);
            await item.save();
            request.flash('varEstiloMensaje', 'success');
            request.flash('varMensaje', [{ msg: 'Cantidad actualizada correctamente' }]);
            return response.redirect('/carro');
        }catch (error) {
            console.error('Error al actualizar cantidad:', error);
            request.flash('varEstiloMensaje', 'danger');
            request.flash('varMensaje', [{ msg: 'Error al actualizar cantidad' }]);
            return response.redirect('/carro');
        }
    },
    eliminarProducto: async (request, response) => {
        try {
            const { id_item } = request.params;
            const item = await CarroItems.findByPk(id_item);
            if (!item) {
                request.flash('varEstiloMensaje', 'danger');
                request.flash('varMensaje', [{ msg: 'Item no encontrado en el carrito' }]);
                return response.redirect('/carro');
            }
            await item.destroy();
            request.flash('varEstiloMensaje', 'success');
            request.flash('varMensaje', [{ msg: 'Producto eliminado del carrito' }]);
            return response.redirect('/carro');
        } catch (error) {
            console.error('Error al eliminar producto del carrito:', error);
            request.flash('varEstiloMensaje', 'danger');
            request.flash('varMensaje', [{ msg: 'Error al eliminar producto del carrito' }]);
            return response.redirect('/carro');
        }
    },
    confirmarCarro: async (request, response) => {
        try {
            const usuarioId = request.session.user.id;
            const carro = await Carro.findOne({ 
                where: {id_usuario: usuarioId, estado: 'activo' },
                include: [{model: CarroItems, as: 'Items',
                        include: [
                            {
                                model: Producto,
                                as: 'Producto',
                                attributes: ['id', 'nombre', 'precio', 'stock']
                            }
                        ]
                    }
                ]
            });
            if (!carro || !carro.Items || carro.Items.length === 0) {
                request.flash('varEstiloMensaje', 'danger');
                request.flash('varMensaje', [{ msg: 'El carrito está vacío' }]);
                return response.redirect('/carro');
            }
            for (let item of carro.Items) {
                if (item.Producto.stock < item.cantidad) {
                    request.flash('varEstiloMensaje', 'danger');
                    request.flash('varMensaje', [{ 
                        msg: `Stock insuficiente para ${item.Producto.nombre}. Disponible: ${item.Producto.stock}, Solicitado: ${item.cantidad}` 
                    }]);
                    return response.redirect('/carro');
                }
            }
            for (let item of carro.Items) {
                await Producto.update(
                    { stock: item.Producto.stock - item.cantidad },
                    { where: { id: item.id_producto } }
                );
            }
            carro.estado = 'confirmado';
            await carro.save();

            request.flash('varEstiloMensaje', 'success');
            request.flash('varMensaje', [{ msg: '¡Compra confirmada exitosamente!' }]);
            return response.redirect('/carro/historial');

        } catch (error) {
            console.error('Error al confirmar el carrito:', error);
            request.flash('varEstiloMensaje', 'danger');
            request.flash('varMensaje', [{ msg: 'Error al confirmar el carrito' }]);
            return response.redirect('/carro');
        }
    },
    historialCarros: async (request, response) => {
        try {
            const usuarioId = request.session.user.id;
            const carros = await Carro.findAll({
                where: { id_usuario: usuarioId, estado: 'confirmado' },
                include: [{model: CarroItems, as: 'Items',
                        include: [
                            {
                                model: Producto,
                                as: 'Producto',
                                attributes: ['id', 'nombre', 'precio', 'imagen']
                            }]
                    }
                ],
                order: [['fecha', 'DESC']],
                nest: true
            });
            const carrosConTotal = carros.map(carro => {
                let totalCarro = 0;
                if (carro.Items && carro.Items.length > 0) {
                    carro.Items.forEach(item => {
                        if (item.cantidad && item.precio_actual) {
                            totalCarro += item.cantidad * item.precio_actual;
                        }
                    });
                }
                return {...carro.toJSON(), total: totalCarro.toFixed(2) };
            });
            return response.render('carro/historial', { carros: carrosConTotal });
        } catch (error) {
            console.error('Error al cargar el historial de carritos:', error);
            request.flash('varEstiloMensaje', 'danger');
            request.flash('varMensaje', [{ msg: 'Error al cargar el historial de carritos' }]);
            return response.redirect('/dashboard');
        }
    }
};


module.exports = carroController;