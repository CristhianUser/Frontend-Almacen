import axios from "axios";
import http from "../../JwtUtils/api"

class ProductoServicioUser {

    allProductosByUsuario() {
        return http.get('api/user/v1/mis-activos');
    }

    createProductosByUsuario(datos) {
        return http.post('api/user/v1/crear-activo', datos);
    }

    actualizarEstadoActivo(id, nuevoEstado) {
        return http.patch(`api/user/v1/${id}/estado`, { estado: nuevoEstado })
    }

    archivarActivo(id) {
        return http.patch(`api/user/v1/archivarActivo/${id}`);
    }

}

export default new ProductoServicioUser();