const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { asegurarAutenticacion } = require('../middlewares/msgAuth');
const upload = require('../middlewares/multer');
const productoController = require('../controllers/productoController');

//Registrar Producto
router.get('/registrar', asegurarAutenticacion, productoController.createForm);
router.post('/registrar', asegurarAutenticacion, upload.single('imagen'),
    [
        body('nombre', 'El nombre es obligatorio').trim().notEmpty().escape(),
        body('precio', 'El precio debe ser mayor a 0').isFloat({ min: 0.01 }),
        body('stock', 'El stock no puede ser negativo').isInt({ min: 0 }),
        body('stock_minimo', 'El stock mínimo no puede ser negativo').isInt({ min: 0 }),
        body('id_categoria', 'Debe seleccionar una categoría').isInt({ min: 1 })
    ],
    productoController.create
);
//Listar producto
router.get('/', asegurarAutenticacion, productoController.list);
//Editar product
router.get('/editar/:id', asegurarAutenticacion, productoController.editForm);
router.post('/editar/:id', asegurarAutenticacion, upload.single('imagen'),
    [
        body('nombre', 'El nombre es obligatorio').trim().notEmpty().escape(),
        body('precio', 'El precio debe ser mayor a 0').isFloat({ min: 0.01 }),
        body('stock', 'El stock no puede ser negativo').isInt({ min: 0 }),
        body('stock_minimo', 'El stock mínimo no puede ser negativo').isInt({ min: 0 }),
        body('id_categoria', 'Debe seleccionar una categoría').isInt({ min: 1 })
    ],
    productoController.update
);
//Eliminar producto
router.get('/eliminar/:id', asegurarAutenticacion, productoController.delete);
module.exports = router;
