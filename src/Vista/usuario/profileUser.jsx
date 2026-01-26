import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Monitor, FileBarChart, PlusCircle, ArrowUpRight } from 'lucide-react';
import './../../Styles/profileUser.css';

import activoImg from './../../Imagen/activoImg.jpg';
import informeImg from './../../Imagen/informeImg.jpg';

const ProfileUser = () => {
    const [indice, setIndice] = useState(0);

    const secciones = [
        { 
            id: "activos", 
            titulo: 'Mis Activos', 
            descripcion: 'Revisa los equipos asignados a tu nombre y su estado actual.',
            img: activoImg, 
            ruta: '/user/mis-activos', 
            crear: '/user/crear-activo', 
            icon: <Monitor size={28} />,
            color: '#6366f1' 
        },
        { 
            id: "informes", 
            titulo: 'Mis Informes', 
            descripcion: 'Genera reportes de incidencias o solicita soporte técnico.',
            img: informeImg, 
            ruta: '/user/mis-informes', 
            crear: '/user/crear-informe', 
            icon: <FileBarChart size={28} />,
            color: '#8b5cf6' 
        },
    ];

    const siguienteSlide = useCallback(() => {
        setIndice((prev) => (prev + 1) % secciones.length);
    }, [secciones.length]);

    useEffect(() => {
        const intervalo = setInterval(siguienteSlide, 6000); // Un poco más lento para leer bien
        return () => clearInterval(intervalo);
    }, [siguienteSlide]);

    return (
        <div className="user-hero">
            {/* Progreso Visual Superior */}
            <div className="progress-bar-container">
                {secciones.map((_, i) => (
                    <div 
                        key={i} 
                        className={`progress-step ${i === indice ? 'active' : ''}`}
                        onClick={() => setIndice(i)}
                    />
                ))}
            </div>

            <div className="user-slider" style={{ transform: `translateX(-${indice * 100}%)` }}>
                {secciones.map((sec) => (
                    <div className="user-slide-item" key={sec.id}>
                        <div className="user-slide-bg">
                            <img src={sec.img} alt="" className={indice === secciones.indexOf(sec) ? 'zoom-effect' : ''} />
                            <div className="user-overlay"></div>
                        </div>

                        <div className="user-slide-content">
                            <div className="user-card-glass">
                                <div className="user-icon-box" style={{ backgroundColor: sec.color }}>
                                    {sec.icon}
                                </div>
                                <h2>{sec.titulo}</h2>
                                <p>{sec.descripcion}</p>
                                
                                <div className="user-actions">
                                    <Link to={sec.ruta} className="user-btn primary">
                                        <span>Ver Listado</span>
                                        <ArrowUpRight size={18} />
                                    </Link>
                                    
                                    <Link to={sec.crear} className="user-btn secondary">
                                        <PlusCircle size={18} />
                                        <span>Crear uno nuevo</span>
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ProfileUser;