import { useEffect } from 'react';
import SockJS from 'sockjs-client';
import Stomp from 'stompjs';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

export const useInventorySocket = (onUpdate, deps = []) => {
    const API_URL = "http://localhost:8080";

    useEffect(() => {
        let socket = null;
        let stompClient = null;

        const conectar = () => {
            try {
                socket = new SockJS(`${API_URL}/inventario-TI`);
                stompClient = Stomp.over(socket);
                stompClient.debug = null; 

                stompClient.connect({}, () => {
                    stompClient.subscribe('/topic/admin-message', (payload) => {
                        const data = JSON.parse(payload.body);

                        if (data.tipo === "NUEVO_INCIDENTE") {
                            MySwal.fire({
                                toast: true, position: 'top-end', icon: 'error',
                                title: 'Nuevo Incidente', text: `${data.equipo} - ${data.motivo}`,
                                showConfirmButton: false, timer: 4000
                            });
                        } else if (data.tipo === "NUEVO_ACTIVO") {
                            MySwal.fire({
                                toast: true, position: 'top-end', icon: 'success',
                                title: 'Activo Registrado', text: 'Nuevo equipo añadido',
                                showConfirmButton: false, timer: 3000
                            });
                        } else if (data.tipo === "CAMBIO_ESTADO") {
                            MySwal.fire({
                                toast: true, position: 'top-end', icon: 'warning',
                                title: 'Cambio de Estado', text: `ID ${data.idActivo} actualizado a ${data.estadoActivo}`,
                                showConfirmButton: false, timer: 3000
                            });
                        }

                        // Ejecutar la función de recarga que pase el componente
                        if (onUpdate) onUpdate(data);
                    });
                }, (error) => {
                    console.warn("⚠️ WebSocket: Reconectando...");
                });
            } catch (err) {
                console.error("❌ WebSocket: Error", err);
            }
        };

        conectar();

        return () => {
            if (stompClient?.ws?.readyState === 1) {
                stompClient.disconnect();
            }
        };
    // Pasamos las dependencias para que el socket sepa cuándo refrescarse si es necesario
    }, [...deps]); 
};