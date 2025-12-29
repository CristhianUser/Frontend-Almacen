import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import productoServicio from "../../Servicios/admin/productos";
import UsuarioServicio from "../../Servicios/admin/usuarios";

const ActualizarProducto = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const API_URL = "http://localhost:8080";

    // 1. Estado para mostrar la información actual (Solo lectura)
    const [productoactual, setDatos] = useState({
        estado: '', nombre: '', cpu: '', descripcion: '', usuario: ''
    });

    // 2. Estado para el formulario (Lo que se enviará al servidor)
    const [productoNuevo, setNuevo] = useState({
        idUsuario: '',
        estado: '',
        nombre: '',
        cpu: '',
        descripcion: '',
    });

    const [usuarios, setUsuarios] = useState([]);
    const [fotoFile, setFotoFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [fotoActual, setFotoActual] = useState("");

    // Cargar datos del producto y lista de usuarios al montar el componente
    useEffect(() => {
        // Cargar producto por ID
        productoServicio.findById(id).then(response => {
            const p = response.data;
            setDatos({
                estado: p.estado,
                usuario: p.usuario || "Sin asignar",
                nombre: p.nombre,
                cpu: p.cpu,
                descripcion: p.descripcion
            });
            
            // Llenamos el formulario con los valores actuales para que no se envíen vacíos
            setNuevo({
                idUsuario: p.idUsuario || "", 
                estado: p.estado,
                nombre: p.nombre,
                cpu: p.cpu,
                descripcion: p.descripcion
            });
            setFotoActual(p.foto);
        }).catch(err => console.error("Error al obtener producto", err));

        // Cargar lista de usuarios para el select
        UsuarioServicio.allUsuario().then(response => {
            setUsuarios(response.data);
        }).catch(err => console.error("Error al cargar los usuarios", err));
    }, [id]);

    // Manejador de cambios en inputs y selects
    const handleChange = (e) => {
        const { name, value } = e.target;
        setNuevo(prev => ({ ...prev, [name]: value }));
    };

    // Manejador de cambio de archivo (Foto)
    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFotoFile(file);
            setPreview(URL.createObjectURL(file)); // Genera vista previa temporal
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Verificación básica para evitar NaN en el backend
        if (!productoNuevo.idUsuario) {
            alert("Por favor, selecciona un usuario.");
            return;
        }

        const formData = new FormData();
        
        // Creamos el Blob del JSON para el @RequestPart("producto")
        const productoBlob = new Blob([JSON.stringify({
            idUsuario: parseInt(productoNuevo.idUsuario),
            estado: productoNuevo.estado,
            nombre: productoNuevo.nombre,
            cpu: productoNuevo.cpu,
            descripcion: productoNuevo.descripcion
        })], { type: 'application/json' });

        formData.append("producto", productoBlob);
        
        // Solo adjuntamos "fotoFile" si el usuario seleccionó una imagen nueva
        if (fotoFile) {
            formData.append("fotoFile", fotoFile);
        } else {
            // Si el backend exige el parámetro aunque esté vacío, enviamos un Blob vacío o nada
            formData.append("fotoFile", new Blob(), ""); 
        }

        try {
            // IMPORTANTE: Tu backend espera un POST según tu controlador @PostMapping
            await productoServicio.updateProducto(id, formData);
            navigate("/admin/Lista-Activos"); 
        } catch (error) {
            console.error("Error al actualizar:", error);
            alert("❌ Error al actualizar el producto. Revisa la consola.");
        }
    };

    return (
        <div className="content-actualizar-producto">
            <div className="producto-original">
                <h1>INFORMACIÓN ACTUAL</h1>
                <div className="producto-datos">
                    <span>Estado <p>{productoactual.estado}</p></span>
                    <span>Usuario <p>{productoactual.usuario}</p></span>
                    <span>Tipo <p>{productoactual.nombre}</p></span>
                    <span>Modelo/CPU <p>{productoactual.cpu}</p></span>
                    <span style={{gridColumn: "span 2"}}>Descripción <p>{productoactual.descripcion}</p></span>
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
                    <select name="idUsuario" value={productoNuevo.idUsuario} onChange={handleChange} required>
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
                        <option value="Impresora">IMPRESORA</option>
                        <option value="CPU">CPU</option>
                        <option value="Laptop">LAPTOP</option>
                        <option value="Mouse">MOUSE</option>
                        <option value="Teclado">TECLADO</option>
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
    );
}

export default ActualizarProducto;