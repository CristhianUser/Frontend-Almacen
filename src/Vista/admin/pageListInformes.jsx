import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import InformeServicio from "../../Servicios/admin/informe";

const InformeList = () => {
    const [informes, setInformes] = useState([]);

    useEffect(() => {
        InformeServicio.allInforme()
            .then(response => {
                const data = response.data;
                if (Array.isArray(data)) {
                    setInformes(data);
                } else if (data && Array.isArray(data.content)) {
                    setInformes(data.content)
                } else {
                    console.error("Los datos recibidos no son un array:", data);
                    setInformes([]);
                }
            })
            .catch(error => {
                console.error("Error al cargar informes:", error);
                setInformes([]);
            })
    }, []);

    return (
        <div className="container-productos container">

            <div className="titulo-content">
                <h1 className="titulo">Lista de Informes</h1>
                <button className="add-btn">Agregar</button>
            </div>

            <table className="lista-productos lista">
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
                    {
                        Array.isArray(informes) && informes.length > 0 ? (
                            informes.map(informe => (
                                <tr key={informe.id}>
                                    <td>{informe.id}</td>
                                    <td>{informe.estadoInforme}</td>
                                    <td>{informe.personaEntity.usua_crea}</td>
                                    <td>{informe.productoEntity.nombre} - {informe.productoEntity.cpu}</td>
                                    <td>{informe.motivo}</td>
                                    <td>{new Date(informe.fechaInforme).toLocaleString('es-ES')}</td>
                                    <td>
                                        <Link className="edit-btn">Editar</Link> <Link className="delete-btn">Eliminar</Link>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="3" style={{ textAlign: 'center' }}>No hay datos disponibles</td>
                            </tr>
                        )
                    }
                </tbody>
            </table>
        </div>
    );
}

export default InformeList;