import React, { useEffect, useState } from "react";
import { Smile, Meh, Frown, Search, Archive, Pencil, BookOpenText, BadgeCheck, FileSpreadsheet, FileText, RotateCcw } from 'lucide-react';
import { Link } from "react-router-dom";
import productoServicio from "../../Servicios/admin/productos";
import UsuarioServicio from "../../Servicios/admin/usuarios";
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import './../../Styles/lista.css';
import { useInventorySocket } from "../hooks/socketInventario";

import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

const MySwal = withReactContent(Swal);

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
        productoServicio.allProductos(termino).then(response => {
            const data = response.data;
            const lista = Array.isArray(data) ? data : (data?.content || []);
            setProductos(lista);
        }).catch(error => {
            console.error("Error al cargar productos:", error);
            setProductos([]);
        });
    };

    useEffect(() => {
        const intervalo = setInterval(() => {
            cargarProductos(busqueda);
        }, 8000);
        return () => clearInterval(intervalo);
    }, [busqueda]);

    useInventorySocket(() => cargarProductos(busqueda));

    useEffect(() => {
        const delay = setTimeout(() => cargarProductos(busqueda), 300);
        return () => clearTimeout(delay);
    }, [busqueda]);

    useEffect(() => {
        UsuarioServicio.allUsuario().then(res => {
            const data = res.data;
            setUsuarios(Array.isArray(data) ? data : (data?.content || []));
        });
    }, []);

    // --- FUNCIONES DE EXPORTACIÓN CON FILTROS ---

    const exportToExcel = () => {
        // Usamos productosFiltrados para que el Excel respete los filtros de la interfaz
        const dataToExport = productosFiltrados.map(p => ({
            Nombre: p.nombre,
            CPU: p.cpu,
            Usuario: p.usuario,
            Sede: p.sede,
            Area: p.area,
            Estado: p.estado,
            Edad: p.edad,
            Registro: new Date(p.fechaRegistro).toLocaleDateString()
        }));

        const worksheet = XLSX.utils.json_to_sheet(dataToExport);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Inventario");
        XLSX.writeFile(workbook, `Reporte_Inventario_${new Date().toLocaleDateString()}.xlsx`);
    };

    const exportToPDF = () => {
        const doc = new jsPDF();
        const tableColumn = ["Nombre", "CPU", "Usuario", "Sede", "Area", "Estado"];
        const tableRows = [];

        productosFiltrados.forEach(p => {
            const rowData = [
                p.nombre,
                p.cpu,
                p.usuario,
                p.sede,
                p.area,
                p.estado
            ];
            tableRows.push(rowData);
        });

        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 20,
            theme: 'grid'
        });

        doc.text("Reporte de Inventario Filtrado", 14, 15);
        doc.save(`Reporte_Inventario_${new Date().toLocaleDateString()}.pdf`);
    };

    // --------------------------------------------

    const actualizarActivo = (producto) => {
        const titulo = producto.activo ? '¿Archivar Activo?' : '¿Reactivar Activo?';
        MySwal.fire({
            title: titulo,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: producto.activo ? '#ef4444' : '#22c55e',
            confirmButtonText: 'Sí, confirmar'
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await productoServicio.deleteProducto(producto.id);
                    cargarProductos(busqueda);
                    MySwal.fire('¡Éxito!', 'Estado actualizado.', 'success');
                } catch (error) {
                    MySwal.fire('Error', 'No se pudo actualizar.', 'error');
                }
            }
        });
    };

    const productosFiltrados = productos.filter(p => {
        if (verInactivos) { if (p.activo) return false; }
        else { if (!p.activo) return false; }
        const userProducto = (p.usuario || "").trim().toUpperCase();
        const userFiltro = (filtroUsuario || "").trim().toUpperCase();
        return (filtroUsuario === "" || userProducto === userFiltro) &&
            (filtroEstado === "" || p.estado === filtroEstado) &&
            (filtroTipo === "" || p.nombre === filtroTipo) &&
            (filtroArea === "" || p.area === filtroArea) &&
            (filtroSede === "" || p.sede === filtroSede);
    });

    const stats = (() => {
        const counts = { CPU: 0, PANTALLA: 0, TECLADO: 0, MOUSE: 0, LAPTOP: 0, IMPRESORA: 0 };
        productos.forEach(p => { if (counts.hasOwnProperty(p.nombre)) counts[p.nombre]++; });
        return counts;
    })();

    const conteosUsuarios = (() => {
        const conteo = {};
        productos.forEach(p => {
            const user = p.usuario ? p.usuario.trim().toUpperCase() : null;
            if (user) conteo[user] = (conteo[user] || 0) + 1;
        });
        return conteo;
    })();

    const conteosSedes = (() => {
        const countSede = { CHORRILLOS: 0, LURIN: 0, ÑAÑA: 0, HUAYCAN: 0, JICAMARCA: 0 };
        productos.forEach(p => {
            const sedeKey = p.sede?.toUpperCase();
            if (countSede.hasOwnProperty(sedeKey)) countSede[sedeKey]++;
        });
        return countSede;
    })();

    const conteosAreas = (() => {
        const countArea = { SISTEMAS: 0, OPERACIONES: 0, CONTABILIDAD: 0, CAJA: 0, RECAUDO: 0, MANTENIMIENTO: 0, ALMACEN: 0, LIMPIEZA: 0, PLAMER: 0 };
        productos.forEach(p => {
            const areaKey = p.area?.toUpperCase();
            if (countArea.hasOwnProperty(areaKey)) countArea[areaKey]++;
        });
        return countArea;
    })();

    const limpiarFiltros = () => {
        setFiltroUsuario(""); setFiltroEstado(""); setFiltroTipo(""); setFiltroArea(""); setFiltroSede(""); setBusqueda("");
    };

    const renderEstadoEmoji = (estado) => {
        const props = { size: 27, color: "#000", strokeWidth: 2.5 };
        switch (estado) {
            case 'EXCELENTE': return <Smile {...props} fill="#FFD700" />;
            case 'REGULAR': return <Meh {...props} fill="#3b82f6" />;
            case 'CRITICO': return <Frown {...props} fill="#ff0000" />;
            default: return null;
        }
    };

    return (
        <div className="container-activos-admin">
            <div className="content-activos">
                <div className="titulo-content">
                    <h1 className="titulo">Gestión de Inventario <span>({productosFiltrados.length})</span></h1>
                    <div className="header-actions">
                        <button onClick={exportToExcel} className="export-btn excel"><FileSpreadsheet size={20} /> Excel</button>
                        <button onClick={exportToPDF} className="export-btn pdf"><FileText size={20} /> PDF</button>
                        <Link className="add-btn" to="/admin/Crear-Activo">Agregar</Link>
                    </div>
                </div>

                <div className="search-bar-container">
                    <Search className="search-icon" size={20} />
                    <input
                        type="text"
                        placeholder="Buscar activo..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        className="search-input"
                    />
                </div>

                <div className="main-inventory-grid">
                    <aside className="filter-sidebar">
                        <div className="filter-section">
                            <span className="section-title">Vista</span>
                            <button className={`view-toggle ${verInactivos ? 'is-red' : 'is-green'}`} onClick={() => setVerInactivos(!verInactivos)}>
                                {verInactivos ? "Viendo: Archivados" : "Viendo: Activos"}
                            </button>
                        </div>

                        <div className="filter-section scrollable">
                            <span className="section-title">Usuarios</span>
                            {usuarios.map(u => {
                                const nombre = `${u.nombres} ${u.apellidoPaterno} ${u.apellidoMaterno}`.trim().toUpperCase();
                                return (
                                    <label key={u.id} className="radio-label">
                                        <input type="radio" name="fUser" checked={filtroUsuario === nombre} onChange={() => setFiltroUsuario(nombre)} />
                                        <span>{nombre} <strong>({conteosUsuarios[nombre] || 0})</strong></span>
                                    </label>
                                );
                            })}
                        </div>

                        <div className="filter-section">
                            <span className="section-title">Estado</span>
                            {['EXCELENTE', 'REGULAR', 'CRITICO'].map(est => (
                                <label key={est} className="radio-label">
                                    <input type="radio" name="fEst" checked={filtroEstado === est} onChange={() => setFiltroEstado(est)} />
                                    <span>{est}</span>
                                </label>
                            ))}
                        </div>

                        <div className="filter-section">
                            <span className="section-title">Tipo</span>
                            {['CPU', 'PANTALLA', 'MOUSE', 'LAPTOP', 'TECLADO', 'IMPRESORA'].map(tipo => (
                                <label key={tipo} className="radio-label">
                                    <input type="radio" name="fTipo" checked={filtroTipo === tipo} onChange={() => setFiltroTipo(tipo)} />
                                    <span>{tipo} <strong>({stats[tipo] || 0})</strong></span>
                                </label>
                            ))}
                        </div>

                        <div className="filter-section scrollable">
                            <span className="section-title">Áreas</span>
                            {['OPERACIONES', 'SISTEMAS', 'CONTABILIDAD', 'CAJA', 'RECAUDO', 'MANTENIMIENTO', 'ALMACEN', 'LIMPIEZA', 'PLAMER'].map(area => (
                                <label key={area} className="radio-label">
                                    <input type="radio" name="fArea" checked={filtroArea === area} onChange={() => setFiltroArea(area)} />
                                    <span>{area} <strong>({conteosAreas[area] || 0})</strong></span>
                                </label>
                            ))}
                        </div>

                        <div className="filter-section">
                            <span className="section-title">Sedes</span>
                            {['CHORRILLOS', 'LURIN', 'ÑAÑA', 'HUAYCAN', 'JICAMARCA'].map(local => (
                                <label key={local} className="radio-label">
                                    <input type="radio" name="fSede" checked={filtroSede === local} onChange={() => setFiltroSede(local)} />
                                    <span>{local} <strong>({conteosSedes[local] || 0})</strong></span>
                                </label>
                            ))}
                        </div>

                        <button className="reset-btn" onClick={limpiarFiltros}><RotateCcw size={16} /> Limpiar</button>
                    </aside>

                    <main className="assets-grid">
                        {productosFiltrados.map(p => (
                            <div className="asset-card" key={p.id}>
                                <div className="asset-img-container">
                                    <img src={`${API_URL}${p.foto}`} alt={p.nombre} />
                                    <div className="status-emoji">{renderEstadoEmoji(p.estado)}</div>
                                </div>
                                <div className="asset-info">
                                    <span className="badge-name">{p.nombre}</span>
                                    <h3>{p.cpu}</h3>
                                    <div className="asset-details">
                                        <p><span>Usuario:</span> {p.usuario}</p>
                                        <p><span>Sede/Área:</span> {p.sede} / {p.area}</p>
                                        <p><span>Edad:</span> {p.edad} años</p>
                                        <p><span>Descripción:</span> {p.descripcion}</p>
                                        <p><span>Registro:</span> {new Date(p.fechaRegistro).toLocaleDateString()}</p>
                                        <p><span>Estado</span></p>
                                        <p className={`estado estado-${p.activo ? 'activo' : 'archivado'}`}></p>
                                    </div>
                                </div>
                                <div className="asset-actions">
                                    <Link className="act-edit" to={`/admin/activo/editar/${p.id}`}><Pencil size={18} /></Link>
                                    <button className="act-toggle" onClick={() => actualizarActivo(p)}>
                                        {p.activo ? <Archive size={18} /> : <BadgeCheck size={18} />}
                                    </button>
                                    <Link className="act-history" to={`/admin/historial-activo/${p.id}`}><BookOpenText size={18} /></Link>
                                </div>
                            </div>
                        ))}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default ProductoList;