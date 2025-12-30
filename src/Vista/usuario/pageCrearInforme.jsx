import { useEffect, useState } from "react";
import InformeServicioUser from "../../Servicios/usuario/informes";
import ProductoServicioUser from "../../Servicios/usuario/productos";
import './../../Styles/informe.css';
import img from './../../Imagen/fondo.jpg';

const CrearInforme = () => {

    const [datos, setDatos] = useState({
        idActivo: '',
        motivo: '',
        descripcion: '',
        recomendaciones: ''
    });

    const [activos, setActivos] = useState([]);
    const [mensaje, setMensaje] = useState('');

    useEffect(() => {
        ProductoServicioUser.allProductosByUsuario().then(response => {
            setActivos(response.data);
        }).catch(err => console.error("Error al cargar los activos del usuarios", err))
    }, []);

    const handleChange = (e) => {
        setDatos({ ...datos, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // El backend extraerá tu ID de usuario del Token
            await InformeServicioUser.createInforme(datos);
            setMensaje("Informe enviado con éxito");
            setDatos({ idActivo: '', motivo: '', descripcion: '', recomendaciones: '' }); // Limpiar
        } catch (error) {
            setMensaje("Error al enviar el informe");
        }
    };

    return (
        <div className="informe">
            <div className="container-crear-informe">
                <div className="content-informe">
                    <h2>Reporta El Fallo de tu Activo</h2>
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Selecciona tu Activo:</label>
                            <select name="idActivo" value={datos.idActivo} onChange={handleChange} required>
                                <option value="" disabled>-- Seleccione un equipo --</option>
                                {activos.map(a => (
                                    <option key={a.id} value={a.id}>{a.nombre} - {a.cpu}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Asunto:</label>
                            <input type="text" name="motivo" value={datos.motivo} onChange={handleChange} required />
                        </div>

                        <div className="form-group">
                            <label>Descripción del Problema:</label>
                            <textarea name="descripcion" value={datos.descripcion} onChange={handleChange} required />
                        </div>

                        <div className="form-group">
                            <label>Recomendaciones</label>
                            <input type="text" name="recomendaciones" value={datos.recomendaciones} onChange={handleChange} required />
                        </div>

                        <button type="submit">Enviar Reporte</button>
                    </form>
                    {mensaje && <p>{mensaje}</p>}
                </div>
                <div className="content-img-informe">
                    <img src={img} alt="" />
                </div>
            </div>
        </div>
    );
}

export default CrearInforme;