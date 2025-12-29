const express = require('express');
const router = express.Router();
const carroController = require('../controllers/carroController.js');
const { asegurarAutenticacion } = require('../middlewares/msgAuth');

//Ruta para ver el carro de compras
router.get('/carro', asegurarAutenticacion, carroController.createForm);
router.get('/carro/historial', asegurarAutenticacion, carroController.historialCarros);

router.post('/carro/agregar', asegurarAutenticacion, carroController.agregarProducto);
router.post('/carro/actualizar/:id_item', asegurarAutenticacion, carroController.actualizarCantidad);
router.post('/carro/eliminar/:id_item', asegurarAutenticacion, carroController.eliminarProducto);
router.post('/carro/confirmar', asegurarAutenticacion, carroController.confirmarCarro);

module.exports = router;