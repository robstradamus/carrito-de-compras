# Carrito de Compras - Aplicacion Web

Aplicación web de carrito de compras desarrollada con Node.js, Express y MySQL. Permite a los usuarios explorar productos, agregarlos al carrito y gestionar sus compras.

---

## Características

* **Catálogo de productos** - Visualización de productos con imágenes y precios
*  **Carrito interactivo** - Agregar, modificar cantidades y eliminar productos
* **Gestión de stock** - Control de inventario
* **Historial de compras** - Registro de pedidos realizados
* **Categorías** - Organización de productos por categorías
* **Autenticación** - Sistema de login y registro de usuarios
---

## Tecnologías

### **Backend**
- Node.js  
- Express.js  

### **Base de Datos**
- MySQL con Sequelize ORM

### **Frontend**
- Bootstrap 5 
- Handlebars

### **Autenticación**
- Express Session
- BCrypt

### **Archivos**
- Multer para subida de imagenes
---

## Estructura del proyecto

```bash
AplicacionWeb/
├── public/ # Archivos estaticos, scripts y capturas de pantalla
├── src/
│   ├── controllers/ # Controladores de la aplicación
│   ├── models/ # Modelos de Sequelize
│   ├── views/  # Vistas
│   ├── routes/ # Rutas de la aplicación
├── index.js # Inicializa la aplicacion
```
---

## Funcionalidades

### Autenticación
- Registro y login de usuarios  
- Encriptación segura de contraseñas  
- Control de sesión para usuarios autenticados  

### Categorías
- Crear, listar, editar y eliminar categorías  

### Productos
- CRUD completo de productos  
- Subida de imágenes  
- Control de stock disponible  

### Carrito de compras
- Agregar productos al carrito  
- Actualizar cantidades  
- Validación de stock antes de confirmar pedido  

### Historial de pedidos
- Visualización de compras anteriores  
- Detalle de cada pedido  

---

## Capturas del Sistema

### Pagina de Inicio
![Pagina principal](/public/screenshots/01_inicio.png)

---
### Registro de Usuario
![Registro de Usuario](/public/screenshots/02_registrar.png)

---
### Dashboard Principal
![Dashboard del Sistema](/public/screenshots/02_dashboard.png)

---
### Carrito de Compras
![Carrito](/public/screenshots/07_carrito.png)

---
### Historial de Compras
![Historial de Compras](/public/screenshots/08_historial.png)

---

**Notas:** Este sistema fue desarrollado como trabajo final de la materia *Programación IV*, demostrando la aplicación práctica de los conocimientos adquiridos en:
* Arquitectura MVC (Modelo-Vista-Controlador)
* Bases de datos relacionales con MySQL
* Autenticación y manejo de sesiones
* CRUD completo (Crear, Leer, Actualizar, Eliminar)
* Integración frontend-backend con Node.js y Express