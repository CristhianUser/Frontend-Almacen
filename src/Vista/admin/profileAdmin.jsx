import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Monitor, Users, FileBarChart, MapPin } from 'lucide-react';
import './../../Styles/profileAdmin.css';
import activoImg from './../../Imagen/activoImg.jpg'
import usuarioImg from './../../Imagen/usuarioImg.jpg'
import informeImg from './../../Imagen/informeImg.jpg'
import sedeImg from './../../Imagen/sedeImg.jpg'

const ProfileAdmin = () => {

    const secciones = [
        { id: "activos", titulo: 'ACTIVOS', img: activoImg, ruta: '/admin/Lista-Activos', icon: <Monitor size={32} /> },
        { id: "usuarios", titulo: 'USUARIOS', img: usuarioImg,ruta: '/admin/Lista-Usuarios', icon: <Users size={32} /> },
        { id: "informes", titulo: 'INFORMES', img: informeImg,ruta: '/admin/Lista-Informes', icon: <FileBarChart size={32} /> },
        { id: "sedes", titulo: 'SEDES', img: sedeImg,ruta: '/admin/sedes', icon: <MapPin size={32} /> }
    ];

    const [indice, setIndice] = useState(0);

    useEffect(() => {
        const intervalo = setInterval(() => {
            setIndice((prev) => (prev + 1) % secciones.length)
        }, 2000);
        return () => clearInterval(intervalo);
    }, [secciones.length]);

    return (
        <div className="carrusel-secciones">
            <div
                className="slider-wrapper"
                style={{ transform: `translateX(-${indice * 100}%)` }}
            >
                {secciones.map((sec) => (
                    <div className="seccion-container" key={sec.id}>
                        <div className="seccion-imagen">
                            <img src={sec.img} alt="" />
                        </div>
                        <div className="seccion-content">
                            <h2>{sec.titulo}</h2>
                            <p>Dale click al botón para que puedas ver todos los {sec.titulo.toLowerCase()}</p>
                            <Link to={sec.ruta} className="btn-seccion">
                                <span>Ver {sec.titulo}</span>
                                {sec.icon}
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

};

export default ProfileAdmin;