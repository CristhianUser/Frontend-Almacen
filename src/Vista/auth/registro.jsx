import { useState } from "react";
import auth from "../../Servicios/auth/auth";
import { User, LockKeyhole, CircleUserRound, MapPinHouse, UserSearch, Loader2, Building2 } from 'lucide-react'
import { useNavigate } from "react-router-dom";
import registroImage from './../../Imagen/login.jpg'
import './../../Styles/registro.css'

const AuthRegistro = () => {
    const [datos, setDatos] = useState({
        dni: '', empresa: '', nombres: '', apellidoPaterno: '',
        apellidoMaterno: '', sede: '', area: '', password: ''
    });
    const [mensaje, setMensaje] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (e) => {
        setDatos({ ...datos, [e.target.name]: e.target.value });
    };

    const handleSignUp = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        setMensaje(null);
        setIsLoading(true);

        if (!datos.dni.trim() || !datos.nombres.trim() || !datos.apellidoPaterno.trim() ||
            !datos.apellidoMaterno.trim() || !datos.password.trim()) {
            setMensaje({ texto: "Por favor completa todos los campos requeridos.", tipo: "error" });
            setIsLoading(false);
            return;
        }

        try {
            await auth.signUpUser(datos);
            setMensaje({ texto: "¡Usuario registrado con éxito!", tipo: "exito" });
            setTimeout(() => navigate("/login"), 1500);
        } catch (error) {
            let textoAMostrar = "Error en el servidor";
            if (error.response?.data?.message) textoAMostrar = error.response.data.message;
            else if (error.response?.status === 403) textoAMostrar = "El usuario ya existe.";
            setMensaje({ texto: textoAMostrar, tipo: "error" });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="registro-container">
            <div className="registro-content">
                <div className="registro-form-section">
                    <header className="reg-header">
                        <h2>Crear Cuenta</h2>
                        <p>Únete al sistema de gestión de activos</p>
                    </header>

                    <form className="grid-form" onSubmit={handleSignUp}>
                        <div className={`form-group-reg full-width ${datos.dni ? 'active' : ''}`}>
                            <CircleUserRound size={18} />
                            <input type="text" name="dni" value={datos.dni} placeholder="DNI / Usuario" onChange={handleChange} required />
                        </div>

                        <div className={`form-group-reg full-width ${datos.empresa ? 'active' : ''}`}>
                            <Building2 size={18} />
                            <select
                                name="empresa"
                                value={datos.empresa}
                                onChange={handleChange}
                                required
                                className="select-custom"
                            >
                                <option value="" disabled>Seleccion tu empresa</option>
                                <option value="ETUL4SA">ETUL4SA</option>
                                <option value="CNA">CNA</option>
                            </select>
                        </div>

                        <div className={`form-group-reg ${datos.nombres ? 'active' : ''}`}>
                            <User size={18} />
                            <input type="text" name="nombres" value={datos.nombres} placeholder="Nombres" onChange={handleChange} required />
                        </div>

                        <div className={`form-group-reg ${datos.apellidoPaterno ? 'active' : ''}`}>
                            <User size={18} />
                            <input type="text" name="apellidoPaterno" value={datos.apellidoPaterno} placeholder="A. Paterno" onChange={handleChange} required />
                        </div>

                        <div className={`form-group-reg ${datos.apellidoMaterno ? 'active' : ''}`}>
                            <User size={18} />
                            <input type="text" name="apellidoMaterno" value={datos.apellidoMaterno} placeholder="A. Materno" onChange={handleChange} required />
                        </div>

                        <div className={`form-group-reg ${datos.sede ? 'active' : ''}`}>
                            <MapPinHouse size={18} />
                            <input type="text" name="sede" value={datos.sede} placeholder="Sede" onChange={handleChange} required />
                        </div>

                        <div className={`form-group-reg ${datos.area ? 'active' : ''}`}>
                            <UserSearch size={18} />
                            <input type="text" name="area" value={datos.area} placeholder="Área" onChange={handleChange} required />
                        </div>

                        <div className={`form-group-reg ${datos.password ? 'active' : ''}`}>
                            <LockKeyhole size={18} />
                            <input type="password" name="password" value={datos.password} placeholder="Contraseña" onChange={handleChange} required />
                        </div>

                        <button type="submit" className="btn-reg" disabled={isLoading}>
                            {isLoading ? <Loader2 className="spin" size={20} /> : 'Finalizar Registro'}
                        </button>
                    </form>

                    {mensaje && (
                        <div className={`msg-alerta ${mensaje.tipo}`}>
                            {mensaje.texto}
                        </div>
                    )}
                </div>

                <div className="registro-visual">
                    <img src={registroImage} alt="Registro" />
                    <div className="visual-text">
                        <h3>Gestión Centralizada</h3>
                        <p>Control total de hardware y software.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthRegistro;