import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Package, User, PenTool, Database, Info, Image as ImageIcon, CheckCircle } from 'lucide-react';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import productoServicio from "../../Servicios/admin/productos";
import UsuarioServicio from "../../Servicios/admin/usuarios";
import activoImage from './../../Imagen/fondo.jpg';
import './../../Styles/crear.css';

const MySwal = withReactContent(Swal);

const ProductoCreate = () => {
    const navigate = useNavigate();
    const [datos, setDatos] = useState({
        idUsuario: '', nombre: '', estado: '', cpu: '', descripcion: '', edad: '',
    });
    const [usuarios, setUsuarios] = useState([]);
    const [fotoFile, setFotoFile] = useState(null);
    const [preview, setPreview] = useState(null); // Para la vista previa
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        UsuarioServicio.allUsuario().then(res => setUsuarios(res.data))
            .catch(() => MySwal.fire('Error', 'No se pudieron cargar los usuarios', 'error'));
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setDatos(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        setFotoFile(file);
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => setPreview(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!fotoFile) {
            MySwal.fire('Atención', 'Selecciona una imagen para el activo', 'warning');
            return;
        }

        setIsLoading(true);
        MySwal.fire({
            title: 'Registrando...',
            didOpen: () => Swal.showLoading(),
            allowOutsideClick: false
        });

        const formData = new FormData();
        const productoData = { ...datos, idUsuario: parseInt(datos.idUsuario) };
        const productoBlob = new Blob([JSON.stringify(productoData)], { type: 'application/json' });

        formData.append("fotoFile", fotoFile);
        formData.append("producto", productoBlob);

        try {
            await productoServicio.createProducto(formData);
            MySwal.fire({ icon: 'success', title: '¡Activo Creado!', showConfirmButton: false, timer: 1500 });
            navigate("/admin/Lista-Activos");
        } catch (error) {
            MySwal.fire('Error', 'No se pudo procesar el registro', 'error');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="create-page-wrapper">
            <div className="split-container">
                {/* Lado Izquierdo: Formulario */}
                <div className="form-section">
                    <div className="form-header">
                        <Package className="header-icon" />
                        <div>
                            <h1>Nuevo Activo</h1>
                            <p>Completa la información técnica del equipo</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} className="styled-form">
                        <div className="input-group">
                            <label><User size={16} /> Responsable</label>
                            <select name="idUsuario" value={datos.idUsuario} onChange={handleChange} required>
                                <option value="">Selecciona un usuario</option>
                                {usuarios.map(u => (
                                    <option key={u.id} value={u.id}>{u.nombres} {u.apellidoPaterno} {u.apellidoMaterno}</option>
                                ))}
                            </select>
                        </div>

                        <div className="grid-inputs">
                            <div className="input-group">
                                <label><Database size={16} /> Categoría</label>
                                <select name="nombre" value={datos.nombre} onChange={handleChange} required>
                                    <option value="">Tipo</option>
                                    <option value="CPU">CPU</option>
                                    <option value="LAPTOP">LAPTOP</option>
                                    <option value="PANTALLA">PANTALLA</option>
                                    <option value="TECLADO">TECLADO</option>
                                    <option value="MOUSE">MOUSE</option>
                                    <option value="IMPRESORA">IMPRESORA</option>
                                </select>
                            </div>
                            <div className="input-group">
                                <label><Info size={16} /> Estado</label>
                                <select name="estado" value={datos.estado} onChange={handleChange} required>
                                    <option value="">Estado</option>
                                    <option value="EXCELENTE">Excelente</option>
                                    <option value="REGULAR">Regular</option>
                                    <option value="CRITICO">Crítico</option>
                                </select>
                            </div>
                        </div>

                        <div className="input-group">
                            <label><PenTool size={16} /> Modelo / CPU</label>
                            <input type="text" name="cpu" onChange={handleChange} placeholder="Ej: HP ProBook 450 G8" required />
                        </div>

                        <div className="input-group">
                            <label>Características Técnicas</label>
                            <textarea name="descripcion" onChange={handleChange} rows="3" placeholder="RAM, Procesador, Almacenamiento..." required />
                        </div>

                        <div className="file-upload-section">
                            <label className="file-label">
                                <ImageIcon size={20} />
                                <span>{fotoFile ? 'Imagen Seleccionada' : 'Subir Imagen del Activo'}</span>
                                <input type="file" accept="image/*" onChange={handleFileChange} />
                            </label>
                        </div>

                        <button type="submit" className="submit-btn" disabled={isLoading}>
                            {isLoading ? 'Guardando...' : 'Confirmar Registro'}
                        </button>
                    </form>
                </div>

                {/* Lado Derecho: Visualización */}
                <div className="visual-section">
                    <img src={preview || activoImage} alt="Preview" className={preview ? 'img-preview' : 'img-default'} />
                    {!preview && <div className="img-overlay-text">Vista Previa del Activo</div>}
                </div>
            </div>
        </div>
    );
}

export default ProductoCreate;