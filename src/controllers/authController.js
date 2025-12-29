const { validationResult } = require("express-validator");
const bcrypt = require("bcryptjs");
const Usuario = require("../models/usuario");

const authController = {
    //mostrar formualrio de registro
    showRegister:(request, response) =>{
        return response.render('auth/registrar');
    },
    //mostrar formulario de login
    showLogin: (request, response) =>{
        return response.render('auth/login');
    }, 
    //agregar el proceso de registro
    processRegister: async (request, response) =>{
        const errores = validationResult(request);
        if (!errores.isEmpty()) { // Hay errores
            request.flash('varEstiloMensaje', 'danger');
            request.flash('varMensaje', errores.array());
            return response.redirect('/auth/registrar');
        }
        
        //No hay errores
        const { nombre, apellido, email, password } = request.body;
        
        try{
            //verificar si el usuario ya existe
            let usuario_existe = await Usuario.findOne({where: {email: email}, raw:true});

            if(usuario_existe){
                request.flash('varEstiloMensaje', 'danger');
                request.flash('varMensaje',[{msg:'Usuario ya registrado'}]);
                return response.redirect('/auth/registrar');
            }else{
                //Encriptar la contraseña
                const salt = await bcrypt.genSalt(10);
                const hashPass = await bcrypt.hash(password, salt);

                //Insertar el usuario en la base de datos
                let insertar = await Usuario.create({
                    'nombre': nombre,
                    'apellido': apellido,
                    'email': email,
                    'password': hashPass
                });
                
                if(insertar){
                    request.flash('varEstiloMensaje', 'success');
                    request.flash('varMensaje', [{msg:'Usuario registrado correctamente'}]);
                }else{
                    request.flash('varEstiloMensaje', 'danger');
                    request.flash('varMensaje', [{msg:'Error al registrar el usuario'}]);
                }
            }
            return response.redirect('/auth/login');

        }catch(error){
            console.error(error);
            request.flash('varEstiloMensaje', 'danger');
            request.flash('varMensaje', [{msg:'Error al registrar el usuario'}]);
            return response.redirect('/auth/registrar');
        }
    },
    processLogin: async (request, response, next) => {
        const {email, password} = request.body;
        try{
            let usuario = await Usuario.findOne({where: {email: email}, raw:true});
            
            if(!usuario){
                request.flash('varEstiloMensaje', 'danger');
                request.flash('varMensaje', [{msg:'El usuario no existe'}]);
                return response.redirect('/auth/login');
            }
            
            //Verificar la contraseña
            const passCorrecta = await bcrypt.compare(password, usuario.password);
            if(!passCorrecta){
                request.flash('varEstiloMensaje', 'danger');
                request.flash('varMensaje', [{msg:'Contraseña incorrecta'}]);
                return response.redirect('/auth/login');
            }
            request.session.user = {
                id: usuario.id,
                nombre: usuario.nombre,
                apellido: usuario.apellido,
                email: usuario.email
            };
                    
            request.flash('varEstiloMensaje', 'success');
            request.flash('varMensaje', [{msg:'Login correcto'}]);
            return response.redirect('/dashboard');

        } catch(error) {
            console.error(' Error en login:', error);
            request.flash('varEstiloMensaje', 'danger');
            request.flash('varMensaje', [{msg:'Error al iniciar sesión'}]);
            return response.redirect('/auth/login');
        }
    },
    //Cerrar sesion
    logout: (request, response) =>{
        if(request.session){
            request.flash('varEstiloMensaje', 'success');
            request.flash('varMensaje', [{msg:'Sesión cerrada correctamente'}]);

            request.session.destroy((error)=>{
                if(error){
                    console.log('Error al cerrar sesión', error);
                }
                return response.redirect('/');
            });
        }else{
            return response.redirect('/');
        }
    }

}
module.exports = authController;