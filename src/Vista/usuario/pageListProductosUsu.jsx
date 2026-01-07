import React, { useEffect, useState, useCallback } from "react"; // Quitamos 'use'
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

    // 1. FILTRADO: Definimos los operativos primero
    // Es mejor filtrar aquí para que el carrusel se base en esta lista
    const activosOperativos = activos.filter(p => p.activo === true);

    const renderEstadoEmoji = (estado) => {
        const props = { size: 100, color: "#000", strokeWidth: 2 };
        switch (estado) {
            case 'EXCELENTE': return <Smile {...props} fill="#FFD700" />;
            case 'REGULAR': return <Meh {...props} fill="#3b82f6" />;
            case 'CRITICO': return <Frown {...props} fill="#ff0000" />;
            default: return <Meh {...props} fill="#ccc" />;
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
        const interval = setInterval(() => cargarDatos(false), 5000);
        return () => clearInterval(interval);
    }, [cargarDatos]);

    // 3. LÓGICA DEL CARRUSEL (Ahora usa activosOperativos.length)
    const nextSlide = () => {
        setCurrentIndex((prev) => (prev === activosOperativos.length - 1 ? 0 : prev + 1));
    };

    const prevSlide = () => {
        setCurrentIndex((prev) => (prev === 0 ? activosOperativos.length - 1 : prev - 1));
    };

    const handleCambioEstado = async (id, estadoSeleccionado) => {
        try {
            await ProductoServicioUser.actualizarEstadoActivo(id, estadoSeleccionado);
            setActivos(prev => prev.map(a => a.id === id ? { ...a, estado: estadoSeleccionado } : a));
        } catch (error) { console.error(error); }
    };

    const archivarActivo = (producto) => {
        Myswal.fire({
            icon: 'warning',
            title: '¿Estás seguro?',
            text: `Se archivará: ${producto.nombre}`,
            showCancelButton: true,
            confirmButtonText: 'Sí, desactivar',
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await ProductoServicioUser.archivarActivo(producto.id);
                    // Actualizamos el estado local para que el filtro lo detecte
                    setActivos(prev => prev.map(a => a.id === producto.id ? {...a, activo: false} : a));
                    
                    // Si el índice queda huérfano, volvemos al inicio
                    if (currentIndex >= activosOperativos.length - 1) setCurrentIndex(0);

                    Myswal.fire({ icon: 'success', title: 'Archivado', timer: 1500, showConfirmButton: false });
                } catch (error) {
                    Myswal.fire({ icon: 'error', title: 'Error al archivar' });
                }
            }
        });
    };

    return (
        <div className="container-productos-user">
            <div className="container-activos">
                <h2>Lista de tus Activos</h2>

                {isLoading ? (
                    <div className="loading">Cargando...</div>
                ) : (
                    <div className="slider-container">
                        {/* IMPORTANTE: Usamos activosOperativos aquí */}
                        {activosOperativos.length > 0 ? (
                            <>
                                <button className="nav-btn prev" onClick={prevSlide}><ChevronLeft size={40} /></button>
                                <div className="lista-activos">
                                    {activosOperativos.map((activo, index) => (
                                        <div
                                            key={activo.id}
                                            className={`item-activo ${index === currentIndex ? 'active' : 'inactive'}`}
                                        >
                                            <div className="col-activo-info">
                                                <div className="header-info">
                                                    <div className="col-emoji">{renderEstadoEmoji(activo.estado)}</div>
                                                    <div className="selector-estado">
                                                        <p>Estado:</p>
                                                        <div className="estado-buttons">
                                                            {['EXCELENTE', 'REGULAR', 'CRITICO'].map((est) => (
                                                                <button
                                                                    key={est}
                                                                    onClick={() => handleCambioEstado(activo.id, est)}
                                                                    className={`btn-status ${est.toLowerCase()} ${activo.estado === est ? 'active' : ''}`}
                                                                />
                                                            ))}
                                                        </div>
                                                    </div>
                                                    <div className="textos">
                                                        <h4>{activo.nombre}</h4>
                                                        <p><strong>ID:</strong> {activo.id}</p>
                                                        <p><strong>Tipo:</strong>{activo.nombre}</p>
                                                        <p><strong>Modelo:</strong>{activo.cpu}</p>
                                                        <p><strong>Descripcion:</strong> {activo.descripcion}</p>
                                                    </div>
                                                </div>
                                                <div className="col-accion">
                                                    <Link to={`/editar-activo/${activo.id}`} className="btn-edit"><Pencil size={20} /></Link>
                                                    <button onClick={() => archivarActivo(activo)} className="btn-archive"><Archive size={20} /></button>
                                                </div>
                                            </div>
                                            <div className="col-activo-img">
                                                <img src={activo.foto ? `${API_URL}${activo.foto}` : "/img/placeholder.png"} alt={activo.nombre} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                <button className="nav-btn next" onClick={nextSlide}><ChevronRight size={40} /></button>
                            </>
                        ) : (
                            <div className="no-data">No tienes activos operativos.</div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ListaActivoByUsuario;