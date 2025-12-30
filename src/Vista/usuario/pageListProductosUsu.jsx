import React, { useEffect, useState } from "react";
// Añadimos ChevronLeft y ChevronRight para las flechas del slider
import { Smile, Meh, Frown, ChevronLeft, ChevronRight } from 'lucide-react';
import ProductoServicioUser from "../../Servicios/usuario/productos";
import './../../Styles/listProductos.css';
import { Link } from "react-router-dom";

const ListaActivoByUsuario = () => {
    const [activos, setActivos] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0); 
    const API_URL = "http://localhost:8080";

    const renderEstadoEmoji = (estado) => {
        const props = { size: 100, color: "#000", strokeWidth: 2};
        switch (estado) {
            case 'EXCELENTE': return <Smile {...props} fill="#FFD700" />;
            case 'REGULAR': return <Meh {...props} fill="#3b82f6" />;
            case 'CRITICO': return <Frown {...props} fill="#ff0000" />;
            default: return null;
        }
    };

    const nextSlide = () => {
        setCurrentIndex((prevIndex) => 
            prevIndex === activos.length - 1 ? 0 : prevIndex + 1
        );
    };

    const prevSlide = () => {
        setCurrentIndex((prevIndex) => 
            prevIndex === 0 ? activos.length - 1 : prevIndex - 1
        );
    };

    const handleCambioEstado = async (id, estadoSeleccionado) => {
        try {
            const response = await ProductoServicioUser.actualizarEstadoActivo(id, estadoSeleccionado);
            setActivos(prevActivos =>
                prevActivos.map(activo =>
                    activo.id === id ? { ...activo, estado: estadoSeleccionado } : activo
                )
            );
        } catch (error) {
            console.error("Error al cambiar estado:", error);
        }
    }

    useEffect(() => {
        ProductoServicioUser.allProductosByUsuario()
            .then(response => {
                const data = response.data;
                if (Array.isArray(data)) {
                    setActivos(data);
                } else {
                    setActivos([]);
                }
            })
            .catch(error => {
                console.error("Error al cargar activos:", error);
                setActivos([]);
            })
            .finally(() => {
                setIsLoading(false);
            });
    }, []);

    return (
        <div className="container-productos-user">
            <div className="container-activos">
                <h2>Lista de tus Activos</h2>
                
                {isLoading ? (
                    <div className="loading">Cargando tus activos...</div>
                ) : (
                    <div className="slider-container"> {/* Contenedor relativo para las flechas */}
                        
                        {activos.length > 0 ? (
                            <>
                                {/* BOTONES DE NAVEGACIÓN */}
                                <button className="nav-btn prev" onClick={prevSlide}>
                                    <ChevronLeft size={40} color="#fff" />
                                </button>

                                <div className="lista-activos">
                                    {/* Mapeamos pero aplicamos clase active solo al índice actual */}
                                    {activos.map((activo, index) => (
                                        <div 
                                            key={activo.id} 
                                            className={`item-activo ${index === currentIndex ? 'active' : 'inactive'}`}
                                        >
                                            <div className="col-activo-info">
                                                <div className="header-info">
                                                    <div className="col-emoji">
                                                        {renderEstadoEmoji(activo.estado)}
                                                    </div>
                                                    <div className="textos">
                                                        <h4>{activo.nombre}</h4>
                                                        <p className="modelo"><strong>Id:</strong> {activo.id}</p>
                                                        <p className="modelo"><strong>Modelo:</strong> {activo.cpu}</p>
                                                        <p className="cpu"><strong>Caracteristicas:</strong>{activo.cpu}</p>
                                                        <p className="desc"><strong>Descripcion:</strong>{activo.descripcion}</p>
                                                    </div>
                                                </div>

                                                <div className="selector-estado">
                                                    <p>Actualizar estado:</p>
                                                    <div className="estado-buttons">
                                                        <button
                                                            onClick={() => handleCambioEstado(activo.id, 'EXCELENTE')}
                                                            className={`btn-status excelente ${activo.estado === 'EXCELENTE' ? 'active' : ''}`}
                                                            title="Excelente"
                                                        />
                                                        <button
                                                            onClick={() => handleCambioEstado(activo.id, 'REGULAR')}
                                                            className={`btn-status regular ${activo.estado === 'REGULAR' ? 'active' : ''}`}
                                                            title="Regular"
                                                        />
                                                        <button
                                                            onClick={() => handleCambioEstado(activo.id, 'CRITICO')}
                                                            className={`btn-status critico ${activo.estado === 'CRITICO' ? 'active' : ''}`}
                                                            title="Crítico"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="col-accion">
                                                    <Link className="btn-edit">Editar</Link>
                                                    <Link className="btn-delete">Eliminar</Link>
                                                </div>
                                            </div>

                                            <div className="col-activo-img">
                                                <img src={`${API_URL}${activo.foto}`} alt={activo.nombre} />
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <button className="nav-btn next" onClick={nextSlide}>
                                    <ChevronRight size={40} color="#fff" />
                                </button>

                                {/* INDICADORES (DOTS) */}
                                <div className="dots-container">
                                    {activos.map((_, index) => (
                                        <div 
                                            key={index} 
                                            className={`dot ${index === currentIndex ? 'active' : ''}`}
                                            onClick={() => setCurrentIndex(index)}
                                        ></div>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <div className="no-data">No tienes activos registrados.</div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ListaActivoByUsuario;