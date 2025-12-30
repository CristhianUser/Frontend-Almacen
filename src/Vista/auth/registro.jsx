import { useState } from "react";
import auth from "../../Servicios/auth/auth";
import { User, LockKeyhole } from 'lucide-react'
import { useNavigate } from "react-router-dom";
import registroImage from './../../Imagen/login.jpg'
import './../../Styles/registro.css'

const AuthRegistro = () => {
    const [datos, setDatos] = useState({ dni: '', password: '' });
    const [mensaje, setMensaje] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const navigate = useNavigate();

    const handleChange = (e) => {
        setDatos({
            ...datos,
            [e.target.name]: e.target.value
        });
    };

    const handleSignUp = async (e) => {
        // Bloqueo preventivo redundante
        if (e && e.preventDefault) e.preventDefault();

        setMensaje(null);
        setIsLoading(true);

        try {
            console.log("Intentando conectar a Spring Boot...");
            const response = await auth.signUpUser(datos);
            console.log("Respuesta recibida:", response.data);

            navigate("/login");
            setMensaje("¡Usuario registrado con éxito!");
            setDatos({ dni: '', password: '' });
        } catch (error) {
            console.error("Error detectado:", error);
            const errorMsg = error.response?.data?.message || 'Error de conexión / Servidor apagado';
            setMensaje(`Error: ${errorMsg}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="registro-container">
            <div className="registro-content">
                <div className="registro-form">
                    <h2>Regístrate</h2>
                    <p>Ingresa tus datos para poder acceder al sistema</p>
                    <form>
                        <div className={`form-group-reg ${datos.dni ? 'active' : ''}`}>
                            <User size={20} />
                            <input
                                type="text"
                                name="dni"
                                value={datos.dni}
                                onChange={handleChange}
                                autoComplete="off"
                                required
                            />
                        </div>

                        <div className={`form-group-reg ${datos.password ? 'active' : ''}`}>
                            <LockKeyhole size={20} />
                            <input
                                type="password"
                                name="password"
                                value={datos.password}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {/* 💡 CAMBIO CRUCIAL: type="button" y onClick */}
                        <button
                            type="button"
                            onClick={handleSignUp}
                            disabled={isLoading}
                        >
                            {isLoading ? 'Procesando...' : 'Registrar'}
                        </button>
                    </form>

                    {mensaje && (
                        <p style={{
                            color: mensaje.includes("éxito") ? 'green' : 'red',
                            fontWeight: 'bold',
                            marginTop: '15px'
                        }}>
                            {mensaje}
                        </p>
                    )}
                </div>
                <div className="registro-image">
                    <img src={registroImage} alt="" />
                </div>
            </div>
        </div>
    );
};

export default AuthRegistro;