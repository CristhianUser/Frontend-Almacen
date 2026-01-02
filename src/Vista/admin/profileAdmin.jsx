import React from "react";
import { Link } from "react-router-dom";
import { Monitor, Users, FileBarChart, MapPin } from 'lucide-react';
import './../../Styles/profileAdmin.css';

const ProfileAdmin = () => {
    const secciones = [
        { id: "activos", titulo: 'ACTIVOS', ruta: '/admin/Lista-Activos', icon: <Monitor size={32} /> },
        { id: "usuarios", titulo: 'USUARIOS', ruta: '/admin/Lista-Usuarios', icon: <Users size={32} /> },
        { id: "informes", titulo: 'INFORMES', ruta: '/admin/Lista-Informes', icon: <FileBarChart size={32} /> },
        { id: "sedes", titulo: 'SEDES', ruta: '/admin/sedes', icon: <MapPin size={32} /> }
    ];

    return (
        <div className="profile-container">
            <div className="bento-grid">
                {secciones.map((sec) => (
                    <Link 
                        key={sec.id} 
                        to={sec.ruta} 
                        className={`bento-item ${sec.id}`}
                    >
                        <div className="bento-content">
                            <span className="bento-icon">{sec.icon}</span>
                            <p>{sec.titulo}</p>
                        </div>
                        <div className="bento-overlay"></div>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default ProfileAdmin;