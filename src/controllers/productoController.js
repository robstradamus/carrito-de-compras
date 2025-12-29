const {Producto, Categoria, CarroItems} = require('../models/asociaciones');
const { Op } = require("sequelize");

const productoController = {
    //Registrar producto
    createForm: async (request, response) =>{
        try{
            //Obtener categorias para mostrar en el select
            const categorias = await Categoria.findAll({
                raw: true, order: [['nombre', 'ASC']]
            });
            return response.render('productos/registrar', {categorias: categorias});

        }catch(error){
            console.error('Error al cargar form de Productos', error);
            request.flash('varEstiloMensaje', 'danger');
            request.flash('varMensaje', [{msg: 'Erro al cargar el Formulario'}]);

            return response.redirect('/productos');
        }
    },
    //Procesar el formulario
    create: async (request,response) =>{
        const {nombre, precio, stock, stock_minimo, id_categoria} = request.body;
        const imagen = request.file ? request.file.filename : null;
        try{
            //Validacion de stock_minimo y stock actual
            if(parseInt(stock_minimo) > parseInt(stock)){
                request.flash('varEstiloMensaje', 'danger');
                request.flash('varMensaje', [{msg: 'El stock minimo no puede ser mayor al stock actual'}]);
                return response.redirect('/productos/registrar');
            }

            //Validacion de precio
            if(parseFloat(precio) <= 0){
                request.flash('varEstiloMensaje','danger');
                request.flash('varMensaje',[{msg: 'El precio debe ser mayor a cero'}]);

                return response.redirect('/productos/registrar');
            }
            //Crear el producto
            await Producto.create({
                nombre: nombre,
                precio: parseFloat(precio),
                stock: parseInt(stock),
                stock_minimo: parseInt(stock_minimo),
                imagen: imagen,
                id_categoria: parseInt(id_categoria)
            });

            request.flash('varEstiloMensaje', 'success');
            request.flash('varMensaje', [{msg: 'Producto Registrado correctamente'}]);
            return response.redirect('/productos/registrar');

        }catch (error){
            console.error('Error al registrar producto', error);
            request.flash('varEstiloMensaje', 'danger');
            request.flash('varMensaje', [{msg: 'Error al registrar Producto'}]);
            
            return response.redirect('/productos/registrar');
        }
    },
    //Listar Productos busqueda y paginacion
    list: async (request, response) =>{
        try{
            const { pagina = 1, buscar = '' } = request.query;
            const limite = 10;
            const offset = (pagina - 1) * limite;

            let condicion = {};
            if (buscar && buscar.trim() !== '') {
                condicion.nombre = {
                    [Op.like]: `%${buscar}%`
                };
            }

            const { count, rows: productos } = await Producto.findAndCountAll({
                where: condicion,
                include: [
                    {
                        model: Categoria,
                        as: 'Categoria',
                        attributes: ['nombre']
                    }
                ],
                raw: true,
                nest: true,
                order: [['nombre', 'ASC']],
                limit: limite,
                offset: offset
            });

            const totalPaginas = Math.ceil(count / limite);

            return response.render('productos/listar', { 
                productos: productos,
                paginaActual: parseInt(pagina),
                totalPaginas: totalPaginas,
                terminoBusqueda: buscar,
                totalProductos: count
            });
        }catch(error){
            console.error('Error al listar productos', error);
            request.flash('varEstiloMensaje', 'danger');
            request.flash('varMensaje', [{msg: 'Error al listar productos'}]);
            
            return response.redirect('/dashboard');
        }
    },
    //Editar Producto
    editForm: async (request, response) =>{
        try{
            const {id} = request.params;
            //Obtener el producto con la Categoria
            const producto = await Producto.findByPk(id, {
                include:[{
                    model: Categoria,
                    as: 'Categoria',
                    attributes: ['id','nombre']
                }],
                nest: true
            });
            if(!producto){
                request.flash('varEstiloMensaje', 'danger');
                request.flash('varMensaje',[{msg: 'Producto no encontrado'}]);

                return response.redirect('/productos');
            }
            //Mostrar el Select de Categorias
            const categorias = await Categoria.findAll({
                raw: true,
                order: [['nombre', 'ASC']]
            });

            return response.render('productos/editar',{producto:producto, categorias: categorias});
        }catch (error){
            console.error('Error al cargar Productio', error);
            request.flash('varEstiloMensaje','danger');
            request.flash('varMensaje',[{masg: 'Error al cargar el Producto'}]);
            return response.redirect('/productos');
        }
    },
    //Procesar modificacion
    update: async (request, response) =>{
        const {id} = request.params;
        const {nombre, precio, stock, stock_minimo, id_categoria} = request.body;
        let imagen;
        if (request.file) {
            imagen = request.file.filename;
        }        
        try{
            const producto = await Producto.findByPk(id);
            if(!producto){
                request.flash('varEstiloMensaje', 'danger');
                request.flash('varMensaje', [{msg: 'Producto no encontrado'}]);
                return response.redirect('/productos');                
            }    
            //Validacion de stock_minimo y stock actual
            if(parseInt(stock_minimo) > parseInt(stock)){
                request.flash('varEstiloMensaje', 'danger');
                request.flash('varMensaje', [{msg: 'El stock minimo no puede ser mayor al stock actual'}]);

                return response.redirect(`/productos/editar/${id}`);
            }
            //Validacion de precio
            if(parseFloat(precio) <= 0){
                request.flash('varEstiloMensaje','danger');
                request.flash('varMensaje',[{msg: 'El precio debe ser mayor a cero'}]);

                return response.redirect(`/productos/editar/${id}`); 
            }
            //Actualiza el prodcuto
            const actualizar = {
                nombre: nombre,
                precio: parseFloat(precio),
                stock: parseInt(stock),
                stock_minimo: parseInt(stock_minimo),
                id_categoria: parseInt(id_categoria)
            };
            //Actualiza la imagen solo si sube una
            if(imagen){
                actualizar.imagen = imagen;
            }
            await producto.update(actualizar);
            request.flash('varEstiloMensaje', 'success');
            request.flash('varMensaje', [{msg: 'Producto actualizado correctamente'}]);
            return response.redirect('/productos');        
        }catch(error){
            console.error('Error al actualziar productos', error);
            request.flash('varEstiloMensaje', 'danger');
            request.flash('varMensaje', [{msg: 'Error al actualizar el producto'}]);
            return response.redirect(`/productos/editar/${id}`);        
        }
    },
    //Eliminar Producto
    delete: async (request, response) => {
        try {
            const { id } = request.params;
            
            // Verificar si el producto existe
            const producto = await Producto.findByPk(id);
            if (!producto) {
                request.flash('varEstiloMensaje', 'danger');
                request.flash('varMensaje', [{ msg: 'Producto no encontrado' }]);
                return response.redirect('/productos');
            }

            //Eliminar registros en carroItems
            await CarroItems.destroy({
                where: { id_producto: id }
            });

            //Eliminar el producto
            await Producto.destroy({
                where: { id_producto: id }
            });

            request.flash('varEstiloMensaje', 'success');
            request.flash('varMensaje', [{ msg: 'Producto eliminado correctamente' }]);
            return response.redirect('/productos');

        } catch (error) {
            console.error('Error al eliminar producto:', error);
            request.flash('varEstiloMensaje', 'danger');
            request.flash('varMensaje', [{ msg: 'Error al eliminar el producto' }]);
            return response.redirect('/productos');
        }
    }
};

module.exports = productoController;