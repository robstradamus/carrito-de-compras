const express = require('express');
const router = express.Router();
const catalogoController = require('../controllers/catalogoController');
const {asegurarAutenticacion} = require('../middlewares/msgAuth');

router.get('/catalogo', asegurarAutenticacion, catalogoController.mostrarCatalogo);
router.get('/catalogo/buscar', asegurarAutenticacion, catalogoController.buscarProductos);
router.get('/catalogo/categoria/:id', asegurarAutenticacion, catalogoController.filtrarPorCategoria);
router.get('/catalogo/producto/:id', asegurarAutenticacion, catalogoController.detalleProducto);

module.exports = router;