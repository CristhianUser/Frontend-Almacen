import React, { useEffect, useState } from "react";
import productoServicio from "../../Servicios/admin/productos";
import activoImage from './../../Imagen/fondo.jpg'
import { useNavigate } from "react-router-dom";
import UsuarioServicio from "../../Servicios/admin/usuarios";
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import './../../Styles/crear.css'

const MySwal = withReactContent(Swal);

const ProductoCreate = () => {
    const navigate = useNavigate();

    const [datos, setDatos] = useState({
        idUsuario: '',
        nombre: '',
        estado: '',
        cpu: '',
        descripcion: '',
        edad: '',
    });

    const [usuarios, setUsuarios] = useState([]);
    const [fotoFile, setFotoFile] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    // Cargar usuarios al iniciar
    useEffect(() => {
        UsuarioServicio.allUsuario().then(response => {
            setUsuarios(response.data);
        }).catch(err => {
            console.error("Error al cargar los usuarios", err);
            MySwal.fire('Error', 'No se pudieron cargar los usuarios', 'error');
        });
    }, [])

    const handleChange = (e) => {
        const { name, value } = e.target;
        setDatos(prevDatos => ({ ...prevDatos, [name]: value }));
    };

    const handleFileChange = (e) => {
        setFotoFile(e.target.files[0]);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // 1. Validación previa
        if (!fotoFile) {
            MySwal.fire({
                icon: 'warning',
                title: 'Falta la imagen',
                text: 'Por favor, selecciona una foto para el activo.',
                confirmButtonColor: '#3b82f6'
            });
            return;
        }

        const confirmacion = await MySwal.fire({
            title: '¿Registrar nuevo activo?',
            text: "Confirma que los datos ingresados son correctos",
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí, guardar',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#3b82f6',
            cancelButtonColor: '#d33',
        });

        if (!confirmacion.isConfirmed) return;

        // 3. Inicio del proceso de guardado
        setIsLoading(true);

        // Alerta de "Cargando" (Bloquea la pantalla)
        MySwal.fire({
            title: 'Procesando...',
            text: 'Estamos registrando el activo en el sistema',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        const formData = new FormData();
        const productoData = {
            idUsuario: parseInt(datos.idUsuario),
            estado: datos.estado,
            nombre: datos.nombre,
            cpu: datos.cpu,
            descripcion: datos.descripcion,
            edad: datos.edad,
        };

        const productoBlob = new Blob([JSON.stringify(productoData)], {
            type: 'application/json'
        });

        formData.append("fotoFile", fotoFile);
        formData.append("producto", productoBlob);

        try {
            const response = await productoServicio.createProducto(formData);

            await MySwal.fire({
                icon: 'success',
                title: '¡Éxito!',
                text: `El activo "${response.data.nombre}" fue creado correctamente.`,
                timer: 2000,
                showConfirmButton: false
            });

            navigate("/admin/Lista-Activos");

        } catch (error) {
            console.error("Error al crear el producto:", error);
            const errorMensaje = error.response?.data?.message || "Error de conexión con el servidor.";

            // 5. ERROR
            MySwal.fire({
                icon: 'error',
                title: 'No se pudo crear',
                text: error.response?.status === 403
                    ? "Error 403: No tienes permisos suficientes."
                    : errorMensaje,
                confirmButtonColor: '#3b82f6'
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="content-create">
            <div className="container-create">
                <div className="form-create">
                    <h2>Crear Activo</h2>
                    <form onSubmit={handleSubmit}>
                        <div className="form-input">
                            <label>Usuario Responsable</label>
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
                            <label>Categoría</label>
                            <select name="nombre" value={datos.nombre} onChange={handleChange} required>
                                <option value="" disabled>SELECCIONA TIPO</option>
                                <option value="CPU">CPU</option>
                                <option value="LAPTOP">LAPTOP</option>
                                <option value="TECLADO">TECLADO</option>
                                <option value="MOUSE">MOUSE</option>
                                <option value="IMPRESORA">IMPRESORA</option>
                                <option value="PANTALLA">PANTALLA</option>
                            </select>
                        </div>

                        <div className="form-input">
                            <label>Modelo / CPU</label>
                            <input type="text" name="cpu" value={datos.cpu} onChange={handleChange} placeholder="Ej: Dell Optiplex 3050" required />
                        </div>

                        <div className="form-input">
                            <label>Características</label>
                            <textarea name="descripcion" value={datos.descripcion} onChange={handleChange} placeholder="Detalles técnicos..." required />
                        </div>

                        <div className="form-input">
                            <label>Estado Inicial</label>
                            <select name="estado" value={datos.estado} onChange={handleChange} required>
                                <option value="" disabled>SELECCIONA ESTADO</option>
                                <option value="EXCELENTE">EXCELENTE</option>
                                <option value="REGULAR">REGULAR</option>
                                <option value="CRITICO">CRITICO</option>
                            </select>
                        </div>

                        <div className="form-input">
                            <label>Edad del Equipo</label>
                            <input type="number" name="edad" value={datos.edad} onChange={handleChange} placeholder="Ej: 1 2 3 4 5" required />
                        </div>

                        <div className="form-input">
                            <label>Imagen del Activo</label>
                            <input type="file" accept="image/*" onChange={handleFileChange} required />
                        </div>

                        <button type="submit" className="btn-save" disabled={isLoading}>
                            {isLoading ? 'Guardando...' : 'Registrar Activo'}
                        </button>
                    </form>
                </div>
                <div className="page-activos">
                    <img src={activoImage} alt="Fondo Activos" />
                </div>
            </div>
        </div>
    );
}

export default ProductoCreate;