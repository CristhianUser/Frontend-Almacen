import React, { useEffect, useState } from "react";
import { Smile, Meh, Frown, Search, Archive, Pencil, BookOpenText, BadgeCheck} from 'lucide-react';
import { Link } from "react-router-dom";
import productoServicio from "../../Servicios/admin/productos";
import UsuarioServicio from "../../Servicios/admin/usuarios";
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import './../../Styles/lista.css'

const ProductoList = () => {
    const [productos, setProductos] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [usuarios, setUsuarios] = useState([]);
    const [filtroUsuario, setFiltroUsuario] = useState("");
    const [filtroEstado, setFiltroEstado] = useState("");
    const [filtroTipo, setFiltroTipo] = useState("");
    const [filtroSede, setFiltroSede] = useState("");
    const [filtroArea, setFiltroArea] = useState("");
    const [verInactivos, setVerInactivos] = useState(false);
    const API_URL = "http://localhost:8080";

    const cargarProductos = (termino = "") => {
        productoServicio.allProductos(termino)
            .then(response => {
                const data = response.data;
                const lista = Array.isArray(data) ? data : (data?.content || []);
                setProductos(lista);
            })
            .catch(error => {
                console.error("Error al cargar productos:", error);
                setProductos([]);
            });
    };

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            cargarProductos(busqueda);
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [busqueda]);

    useEffect(() => {
        if (busqueda !== "") return;
        const interval = setInterval(() => {
            cargarProductos();
        }, 6000);
        return () => clearInterval(interval);
    }, [busqueda]);

    useEffect(() => {
        UsuarioServicio.allUsuario()
            .then(response => {
                const data = response.data;
                const listaValida = Array.isArray(data) ? data : (data?.content || []);
                setUsuarios(listaValida);
            })
            .catch(error => {
                console.error("Error al cargar usuarios:", error);
                setUsuarios([]);
            });
    }, []);

    const obtenerContadores = () => {
        const counts = { CPU: 0, PANTALLA: 0, TECLADO: 0, MOUSE: 0, LAPTOP: 0, IMPRESORA: 0 };
        productos.forEach(p => {
            if (counts.hasOwnProperty(p.nombre)) counts[p.nombre]++;
        });
        return counts;
    };

    const stats = obtenerContadores();

    const obtenerConteoPorUsuario = () => {
        const conteo = {};
        productos.forEach(p => {
            const user = p.usuario ? p.usuario.trim().toUpperCase() : null;
            if (user) {
                conteo[user] = (conteo[user] || 0) + 1;
            }
        });

        return conteo;
    };

    const conteosUsuarios = obtenerConteoPorUsuario();

    const obtenerContadoresSede = () => {
        const countSede = {CHORRILLOS: 0, LURIN: 0, ÑAÑA: 0, HUAYCAN: 0, JICAMARCA:0};
        productos.forEach(producto => {
            if(countSede.hasOwnProperty(producto.sede)) countSede[producto.sede]++;
        })
        return countSede;
    }

    const conteosSedes = obtenerContadoresSede();

    const obtenerContadoresArea = () => {
        const countArea = {SISTEMAS:0, OPERACIONES:0, CONTABILIDAD:0, CAJA:0, RECAUDO:0, MATENIMIENTO:0, ALMACEN:0, LIMPIEZA:0, PLAMER:0}
    }

    // Esta es la lógica que procesa los filtros en tiempo real
    const productosFiltrados = productos.filter(producto => {
        if (producto.activo === verInactivos) return false;

        if (verInactivos) {
            if (producto.activo) return false;
        } else {
            if (!producto.activo) return false;
        }

        const userProducto = (producto.usuario || "").trim().toUpperCase();
        const userFiltro = (filtroUsuario || "").trim().toUpperCase();
        const coincideUsuario = filtroUsuario === "" || userProducto === userFiltro;
        const coincideEstado = filtroEstado === "" || producto.estado === filtroEstado;
        const coincideTipo = filtroTipo === "" || producto.nombre === filtroTipo;
        const coincideArea = filtroArea === "" || producto.area === filtroArea;
        const coincideSede = filtroSede === "" || producto.sede === filtroSede;
        return coincideUsuario && coincideEstado && coincideTipo && coincideArea && coincideSede;
    });

    const limpiarFiltros = () => {
        setFiltroUsuario("");
        setFiltroEstado("");
        setFiltroTipo("");
        setFiltroArea("");
        setFiltroSede("");
        setBusqueda("");
    };

    const renderEstadoEmoji = (estado) => {
        const props = { size: 27, color: "#000", strokeWidth: 2.5 };
        switch (estado) {
            case 'EXCELENTE':
                return <Smile {...props} fill="#FFD700" />;
            case 'REGULAR':
                return <Meh {...props} fill="#3b82f6" />;
            case 'CRITICO':
                return <Frown {...props} fill="#ff0000" />;
            default:
                return null;
        }
    };

    const actualizarActivo = (producto) => {
        const titulo = producto.activo ? '¿Desactivar activo?' : '¿Reactivar activo?';
        const texto = producto.activo ? 'El activo se ocultara de la lista principal' : 'El activo volvera a la lista principal';

        Swal.fire({
            title: titulo,
            icon: 'warning',
            text: texto,
            showCancelButton: true,
            confirmButtonColor: producto.activo ? '#d33' : '#22c55e',
            confirmButtonText: producto.activo ? 'Si, desactivar' : 'Si, reactivar',
            cancelButtonColor: '#000',
            cancelButtonText: 'Cancelar'
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await productoServicio.deleteProducto(producto.id);

                    Swal.fire(producto.activo ? 'Desactivado' : 'Reactivado',
                        `El activo ha sido ${producto.activo ? 'deshabilitado' : 'habilitado'} con éxito.`,
                        'success');
                } catch (error) {
                    Swal.fire('Error', 'No se pudo eliminar el activo.', 'error');
                }
            }
        })
    }

    return (
        <div className="container-activos-admin">
            <div className="content-activos">
                <div className="titulo-content">
                    <h1 className="titulo">Lista de Activos</h1>
                    <Link className="add-btn" to="/admin/Crear-Activo">Agregar</Link>
                </div>

                <div className="search-container" style={{ margin: "20px 0", position: "relative" }}>
                    <Search
                        style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: "#888" }}
                        size={20}
                    />
                    <input
                        type="text"
                        placeholder="Buscar por dispositivo, usuario o apellido..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        className="search-input"
                        style={{
                            padding: "10px 10px 10px 40px",
                            width: "100%",
                            borderRadius: "8px",
                            border: "1px solid #ddd",
                            fontSize: "16px"
                        }}
                    />
                </div>

                <div className="filter-activos">
                    <div className="filter-container">
                        <div className="filter-usuarios" id="usuarios">
                            <span>Usuarios</span>
                            {usuarios.map(usuario => {
                                const nombreCompleto = `${usuario.nombres} ${usuario.apellidoPaterno} ${usuario.apellidoMaterno}`;
                                const totalActivos = conteosUsuarios[nombreCompleto] || 0;
                                return (
                                    <div className="input-filter-usuario" key={usuario.id}>
                                        <input
                                            type="radio"
                                            name="filtroUsuario"
                                            checked={filtroUsuario === nombreCompleto}
                                            onChange={() => setFiltroUsuario(nombreCompleto)}
                                        />
                                        <label onClick={() => setFiltroUsuario(nombreCompleto)}>
                                            {nombreCompleto}
                                        </label>
                                        <span className="user-counter">{totalActivos}</span>
                                    </div>
                                );
                            })}
                        </div>
                        <div className="filter-estados">
                            <span>Estado del Equipo</span>
                            {['EXCELENTE', 'REGULAR', 'CRITICO'].map(est => (
                                <div className="input-filter-estado" key={est}>
                                    <input
                                        type="radio"
                                        name="filtroEstado"
                                        value={est}
                                        checked={filtroEstado === est}
                                        onChange={(e) => setFiltroEstado(e.target.value)}
                                    />
                                    <label onClick={() => setFiltroEstado(est)}>{est}</label>
                                </div>
                            ))}
                        </div>
                        <div className="filter-tipo-activos">
                            <span>Tipo de Activo</span>
                            {['CPU', 'PANTALLA', 'MOUSE', 'LAPTOP', 'TECLADO', 'IMPRESORA'].map(tipo => (
                                <div className="input-filter-activo" key={tipo}>
                                    <input
                                        type="radio"
                                        name="filtroTipo"
                                        value={tipo}
                                        checked={filtroTipo === tipo}
                                        onChange={(e) => setFiltroTipo(e.target.value)}
                                    />
                                    <label onClick={() => setFiltroTipo(tipo)}>
                                        {tipo}
                                    </label>
                                    <span className="contador">{stats[tipo] || 0}</span>
                                </div>
                            ))}
                        </div>
                        <div className="filter-areas">
                            <span>Areas</span>
                            {['OPERACIONES', 'SISTEMAS', 
                              'CONTABILIDAD', 'CAJA', 
                              'RECAUDO', 'MANTENIMIENTO',
                              'ALMACEN', 'LIMPIEZA', 'PLAMER'].map(area => (
                                <div className="input-filter-area" key={area}>
                                    <input 
                                    type="radio"
                                    name="filtroArea"
                                    value={area}
                                    checked={filtroArea === area}
                                    onChange={(e) => setFiltroArea(e.target.value)}
                                    />
                                    <label onClick={() => setFiltroArea(area)}>{area}</label>
                                    <span>0</span>
                                </div>
                              ))}
                        </div>
                        <div className="filter-sedes">
                            <span>Sedes</span>
                            {['CHORRILLOS', 'JICAMARCA',
                               'ÑAÑA', 'HUAYCAN', 'LURIN'
                            ].map(local => (
                                <div className="input-filter-sede" key={local}>
                                    <input type="radio" 
                                        name="filtroSede"
                                        value={local}
                                        checked = {filtroSede === local}
                                        onChange={(e) => setFiltroSede(e.target.value)}
                                    />
                                    <label onClick={() => setFiltroSede(local)}>{local}</label>
                                    <span>0</span>
                                </div>
                            ))}
                        </div>
                        <div className="filter-estado-activo">
                            <span>Estado Activo</span>
                            <button 
                                className="btn-ctrl-activo"
                                type="button"
                                onClick={() => setVerInactivos(!verInactivos)}
                                style={{
                                    backgroundColor: verInactivos ? '#fadd39' : '#69d591',
                                    color: '#000',
                                    fontWeight: 'bold'
                                }}
                            >
                                {verInactivos ? "Ver Activos" : "Ver Archivados"}
                            </button>
                        </div>
                        <div className="filter-accion">
                            <button type="button">Filtrar</button>
                            <button type="button" onClick={limpiarFiltros}>Limpiar</button>
                        </div>
                    </div>

                    <div className="list-activos">
                        <div className="activos-flex">
                            {/* CAMBIO CLAVE: Usamos productosFiltrados en lugar de productos */}
                            {productosFiltrados.length > 0 ? (
                                productosFiltrados.map(producto => (
                                    <div className="activo-card" key={producto.id}>
                                        <div className="activo-foto">
                                            <img
                                                src={`${API_URL}${producto.foto}`}
                                                alt={producto.nombre}
                                            />
                                        </div>
                                        <div className="activo-datos">
                                            <p>{renderEstadoEmoji(producto.estado)}</p>
                                            <p>Estado: <strong>{producto.activo ? "ACTIVO" : "INACTIVO"}</strong></p>                                            
                                            <p>Usuario: <strong>{producto.usuario}</strong></p>
                                            <p>Sede: <strong>{producto.sede}</strong></p>
                                            <p>Area: <strong>{producto.area}</strong></p>
                                            <p>Activo: <strong>{producto.nombre}</strong></p>
                                            <p>Modelo: <strong>{producto.cpu}</strong></p>
                                            <p>Caracteristicas: <strong>{producto.descripcion}</strong></p>
                                        </div>
                                        <div className="activos-accion">
                                            <Link className="edit-btn" to={`/admin/activo/editar/${producto.id}`}><Pencil fill="#fadd39ff" size={24} color="#000" ></Pencil></Link>
                                            <button
                                                className="btn-toggle-activo"
                                                onClick={() => actualizarActivo(producto)}
                                                title={producto.activo ? "Desactivar" : "Reactivar"}
                                            >
                                                {producto.activo ? (
                                                    <Archive fill="#ff7878ff" size={24} color="#000" /> // Icono para eliminar
                                                ) : (
                                                    <BadgeCheck fill="#8db3f1ff" size={24} color="#000" /> // Icono para recuperar/reactivar
                                                )}
                                            </button>
                                            <Link className="history-btn"><BookOpenText fill="#69d591ff" size={24} color="#000"></BookOpenText></Link>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div style={{ textAlign: 'center', width: '100%', padding: '20px' }}>
                                    <p>No se encontraron activos que coincidan con los filtros.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProductoList;