import React, { useEffect, useState, useCallback } from "react";
import { Smile, Meh, Frown, ChevronLeft, ChevronRight } from 'lucide-react';
import ProductoServicioUser from "../../Servicios/usuario/productos";
import './../../Styles/listProductos.css';
import { Link } from "react-router-dom";

const ListaActivoByUsuario = () => {
    // ESTADOS
    const [activos, setActivos] = useState([]);
    const [isLoading, setIsLoading] = useState(true); // Solo para la primera carga
    const [currentIndex, setCurrentIndex] = useState(0);
    const API_URL = "http://localhost:8080";

    // 1. FUNCIÓN DE RENDERIZADO DE EMOJIS
    const renderEstadoEmoji = (estado) => {
        const props = { size: 100, color: "#000", strokeWidth: 2 };
        switch (estado) {
            case 'EXCELENTE': return <Smile {...props} fill="#FFD700" />;
            case 'REGULAR': return <Meh {...props} fill="#3b82f6" />;
            case 'CRITICO': return <Frown {...props} fill="#ff0000" />;
            default: return <Meh {...props} fill="#ccc" />;
        }
    };

    // 2. CARGA DE DATOS (Sincronización Silenciosa)
    // Usamos esPrimeraVez para controlar cuándo mostrar el spinner/mensaje de carga
    const cargarDatos = useCallback((esPrimeraVez = false) => {
        if (esPrimeraVez) setIsLoading(true);

        ProductoServicioUser.allProductosByUsuario()
            .then(response => {
                const data = response.data;
                const nuevaLista = Array.isArray(data) ? data : (data?.content || []);
                
                // Actualizamos la lista. React es inteligente: si los datos son iguales, 
                // no hará cambios visuales bruscos.
                setActivos(nuevaLista);
            })
            .catch(error => {
                console.error("Error al sincronizar activos:", error);
            })
            .finally(() => {
                if (esPrimeraVez) setIsLoading(false);
            });
    }, []);

    // 3. EFECTO DE AUTO-REFRESCO (Polling)
    useEffect(() => {
        // Primera carga con pantalla de "Cargando..."
        cargarDatos(true);

        // Refrescos cada 5 segundos (Sin pantalla de carga)
        const interval = setInterval(() => {
            cargarDatos(false);
        }, 5000);

        return () => clearInterval(interval);
    }, [cargarDatos]);

    // 4. LÓGICA DEL CARRUSEL (Circular)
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

    // 5. CAMBIO DE ESTADO (Emoji)
    const handleCambioEstado = async (id, estadoSeleccionado) => {
        try {
            await ProductoServicioUser.actualizarEstadoActivo(id, estadoSeleccionado);
            // Actualización optimista: cambiamos el estado local de inmediato para feedback instantáneo
            setActivos(prevActivos =>
                prevActivos.map(activo =>
                    activo.id === id ? { ...activo, estado: estadoSeleccionado } : activo
                )
            );
        } catch (error) {
            console.error("Error al cambiar estado:", error);
        }
    };

    return (
        <div className="container-productos-user">
            <div className="container-activos">
                <h2>Lista de tus Activos</h2>

                {/* Si es la primera vez, mostramos carga. Luego, el carrusel se mantiene siempre */}
                {isLoading ? (
                    <div className="loading">Cargando tus activos...</div>
                ) : (
                    <div className="slider-container">
                        {activos.length > 0 ? (
                            <>
                                {/* BOTÓN ANTERIOR */}
                                <button className="nav-btn prev" onClick={prevSlide}>
                                    <ChevronLeft size={40} />
                                </button>

                                <div className="lista-activos">
                                    {activos.map((activo, index) => (
                                        <div
                                            key={activo.id} // Clave única real para que React no reinicie el div
                                            className={`item-activo ${index === currentIndex ? 'active' : 'inactive'}`}
                                        >
                                            <div className="col-activo-info">
                                                <div className="header-info">
                                                    <div className="col-emoji">
                                                        {renderEstadoEmoji(activo.estado)}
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

                                                    <div className="textos">
                                                        <h4>{activo.nombre}</h4>
                                                        <p className="estado">
                                                            <strong>Estado:</strong> {activo.activo ? "OPERATIVO" : "DE BAJA"}
                                                        </p>
                                                        <p className="modelo"><strong>Id:</strong> {activo.id}</p>
                                                        <p className="modelo"><strong>Modelo:</strong> {activo.cpu}</p>
                                                        <p className="cpu"><strong>Características:</strong> {activo.cpu}</p>
                                                        <p className="desc"><strong>Descripción:</strong> {activo.descripcion}</p>
                                                    </div>
                                                </div>

                                                <div className="col-accion">
                                                    <Link className="btn-edit" to={`/editar/${activo.id}`}>Editar</Link>
                                                    <Link className="btn-delete">Archivar</Link>
                                                </div>
                                            </div>

                                            <div className="col-activo-img">
                                                <img src={`${API_URL}${activo.foto}`} alt={activo.nombre} />
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* BOTÓN SIGUIENTE */}
                                <button className="nav-btn next" onClick={nextSlide}>
                                    <ChevronRight size={40} />
                                </button>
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