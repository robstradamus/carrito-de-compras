//Configuraciones e importaciones de rutas
const express = require('express');
const session = require('express-session');
const flash = require('connect-flash');
const path = require('path');
const passport = require('passport');
require('dotenv').config();
const app = express();
const { engine } = require('express-handlebars');

//Importar rutas de la aplicacion
const indexRoutes = require('./routes/index'); 
const authRoutes = require('./routes/authRoutes');
const categoriaRoutes = require('./routes/categoriaRoutes');
const productoRoutes = require('./routes/productoRoutes');
const catalogoRoutes = require('./routes/catalogoRouter');
const carroRoutes = require('./routes/carroRoutes');
//MIDDLEWARES Y CONFIGURACIONES
// Configuración de sesiones
app.use(session({
    secret: process.env.COD_ENCRYPT,
    resave: false,
    saveUninitialized: false,
    name: 'secret-name',
    cookie: {
        expires: 600000 // 10 minutos
    }
}));

// Configuración de Passport
app.use(passport.initialize());
app.use(passport.session());
app.use(flash());
//AGREGAR CONFIGURACIONES FALTANTES:
app.use((request, response, next) =>{
    response.locals.varEstiloMensaje = request.flash('varEstiloMensaje');
    response.locals.varMensaje = request.flash('varMensaje');
    response.locals.user = request.session.user || null;
    next();
});
// Parsear JSON y form data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos estáticos
app.use(express.static(path.join(__dirname, '../public')));

// Configuración de Handlebars 
app.engine('hbs', engine({
    extname: '.hbs',
    defaultLayout: 'main',
    layoutsDir: __dirname + '/views/layouts/',
    partialsDir: __dirname + '/views/partials/',
    runtimeOptions: {
        allowProtoPropertiesByDefault: true,  
        allowProtoMethodsByDefault: true
    },
    helpers:{
    eq:function(a,b){
      return a==b;},
    lt:function(a,b){
        return a<b;},
    gt:function(a,b){
        return a>b;},
    multiply: function(a, b) {
        return (a * b).toFixed(2);},
    calcularSubtotal: function(cantidad, precio) {
        return (cantidad * precio).toFixed(2);},
    formatDate: function(date) {
        if (!date) return '';
        try {
            const fecha = new Date(date);
            return fecha.toLocaleDateString('es-ES');
        } catch (error) {
            return date;
        }
    }
}}));

app.set('view engine', 'hbs');
app.set('views', __dirname + '/views');
app.use(express.urlencoded({extended:true}));
// Ruta inicial
app.use(require('./routes/index'));
//------AGREGAR RUTAS IMPORTADAS AQUÍ ------
app.use('/',indexRoutes);
app.use('/auth',authRoutes);
app.use('/categorias', categoriaRoutes);
app.use('/productos', productoRoutes)
app.use('/', catalogoRoutes);
app.use('/', carroRoutes);

// Exportar la app configurada
module.exports = app;