const {Categoria, Producto} = require('../models/asociaciones');
const { Op } = require("sequelize");

const categoriaController = {
    //Formulario de Categoria
    createForm: (request, response) =>{
        return response.render('categorias/registrar');
    },
    //Procesar el formulario
    create: async (request, response) =>{
        const {nombre} = request.body;
        try {
            //Verificar si la categoría ya existe
            const categoria_existe = await Categoria.findOne({where: {nombre: nombre}, raw:true});

            if(categoria_existe){
                request.flash('varEstiloMensaje', 'danger');
                request.flash('varMensaje', [{msg:'La categoría ya existe'}]);
                return response.redirect('/categorias/registrar');
            }
            //Si no existe la categoría, crear una
            await Categoria.create({'nombre': nombre});
            request.flash('varEstiloMensaje', 'success');
            request.flash('varMensaje', [{msg:'Categoría creada correctamente'}]);
        }catch (error) {
            console.error('Error al crear la categoría:', error);

        }
        return response.redirect('/categorias/registrar');
    },
    //Listar categorías
    list: async (request, response) =>{
        try {
            const { pagina = 1, buscar = '' } = request.query;
            const limite = 10; 
            const offset = (pagina - 1) * limite;
            let condicion= {};
            if (buscar && buscar.trim() !== '') {
                condicion.nombre = {
                    [Op.like]: `%${buscar}%`
                };
            }
            const { count, rows: listadoCategorias } = await Categoria.findAndCountAll({
                where: condicion,
                raw: true,
                order: [['nombre', 'ASC']],
                limit: limite,
                offset: offset
            });

            const totalPaginas = Math.ceil(count / limite);

            return response.render('categorias/listar', {
                categorias: listadoCategorias,
                paginaActual: parseInt(pagina),
                totalPaginas: totalPaginas,
                terminoBusqueda: buscar,
                totalCategorias: count
            });
        }catch (error) {
            console.error('Error al listar las categorias:', error);
            request.flash('varEstiloMensaje', 'danger');
            request.flash('varMensaje', [{msg:'Error al listar las categorias'}]);
            return response.redirect('/dashboard');
        }
    },
    //Modificar Categoria
    editForm: async (request, response) =>{
        try{
            const {id} = request.params;
            const categoria = await Categoria.findByPk(id,{raw:true});
            if(!categoria){
                request.flash('varEstiloMensaje', 'danger');
                request.flash('varMensaje', [{msg:'Categoria no encontrada'}]);
                return response.redirect('/categorias');
            }

            return response.render('categorias/editar', {categoria: categoria});

        }catch(error){
            console.error('Error al cargar categoria', error);
            request.flash('varEstiloMensaje','danger');
            request.flash('varMensaje', [{msg: 'Error al cargar categoria'}]);
            return response.redirect('/categorias');
        }
    },
    //Procesar modificacion
    update: async (request, response) =>{
        const {id} = request.params;
        const {nombre} = request.body;
        try{
            const categoria = await Categoria.findByPk(id);
            if(!categoria){
                request.flash('varEstiloMensaje','danger');
                request.flash('varMensaje', [{msg: 'Categoria no encontrada'}]);
                return response.redirect('/categorias');
            }
            //Verifica si ya existe categoria con el mismo nombre
            const categoria_existe = await Categoria.findOne({
                where:{
                    nombre: nombre,
                    id: { [Op.ne]: id } // Excluye la categoria actual
                }
            });

            if(categoria_existe){
                request.flash('varEstiloMensaje','danger');
                request.flash('varMensaje',[{msg: 'Ya existe categoria con este nombre'}]);
                return response.redirect(`/categorias/editar/${id}`);
            }
            //Actualiza la categoria
            await categoria.update({nombre});
            request.flash('varEstiloMensaje','success');
            request.flash('varMensaje',[{msg: 'Categoria actualizada correctamente'}]);
            return response.redirect('/categorias');
        }catch(error){
            console.error('Error al actualizar categoria', error);
            request.flash('varEstiloMensaje', 'danger');
            request.flash('varMensaje',[{msg: 'Error al actualizar categoria'}]);
            return response.redirect(`/categorias/editar/${id}`);
        }
    },
    //Eliminar Categoria
    delete: async (request, response) =>{
        try{
            const {id} = request.params;
            const categoria = await Categoria.findByPk(id);

            if(!categoria){
                request.flash('varEstiloMensaje', 'danger');
                request.flash('varMensaje',[{msg: 'Categoria no encontrada'}]);
                return response.redirect('/categorias');
            }
            //Eliminar Cateogria
            await categoria.destroy({
                where: {id: id},
                include:[{
                    model: Producto,
                    as: 'Productos'
                }],
                raw: true,
                nest: true
            });

            request.flash('varEstiloMensaje','succes');
            request.flash('varMensaje',[{msg: 'Categoria eliminada correctamente'}]);
            return response.redirect('/categorias');            
        }catch(error){
            console.error('Error al eliminar categoria', error);
            request.flash('varEstiloMensaje', 'danger');
            request.flash('varMensaje',[{msg: 'Error al eliminar categoria'}]);
            return response.redirect('/categorias');           
        }
    }
};

module.exports = categoriaController;