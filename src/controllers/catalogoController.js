const {Producto, Categoria, Carro, CarroItems} = require('../models/asociaciones');
const {Op} = require('sequelize');

const catalogoController = {
    //mostrar el catalogo de productos
 mostrarCatalogo: async (request, response) => {
        try {
            const {categoria, buscar, pagina = 1} = request.query;
            const limite = 10;
            const offset = (pagina - 1) * limite;
            //Condiciones de busqueda
            let condiciones = {stock: {[Op.gt]:0}}; //Productos con stock mayor a 0

            if(buscar && buscar.trim() !== ''){
                condiciones.nombre = {[Op.like]: `%${buscar}%`};
            }

            if(categoria && categoria !== 'todas'){
                condiciones.id_categoria = categoria;
            }
            //Productos con paginacion
            const { count, rows:productos} = await Producto.findAndCountAll({
                where: condiciones,
                include: [
                    {
                        model: Categoria,
                        as: 'Categoria',
                        attributes: ['id','nombre']
                    }
                ],
                limit: limite,
                offset: offset,
                order: [['nombre','ASC']],
                raw: true,
                nest: true
            });
            //Obtener los datos del controlador 
            let carro = null;
            let cartItemsCount = 0;
            
            if (request.session.user) {
                carro = await Carro.findOne({
                    where: { 
                        id_usuario: request.session.user.id,
                        estado: 'activo'
                    },
                    include: [
                        {
                            model: CarroItems,
                            as: 'Items'
                        }
                    ]
                });

                // Calcular total de items
                if (carro && carro.Items) {
                    carro.Items.forEach(item => {
                        cartItemsCount += item.cantidad;
                    });
                }
            }

            //Obtener categorias para el filtro
            const categorias = await Categoria.findAll({
                raw: true, 
                order: [['nombre','ASC']]
            });

            const totalPaginas = Math.ceil(count / limite);
            
            return response.render('catalogo/catalogo', {
                productos: productos, 
                categorias: categorias, 
                paginaActual: parseInt(pagina),
                totalPaginas: totalPaginas,
                terminoBusqueda: buscar || '',
                categoriaSeleccionada: categoria || 'todas',
                cartItemsCount: cartItemsCount
            });
        } catch(error) {
            console.error('Error al mostrar el catalogo:', error);
            request.flash('varEstiloMensaje', 'danger');
            request.flash('varMensaje', [{msg:'Error al cargar el catalogo de productos'}]);
            return response.redirect('/dashboard');
        }
    },
    //Bucar Productos 
    buscarProductos: async (request, response) => {
        try {
            const{ query, categoria} = request.query;

            let condiciones = {stock :{[Op.gt]:0}};

            if(query){
                condiciones.nombre = {[Op.like]: `%${query}%`}; 
            }
            if(categoria && categoria !== 'todas'){
                condiciones.id_categoria = categoria;
            }
            const productos = await Producto.findAll({
                where: condiciones,
                include: [
                    {
                        model: Categoria,
                        as: 'Categoria',
                        attributes: ['id','nombre']
                    }
                ],
                limit: 20,
                order: [['nombre','ASC']]
            });

            return response.json({productos: productos});
        }catch(error){
            console.error('Error al buscar productos:', error);
            return response.status(500).json({succes: false, message: 'Error al buscar productos'});
        }
    },
    //Filtrar productos por categoria
    filtrarPorCategoria: async (request, response) => {
        try {
            const {id} = request.params;
            const {pagina} = request.query;
            const limite = 10;
            const offset = (pagina - 1) * limite;
            //Vericar si la categoria existe
            const categoria = await Categoria.findByPk(id);
            if(!categoria){
                request.flash('varEstiloMensaje', 'danger');
                request.flash('varMensaje', [{msg:'Categoria no encontrada'}]);
                return response.redirect('/catalogo');
            }
            const {count, rows: productos} = await Producto.findAndCountAll({
                where: {
                    id_categoria: id,
                    stock: {[Op.gt]:0}
                },
                include: [
                    {
                        model: Categoria,
                        as: 'Categoria',
                        attributes: ['id','nombre']
                    }
                ],
                limit: limite,
                offset: offset,
                order: [['nombre','ASC']]
            });
            const totalPaginas = Math.ceil(count / limite);
            return response.render('catalogo/filtrarCategoria', {
                productos: productos,
                categoria: categoria,
                paginaActual: parseInt(pagina),
                totalPaginas: totalPaginas});
        }catch(error){
            console.error('Error al filtrar productos:', error);
            request.flash('varEstiloMensaje', 'danger');
            request.flash('varMensaje', [{msg:'Error al filtrar productos'}]);
            return response.redirect('/catalogo');
        }
    },
    //Detalles de producto
    detalleProducto: async (request, response) => {
        try{
            const {id} = request.params;
            const producto = await Producto.findByPk(id, {
                include: [
                    {
                        model: Categoria,
                        as: 'Categoria',
                        attributes: ['id','nombre']
                    }
                ],
                raw: true,
                nest: true
            });
            
            if(!producto){
                request.flash('varEstiloMensaje', 'danger');
                request.flash('varMensaje', [{msg:'Producto no encontrado'}]);
                return response.redirect('/catalogo');
            }

            return response.render('catalogo/detalle', {producto: producto});
        }catch(error){
            console.error('Error al obtener detalles:', error);
            request.flash('varEstiloMensaje', 'danger');
            request.flash('varMensaje', [{msg:'Error al obtener detalles'}]);
            return response.redirect('/catalogo');
        }
    }

};
module.exports = catalogoController;