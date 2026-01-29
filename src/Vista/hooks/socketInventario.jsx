import { useEffect } from 'react';
import SockJS from 'sockjs-client';
import Stomp from 'stompjs';
import Swal from 'sweetalert2';
import withReactContent from 'sweetalert2-react-content';

const MySwal = withReactContent(Swal);

// Configuración de estilos y contenido por tipo de mensaje
const alertConfig = {
    NUEVO_INCIDENTE: (data) => ({
        icon: 'error',
        customClass: { popup: 'swal-toast-alert' },
        html: `
            <div class="custom-notification">
                <h1 class="title-incident">Incidente Detectado</h1>
                <span class="subtitle">${data.area}</span>
                <p class="description">Equipo: <strong>${data.equipo}</strong> - ${data.motivo}</p>
            </div>`
    }),
    NUEVO_ACTIVO: (data) => ({
        icon: 'success',
        customClass: { popup: 'swal-toast-create' },
        html: `
            <div class="custom-notification">
                <h1 class="title-create">Nuevo Activo</h1>
                <span class="subtitle">Registrado por: ${data.usuario}</span>
                <p class="description">Se ha añadido un <strong>${data.equipo}</strong> al inventario.</p>
            </div>`
    }),
    CAMBIO_ESTADO: (data) => ({
        icon: 'info',
        customClass: { popup: 'swal-toast-status' },
        html: `
            <div class="custom-notification">
                <h1 class="title-status">Estado Actualizado</h1>
                <span class="subtitle">${data.usuario}</span>
                <p class="description">El activo <strong>${data.activo}</strong> cambió a <span class="badge-status">${data.estadoActivo}</span></p>
            </div>`
    })
};

export const useInventorySocket = (onUpdate, deps = []) => {
    const API_URL = "http://localhost:8080";

    useEffect(() => {
        let socket = new SockJS(`${API_URL}/inventario-TI`);
        let stompClient = Stomp.over(socket);
        stompClient.debug = null;

        stompClient.connect({}, () => {
            stompClient.subscribe('/topic/admin-message', (payload) => {
                const data = JSON.parse(payload.body);
                
                // Obtenemos la configuración según el tipo
                const configBuilder = alertConfig[data.tipo];
                
                if (configBuilder) {
                    const config = configBuilder(data);
                    MySwal.fire({
                        toast: true,
                        position: 'top-end',
                        showConfirmButton: false,
                        timer: 60000, 
                        timerProgressBar: true,
                        ...config
                    });
                }

                if (onUpdate) onUpdate(data);
            });
        });

        return () => {
            if (stompClient?.ws?.readyState === 1) stompClient.disconnect();
        };
    }, [...deps]);
};