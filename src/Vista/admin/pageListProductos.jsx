import React, { useEffect, useState } from "react";
import { Smile, Meh, Frown } from 'lucide-react';
import { Link } from "react-router-dom";
import productoServicio from "../../Servicios/admin/productos";


const ProductoList = () => {
    const [productos, setProductos] = useState([]);
    const API_URL = "http://localhost:8080";

    useEffect(() => {
        productoServicio.allProductos()
            .then(response => {
                const data = response.data;
                if (Array.isArray(data)) {
                    setProductos(data);
                } else if (data && Array.isArray(data.content)) {
                    setProductos(data.content)
                } else {
                    console.error("Los datos recibidos no son un array:", data);
                    setProductos([]);
                }
            })
            .catch(error => {
                console.error("Error al cargar productos:", error);
                setProductos([]);
            })
    }, []);

    const renderEstadoEmoji = (estado) => {
        switch (estado) {
            case 'EXCELENTE':
                return <Smile
                    size={42}
                    color="#000"  /* Contorno ocre */
                    fill="#FFD700"   /* Relleno Amarillo oro */
                    strokeWidth={2.5}
                />;
            case 'REGULAR':
                return <Meh
                    size={42}
                    color="#000"  /* Contorno verde oscuro */
                    fill="#3b82f6"   /* Relleno Verde brillante */
                    strokeWidth={2.5}
                />;
            case 'CRITICO':
                return <Frown
                    size={42}
                    color="#000"  /* Contorno azul oscuro */
                    fill="#ff0000"   /* Relleno Azul */
                    strokeWidth={2.5}
                />;
            default:
                return null;
        }
    };

    return (
        <div className="container-productos container">

            <div className="titulo-content">
                <h1 className="titulo">Lista de Activos</h1>
                <Link className="add-btn" to="/crearProducto">Agregar</Link>
            </div>

            {/* 💡 CORRECCIÓN 3: Estás mapeando categorías, pero el contenedor es una <table>.
                   Lo más común es que mapees filas (<tr>) o, si no usas <table>, solo divs.
                   Usaremos una tabla estándar para el ejemplo. */}

            <table className="lista-productos lista">
                <thead>
                    <tr>
                        <th>Estado</th>
                        <th>ID</th>
                        <th>Usuario</th>
                        <th>Dispositivo</th>
                        <th>Modelo</th>
                        <th>Descripcion</th>
                        <th>Foto</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {
                        Array.isArray(productos) && productos.length > 0 ? (
                            productos.map(producto => (
                                <tr key={producto.id}>
                                    <td>
                                        {renderEstadoEmoji(producto.estado)}
                                    </td>                                    
                                    <td>{producto.id}</td>
                                    <td>{producto.usuario}</td>
                                    <td>{producto.nombre}</td>
                                    <td>{producto.cpu}</td>
                                    <td>{producto.descripcion}</td>
                                    <td>
                                        <img src={`${API_URL}${producto.foto}`}
                                            style={{ width: '100px', height: '50px', objectFit: 'cover', borderRadius: "10px" }}
                                            alt="" />
                                    </td>
                                    <td>
                                        <Link className="edit-btn" to={`/productos/editar/${producto.id}`}>Editar</Link> <Link className="delete-btn">Eliminar</Link>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="3" style={{ textAlign: 'center' }}>No hay datos disponibles</td>
                            </tr>
                        )
                    }
                </tbody>
            </table>
        </div>
    );

}

export default ProductoList;