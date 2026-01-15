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
                // CORRECCIÓN: Guardar los datos, no el booleano
                setHistorial(Array.isArray(respuesta) ? respuesta : []);
            })
            .catch(error => console.error("Error:", error))
            .finally(() => setCargando(false));
    }, [id]);

    if (cargando) return <p>Cargando historial...</p>;

    return (
        <div className="container-historial">
            <div className="content-historial">
                <h1>Historial del Activo con ID: {id}</h1>
                <div className="eventos">
                    {historial.length > 0 ? (
                        historial.map((evento) => (
                            <div key={evento.id} className={`evento-card ${evento.tipoEvento}`}>
                                <div className="evento-header">
                                    <span className={`tipo-${evento.tipoEvento}`}>{evento.tipoEvento}</span>
                                    <div className="fecha-evento">
                                        {new Date(evento.fecha).toLocaleDateString()}
                                        <small>{new Date(evento.fecha).toLocaleString('es-ES', {
                                            weekday: 'long', // "martes"
                                            day: '2-digit',   // "15"
                                            month: '2-digit', // "01"
                                            hour: '2-digit',  // "17"
                                            minute: '2-digit' // "05"
                                        })}</small>
                                    </div>
                                </div>
                                <div className="evento-body">
                                    <p className="detalle">{evento.detalle}</p>
                                    <p className="responsable">Responsable: {evento.usuarioResponsable}</p>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p>No hay eventos registrados para este equipo.</p>
                    )}
                </div>
            </div>
        </div>
    );
}

export default HistorialProducto;