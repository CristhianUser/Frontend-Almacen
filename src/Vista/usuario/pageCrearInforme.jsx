import { useEffect, useState } from "react"; 
import InformeServicioUser from "../../Servicios/usuario/informes";
import ProductoServicioUser from "../../Servicios/usuario/productos";
import './../../Styles/informe.css';
import img from './../../Imagen/fondo.jpg';
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { useNavigate } from "react-router-dom";

const Myswal = withReactContent(Swal);

const CrearInforme = () => {
    const navigate = useNavigate();
    const [datos, setDatos] = useState({
        idActivo: '', motivo: '', descripcion: '', recomendaciones: ''
    });
    const [activos, setActivos] = useState([]);
    const [cargando, setCargando] = useState(false); 

    useEffect(() => {
        ProductoServicioUser.allProductosByUsuario()
            .then(response => setActivos(response.data))
            .catch(err => console.error("Error al cargar activos", err));
    }, []);

    const handleChange = (e) => {
        setDatos({ ...datos, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (cargando) return;

        if (!datos.idActivo) {
            Myswal.fire({
                icon: 'warning',
                title: 'Selección Requerida',
                text: 'Por favor, selecciona un activo.',
                confirmButtonColor: '#3b82f6',
                customClass: { popup: 'swal-custom-radius' }
            });
            return;
        }

        try {
            setCargando(true);
            await InformeServicioUser.createInforme(datos);
            await Myswal.fire({
                icon: 'success',
                title: 'Enviado',
                text: 'Informe registrado correctamente.',
                showConfirmButton: false,
                timer: 1500,
                customClass: { popup: 'swal-custom-radius' }
            });
            navigate('/user/mis-informes');
        } catch (error) {
            Myswal.fire({
                icon: 'error',
                title: 'Error',
                text: 'No se pudo enviar el reporte.',
                confirmButtonColor: '#ef4444',
                customClass: { popup: 'swal-custom-radius' }
            });
            setCargando(false);
        }
    };

    return (
        <div className="informe-section-container">
            <div className="container-compacto-informe">
                <div className="content-informe-slim">
                    <div className="header-slim">
                        <h2>Reportar Fallo</h2>
                        <p>Gestión de incidencias técnicas</p>
                    </div>

                    <form onSubmit={handleSubmit} className="form-slim">
                        <div className="group-slim">
                            <label>Activo</label>
                            <select name="idActivo" value={datos.idActivo} onChange={handleChange} disabled={cargando} required>
                                <option value="" disabled>-- Seleccionar equipo --</option>
                                {activos.map(a => (
                                    <option key={a.id} value={a.id}>{a.nombre} - {a.cpu}</option>
                                ))}
                            </select>
                        </div>

                        <div className="group-slim">
                            <label>Asunto</label>
                            <input type="text" name="motivo" value={datos.motivo} onChange={handleChange} placeholder="Breve descripción del fallo" required disabled={cargando} />
                        </div>

                        <div className="group-slim">
                            <label>Detalle del Problema</label>
                            <textarea name="descripcion" value={datos.descripcion} onChange={handleChange} placeholder="¿Qué ocurrió?" required disabled={cargando} />
                        </div>

                        <div className="group-slim">
                            <label>Sugerencia</label>
                            <input type="text" name="recomendaciones" value={datos.recomendaciones} onChange={handleChange} placeholder="Opcional: sugerencia de reparación" required disabled={cargando} />
                        </div>

                        <button type="submit" className="btn-compacto" disabled={cargando}>
                            {cargando ? "Enviando..." : "Enviar Reporte"}
                        </button>
                    </form>
                </div>
                
                <div className="image-slim-side">
                    <img src={img} alt="Soporte" />
                </div>
            </div>
        </div>
    );
}

export default CrearInforme;