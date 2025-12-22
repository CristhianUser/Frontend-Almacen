import React, { useState } from "react";
import InformeServicio from "../../Servicios/admin/informe";

const InformeCreate = () => {
    // 1. Estado para el objeto unificado (tu DTO)
    const [datos, setDatos] = useState({
        descripcion: '',
        recomendaciones: '',
        informeRequest: {
            idUsuario: '',
            motivos: [] // Aquí se guardarán los motivos agregados
        }
    });

    // 2. Estado temporal para el input de texto del motivo
    const [nuevoMotivo, setNuevoMotivo] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;
        setDatos(prev => ({ ...prev, [name]: value }));
    };

    const handleInformeChange = (e) => {
        const { name, value } = e.target;
        setDatos(prev => ({
            ...prev,
            informeRequest: {
                ...prev.informeRequest,
                [name]: name === "idUsuario" ? parseInt(value) || "" : value
            }
        }));
    };

    // 3. Función para añadir el motivo al array
    const agregarMotivo = () => {
        if (nuevoMotivo.trim() !== "") {
            setDatos(prev => ({
                ...prev,
                informeRequest: {
                    ...prev.informeRequest,
                    motivos: [...prev.informeRequest.motivos, nuevoMotivo]
                }
            }));
            setNuevoMotivo(""); // Limpiar el input después de agregar
        }
    };

    // 4. Función para eliminar un motivo de la lista (opcional pero recomendado)
    const eliminarMotivo = (indexEliminar) => {
        setDatos(prev => ({
            ...prev,
            informeRequest: {
                ...prev.informeRequest,
                motivos: prev.informeRequest.motivos.filter((_, index) => index !== indexEliminar)
            }
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await InformeServicio.createInforme(datos);
            alert("¡Informe y Observación creados con éxito!");
        } catch (error) {
            console.error("error", error);
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            <h2>Crear Informe y Observación</h2>
            <form onSubmit={handleSubmit}>
                {/* ID Usuario */}
                <input 
                    name="idUsuario" 
                    type="number" 
                    placeholder="ID del Usuario" 
                    onChange={handleInformeChange} 
                />

                {/* Motivos - Sección Especial */}
                <div style={{ margin: '10px 0' }}>
                    <input 
                        type="text" 
                        value={nuevoMotivo} 
                        placeholder="Escribe un motivo..." 
                        onChange={(e) => setNuevoMotivo(e.target.value)} 
                    />
                    <button type="button" onClick={agregarMotivo}>Añadir Motivo</button>
                    
                    <ul>
                        {datos.informeRequest.motivos.map((m, index) => (
                            <li key={index}>
                                {m} <button type="button" onClick={() => eliminarMotivo(index)}>x</button>
                            </li>
                        ))}
                    </ul>
                </div>

                <textarea name="descripcion" placeholder="Descripción" onChange={handleChange} />
                <textarea name="recomendaciones" placeholder="Recomendaciones" onChange={handleChange} />

                <button type="submit">Guardar Todo</button>
            </form>
        </div>
    );
};

export default InformeCreate;