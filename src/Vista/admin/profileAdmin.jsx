import React, { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Monitor, Users, FileBarChart, MapPin, ArrowRight } from 'lucide-react';
import './../../Styles/ProfileAdmin.css';

// Importaciones (Asegúrate de que las rutas sean correctas)
import activoImg from './../../Imagen/activoImg.jpg';
import usuarioImg from './../../Imagen/usuarioImg.jpg';
import informeImg from './../../Imagen/informeImg.jpg';
import sedeImg from './../../Imagen/sedeImg.jpg';

const ProfileAdmin = () => {
    const [indice, setIndice] = useState(0);
    
    const secciones = [
        { id: "activos", titulo: 'Activos', subtitulo: 'Gestión de Inventario', img: activoImg, ruta: '/admin/Lista-Activos', icon: <Monitor />, color: '#3b82f6' },
        { id: "usuarios", titulo: 'Usuarios', subtitulo: 'Control de Accesos', img: usuarioImg, ruta: '/admin/Lista-Usuarios', icon: <Users />, color: '#10b981' },
        { id: "informes", titulo: 'Informes', subtitulo: 'Análisis de Datos', img: informeImg, ruta: '/admin/Lista-Informes', icon: <FileBarChart />, color: '#f59e0b' },
        { id: "sedes", titulo: 'Sedes', subtitulo: 'Ubicaciones Físicas', img: sedeImg, ruta: '/admin/sedes', icon: <MapPin />, color: '#ef4444' }
    ];

    const siguienteSlide = useCallback(() => {
        setIndice((prev) => (prev + 1) % secciones.length);
    }, [secciones.length]);

    useEffect(() => {
        const intervalo = setInterval(siguienteSlide, 5000);
        return () => clearInterval(intervalo);
    }, [siguienteSlide]);

    return (
        <div className="admin-hero">
            <div className="nav-dots">
                {secciones.map((_, i) => (
                    <div 
                        key={i} 
                        className={`dot ${i === indice ? 'active' : ''}`}
                        onClick={() => setIndice(i)}
                    />
                ))}
            </div>

            <div className="slider-main" style={{ transform: `translateX(-${indice * 100}%)` }}>
                {secciones.map((sec) => (
                    <div className="slide-item" key={sec.id}>
                        <div className="slide-bg">
                            {/* ERROR CORREGIDO: Ahora usa sec.img */}
                            <img src={sec.img} alt={sec.titulo} loading="eager" />
                            <div className="overlay"></div>
                        </div>

                        <div className="slide-content">
                            <span className="category-tag" style={{ color: sec.color }}>
                                {sec.icon} {sec.subtitulo}
                            </span>
                            <h2 className="slide-title">{sec.titulo}</h2>
                            <p className="slide-description">
                                Administra de manera centralizada todos los recursos de {sec.titulo.toLowerCase()} del sistema con reportes en tiempo real.
                            </p>
                            
                            <Link to={sec.ruta} className="modern-btn">
                                <span>Explorar Sección</span>
                                <ArrowRight className="icon-arrow" size={20} />
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ProfileAdmin;