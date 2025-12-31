import React, { useEffect, useState } from "react";
import { Smile, Meh, Frown, Search } from 'lucide-react'; 
import { Link } from "react-router-dom";
import productoServicio from "../../Servicios/admin/productos";

const ProductoList = () => {
    const [productos, setProductos] = useState([]);
    const [busqueda, setBusqueda] = useState(""); 
    const API_URL = "http://localhost:8080";

    const cargarProductos = (termino = "") => {
        productoServicio.allProductos(termino)
            .then(response => {
                const data = response.data;
                // Simplificamos la validación de la data
                const lista = Array.isArray(data) ? data : (data?.content || []);
                setProductos(lista);
            })
            .catch(error => {
                console.error("Error al cargar productos:", error);
                setProductos([]);
            }); 
    };

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            cargarProductos(busqueda);
        }, 400); // Espera 400ms después de que el usuario deja de escribir

        return () => clearTimeout(delayDebounceFn);
    }, [busqueda]);

    useEffect(() => {
        if (busqueda !== "") return;
        const interval = setInterval(() => {
            cargarProductos();
        }, 6000);
        return () => clearInterval(interval);
    }, [busqueda]);

    const renderEstadoEmoji = (estado) => {
        const props = { size: 42, color: "#000", strokeWidth: 2.5 };
        switch (estado) {
            case 'EXCELENTE':
                return <Smile {...props} fill="#FFD700" />;
            case 'REGULAR':
                return <Meh {...props} fill="#3b82f6" />;
            case 'CRITICO':
                return <Frown {...props} fill="#ff0000" />;
            default:
                return null;
        }
    };

    return (
        <div className="container-productos container">
            <div className="titulo-content">
                <h1 className="titulo">Lista de Activos</h1>
                <Link className="add-btn" to="/admin/Crear-Activo">Agregar</Link>
            </div>

            <div className="search-container" style={{ margin: "20px 0", position: "relative" }}>
                <Search 
                    style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: "#888" }} 
                    size={20} 
                />
                <input
                    type="text"
                    placeholder="Buscar por dispositivo, usuario o apellido..."
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    className="search-input"
                    style={{
                        padding: "10px 10px 10px 40px",
                        width: "100%",
                        borderRadius: "8px",
                        border: "1px solid #ddd",
                        fontSize: "16px"
                    }}
                />
            </div> 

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
                    {productos.length > 0 ? (
                        productos.map(producto => (
                            <tr key={producto.id}>
                                <td>{renderEstadoEmoji(producto.estado)}</td>                                    
                                <td>{producto.id}</td>
                                <td>{producto.usuario}</td>
                                <td>{producto.nombre}</td>
                                <td>{producto.cpu}</td>
                                <td style={{ maxWidth: "200px" }}>{producto.descripcion}</td>
                                <td>
                                    <img 
                                        src={`${API_URL}${producto.foto}`}
                                        style={{ width: '100px', height: '50px', objectFit: 'cover', borderRadius: "10px" }}
                                        alt={producto.nombre} 
                                    />
                                </td>
                                <td>
                                    <Link className="edit-btn" to={`/admin/activo/editar/${producto.id}`}>Editar</Link>
                                    <Link className="delete-btn">Eliminar</Link>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="8" style={{ textAlign: 'center', padding: "20px" }}>
                                {busqueda ? `No se encontraron resultados para "${busqueda}"` : "Cargando activos..."}
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default ProductoList;