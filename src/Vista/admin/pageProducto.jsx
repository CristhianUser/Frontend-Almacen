import React, { useEffect, useState } from "react";
import productoServicio from "../../Servicios/admin/productos";
import activoImage from './../../Imagen/fondo.jpg'
import { useNavigate } from "react-router-dom";
import UsuarioServicio from "../../Servicios/admin/usuarios";
import './../../Styles/crear.css'

const ProductoCreate = () => {
    const navigate = useNavigate();

    const [datos, setDatos] = useState({
        idUsuario: '',
        nombre: '',
        estado: '',
        cpu: '',
        descripcion: '',
    });

    const [usuarios, setUsuarios] = useState([]);
    const [fotoFile, setFotoFile] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setDatos(prevDatos => ({ ...prevDatos, [name]: value }));
    };

    const handleFileChange = (e) => {
        setFotoFile(e.target.files[0]);
    };

    useEffect(() => {
        UsuarioServicio.allUsuario().then(response => {
            setUsuarios(response.data);
        }).catch(err => console.error("Error al cargar los usuarios", err));
    }, [])

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setIsLoading(true);

        if (!fotoFile) {
            setMessage('Por favor, selecciona una imagen para el producto.');
            setIsLoading(false);
            return;
        }

        const formData = new FormData();

        const productoData = {
            idUsuario: parseInt(datos.idUsuario),
            estado: datos.estado,
            nombre: datos.nombre,
            cpu: datos.cpu,
            descripcion: datos.descripcion
        };

        const productoBlob = new Blob([JSON.stringify(productoData)], {
            type: 'application/json'
        });

        formData.append("fotoFile", fotoFile);
        formData.append("producto", productoBlob);

        try {
            // Enviamos el formData completo
            const response = await productoServicio.createProducto(formData);

            setMessage(`Producto "${response.data.nombre}" creado con éxito!`);

            setDatos({ idUsuario: '', nombre: '', cpu: '', descripcion: '' });
            setFotoFile(null);
            e.target.reset();
            setTimeout(() => {
                navigate("/admin/Lista-Activos");
            }, 1000);
        } catch (error) {
            console.error("Error al crear el producto:", error);
            const errorMensaje = error.response?.data?.message || "Error al conectar con el servidor.";

            if (error.response?.status === 403) {
                setMessage(`Error 403: No tienes permisos de ADMIN o el formato de la petición fue rechazado.`);
            } else {
                setMessage(`Error: ${errorMensaje}`);
            }

        } finally {
            setIsLoading(false);
        }

    }

    return (
        <div className="content-create">
            <div className="container-create">
                <div className="form-create">
                    <h2>Crear Activo</h2>
                    <form onSubmit={handleSubmit}>
                        <div className="form-input">
                            <label htmlFor="">Usuario</label>
                            <select name="idUsuario" value={datos.idUsuario} onChange={handleChange} required>
                                <option value="" disabled>SELECCIONA UN USUARIO</option>
                                {usuarios.map(u => (
                                    <option key={u.id} value={u.id}>
                                        {u.nombres} {u.apellidoPaterno} {u.apellidoMaterno}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="form-input">
                            <label htmlFor="">Tipo de Activo</label>
                            <select name="nombre" value={datos.nombre} onChange={handleChange} required>
                                <option value="" disabled>SELECCION EL TIPO DEL ACTIVO</option>
                                <option value="CPU">CPU</option>
                                <option value="LAPTOP">LAPTOP</option>
                                <option value="TECLADO">TECLADO</option>
                                <option value="MOUSE">MOUSE</option>
                                <option value="IMPRESORA">IMPRESORA</option>
                                <option value="PANTALLA">PANTALLA</option>
                            </select>
                        </div>
                        <div className="form-input">
                            <label htmlFor="">Activo</label>
                            <input type="text" name="cpu" value={datos.cpu} onChange={handleChange} placeholder="MODELO DEL ACTIVO" required />
                        </div>
                        <div className="form-input">
                            <label htmlFor="">Caracteristicas</label>
                            <textarea name="descripcion" value={datos.descripcion} onChange={handleChange} placeholder="DESCRIPCION" required />
                        </div>
                        <div className="form-input">
                            <label>Estado del Activo:</label>
                            <select
                                name="estado"
                                value={datos.estado}
                                onChange={handleChange}
                                required
                            >
                                <option value="" disabled>SELECCIONA UN ESTADO</option>
                                <option value="EXCELENTE">EXCELENTE</option>
                                <option value="REGULAR">REGULAR</option>
                                <option value="CRITICO">CRITICO</option>
                            </select>
                        </div>
                        <div className="form-input">
                            <label>Foto del Producto:</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                required
                            />
                        </div>

                        <button type="submit" disabled={isLoading}>
                            {isLoading ? 'Guardando...' : 'Crear Producto'}
                        </button>
                    </form>
                    {message && <p style={{ color: message.includes('éxito') ? 'green' : 'red' }}>{message}</p>}
                </div>
                <div className="page-activos">
                    <img src={activoImage} alt="" />
                </div>
            </div>
        </div>
    );
}

export default ProductoCreate;