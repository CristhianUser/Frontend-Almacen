import { useEffect, useState } from "react";
import InformeServicio from "../../Servicios/admin/informe";
import './../../Styles/listaInformes.css';
import Swal from "sweetalert2";

const InformeList = () => {
    const [informes, setInformes] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    
    // ESTADOS PARA EL MODAL
    const [showModal, setShowModal] = useState(false);
    const [enviando, setEnviando] = useState(false);
    const [informeSeleccionado, setInformeSeleccionado] = useState(null);
    const [respuestaData, setRespuestaData] = useState({ 
        observacion: '', 
        estado: 'SOLUCIONADO' 
    });
    const[showInforme, setShowInforme] = useState(false);

    const cargarInformes = () => {
        InformeServicio.allInforme()
            .then(response => {
                const data = response.data;
                setInformes(Array.isArray(data) ? data : (data?.content || []));
            })
            .catch(error => console.error("Error al cargar informes:", error));
    };

    useEffect(() => {
        cargarInformes();
    }, []);

    // Funciones del Modal
    const abrirModal = (informe) => {
        setInformeSeleccionado(informe);
        setShowModal(true);
    };

    const cerrarModal = () => {
        setShowModal(false);
        setInformeSeleccionado(null);
        setRespuestaData({ observacion: '', estado: 'SOLUCIONADO' });
    };

    const handleSubmitRespuesta = async (e) => {
        e.preventDefault();
        setEnviando(true);
        try {
            await InformeServicio.respuestaInforme(
                informeSeleccionado.id, 
                respuestaData.estado, 
                respuestaData.observacion
            );
            
            Swal.fire("¡Éxito!", "Informe actualizado correctamente", "success");
            cerrarModal();
            cargarInformes(); // Recargar lista tras responder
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
                <h1 className="titulo">Lista de Informes</h1>
            </div>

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
                        <th>Motivos</th>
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
                                <td>{new Date(informe.fechaInforme).toLocaleString()}</td>
                                <td>
                                    <button 
                                        className="edit-btn" 
                                        onClick={() => abrirModal(informe)}
                                        disabled={informe.estadoInforme === 'SOLUCIONADO'}
                                    >
                                        Respuesta
                                    </button>
                                    <button className="delete-btn">Ver Solución</button>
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

            {/* MODAL DE RESPUESTA */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h2>Responder Informe #{informeSeleccionado?.id}</h2>
                        <form onSubmit={handleSubmitRespuesta}>
                            <div className="form-group-modal">
                                <label>Cambiar Estado:</label>
                                <select 
                                    value={respuestaData.estado} 
                                    onChange={(e) => setRespuestaData({...respuestaData, estado: e.target.value})}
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
                                    onChange={(e) => setRespuestaData({...respuestaData, observacion: e.target.value})}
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
        </div>
    );
}

export default InformeList;