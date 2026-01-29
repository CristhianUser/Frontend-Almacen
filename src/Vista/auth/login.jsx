import { useState } from "react";
import auth from "../../Servicios/auth/auth";
import { IdCard, LockKeyhole, Loader2 } from 'lucide-react'; // Añadí Loader2 para el feedback
import { decodeToken } from "../../JwtUtils/jwt";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../Context/authcontext";
import './../../Styles/login.css';
import loginImage from './../../Imagen/login.jpg';

const AuthLogin = () => {
    const navigate = useNavigate();
    const [datos, setDatos] = useState({ documento: '', contraseña: '' });
    const [alerta, setAlerta] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();

    const handleChange = (e) => {
        setDatos({ ...datos, [e.target.name]: e.target.value });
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
            let textoError = "Error inesperado en el servidor";
            if (err.response?.data?.message) {
                textoError = err.response.data.message;
            } else if (err.response?.status === 403) {
                textoError = "Credenciales incorrectas o cuenta bloqueada.";
            } else if (err.request) {
                textoError = "Error de conexión con el servidor.";
            }
            setAlerta({ texto: textoError, tipo: "error" });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-content">
                <div className="login-form-section">
                    <div className="login-header">
                        <h2>Bienvenido</h2>
                        <p>Ingresa tus credenciales para acceder al sistema</p>
                    </div>

                    <form onSubmit={handleSignIn} className="form-wrapper">
                        <div className={`form-group-log ${datos.documento ? 'active' : ''}`}>
                            <IdCard size={20} className="icon-login" />
                            <input
                                type="text"
                                name="documento"
                                placeholder="Documento o Usuario"
                                value={datos.documento}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className={`form-group-log ${datos.contraseña ? 'active' : ''}`}>
                            <LockKeyhole size={20} className="icon-login" />
                            <input
                                type="password"
                                name="contraseña"
                                placeholder="Contraseña"
                                value={datos.contraseña}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <button type="submit" className="btn-submit" disabled={isLoading}>
                            {isLoading ? <Loader2 className="spinner" size={18} /> : 'Iniciar Sesión'}
                        </button>
                    </form>

                    {alerta && (
                        <div className={`alerta-msg ${alerta.tipo}`}>
                            {alerta.texto}
                        </div>
                    )}
                </div>

                <div className="login-image-section">
                    <img src={loginImage} alt="Login Visual" />
                    <div className="image-overlay">
                        <h3>Gestión de Activos</h3>
                        <span>v2.0.26</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AuthLogin;