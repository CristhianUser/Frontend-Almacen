import React, { useEffect, useState } from "react";
import { Smile, Meh, Frown, Search, Archive, Pencil, BookOpenText, BadgeCheck, FileSpreadsheet, FileText } from 'lucide-react';
import { Link } from "react-router-dom";
import productoServicio from "../../Servicios/admin/productos";
import UsuarioServicio from "../../Servicios/admin/usuarios";
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';
import './../../Styles/lista.css';

import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable'; // Importación directa del plugin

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

    // --- LÓGICA DE EXPORTACIÓN ---
    const exportarExcel = () => {
        if (productosFiltrados.length === 0) return Swal.fire("Aviso", "No hay datos para exportar", "info");
        
        const data = productosFiltrados.map(p => ({
            Activo: p.nombre,
            Usuario: p.usuario,
            Sede: p.sede,
            Area: p.area,
            Estado: p.estado,
            Modelo: p.cpu,
            Edad: p.edad + " años",
            Registro: new Date(p.fechaRegistro).toLocaleDateString()
        }));
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Inventario");
        XLSX.writeFile(wb, "Reporte_Inventario.xlsx");
    };

    const exportarPDF = () => {
        if (productosFiltrados.length === 0) return Swal.fire("Aviso", "No hay datos para exportar", "info");

        const doc = new jsPDF();
        
        // Título del PDF
        doc.setFontSize(18);
        doc.text("Reporte de Inventario de Activos", 14, 20);
        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`Fecha de generación: ${new Date().toLocaleDateString()}`, 14, 30);

        // Columnas y Filas
        const tableColumn = ["ACTIVO", "USUARIO", "SEDE", "AREA", "ESTADO", "MODELO", "EDAD EQUIPO", "OPERATIVO"];
        const tableRows = productosFiltrados.map(p => [
            p.nombre, 
            p.usuario, 
            p.sede, 
            p.area, 
            p.estado,
            p.cpu || 'N/A',
            p.edad + " años",
            p.activo ? "OPERATIVO" : "DE BAJA"
        ]);

        // Ejecutar la tabla usando la función importada directamente
        autoTable(doc, {
            head: [tableColumn],
            body: tableRows,
            startY: 35,
            theme: 'grid',
            headStyles: { fillColor: [196, 62, 28] }, 
            styles: { fontSize: 9 }
        });

        doc.save("Reporte_Inventario.pdf");
    };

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
        const interval = setInterval(() => { cargarProductos(); }, 6000);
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

    // --- CONTADORES ---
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

    const productosFiltrados = productos.filter(producto => {
        if (verInactivos) { if (producto.activo) return false; } 
        else { if (!producto.activo) return false; }

        const userProducto = (producto.usuario || "").trim().toUpperCase();
        const userFiltro = (filtroUsuario || "").trim().toUpperCase();
        
        return (filtroUsuario === "" || userProducto === userFiltro) &&
               (filtroEstado === "" || producto.estado === filtroEstado) &&
               (filtroTipo === "" || producto.nombre === filtroTipo) &&
               (filtroArea === "" || producto.area === filtroArea) &&
               (filtroSede === "" || producto.sede === filtroSede);
    });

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

    const actualizarActivo = (producto) => {
        const titulo = producto.activo ? '¿Desactivar activo?' : '¿Reactivar activo?';
        Swal.fire({
            title: titulo,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: producto.activo ? '#d33' : '#22c55e',
            confirmButtonText: 'Confirmar'
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    await productoServicio.deleteProducto(producto.id);
                    cargarProductos();
                    Swal.fire('Éxito', '', 'success');
                } catch (error) { Swal.fire('Error', '', 'error'); }
            }
        });
    };

    return (
        <div className="container-activos-admin">
            <div className="content-activos">
                <div className="titulo-content">
                    <h1 className="titulo">Lista de Activos <span>({productos.length})</span></h1>
                    <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                        <button onClick={exportarExcel} className="edit-btn" style={{ background: '#1d6f42', border: 'none', cursor: 'pointer', padding: '8px', borderRadius: '5px' }} title="Exportar Excel">
                            <FileSpreadsheet size={24} color="#fff" />
                        </button>
                        <button onClick={exportarPDF} className="edit-btn" style={{ background: '#c43e1c', border: 'none', cursor: 'pointer', padding: '8px', borderRadius: '5px' }} title="Exportar PDF">
                            <FileText size={24} color="#fff" />
                        </button>
                        <Link className="add-btn" to="/admin/Crear-Activo">Agregar</Link>
                    </div>
                </div>

                <div className="search-container" style={{ margin: "20px 0", position: "relative" }}>
                    <Search style={{ position: "absolute", left: "10px", top: "50%", transform: "translateY(-50%)", color: "#888" }} size={20} />
                    <input
                        type="text"
                        placeholder="Buscar por dispositivo, usuario o apellido..."
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                        className="search-input"
                        style={{ padding: "10px 10px 10px 40px", width: "100%", borderRadius: "8px", border: "1px solid #ddd", fontSize: "16px" }}
                    />
                </div>

                <div className="filter-activos">
                    <div className="filter-container">
                        <div className="filter-usuarios" id="usuarios">
                            <span>Usuarios</span>
                            {usuarios.map(usuario => {
                                const nombreCompleto = `${usuario.nombres} ${usuario.apellidoPaterno} ${usuario.apellidoMaterno}`.trim().toUpperCase();
                                return (
                                    <div className="input-filter-usuario" key={usuario.id}>
                                        <input type="radio" name="filtroUsuario" checked={filtroUsuario === nombreCompleto} onChange={() => setFiltroUsuario(nombreCompleto)} />
                                        <label onClick={() => setFiltroUsuario(nombreCompleto)}>{nombreCompleto}</label>
                                        <strong className="usuario-contador">({conteosUsuarios[nombreCompleto] || 0})</strong>
                                    </div>
                                );
                            })}
                        </div>
                        
                        <div className="filter-estados">
                            <span>Estado del Equipo</span>
                            {['EXCELENTE', 'REGULAR', 'CRITICO'].map(est => (
                                <div className="input-filter-estado" key={est}>
                                    <input type="radio" name="filtroEstado" checked={filtroEstado === est} onChange={(e) => setFiltroEstado(e.target.value)} value={est} />
                                    <label onClick={() => setFiltroEstado(est)}>{est}</label>
                                </div>
                            ))}
                        </div>

                        <div className="filter-tipo-activos">
                            <span>Tipo de Activo</span>
                            {['CPU', 'PANTALLA', 'MOUSE', 'LAPTOP', 'TECLADO', 'IMPRESORA'].map(tipo => (
                                <div className="input-filter-activo" key={tipo}>
                                    <input type="radio" name="filtroTipo" checked={filtroTipo === tipo} onChange={(e) => setFiltroTipo(e.target.value)} value={tipo} />
                                    <label onClick={() => setFiltroTipo(tipo)}>{tipo}</label>
                                    <strong className="activo-contador">({stats[tipo] || 0})</strong>
                                </div>
                            ))}
                        </div>

                        <div className="filter-areas">
                            <span>Areas</span>
                            {['OPERACIONES', 'SISTEMAS', 'CONTABILIDAD', 'CAJA', 'RECAUDO', 'MANTENIMIENTO', 'ALMACEN', 'LIMPIEZA', 'PLAMER'].map(area => (
                                <div className="input-filter-area" key={area}>
                                    <input type="radio" name="filtroArea" checked={filtroArea === area} onChange={(e) => setFiltroArea(e.target.value)} value={area} />
                                    <label onClick={() => setFiltroArea(area)}>{area}</label>
                                    <strong className="area-contador">({conteosAreas[area] || 0})</strong>
                                </div>
                            ))}
                        </div>

                        <div className="filter-sedes">
                            <span>Sedes</span>
                            {['CHORRILLOS', 'JICAMARCA', 'ÑAÑA', 'HUAYCAN', 'LURIN'].map(local => (
                                <div className="input-filter-sede" key={local}>
                                    <input type="radio" name="filtroSede" checked={filtroSede === local} onChange={(e) => setFiltroSede(e.target.value)} value={local} />
                                    <label onClick={() => setFiltroSede(local)}>{local}</label>
                                    <strong className="sede-contador">({conteosSedes[local] || 0})</strong>
                                </div>
                            ))}
                        </div>

                        <div className="filter-estado-activo">
                            <span>Estado Activo</span>
                            <button className="btn-ctrl-activo" type="button" onClick={() => setVerInactivos(!verInactivos)} style={{ backgroundColor: verInactivos ? '#22c55e' : '#ff4d4d', fontWeight: 'bold' }}>
                                {verInactivos ? "Ver Activos" : "Ver Archivados"}
                            </button>
                        </div>
                        <div className="filter-accion">
                            <button type="button" onClick={limpiarFiltros}>Limpiar Filtros</button>
                        </div>
                    </div>

                    <div className="list-activos">
                        <div className="activos-flex">
                            {productosFiltrados.length > 0 ? (
                                productosFiltrados.map(producto => (
                                    <div className="activo-card" key={producto.id}>
                                        <div className="activo-foto">
                                            <img src={`${API_URL}${producto.foto}`} alt={producto.nombre} />
                                        </div>
                                        <div className="activo-datos">
                                            <p>{renderEstadoEmoji(producto.estado)}</p>
                                            <p>Estado: <strong>{producto.activo ? "ACTIVO" : "INACTIVO"}</strong></p>
                                            <p>Usuario: <strong>{producto.usuario}</strong></p>
                                            <p>Sede: <strong>{producto.sede}</strong></p>
                                            <p>Area: <strong>{producto.area}</strong></p>
                                            <p>Activo: <strong>{producto.nombre}</strong></p>
                                            <p>Caracteristicas: <strong>{producto.descripcion}</strong></p>
                                            <p>Modelo: <strong>{producto.cpu}</strong></p>
                                            <p>Edad Equipo: <strong>{producto.edad} años</strong></p>
                                            <p>Fecha Registro : <strong>{new Date(producto.fechaRegistro).toLocaleString()}</strong> </p>
                                        </div>
                                        <div className="activos-accion">
                                            <Link className="btn-editar-activo" to={`/admin/activo/editar/${producto.id}`}><Pencil fill="#ffec83" size={24} color="#000" /></Link>
                                            <button className="btn-toggle-activo" onClick={() => actualizarActivo(producto)}>
                                                {producto.activo ? <Archive fill="#ff7878ff" size={24} color="#000" /> : <BadgeCheck fill="#8db3f1ff" size={24} color="#000" />}
                                            </button>
                                            <Link className="btn-historial-activo" to={`/admin/historial-activo/${producto.id}`}><BookOpenText fill="#69d591ff" size={24} color="#000" /></Link>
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