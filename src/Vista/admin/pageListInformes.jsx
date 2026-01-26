import { useEffect, useState, useCallback } from "react";
import InformeServicio from "../../Servicios/admin/informe";
import './../../Styles/listaInformes.css';
import Swal from "sweetalert2";
import { useInventorySocket } from "../hooks/socketInventario"; // Hook personalizado

const InformeList = () => {
    const [informes, setInformes] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [enviando, setEnviando] = useState(false);
    const [informeSeleccionado, setInformeSeleccionado] = useState(null);
    const [respuestaData, setRespuestaData] = useState({
        observacion: '',
        estado: 'SOLUCIONADO'
    });
    const [showInforme, setShowInforme] = useState(false);
    const [showInformeSeleccionado, setShowInformeSeleccionado] = useState(null);

    const cargarInformes = useCallback(async () => {
        try {
            const response = await InformeServicio.allInforme();
            const data = response.data;
            setInformes(Array.isArray(data) ? data : (data?.content || []));
        } catch (error) {
            console.error("Error al cargar informes:", error);
        }
    }, []);

    // --- REEMPLAZO DE INTERVALO POR WEBSOCKET ---
    // Cada vez que el servidor emita un mensaje, refrescamos la tabla automáticamente.
    useInventorySocket(cargarInformes);

    useEffect(() => {
        cargarInformes();
    }, [cargarInformes]);

    const abrirModal = (informe) => {
        setInformeSeleccionado(informe);
        setShowModal(true);
    };

    const cerrarModal = () => {
        setShowModal(false);
        setInformeSeleccionado(null);
        setRespuestaData({ observacion: '', estado: 'SOLUCIONADO' });
    };

    const showIncidente = (informe) => {
        setShowInformeSeleccionado(informe);
        setShowInforme(true);
    }

    const handleSubmitRespuesta = async (e) => {
        e.preventDefault();
        setEnviando(true);
        try {
            await InformeServicio.respuestaInforme(
                informeSeleccionado.id,
                respuestaData.estado,
                respuestaData.observacion
            );
            await cargarInformes();
            Swal.fire("¡Éxito!", "Informe actualizado correctamente", "success");
            cerrarModal();
        } catch (error) {
            console.log(error);
            Swal.fire("Error", "No se pudo enviar la respuesta", "error");
        } finally {
            setEnviando(false);
        }
    };

    const informesFiltrados = informes.filter(informe => {
        const nombreUsuario = informe.personaEntity?.usua_crea?.toLowerCase() || "";
        return nombreUsuario.includes(busqueda.toLowerCase());
    });

    return (
        <div className="container-informes">
            <div className="titulo-informes">
                <h1 className="titulo">Control de Incidencias</h1>
            </div>
            {/* ... El resto del JSX se mantiene igual ... */}
            <div className="search-usuario">
                <input
                    type="text"
                    value={busqueda}
                    onChange={(e) => setBusqueda(e.target.value)}
                    placeholder="🔍 Ingresa el nombre del usuario..."
                />
            </div>

            <table className="lista-informes">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Estado</th>
                        <th>Usuario</th>
                        <th>Activo</th>
                        <th>Motivo</th>
                        <th>Descripcion</th>
                        <th>Fecha</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {informesFiltrados.length > 0 ? (
                        informesFiltrados.map(informe => (
                            <tr key={informe.id} className={`${informe.estadoInforme}`}>
                                <td><strong>#{informe.id}</strong></td>
                                <td>
                                    <span className={`badge ${informe.estadoInforme}`}>
                                        {informe.estadoInforme}
                                    </span>
                                </td>
                                <td>{informe.personaEntity?.usua_crea || 'N/A'}</td>
                                <td>
                                    {informe.productoEntity?.nombre} - <small>{informe.productoEntity?.cpu}</small>
                                </td>
                                <td>{informe.motivo}</td>
                                <td>{informe.descripcion}</td>
                                <td>{new Date(informe.fechaInforme).toLocaleString()}</td>
                                <td>
                                    <button
                                        className="edit-btn"
                                        onClick={() => abrirModal(informe)}
                                        disabled={informe.estadoInforme === 'SOLUCIONADO'}
                                    >
                                        Respuesta
                                    </button>
                                    <button className="show-btn"
                                        onClick={() => showIncidente(informe)}
                                    >
                                        Ver Solución
                                    </button>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="7" style={{ textAlign: 'center', padding: '30px' }}>No hay datos disponibles</td>
                        </tr>
                    )}
                </tbody>
            </table>

            {/* Modales se mantienen igual */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h2>Responder Informe #{informeSeleccionado?.id}</h2>
                        <form onSubmit={handleSubmitRespuesta}>
                            <div className="form-group-modal">
                                <label>Cambiar Estado:</label>
                                <select
                                    value={respuestaData.estado}
                                    onChange={(e) => setRespuestaData({ ...respuestaData, estado: e.target.value })}
                                >
                                    <option value="SOLUCIONADO">SOLUCIONADO</option>
                                    <option value="EN_PROCESO">EN PROCESO</option>
                                    <option value="CANCELADO">CANCELADO</option>
                                </select>
                            </div>
                            <div className="form-group-modal">
                                <label>Observación / Respuesta Técnica:</label>
                                <textarea
                                    required
                                    rows="5"
                                    value={respuestaData.observacion}
                                    onChange={(e) => setRespuestaData({ ...respuestaData, observacion: e.target.value })}
                                    placeholder="Escribe la solución aquí..."
                                ></textarea>
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn-close" onClick={cerrarModal}>Cancelar</button>
                                <button type="submit" className="btn-save" disabled={enviando}>
                                    {enviando ? "Enviando..." : "Guardar Respuesta"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {showInforme && (
                <div className="modal-incidente" onClick={() => setShowInforme(false)}>
                    <div className="modal-incidente-content">
                        <div className={`modal-header show-${showInformeSeleccionado.estadoInforme}`}>
                            <span>{showInformeSeleccionado.estadoInforme}</span>
                            <span># {showInformeSeleccionado.id}</span>
                        </div>
                        <div className="modal-text">
                            <div className="text-info">
                                <p>Usuario</p>
                                <strong>{showInformeSeleccionado.personaEntity?.usua_crea}</strong>
                            </div>
                            <div className="text-info">
                                <p>Activo</p>
                                <strong>{showInformeSeleccionado.productoEntity?.nombre} {showInformeSeleccionado.productoEntity?.cpu}</strong>
                            </div>
                            <div className="text-info">
                                <p>Descripcion</p>
                                <strong>{showInformeSeleccionado.motivo}</strong>
                            </div>
                            <div className="text-info">
                                <p>Fecha Incidente</p>
                                <strong>{new Date(showInformeSeleccionado.fechaInforme).toLocaleString()}</strong>
                            </div>
                            <div className="text-info">
                                <p>Fecha Respuesta</p>
                                <strong>{showInformeSeleccionado.fechaSolucion
                                    ? new Date(showInformeSeleccionado.fechaSolucion).toLocaleString()
                                    : "Pendiente"}
                                </strong>
                            </div>
                            <div className="text-info">
                                <p>Solucion</p>
                                <strong>{showInformeSeleccionado.solucion}</strong>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default InformeList;