import React, { useEffect } from "react";
import { useState } from "react";
import ProductoServicioUser from "../../Servicios/usuario/productos"

const ListaActivoByUsuario = () => {

    const [activos, setActivos] = useState([]);

    useEffect = (() => {
        ProductoServicioUser.allProductosByUsuario().then(response => {
            const data = response.data;
            const lista = Array.isArray(data);
            setActivos(lista);
        })
            .catch(error => {
                console.error("Error al cargar usuarios:", error);
                setActivos([]);
            })
    }, []);

    return (
        <div className="lista-activos-usuario">
            
        </div>
    )

}