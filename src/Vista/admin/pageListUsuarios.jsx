import React, { useEffect, useState } from "react";
import './../../Styles/listUsuarios.css';
import { Search } from 'lucide-react';
import UsuarioServicio from "../../Servicios/admin/usuarios";

const UsuarioList = () => {
    // ESTADOS:
    // 'usuarios' guarda lo que viene de la base de datos (la verdad del servidor)
    const [usuarios, setUsuarios] = useState([]);
    // 'busqueda' controla el input de texto (filtro por servidor)
    const [busqueda, setBusqueda] = useState("");
    // 'sedeSeleccionada' controla los radio buttons (filtro por cliente)
    const [sedeSeleccionada, setSedeSeleccionada] = useState("");

    // FUNCIÓN DE CARGA: Trae los datos del servidor
    const cargarUsuario = (termino = "") => {
        UsuarioServicio.allUsuario(termino)
            .then(response => {
                const data = response.data;
                // Maneja si la respuesta es un array o un objeto de paginación
                const lista = Array.isArray(data) ? data : (data?.content || []);
                setUsuarios(lista);
            }).catch(error => {
                console.error("Error al cargar:", error);
                setUsuarios([]);
            });
    };

    // EFECTO 1: Búsqueda (Server-side)
    // Se dispara cada vez que 'busqueda' cambia. Tiene un delay (debounce) para no saturar la API.
    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            cargarUsuario(busqueda);
        }, 500);
        return () => clearTimeout(delayDebounceFn);
    }, [busqueda]);

    // EFECTO 2: Auto-refresco
    // Solo funciona si el usuario NO está buscando nada.
    useEffect(() => {
        if (busqueda !== "") return;
        const interval = setInterval(() => {
            cargarUsuario();
        }, 10000);
        return () => clearInterval(interval);
    }, [busqueda]);

    // LÓGICA DE FILTRADO (Client-side):
    // Creamos una nueva lista basada en 'usuarios' pero filtrada por la sede elegida.
    const usuariosAMostrar = usuarios.filter(usuario => {
        // Si no hay ninguna sede seleccionada, dejamos pasar a todos (true)
        if (sedeSeleccionada === "") return true;
        // Comparamos la sede del usuario con la seleccionada (limpiando espacios y mayúsculas)
        return (usuario.sede || "").trim().toUpperCase() === sedeSeleccionada.toUpperCase();
    });

    return (
        <div className="container-usuarios">
            <div className="usuarios-content">
                <div className="titulo-content">
                    <h1 className="titulo">Lista de Usuarios</h1>
                    <button className="add-btn">Agregar</button>
                </div>

                <div className="container-usuarios-lista">
                    <div className="filtro-usuarios">
                        
                        {/* INPUT DE BÚSQUEDA: Conectado a 'busqueda' y con su 'onChange' */}
                        <div className="search-input">
                            <Search />
                            <input 
                                type="text" 
                                value={busqueda}
                                onChange={(e) => setBusqueda(e.target.value)} 
                                placeholder="Busca al usuario..." 
                            />
                        </div>

                        {/* LISTA DE SEDES: Radio Buttons controlados */}
                        <div className="filtro-sedes">
                            <div>
                                <span>Lista de Sedes</span>
                                {/* Botón para resetear el filtro de sede */}
                                {sedeSeleccionada && (
                                    <button onClick={() => setSedeSeleccionada("")} className="btn-limpiar">Limpiar</button>
                                )}
                            </div>
                            {['CHORRILLOS', 'JICAMARCA', 'LURIN', 'HUAYCAN'].map(sede => (
                                <div className="input-filtro-sede" key={sede}>
                                    <input 
                                        id={sede} 
                                        type="radio" 
                                        name="sede-grupo" 
                                        value={sede}
                                        // IMPORTANTE: checked debe comparar con el estado actual
                                        checked={sedeSeleccionada === sede}
                                        onChange={(e) => setSedeSeleccionada(e.target.value)}
                                    />
                                    <label htmlFor={sede}>{sede}</label>
                                    <span>0</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* RENDERIZADO DE RESULTADOS:
                        Usamos 'usuariosAMostrar' (la lista filtrada) en lugar de 'usuarios' */}
                    <div className="usuarios-registrados">
                        {usuariosAMostrar.length > 0 ? (
                            usuariosAMostrar.map(usuario => (
                                <div className="usuario-content" key={usuario.id}>
                                    <span><strong>{usuario.nombres} {usuario.apellidoPaterno} {usuario.apellidoMaterno}</strong></span>
                                    <span>Sede: <strong>{usuario.sede}</strong></span>
                                    <span>Area: <strong>{usuario.area}</strong></span>
                                    <span>Doc/Usuario: <strong>{usuario.numeroDoc}</strong></span>
                                </div>
                            ))
                        ) : (
                            <div className="no-data">
                                <p>No se encontraron resultados para esta búsqueda o sede.</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UsuarioList;