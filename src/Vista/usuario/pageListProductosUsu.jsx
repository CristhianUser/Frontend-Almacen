import React, { useEffect, useState, useCallback } from "react";
import { Smile, Meh, Frown, ChevronLeft, ChevronRight, Archive, Pencil } from 'lucide-react';
import ProductoServicioUser from "../../Servicios/usuario/productos";
import './../../Styles/listProductos.css';
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const Myswal = new withReactContent(Swal);

const ListaActivoByUsuario = () => {
    const [activos, setActivos] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const API_URL = "http://localhost:8080";

    const activosOperativos = activos.filter(p => p.activo === true);

    const renderEstadoEmoji = (estado) => {
        const props = { size: 80, strokeWidth: 1.5 };
        switch (estado) {
            case 'EXCELENTE': return <Smile {...props} color="#FFD700" />;
            case 'REGULAR': return <Meh {...props} color="#3b82f6" />;
            case 'CRITICO': return <Frown {...props} color="#ff4d4d" />;
            default: return <Meh {...props} color="#ccc" />;
        }
    };

    const cargarDatos = useCallback((esPrimeraVez = false) => {
        if (esPrimeraVez) setIsLoading(true);
        ProductoServicioUser.allProductosByUsuario()
            .then(response => {
                const data = response.data;
                const nuevaLista = Array.isArray(data) ? data : (data?.content || []);
                setActivos(nuevaLista);
            })
            .catch(error => console.error("Error:", error))
            .finally(() => { if (esPrimeraVez) setIsLoading(false); });
    }, []);

    useEffect(() => {
        cargarDatos(true);
        const interval = setInterval(() => cargarDatos(false), 10000); // Aumentado a 10s para no interrumpir lectura
        return () => clearInterval(interval);
    }, [cargarDatos]);

    // Lógica Circular Infinita
    const nextSlide = () => {
        setCurrentIndex((prev) => (prev + 1) % activosOperativos.length);
    };

    const prevSlide = () => {
        setCurrentIndex((prev) => (prev - 1 + activosOperativos.length) % activosOperativos.length);
    };

    const handleCambioEstado = async (id, estadoSeleccionado) => {
        try {
            await ProductoServicioUser.actualizarEstadoActivo(id, estadoSeleccionado);
            setActivos(prev => prev.map(a => a.id === id ? { ...a, estado: estadoSeleccionado } : a));
        } catch (error) { console.error(error); }
    };

    const archivarActivo = (producto) => {
        Myswal.fire({
            title: '¿Archivar activo?',
            text: `Se ocultará de tu lista principal: ${producto.nombre}`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#ff4d4d',
            confirmButtonText: 'Sí, archivar',
            cancelButtonText: 'Cancelar'
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await ProductoServicioUser.archivarActivo(producto.id);
                    setActivos(prev => prev.map(a => a.id === producto.id ? {...a, activo: false} : a));
                    if (currentIndex >= activosOperativos.length - 1) setCurrentIndex(0);
                    Myswal.fire({ icon: 'success', title: 'Archivado correctamente', timer: 1500, showConfirmButton: false });
                } catch (error) {
                    Myswal.fire({ icon: 'error', title: 'Error al procesar' });
                }
            }
        });
    };

    return (
        <div className="main-wrapper-user">
            <header className="header-section">
                <h2>Mis Activos TI <span>({activosOperativos.length})</span></h2>
            </header>

            {isLoading ? (
                <div className="loading-state">
                    <div className="spinner"></div>
                    <p>Sincronizando activos...</p>
                </div>
            ) : (
                <div className="carousel-master">
                    {activosOperativos.length > 0 ? (
                        <>
                            <button className="nav-arrow left" onClick={prevSlide}><ChevronLeft size={30} /></button>
                            
                            <div className="viewport-slider">
                                <div 
                                    className="slider-track" 
                                    style={{ transform: `translateX(-${currentIndex * 100}%)` }}
                                >
                                    {activosOperativos.map((activo) => (
                                        <div key={activo.id} className="slide-card">
                                            <div className="card-content">
                                                <div className="info-side">
                                                    <div className="badge-id"># {activo.id}</div>
                                                    <div className="emoji-display">
                                                        {renderEstadoEmoji(activo.estado)}
                                                        <span className={`status-label ${activo.estado.toLowerCase()}`}>
                                                            {activo.estado}
                                                        </span>
                                                    </div>
                                                    
                                                    <div className="details">
                                                        <h3>{activo.nombre}</h3>
                                                        <p className="model-tag">{activo.cpu}</p>
                                                        <p className="desc-text">{activo.descripcion}</p>
                                                    </div>

                                                    <div className="action-row">
                                                        <div className="status-picker">
                                                            {['EXCELENTE', 'REGULAR', 'CRITICO'].map((est) => (
                                                                <button
                                                                    key={est}
                                                                    onClick={() => handleCambioEstado(activo.id, est)}
                                                                    className={`dot-btn ${est.toLowerCase()} ${activo.estado === est ? 'active' : ''}`}
                                                                    title={est}
                                                                />
                                                            ))}
                                                        </div>
                                                        <div className="ops-btns">
                                                            <Link to={`/editar-activo/${activo.id}`} className="mini-btn edit"><Pencil size={18} /></Link>
                                                            <button onClick={() => archivarActivo(activo)} className="mini-btn archive"><Archive size={18} /></button>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="image-side">
                                                    <div className="img-container">
                                                        <img src={activo.foto ? `${API_URL}${activo.foto}` : "/img/placeholder.png"} alt={activo.nombre} />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <button className="nav-arrow right" onClick={nextSlide}><ChevronRight size={30} /></button>
                            
                            {/* Indicadores de puntos (Dots) */}
                            <div className="dots-navigation">
                                {activosOperativos.map((_, i) => (
                                    <span 
                                        key={i} 
                                        className={`dot ${i === currentIndex ? 'active' : ''}`}
                                        onClick={() => setCurrentIndex(i)}
                                    />
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="empty-state">No tienes activos registrados o están archivados.</div>
                    )}
                </div>
            )}
        </div>
    );
};

export default ListaActivoByUsuario;