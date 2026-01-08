import { useEffect, useState } from "react";
import auth from "../../Servicios/auth/auth";
import { IdCard, LockKeyhole } from 'lucide-react'
import { decodeToken } from "../../JwtUtils/jwt";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../Context/authcontext";
import './../../Styles/login.css';
import loginImage from './../../Imagen/login.jpg';


const AuthLogin = () => {
    const navigate = useNavigate();
    const [datos, setDatos] = useState({ documento: '', contraseña: '' });
    const [alerta, setAlerta] = useState(null); // Unificamos el nombre a 'alerta'
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();

    const handleChange = (e) => {
        setDatos({
            ...datos,
            [e.target.name]: e.target.value
        });
    };

    const handleSignIn = async (e) => {
        e.preventDefault();
        setAlerta(null);
        setIsLoading(true);

        try {
            const response = await auth.signIn(datos);
            const { accessToken, refreshToken } = response.data;
            const tokenPayload = decodeToken(accessToken);

            if (tokenPayload && tokenPayload.TypeUser) {
                const roles = tokenPayload.TypeUser;
                login(accessToken, refreshToken);

                setAlerta({ texto: "Acceso concedido. Redirigiendo...", tipo: "exito" });

                setTimeout(() => {
                    if (roles.includes('ADMIN') || roles.includes('ROLE_ADMIN')) {
                        navigate('/admin/profile');
                    } else {
                        navigate('/user/profile');
                    }
                }, 1000);
            } else {
                setAlerta({ texto: "Error: El token no contiene roles válidos.", tipo: "error" });
            }
        } catch (err) {
            let textoError = "Ocurrió un error inesperado en el servidor";

            if (err.response) {
                console.log("Status del error:", err.response.status);
                console.log("Cuerpo del error:", err.response.data);

                if (err.response.data && err.response.data.message) {
                    textoError = err.response.data.message;
                }
                else if (typeof err.response.data === "string" && err.response.data.length > 0) {
                    textoError = err.response.data;
                }
                else if (err.response.status === 403) {
                    textoError = "Credenciales incorrectas o cuenta bloqueada.";
                } else if (err.response.status === 401) {
                    textoError = "No autorizado. Revisa tu documento y contraseña.";
                }
            } else if (err.request) {
                textoError = "No se pudo conectar con el servidor. Verifica tu conexión.";
            }

            setAlerta({ texto: textoError, tipo: "error" });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-content">
                <div className="login-form">
                    <h2>Inicio de Sesión</h2>
                    <p>Ingresa tus credenciales para acceder al sistema</p>

                    <form onSubmit={handleSignIn}>
                        <div className={`form-group-log ${datos.documento ? 'active' : ''}`}>
                            <IdCard size={20} />
                            <input
                                type="text"
                                name="documento"
                                placeholder="Documento || Usuario"
                                value={datos.documento}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className={`form-group-log ${datos.contraseña ? 'active' : ''}`}>
                            <LockKeyhole size={20} />
                            <input
                                type="password"
                                name="contraseña"
                                placeholder="Contraseña"
                                value={datos.contraseña}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <button type="submit" disabled={isLoading}>
                            {isLoading ? 'Verificando...' : 'Iniciar Sesión'}
                        </button>
                    </form>

                    {/* RENDERIZADO DE LA ALERTA */}
                    {alerta && (
                        <div style={{
                            color: alerta.tipo === 'exito' ? '#2ecc71' : '#ff4d4d',
                            fontWeight: 'bold',
                            marginTop: '15px',
                            padding: '12px',
                            backgroundColor: alerta.tipo === 'exito' ? 'rgba(46, 204, 113, 0.1)' : 'rgba(255, 77, 77, 0.1)',
                            borderRadius: '8px',
                            border: `1px solid ${alerta.tipo === 'exito' ? '#2ecc71' : '#ff4d4d'}`,
                            fontSize: '14px',
                            textAlign: 'center'
                        }}>
                            {alerta.texto}
                        </div>
                    )}
                </div>
                <div className="login-image">
                    <img src={loginImage} alt="Login" />
                </div>
            </div>
        </div>
    );
};

export default AuthLogin;