const express = require('express');
const authController = require('../controllers/authController');
const { body } = require('express-validator');
const router = express.Router();
const { asegurarAutenticacion } = require('../middlewares/msgAuth');

// -----  RUTAS GET ----
//Redirige al formulario de registro
router.get('/registrar', authController.showRegister)
//Redirige al formulario de login
router.get('/login', authController.showLogin)
router.get('/logout', asegurarAutenticacion, authController.logout)
// ---- RUTAS POST ----
//Agregar el POST de registrar y loginb
router.post('/registrar',
    [
        body('nombre', 'El nombre es obligatorio').trim().notEmpty().escape(),
        body('apellido', 'El apellido es obligatorio').trim().notEmpty().escape(),
        body('email', 'El email es obligatorio').trim().isEmail().normalizeEmail(),
        body('password', 'Las contraseñas deben tener al menos 4 caracteres')
            .trim()
            .isLength({ min: 4 })
            .custom((value, { req }) => {
                if (value !== req.body.confirmPassword) {
                    throw new Error('Las contraseñas no coinciden');
                }
                return value;
            })
    ], 
    authController.processRegister
);
router.post('/login',
    [
        body('email', 'El email es obligatorio').trim().isEmail().normalizeEmail(),
        body('password', 'La contraseña es obligatoria').trim().notEmpty()
    ],
    authController.processLogin
);
router.post('/logout', asegurarAutenticacion, authController.logout);
module.exports = router;