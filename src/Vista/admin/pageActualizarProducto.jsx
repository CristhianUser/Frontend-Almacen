import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import productoServicio from "../../Servicios/admin/productos";
import UsuarioServicio from "../../Servicios/admin/usuarios";

const ActualizarProducto = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const API_URL = "http://localhost:8080";

    const [productoactual, setDatos] = useState({
        estado: '',
        nombre: '',
        cpu: '',
        descripcion: '',
        usuario: ''
    });

    const [usuarios, setUsuario] = useState([]);
    const [fotoFile, setFotoFile] = useState(null); // Para la nueva foto
    const [preview, setPreview] = useState(null);   // Para ver la nueva foto
    const [fotoActual, setFotoActual] = useState(""); // Para mostrar la foto que ya existe
    const [productoNuevo, setNuevo] = useState({
        idUsuario: '',
        estado: '',
        nombre: '',
        cpu: '',
        descripcion: '',
    });

    useEffect(() => {
        productoServicio.findById(id).then(response => {
            const p = response.data;
            setDatos({
                estado: p.estado,
                usuario: p.usuario,
                nombre: p.nombre,
                cpu: p.cpu,
                descripcion: p.descripcion
            });
            setFotoActual(p.foto);
        }).catch(err => console.error("Error al obtener producto", err));
    }, [id]);

    useEffect(() => {
        UsuarioServicio.allUsuario().then(response => {
            // Guardamos el array completo de usuarios
            setUsuario(response.data);
        }).catch(err => console.error("Error al cargar los usuarios", err));
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setDatos(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setFotoFile(file);
        setPreview(URL.createObjectURL(file)); // Vista previa de la nueva
    };

    const formData = new FormData();
    const productoBlob = new Blob([JSON.stringify({
        idUsuario: parseInt(productoNuevo.idUsuario) || "",
        estado: productoNuevo.estado,
        nombre: productoNuevo.nombre,
        cpu: productoNuevo.cpu,
        descripcion: productoNuevo.descripcion
    })], { type: 'application/json' })

    return (
        <div className="content-actualizar-producto">
            <div className="producto-original">
                <h1>ACTUALIZAR PRODUCTO</h1>
                <div className="producto-datos">
                    <span>Estado <p>{productoactual.estado}</p></span>
                    <span>Usuario Vinculado <p>{productoactual.usuario}</p></span>
                    <span>Tipo de Activo  <p>{productoactual.nombre}</p></span>
                    <span>Caracteristicas<p>{productoactual.cpu}</p></span>
                    <span>Descripción <p>{productoactual.descripcion}</p></span>
                </div>
                <div className="producto-foto">
                    {fotoActual && (
                        <img src={`${API_URL}${fotoActual}`} alt="Actual" width="200" />
                    )}
                </div>
            </div>

            <div className="form-actualizar">
                <div className="input-actualizar">
                    <label htmlFor="">Actualiza el estado</label>
                    <select name="estado" id="">
                        <option value="EXCELENTE">EXCELENTE</option>
                        <option value="REGULAR">REGULAR</option>
                        <option value="CRITICO">CRITICO</option>
                    </select>
                </div>
                <div className="input-actualizar">
                    <label>Asignar a Usuario</label>
                    <select
                        name="idUusario"
                        value={usuarios.id} // Aquí usa el ID (ej: 5)
                        onChange={handleChange}
                    >
                        <option value={usuarios.id} disabled>SELECCIONA UN NUEVO USUARIO</option>
                        {usuarios.map(u => (
                            <option key={u.id} value={u.id}>
                                {u.nombres} {u.apellidoPaterno} {u.apellidoMaterno}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="input-actualizar">
                    <label htmlFor="">Modifica tu activo</label>
                    <select name="nombre" id="">
                        <option value="Impresora">IMPRESORA</option>
                        <option value="CPU">CPU</option>
                        <option value="Laptop">LAPTOP</option>
                        <option value="Mouse">MOUSE</option>
                        <option value="Teclado">TECLADO</option>
                    </select>
                </div>
                <div className="input-actualizar">
                    <label htmlFor="">Caracteristicas</label>
                    <input name="cpu" type="text" placeholder="MODELO/MARCA/ETC" />
                </div>
                <div className="input-actualizar">
                    <label htmlFor="">Descripcion</label>
                    <input type="text" name="descripcion" placeholder="DESCRIBE TU ACTIVO" />
                </div>
                <div className="input-actualizar">
                    <label htmlFor="">Foto</label>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        required
                    />
                </div>
            </div>
        </div>
    )
}

export default ActualizarProducto;