import { Link } from "react-router-dom"; // Importante para el botón Agregar
import { useState, useEffect } from "react";
import InformeServicioUser from "../../Servicios/usuario/informes";

const ListInformeByUsuario = () => {
    // 1. Corregir la desestructuración de useState (debe usar corchetes [])
    const [informes, setInformes] = useState([]); // Inicializar con array vacío
    const [isLoading, setIsLoading] = useState(true);

    // 2. Usar useEffect en lugar de useFetcher para cargar datos al iniciar
    useEffect(() => {
        InformeServicioUser.allInformeByUsuario()
            .then(response => {
                setInformes(response.data);
            })
            .catch(err => {
                console.error("Error al cargar tus informes", err);
            })
            .finally(() => {
                setIsLoading(false);
            });
    }, []); // Se ejecuta solo una vez al montar

    return (
        <div className="container-informe container">
            <div className="titulo-content">
                <h1 className="titulo">Mis Informes de Fallas</h1>
                {/* Asegúrate de que la ruta sea la correcta para el usuario */}
                <Link className="add-btn" to="/usuario/crear-informe">Reportar Falla</Link>
            </div>

            {isLoading ? (
                <p>Cargando informes...</p>
            ) : (
                <table className="lista-informes lista">
                    <thead>
                        <tr>
                            <th>Estado</th>
                            <th>Activo</th>
                            <th>Asunto/Motivo</th>
                            <th>Descripción</th>
                            <th>Fecha</th>
                        </tr>
                    </thead>
                    <tbody>
                        {informes.length > 0 ? (
                            informes.map((inf) => (
                                <tr key={inf.id}>
                                    {/* Puedes usar una clase CSS según el estado para dar color */}
                                    <td className={`status-${inf.estado.toLowerCase()}`}>
                                        {inf.estado}
                                    </td>
                                    <td>{inf.producto}</td>
                                    <td>{inf.motivo}</td>
                                    <td>{inf.descripcion}</td>
                                    <td>{new Date(inf.fechaCrea || inf.fecha).toLocaleDateString()}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5" style={{ textAlign: 'center' }}>
                                    No has registrado ningún informe aún.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            )}
        </div>
    );
}

export default ListInformeByUsuario;