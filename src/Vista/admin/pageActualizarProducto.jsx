import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import productoServicio from "../../Servicios/admin/productos";
import UsuarioServicio from "../../Servicios/admin/usuarios";
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import './../../Styles/actualizarProducto.css';

const MySwal = new withReactContent(Swal);

const ActualizarProducto = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const API_URL = "http://localhost:8080";

    const [productoactual, setDatos] = useState({
        estado: '', nombre: '', cpu: '', descripcion: '', usuario: '', edad:'', fechaRegistro: ''
    });

    const [productoNuevo, setNuevo] = useState({
        idUsuario: '',
        estado: '',
        nombre: '',
        cpu: '',
        descripcion: '',
        edad : ''
    });

    const [usuarios, setUsuarios] = useState([]);
    const [fotoFile, setFotoFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [fotoActual, setFotoActual] = useState("");

    useEffect(() => {
        productoServicio.findById(id).then(response => {
            const p = response.data;
            setDatos({
                estado: p.estado,
                usuario: p.usuario || "Sin asignar",
                nombre: p.nombre,
                cpu: p.cpu,
                descripcion: p.descripcion,
                edad : p.edad,
                fechaRegistro : p.fechaRegistro
            });

            setNuevo({
                idUsuario: p.idUsuario || "",
                estado: p.estado,
                nombre: p.nombre,
                cpu: p.cpu,
                descripcion: p.descripcion,
                edad: p.edad
            });
            setFotoActual(p.foto);
        }).catch(err => console.error("Error al obtener producto", err));

        UsuarioServicio.allUsuario().then(response => {
            setUsuarios(response.data);
        }).catch(err => console.error("Error al cargar los usuarios", err));
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setNuevo(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFotoFile(file);
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!productoNuevo.idUsuario) {
            return MySwal.fire({
                icon: 'warning',
                title: 'Falto seleccionar el usuario',
                text: 'Seleccionar un usuario al cual el activo va estar asociado',
                confirmButtonColor: '#3b82f6'
            });
        }

        const confirmacion = await MySwal.fire({
            icon: 'question',
            title: '¿Deseas actualizar el Activo?',
            text: "Se guardarán los nuevos cambios en la base de datos.",
            showCancelButton: true,
            confirmButtonText: 'Sí, guardar',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#3b82f6',
            cancelButtonColor: '#d33',
        });

        const formData = new FormData();

        const productoBlob = new Blob([JSON.stringify({
            idUsuario: parseInt(productoNuevo.idUsuario),
            estado: productoNuevo.estado,
            nombre: productoNuevo.nombre,
            cpu: productoNuevo.cpu,
            descripcion: productoNuevo.descripcion,
            edad : productoNuevo.edad
        })], { type: 'application/json' });

        formData.append("producto", productoBlob);

        if (fotoFile) {
            formData.append("fotoFile", fotoFile);
        } else {
            formData.append("fotoFile", new Blob(), "");
        }

        if (!confirmacion.isConfirmed) return;

        MySwal.fire({
            title: 'Procesando...',
            text: 'Estamos actualizando el activo en el sistema',
            allowOutsideClick: false,
            showConfirmButton: false, 
            willOpen: () => {
                MySwal.showLoading(); 
            }
        });

        try {
            const response = await productoServicio.updateProducto(id, formData);

            await MySwal.fire({
                icon: 'success',
                title: '¡Éxito!',
                text: response.data || 'Producto actualizado correctamente',
                timer: 3000,
                showConfirmButton: false
            });

            navigate("/admin/Lista-Activos");
        } catch (error) {
            console.error("Error al actualizar:", error);
            alert("❌ Error al actualizar el producto. Revisa la consola.");
        }
    };

    return (
        <div className="container-actualizar-producto">
            <div className="content-actualizar-producto">
                <div className="producto-original">
                    <h1>INFORMACIÓN ACTUAL</h1>
                    <div className="producto-datos">
                        <span>Estado <p>{productoactual.estado}</p></span>
                        <span>Usuario <p>{productoactual.usuario}</p></span>
                        <span>Tipo <p>{productoactual.nombre}</p></span>
                        <span>Modelo/CPU <p>{productoactual.cpu}</p></span>
                        <span>Edad Equipo <p>{productoactual.edad} años</p></span>
                        <span>Fecha Registro <p>{new Date(productoactual.fechaRegistro).toLocaleDateString()}</p></span>
                        <span>Descripción <p>{productoactual.descripcion}</p></span>
                    </div>
                    <div className="producto-foto">
                        <p>Imagen del Activo</p>
                        {fotoActual && <img src={`${API_URL}${fotoActual}`} alt="Actual" width="150" />}
                    </div>
                </div>

                <form className="form-actualizar" onSubmit={handleSubmit}>
                    <h2>ACTUALIZAR DATOS</h2>
                    <div className="input-actualizar">
                        <label>Nuevo Estado</label>
                        <select name="estado" value={productoNuevo.estado} onChange={handleChange} required>
                            <option value="" disabled>Seleccione...</option>
                            <option value="EXCELENTE">EXCELENTE</option>
                            <option value="REGULAR">REGULAR</option>
                            <option value="CRITICO">CRITICO</option>
                        </select>
                    </div>

                    <div className="input-actualizar">
                        <label>Reasignar Usuario</label>
                        <select name="idUsuario" value={productoNuevo.idUsuario} onChange={handleChange}>
                            <option value="">Selecciona un usuario...</option>
                            {usuarios.map(u => (
                                <option key={u.id} value={u.id}>
                                    {u.nombres} {u.apellidoPaterno} {u.apellidoMaterno}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="input-actualizar">
                        <label>Tipo de Activo</label>
                        <select name="nombre" value={productoNuevo.nombre} onChange={handleChange} required>
                            <option value="IMPRESORA">IMPRESORA</option>
                            <option value="CPU">CPU</option>
                            <option value="LAPTOP">LAPTOP</option>
                            <option value="MOUSE">MOUSE</option>
                            <option value="TECLADO">TECLADO</option>
                            <option value="PANTALLA">PANTALLA</option>
                        </select>
                    </div>

                    <div className="input-actualizar">
                        <label>Características (Modelo/Marca)</label>
                        <input name="cpu" type="text" value={productoNuevo.cpu} onChange={handleChange} required />
                    </div>

                    <div className="input-actualizar">
                        <label>Descripción detallada</label>
                        <input type="text" name="descripcion" value={productoNuevo.descripcion} onChange={handleChange} required />
                    </div>

                    <div className="input-actualizar">
                        <label>Edad del Equipo</label>
                        <input type="number" name="edad" value={productoNuevo.edad} onChange={handleChange} required />
                    </div>

                    <div className="input-actualizar">
                        <label>Cambiar Foto (Opcional)</label>
                        <input type="file" accept="image/*" onChange={handleFileChange} />
                        {preview && (
                            <div className="preview-container">
                                <p>Nueva imagen:</p>
                                <img src={preview} alt="Vista previa" width="100" />
                            </div>
                        )}
                    </div>
                    <button type="submit" className="btn-guardar">GUARDAR CAMBIOS</button>
                </form>
            </div>
        </div>
    );
}

export default ActualizarProducto;