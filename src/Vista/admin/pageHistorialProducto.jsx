import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import productoServicio from "../../Servicios/admin/productos";
import './../../Styles/historialProducto.css';

const HistorialProducto = () => {
    const { id } = useParams();
    const [historial, setHistorial] = useState([]);
    const [cargando, setCargando] = useState(true);

    useEffect(() => {
        productoServicio.historialProducto(id)
            .then(response => {
                const respuesta = response.data;
                setHistorial(Array.isArray(respuesta) ? respuesta : []);
            })
            .catch(error => console.error("Error:", error))
            .finally(() => setCargando(false));
    }, [id]);

    if (cargando) return (
        <div className="loading-container">
            <div className="spinner"></div>
            <p>Cargando historial...</p>
        </div>
    );

    return (
        <div className="container-historial">
            <div className="content-historial">
                <header className="historial-header">
                    <h1>Historial del Activo</h1>
                    <span className="badge-id">ID: {id}</span>
                </header>

                <div className="timeline">
                    {historial.length > 0 ? (
                        historial.map((evento) => (
                            <div key={evento.id} className="timeline-item">
                                <div className={`timeline-dot ${evento.tipoEvento}`}></div>
                                <div className="timeline-date">
                                    <p>{new Date(evento.fecha).toLocaleDateString()}</p>
                                    <small>{new Date(evento.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
                                </div>
                                <div className="timeline-content">
                                    <div className="event-meta">
                                        <span className={`tag-tipo ${evento.tipoEvento}`}>
                                            {evento.tipoEvento.replace('_', ' ')}
                                        </span>
                                        <span className="responsable">
                                            <b>Por:</b> {evento.usuarioResponsable}
                                        </span>
                                    </div>
                                    <p className="detalle">{evento.detalle}</p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="no-data">
                            <p>No hay eventos registrados para este equipo.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default HistorialProducto;