import React, { useEffect, useState } from "react";
import './../../Styles/listUsuarios.css';
import { Search, Plus, MapPin, Building, Briefcase, ShieldCheck, UserCircle } from 'lucide-react';
import UsuarioServicio from "../../Servicios/admin/usuarios";

const UsuarioList = () => {
    const [usuarios, setUsuarios] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [sedeSeleccionada, setSedeSeleccionada] = useState("");

    const cargarUsuario = (termino = "") => {
        UsuarioServicio.allUsuario(termino)
            .then(response => {
                const data = response.data;
                const lista = Array.isArray(data) ? data : (data?.content || []);
                setUsuarios(lista);
            }).catch(error => {
                console.error("Error al cargar:", error);
                setUsuarios([]);
            });
    };

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            cargarUsuario(busqueda);
        }, 500);
        return () => clearTimeout(delayDebounceFn);
    }, [busqueda]);

    useEffect(() => {
        if (busqueda !== "") return;
        const interval = setInterval(() => {
            cargarUsuario();
        }, 10000);
        return () => clearInterval(interval);
    }, [busqueda]);

    const usuariosAMostrar = usuarios.filter(usuario => {
        if (sedeSeleccionada === "") return true;
        return (usuario.sede || "").trim().toUpperCase() === sedeSeleccionada.toUpperCase();
    });

    return (
        <div className="container-usuarios">
            <div className="usuarios-content">
                <header className="header-seccion">
                    <div className="titulo-wrapper">
                        <h1 className="titulo">Gestión de Usuarios</h1>
                        <span className="badge-count">{usuariosAMostrar.length} registros</span>
                    </div>
                    <button className="add-btn-primary">
                        <Plus size={20} />
                        <span>Nuevo Usuario</span>
                    </button>
                </header>

                <div className="layout-gestion">
                    <aside className="sidebar-filtros">
                        <div className="search-container-modern">
                            <Search size={20} className="search-icon-fixed" />
                            <input
                                type="text"
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)}
                                placeholder="Buscar por nombre o DNI..."
                            />
                        </div>

                        <div className="filtro-sedes-container">
                            <div className="filtro-header">
                                <h3>Sedes</h3>
                                {sedeSeleccionada && (
                                    <button onClick={() => setSedeSeleccionada("")} className="btn-reset">Limpiar</button>
                                )}
                            </div>
                            <div className="opciones-sedes">
                                {['CHORRILLOS', 'JICAMARCA', 'LURIN', 'HUAYCAN'].map(sede => (
                                    <label key={sede} className={`sede-item ${sedeSeleccionada === sede ? 'active' : ''}`}>
                                        <input
                                            type="radio"
                                            name="sede-grupo"
                                            value={sede}
                                            checked={sedeSeleccionada === sede}
                                            onChange={(e) => setSedeSeleccionada(e.target.value)}
                                        />
                                        <span className="sede-text">{sede}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                    </aside>

                    <main className="usuarios-grid-area">
                        {usuariosAMostrar.length > 0 ? (
                            <div className="grid-cards">
                                {usuariosAMostrar.map(usuario => (
                                    <div className="card-usuario-modern" key={usuario.id}>
                                        <div className="card-header-user">
                                            <div className="avatar-circle">
                                                {usuario.nombres.charAt(0)}
                                            </div>
                                            <div className="user-info-base">
                                                <h4>{usuario.nombres} {usuario.apellidoPaterno} {usuario.apellidoMaterno}</h4>
                                                <span className="user-id">DNI: {usuario.numeroDoc}</span>
                                            </div>
                                        </div>

                                        <div className="card-body-details">
                                            <div className="detail-row"><MapPin size={14} /> <span>{usuario.sede}</span></div>
                                            <div className="detail-row"><Briefcase size={14} /> <span>{usuario.area}</span></div>
                                            <div className="detail-row"><Building size={14} /> <span>{usuario.empresa}</span></div>
                                            <div className="detail-row full-width">
                                                <ShieldCheck size={14} />
                                                <div className="role-tags-container">
                                                    {usuario.roles?.map((rol, i) => (
                                                        <span key={i} className="tag-blue">{rol}</span>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="empty-state">
                                <UserCircle size={60} strokeWidth={1} />
                                <p>No se encontraron colaboradores</p>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default UsuarioList;