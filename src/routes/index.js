const express = require('express');
const router = express.Router();
const { asegurarAutenticacion } = require('../middlewares/msgAuth');

//Ruta Principal
router.get('/', (request, response) =>{
    if(request.session.user){
        return response.redirect('/dashboard');
    }else{
        return response.render('home');
    }
});
//Ruta de dashboard
router.get('/dashboard', asegurarAutenticacion, (request, response)=>{
    return response.render('dashboard');
});

module.exports = router;