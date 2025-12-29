import React, { useState } from "react";
import InformeServicio from "../../Servicios/admin/informe";
import { useNavigate } from "react-router-dom";

const InformeCreate = () => {
    // 1. Estado para el objeto unificado (tu DTO)
    const [datos, setDatos] = useState({
        estado: '',
        idActivo: '',
        motivo: '',
        descripcion: '',
        recomendaciones: '',
    });
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const generarInforme = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        setIsLoading(true); 

        try {
            const response = await InformeServicio.createInforme;
        } catch (error) {
            
        }
    }
};

export default InformeCreate;