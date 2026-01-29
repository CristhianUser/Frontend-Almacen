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
        edad: ''
    });

    const [fotoFile, setFotoFile] = useState(null);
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

        if (!fotoFile) {
            MySwal.fire({
                icon: 'warning',
                title: '<span style="font-weight:600">Documentación Incompleta</span>',
                text: 'Por favor, adjunta una fotografía del activo para proceder con el registro.',
                confirmButtonColor: '#3b82f6',
                customClass: { popup: 'swal-custom-radius' }
            });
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
                title: 'Registro Exitoso',
                text: response.data || 'El activo ha sido guardado correctamente.',
                showConfirmButton: false,
                timer: 2000,
                timerProgressBar: true,
                customClass: { popup: 'swal-custom-radius' }
            });

            setProducto({ estado: '', nombre: '', cpu: '', descripcion: '', edad: '' });
            setFotoFile(null);

            setTimeout(() => {
                navigate("/user/mis-activos");
            }, 2100);

        } catch (error) {
            MySwal.fire({
                icon: 'error',
                title: 'Error de Carga',
                text: 'La imagen es demasiado pesada (máx. 20MB) o hubo un problema con el servidor.',
                confirmButtonColor: '#ef4444',
                customClass: { popup: 'swal-custom-radius' }
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="activo-page-wrapper">
            <div className="container-crear-activo">
                <div className="content-activo">
                    <div className="header-form">
                        <h2>Registra Tu Activo</h2>
                        <p>Completa la información técnica del equipo asignado.</p>
                    </div>

                    <form onSubmit={handleSubmit} className="form-activo">
                        <div className="form-grid">
                            <div className="form-group-activo">
                                <label>Estado del Activo</label>
                                <select name="estado" value={producto.estado} onChange={handleChange} required>
                                    <option value="" disabled>Selecciona el estado...</option>
                                    <option value="EXCELENTE">Excelente</option>
                                    <option value="REGULAR">Regular</option>
                                    <option value="CRITICO">Crítico</option>
                                </select>
                            </div>

                            <div className="form-group-activo">
                                <label>Tipo de Activo</label>
                                <select name="nombre" value={producto.nombre} onChange={handleChange} required>
                                    <option value="" disabled>Selecciona el tipo...</option>
                                    <option value="CPU">CPU</option>
                                    <option value="LAPTOP">Laptop</option>
                                    <option value="PANTALLA">Pantalla</option>
                                    <option value="TECLADO">Teclado</option>
                                    <option value="MOUSE">Mouse</option>
                                    <option value="IMPRESORA">Impresora</option>
                                </select>
                            </div>
                        </div>

                        <div className="form-grid">
                            <div className="form-group-activo">
                                <label>Modelo / Marca</label>
                                <input type="text" name="cpu" placeholder="Ej: HP EliteBook" value={producto.cpu} onChange={handleChange} required />
                            </div>

                            <div className="form-group-activo">
                                <label>Antigüedad (Años)</label>
                                <input type="number" name="edad" placeholder="Ej: 2" value={producto.edad} onChange={handleChange} required />
                            </div>
                        </div>

                        <div className="form-group-activo">
                            <label>Descripción y Características</label>
                            <textarea name="descripcion" value={producto.descripcion} onChange={handleChange} placeholder="Detalla especificaciones (RAM, Procesador, etc.)" required />
                        </div>

                        <div className="form-group-activo">
                            <label>Evidencia Fotográfica</label>
                            <div className="file-input-wrapper">
                                <input type="file" accept="image/*" onChange={handleFileChange} />
                                <span className="file-custom-info">
                                    {fotoFile ? `Archivo: ${fotoFile.name}` : "Seleccionar imagen (Máx. 20MB)"}
                                </span>
                            </div>
                        </div>

                        <button type="submit" className="btn-guardar" disabled={isLoading}>
                            {isLoading ? (
                                <span className="loader-btn">Procesando...</span>
                            ) : 'Finalizar Registro'}
                        </button>
                    </form>
                </div>

                <div className="content-image-activo">
                    <div className="overlay-image">
                        <h3>Gestión de Inventario</h3>
                        <p>Mantener tus activos actualizados nos ayuda a brindarte un mejor soporte técnico.</p>
                    </div>
                    <img src={image} alt="Referencia activos" />
                </div>
            </div>
        </div>
    );
};

export default CrearActivoByUsuario;