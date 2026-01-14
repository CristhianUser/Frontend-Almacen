import { Link } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import InformeServicioUser from "../../Servicios/usuario/informes";
import './../../Styles/listaInformesUsu.css';

const ListInformeByUsuario = () => {
    const [informes, setInformes] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // Usamos useCallback para que la función no se recree en cada render
    const cargarDatos = useCallback(async (primeraVez = false) => {
        if (primeraVez) setIsLoading(true);
        try {
            const response = await InformeServicioUser.allInformeByUsuario();
            setInformes(response.data);
        } catch (err) {
            console.error("Error al cargar tus informes", err);
        } finally {
            if (primeraVez) setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        // Carga inicial
        cargarDatos(true);

        // Configurar intervalo de refresco automático (cada 10 segundos)
        const intervalo = setInterval(() => {
            cargarDatos(false); // false para que sea una recarga "silenciosa"
        }, 10000);

        // Limpieza al desmontar el componente
        return () => clearInterval(intervalo);
    }, [cargarDatos]);

    return (
        <div className="lista-informe-usuario-container">
            <div className="titulo-content">
                <h1 className="titulo">Tus Incidentes TI <span>({informes.length})</span></h1>
                <Link className="add-btn" to="/user/crear-informe">
                    <i className="fas fa-plus"></i> Reportar Falla
                </Link>
            </div>

            {isLoading ? (
                <div className="loader-container">
                    <p>Cargando informes...</p>
                </div>
            ) : (
                <div className="table-responsive">
                    <table className="lista-informes-usuario">
                        <thead>
                            <tr>
                                <th>Estado</th>
                                <th>Activo</th>
                                <th>Asunto/Motivo</th>
                                <th>Descripción</th>
                                <th>Fecha Incidente</th>
                                <th>Fecha Solucion</th>
                                <th>Solucion</th>
                            </tr>
                        </thead>
                        <tbody>
                            {informes.length > 0 ? (
                                informes.map((inf) => (
                                    <tr key={inf.id} className="row-hover">
                                        <td>
                                            <span className={`badge-estado ESTADO-${inf.estadoInforme || inf.estado}`}>
                                                {inf.estadoInforme || inf.estado}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="activo-info">
                                                <strong>{inf.productoEntity?.nombre || inf.producto}</strong>
                                                <span>{inf.productoEntity?.cpu}</span>
                                            </div>
                                        </td>
                                        <td>{inf.motivo}</td>
                                        <td className="desc-cell">{inf.descripcion}</td>
                                        <td>
                                            <div className="fecha-cell">
                                                {new Date(inf.fecha).toLocaleDateString()}
                                                <small>{new Date(inf.fecha).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="fecha-cell">
                                                {new Date(inf.fechaSolucion).toLocaleDateString()}
                                                <small>{new Date(inf.fechaSolucion).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
                                            </div>
                                        </td>
                                        <td>{inf.solucion}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="5" className="no-data">
                                        No has registrado ningún informe aún.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default ListInformeByUsuario;