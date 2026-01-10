import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ProductoServicioUser from "../../Servicios/usuario/productos";
import './../../Styles/crearProducto.css';
import image from './../../Imagen/activos.jpg';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

const CrearActivoByUsuario = () => {
    const navigate = useNavigate();

    const [producto, setProducto] = useState({
        estado: '',
        nombre: '',
        cpu: '',
        descripcion: '',
        edad:''
    });

    const [fotoFile, setFotoFile] = useState(null);
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setProducto({ ...producto, [name]: value });
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFotoFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');


        if (!fotoFile) {
            MySwal.fire({
                icon: 'warning',
                title: 'Error',
                text: 'Por favor para que se pueda crear tu activo correctamente, sube una foto de tu activo',
                confirmButtonColor: '#3b82f6',
                confirmButtonText: 'Regresar'
            })
            return;
        }

        setIsLoading(true);
        const formData = new FormData();

        const productoData = {
            estado: producto.estado,
            nombre: producto.nombre,
            cpu: producto.cpu,
            edad: producto.edad,
            descripcion: producto.descripcion,
        };

        const productoBlob = new Blob([JSON.stringify(productoData)], {
            type: 'application/json'
        });

        formData.append("fotoFile", fotoFile);
        formData.append("producto", productoBlob);

        try {
            const response = await ProductoServicioUser.createProductosByUsuario(formData);

            MySwal.fire({
                icon: 'success',
                title: 'Activo Creado',
                text: 'Tu activo se creo correctamente, redirigiendo a tu lista de activos',
                confirmButtonColor: '#2dfc45ff',
                confirmButtonText: 'SKERE'
            })

            setProducto({ estado: '', nombre: '', cpu: '', descripcion: '' });
            setFotoFile(null);

            setTimeout(() => {
                navigate("/user/mis-activos");
            }, 1500);

        } catch (error) {
            MySwal.fire({
                icon: 'error',
                title: 'La imagen es muy pesada',
                text: 'Por favor para que se pueda crear tu activo correctamente, sube una foto menor a los 20MB ',
                confirmButtonColor: '#ff0000',
                confirmButtonText: 'Regresar'
            })
            return;
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="activo">
            <div className="container-crear-activo">
                <div className="content-activo">
                    <h2>Registra Tu Activo</h2>
                    {message && (
                        <div className={`alerta ${message.includes('éxito') ? 'success' : 'error'}`}>
                            {message}
                        </div>
                    )}
                    <form onSubmit={handleSubmit}>
                        <div className="form-group-activo">
                            <label>Estado del Activo</label>
                            <select
                                name="estado"
                                value={producto.estado}
                                onChange={handleChange}
                                required
                            >
                                <option value="" disabled>SELECCIONA UN ESTADO</option>
                                <option value="EXCELENTE">EXCELENTE</option>
                                <option value="REGULAR">REGULAR</option>
                                <option value="CRITICO">CRITICO</option>
                            </select>
                        </div>

                        <div className="form-group-activo">
                            <label>Tipo de Activo (Nombre)</label>
                            <select name="nombre" value={producto.nombre} onChange={handleChange}
                                required>
                                <option value="" disabled>SELECCION EL TIPO DEL ACTIVO</option>
                                <option value="CPU">CPU</option>
                                <option value="LAPTOP">LAPTOP</option>
                                <option value="PANTALLA">PANTALLA</option>
                                <option value="TECLADO">TECLADO</option>
                                <option value="MOUSE">MOUSE</option>
                                <option value="IMPRESORA">IMPRESORA</option>
                            </select>
                        </div>

                        <div className="form-group-activo">
                            <label>Modelo / CPU</label>
                            <input
                                type="text"
                                name="cpu"
                                placeholder="Ej: HP/LENOVO/COMPACT"
                                value={producto.cpu}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        
                        <div className="form-group-activo">
                            <label>Edad Equipo</label>
                            <input
                                type="number"
                                name="edad"
                                placeholder="Ej: 1 - 2 - 3"
                                value={producto.edad}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group-activo">
                            <label>Descripción / Características</label>
                            <input
                                name="descripcion"
                                value={producto.descripcion}
                                onChange={handleChange}
                                placeholder="CARACTERISITICA DE TU ACTIVO"
                                required
                            />
                        </div>

                        <div className="form-group-activo">
                            <label>Foto del Activo</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn-guardar"
                            disabled={isLoading}
                        >
                            {isLoading ? 'Procesando...' : 'Registrar Activo'}
                        </button>
                    </form>
                </div>

                <div className="content-image-activo">
                    <img src={image} alt="Referencia activos" />
                </div>
            </div>
        </div>
    );
};

export default CrearActivoByUsuario;