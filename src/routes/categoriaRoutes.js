const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const categoriaController = require('../controllers/categoriaController');
const { asegurarAutenticacion } = require('../middlewares/msgAuth');

//Mostrar Formulario de Crear Categoría
router.get('/registrar', asegurarAutenticacion,categoriaController.createForm);
//Procesar el formulario de Crear Categoría
router.post('/registrar', asegurarAutenticacion,
    [body('nombre').trim().notEmpty().escape()],
    categoriaController.create);
//Listar categorías
router.get('/', asegurarAutenticacion, categoriaController.list);
//Modificar Categoria
router.get('/editar/:id', asegurarAutenticacion, categoriaController.editForm);
router.post('/editar/:id',  asegurarAutenticacion, categoriaController.update);
//Eliminar Categoria
router.get('/eliminar/:id',  asegurarAutenticacion, categoriaController.delete);

module.exports = router;