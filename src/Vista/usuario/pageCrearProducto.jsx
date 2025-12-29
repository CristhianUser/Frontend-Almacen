import { useState } from "react";
import { useNavigate } from "react-router-dom"; // Importación necesaria para redireccionar
import ProductoServicioUser from "../../Servicios/usuario/productos";
import './../../Styles/crearProducto.css';
import image from './../../Imagen/activos.jpg';

const CrearActivoByUsuario = () => {
    // Inicializamos el hook de navegación
    const navigate = useNavigate();

    // Estados del formulario
    const [producto, setProducto] = useState({
        estado: '',
        nombre: '',
        cpu: '',
        descripcion: ''
    });

    const [fotoFile, setFotoFile] = useState(null);
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false); // Estado para deshabilitar el botón al enviar

    // Manejador para inputs de texto y select
    const handleChange = (e) => {
        const { name, value } = e.target;
        setProducto({ ...producto, [name]: value });
    };

    // Manejador para el input de archivo
    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setFotoFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        if (!fotoFile) {
            setMessage('Por favor elige una foto de tu activo para poder registrarlo de manera correcta');
            return;
        }

        setIsLoading(true); // Bloqueamos el formulario
        const formData = new FormData();

        const productoData = {
            estado: producto.estado,
            nombre: producto.nombre,
            cpu: producto.cpu,
            descripcion: producto.descripcion,
        };

        // Convertimos el objeto a Blob para que el backend lo reciba como JSON
        const productoBlob = new Blob([JSON.stringify(productoData)], {
            type: 'application/json'
        });

        formData.append("fotoFile", fotoFile);
        formData.append("producto", productoBlob);

        try {
            const response = await ProductoServicioUser.createProductosByUsuario(formData);

            setMessage(`Producto creado con éxito!`);

            setProducto({ estado: '', nombre: '', cpu: '', descripcion: '' });
            setFotoFile(null);

            // Redirección después de 1.5 segundos
            setTimeout(() => {
                navigate("/user/mis-activos");
            }, 1500);

        } catch (error) {
            console.error("Error al crear el producto:", error);
            const errorMsg = error.response?.data?.message || 'Error al conectar con el servidor';
            setMessage(`Error: ${errorMsg}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="activo">
            <div className="container-crear-activo">
                <div className="content-activo">
                    <h2>Registrar Nuevo Activo</h2>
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
                                <option value="" disabled>Selecciona un estado</option>
                                <option value="EXCELENTE">EXCELENTE</option>
                                <option value="REGULAR">REGULAR</option>
                                <option value="CRITICO">CRITICO</option>
                            </select>
                        </div>

                        <div className="form-group-activo">
                            <label>Tipo de Activo (Nombre)</label>
                            <input
                                type="text"
                                name="nombre"
                                placeholder="Ej: Laptop, Mouse, Monitor"
                                value={producto.nombre}
                                onChange={handleChange}
                                required
                            />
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
                            <label>Descripción / Características</label>
                            <input
                                name="descripcion"
                                placeholder="DETALLES DE CADA ACTIVO"
                                value={producto.descripcion}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group-activo">
                            <label>Foto del Activo</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                required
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