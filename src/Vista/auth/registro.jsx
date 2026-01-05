import { useState } from "react";
import auth from "../../Servicios/auth/auth";
import { User, LockKeyhole, IdCard } from 'lucide-react'
import { useNavigate } from "react-router-dom";
import registroImage from './../../Imagen/login.jpg'
import './../../Styles/registro.css'

const AuthRegistro = () => {
    const [datos, setDatos] = useState({ dni: '', nombres: '', apellidos: '', password: '' });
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
        if (e && e.preventDefault) e.preventDefault();

        setMensaje(null);
        setIsLoading(true);

        try {
            const response = await auth.signUpUser(datos);
            setDatos({ dni: '', nombres: '', apellidos: '', password: '' });
            setMensaje({ texto: "¡Usuario registrado con éxito!", tipo: "exito" });
            setTimeout(() => navigate("/login"), 1500);
        } catch (error) {
            let textoAMostrar = "Ocurrió un error en el servidor";

            if (error.response) {
                console.log("Cuerpo del error:", error.response.data);

                // 1. Si Spring envía el objeto estándar de error
                if (error.response.data && error.response.data.message) {
                    textoAMostrar = error.response.data.message;
                }
                // 2. Si Spring envía solo el string (debido al throw)
                else if (typeof error.response.data === 'string' && error.response.data.length > 0) {
                    textoAMostrar = error.response.data;
                }
                // 3. Si el status es 403 (Forbidden) y el cuerpo viene vacío
                else if (error.response.status === 403) {
                    textoAMostrar = "Error, ya existe un usuario con esas credenciales registrado";
                }
            } else if (error.request) {
                textoAMostrar = "No se pudo conectar con el servidor.";
            }

            setMensaje({ texto: textoAMostrar, tipo: "error" });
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
                            <IdCard size={20} />
                            <input
                                type="text"
                                name="dni"
                                value={datos.dni}
                                placeholder="Ej. 74653210 && Angel123"
                                onChange={handleChange}
                                autoComplete="off"
                                required
                            />
                        </div>

                        <div className={`form-group-reg ${datos.nombres ? 'active' : ''}`}>
                            <User size={20} />
                            <input
                                type="text"
                                name="nombres"
                                placeholder="Ej. Luis Angel"
                                value={datos.nombres}
                                onChange={handleChange}
                                autoComplete="off"
                                required
                            />
                        </div>

                        <div className={`form-group-reg ${datos.apellidos ? 'active' : ''}`}>
                            <User size={20} />
                            <input
                                type="text"
                                name="apellidos"
                                value={datos.apellidos}
                                onChange={handleChange}
                                placeholder="Ej. Nuñez Adriano"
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
                                placeholder="***********"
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
                            color: mensaje.tipo === 'exito' ? '#2ecc71' : '#ff4d4d', // Colores según tipo
                            fontWeight: 'bold',
                            marginTop: '15px',
                            padding: '10px',
                            backgroundColor: mensaje.tipo === 'exito' ? 'rgba(46, 204, 113, 0.1)' : 'rgba(255, 77, 77, 0.1)',
                            borderRadius: '5px',
                            border: `1px solid ${mensaje.tipo === 'exito' ? '#2ecc71' : '#ff4d4d'}`
                        }}>
                            {mensaje.texto} {/* <--- IMPORTANTE: Usar .texto */}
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