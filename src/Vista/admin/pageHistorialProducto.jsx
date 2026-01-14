import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import productoServicio from "../../Servicios/admin/productos";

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
    }, [id]); // CORRECCIÓN: Añadir [id] para que solo ejecute al cargar

    if (cargando) return <p>Cargando historial...</p>;

    return (
        <div className="container-historial">
            <h1>Historial del Activo #{id}</h1>
            <div className="timeline">
                {historial.length > 0 ? (
                    historial.map((evento) => (
                        <div key={evento.id} className={`evento-card ${evento.tipoEvento}`}>
                            <div className="evento-header">
                                <span className="tipo">{evento.tipoEvento}</span>
                                <span className="fecha">{new Date(evento.fecha).toLocaleString()}</span>
                            </div>
                            <div className="evento-body">
                                <p>{evento.detalle}</p>
                                <small>Responsable: {evento.usuarioResponsable}</small>
                            </div>
                        </div>
                    ))
                ) : (
                    <p>No hay eventos registrados para este equipo.</p>
                )}
            </div>
        </div>
    );
}

export default HistorialProducto;