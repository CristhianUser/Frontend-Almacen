import { Link } from "react-router-dom"; 
import { useState, useEffect } from "react";
import InformeServicioUser from "../../Servicios/usuario/informes";

const ListInformeByUsuario = () => {
    const [informes, setInformes] = useState([]); 
    const [isLoading, setIsLoading] = useState(true);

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
    }, []); 

    return (
        <div className="container-informe container">
            <div className="titulo-content">
                <h1 className="titulo">Mis Informes de Fallas</h1>
                <Link className="add-btn" to="/user/crear-informe">Reportar Falla</Link>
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
                                    <td>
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