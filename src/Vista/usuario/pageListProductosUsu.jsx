import React, { useEffect, useState } from "react";
import { Smile, Meh, Frown, Search } from 'lucide-react';
import ProductoServicioUser from "../../Servicios/usuario/productos";
import { Link } from "react-router-dom";

const ListaActivoByUsuario = () => {
    const [activos, setActivos] = useState([]);
    const [isLoading, setIsLoading] = useState(true); // Estado de carga para mejor UX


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

    useEffect(() => {

        // Llamada al servicio
        ProductoServicioUser.allProductosByUsuario()
            .then(response => {
                const data = response.data;
                // Verificamos si es array antes de setearlo
                if (Array.isArray(data)) {
                    setActivos(data);
                } else {
                    console.error("La respuesta no es un array:", data);
                    setActivos([]);
                }
            })
            .catch(error => {
                console.error("Error al cargar activos:", error);
                setActivos([]);
            })
            .finally(() => {
                setIsLoading(false); // Finaliza la carga sea éxito o error
            });
    }, []); // Array vacío para que solo se ejecute al montar el componente

    return (
        <div className="container-productos-user container">
            <div className="titulo-content">
                <h1>Lista de Activos Registrados</h1>
            </div>

            {isLoading ? (
                <p>Cargando tus activos...</p>
            ) : (
                <div>
                    {activos.length > 0 ? (
                        <table className="container-activos-user">
                            <thead>
                                <tr>
                                    <th>Estado</th>
                                    <th>Id</th>
                                    <th>Activo</th>
                                    <th>Modelo (CPU/Laptop/Teclado)</th>
                                    <th>Descripción</th>
                                    <th>Accion</th>
                                </tr>
                            </thead>
                            <tbody>
                                {activos.map((activo) => (
                                    <tr key={activo.id}>
                                        <td>{renderEstadoEmoji(activo.estado)}</td>
                                        <td>{activo.id}</td>
                                        <td>{activo.nombre}</td>
                                        <td>{activo.cpu}</td>
                                        <td>{activo.descripcion}</td>
                                        <td>
                                            <Link className="edit-btn">Editar</Link> <Link className="delete-btn">Eliminar</Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p>No tienes activos registrados a tu nombre.</p>
                    )}
                </div>
            )}
        </div>
    );
};

export default ListaActivoByUsuario;