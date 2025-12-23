import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import productoServicio from "../../Servicios/admin/productos";
import UsuarioServicio from "../../Servicios/admin/usuarios";

const ActualizarProducto = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const API_URL = "http://localhost:8080";

    // Datos que solo sirven para mostrar lo que ya existe (Lectura)
    const [productoactual, setDatos] = useState({
        estado: '', nombre: '', cpu: '', descripcion: '', usuario: ''
    });

    // Datos que se van a enviar (Escritura)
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

    useEffect(() => {
        productoServicio.findById(id).then(response => {
            const p = response.data;
            setDatos({
                estado: p.estado,
                usuario: p.usuario || "Sin asignar", // Ajusta según tu API
                nombre: p.nombre,
                cpu: p.cpu,
                descripcion: p.descripcion
            });
            // Pre-llenamos el formulario con los valores actuales por si el usuario no cambia todo
            setNuevo({
                idUsuario: p.usuario || "",
                estado: p.estado,
                nombre: p.nombre,
                cpu: p.cpu,
                descripcion: p.descripcion
            });
            setFotoActual(p.foto);
        }).catch(err => console.error("Error al obtener producto", err));
    }, [id]);

    useEffect(() => {
        UsuarioServicio.allUsuario().then(response => {
            setUsuarios(response.data);
        }).catch(err => console.error("Error al cargar los usuarios", err));
    }, []);

    // CORRECCIÓN: Actualiza productoNuevo, que es lo que se envía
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
        e.preventDefault(); // IMPORTANTE: Evita que la página se recargue

        const formData = new FormData();
        const productoBlob = new Blob([JSON.stringify({
            idUsuario: parseInt(productoNuevo.idUsuario),
            estado: productoNuevo.estado,
            nombre: productoNuevo.nombre,
            cpu: productoNuevo.cpu,
            descripcion: productoNuevo.descripcion
        })], { type: 'application/json' });

        formData.append("producto", productoBlob);
        
        // Solo enviamos la foto si el usuario seleccionó una nueva
        if (fotoFile) {
            formData.append("fotoFile", fotoFile);
        }

        try {
            await productoServicio.updateProducto(id, formData);
            alert("Producto actualizado con éxito");
            navigate("/listProductos"); // Redirigir tras éxito
        } catch (error) {
            console.error("Error al actualizar", error);
            alert("Error al actualizar el producto");
        }
    };

    return (
        <div className="content-actualizar-producto">
            <div className="producto-original">
                <h1>ACTUALIZAR PRODUCTO</h1>
                <div className="producto-datos">
                    <span>Estado <p>{productoactual.estado}</p></span>
                    <span>Usuario Vinculado <p>{productoactual.usuario}</p></span>
                    <span>Tipo <p>{productoactual.nombre}</p></span>
                    <span>Características <p>{productoactual.cpu}</p></span>
                    <span>Descripción <p>{productoactual.descripcion}</p></span>
                </div>
                <div className="producto-foto">
                    <p>Foto Actual:</p>

                    {fotoActual && <img src={`${API_URL}${fotoActual}`} alt="Actual" width="150" />}
                    
                    {preview && (
                        <div style={{marginTop: "10px"}}>
                            <p>Nueva Foto:</p>
                            <img src={preview} alt="Vista previa" width="150" style={{border: "2px solid blue"}} />
                        </div>
                    )}
                </div>
            </div>

            {/* Envolvemos en un FORM para usar el onSubmit */}
            <form className="form-actualizar" onSubmit={handleSubmit}>
                <div className="input-actualizar">
                    <label>Actualiza el estado</label>
                    <select name="estado" value={productoNuevo.estado} onChange={handleChange}>
                        <option value="" disabled>Seleccione...</option>
                        <option value="EXCELENTE">EXCELENTE</option>
                        <option value="REGULAR">REGULAR</option>
                        <option value="CRITICO">CRITICO</option>
                    </select>
                </div>

                <div className="input-actualizar">
                    <label>Asignar a Usuario</label>
                    <select name="idUsuario" value={productoNuevo.idUsuario} onChange={handleChange}>
                        <option value="">Selecciona un usuario</option>
                        {usuarios.map(u => (
                            <option key={u.id} value={u.id}>
                                {u.nombres} {u.apellidoPaterno}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="input-actualizar">
                    <label>Modifica tu activo</label>
                    <select name="nombre" value={productoNuevo.nombre} onChange={handleChange}>
                        <option value="Impresora">IMPRESORA</option>
                        <option value="CPU">CPU</option>
                        <option value="Laptop">LAPTOP</option>
                    </select>
                </div>

                <div className="input-actualizar">
                    <label>Características</label>
                    <input name="cpu" type="text" value={productoNuevo.cpu} onChange={handleChange} />
                </div>

                <div className="input-actualizar">
                    <label>Descripción</label>
                    <input type="text" name="descripcion" value={productoNuevo.descripcion} onChange={handleChange} />
                </div>

                <div className="input-actualizar">
                    <label>Nueva Foto (Opcional)</label>
                    <input type="file" accept="image/*" onChange={handleFileChange} />
                </div>

                <button type="submit" className="btn-guardar">GUARDAR CAMBIOS</button>
            </form>
        </div>
    );
}

export default ActualizarProducto;