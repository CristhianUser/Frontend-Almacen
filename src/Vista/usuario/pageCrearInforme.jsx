import { useEffect, useState } from "react"; 
import InformeServicioUser from "../../Servicios/usuario/informes";
import ProductoServicioUser from "../../Servicios/usuario/productos";
import './../../Styles/informe.css';
import img from './../../Imagen/fondo.jpg';
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { useNavigate } from "react-router-dom";

const Myswal = new withReactContent(Swal);

const CrearInforme = () => {
    const navigate = useNavigate();

    const [datos, setDatos] = useState({
        idActivo: '',
        motivo: '',
        descripcion: '',
        recomendaciones: ''
    });

    const [activos, setActivos] = useState([]);
    const [mensaje, setMensaje] = useState('');
    const [cargando, setCargando] = useState(false); 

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

        if (cargando) return;

        if (!datos.idActivo) {
            Myswal.fire({
                icon: 'warning',
                text: 'Seleccion algun activo para crear el informe',
                confirmButtonText: 'Revisar',
                confirmButtonColor: '#ff0000'
            });
            return;
        }

        try {
            setCargando(true); // 2. Bloqueamos el botón

            await InformeServicioUser.createInforme(datos);

            // 3. Usamos 'await' en la alerta para que no navegue antes de que el usuario la vea
            await Myswal.fire({
                icon: 'success',
                text: 'Informe creado con éxito',
            });

            setDatos({ idActivo: '', motivo: '', descripcion: '', recomendaciones: '' });
            navigate('/user/mis-informes');
        } catch (error) {
            setMensaje("Error al enviar el informe");
            setCargando(false); // 4. Si falla, liberamos el botón para reintentar
        }
    };

    return (
        <div className="informe">
            <div className="container-crear-informe">
                <div className="content-informe">
                    <h2>Reporta El Fallo de tu Activo</h2>
                    {mensaje && <p className="error-mensaje">{mensaje}</p>}
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label>Selecciona tu Activo:</label>
                            <select name="idActivo" value={datos.idActivo} onChange={handleChange} disabled={cargando}>
                                <option value="" disabled>-- SELECCION UN ACTIVO --</option>
                                {activos.map(a => (
                                    <option key={a.id} value={a.id}>{a.nombre} - {a.cpu}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Asunto:</label>
                            <input type="text" name="motivo" value={datos.motivo} onChange={handleChange} required disabled={cargando} />
                        </div>

                        <div className="form-group">
                            <label>Descripción del Problema:</label>
                            <textarea name="descripcion" value={datos.descripcion} onChange={handleChange} required disabled={cargando} />
                        </div>

                        <div className="form-group">
                            <label>Recomendaciones</label>
                            <input type="text" name="recomendaciones" value={datos.recomendaciones} onChange={handleChange} required disabled={cargando} />
                        </div>

                        {/* 5. Deshabilitamos el botón según el estado 'cargando' */}
                        <button 
                            type="submit" 
                            disabled={cargando}
                            style={cargando ? { opacity: 0.6, cursor: 'not-allowed' } : {}}
                        >
                            {cargando ? "Enviando..." : "Enviar Reporte"}
                        </button>
                    </form>
                </div>
                <div className="content-img-informe">
                    <img src={img} alt="" />
                </div>
            </div>
        </div>
    );
}

export default CrearInforme;