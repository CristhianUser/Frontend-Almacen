import axios from "axios";
import http from "../../JwtUtils/api"

class ProductoServicioUser{

    allProductosByUsuario(){
        return http.get('api/user/v1/mis-activos');
    }

    createProductosByUsuario(datos){
        return http.post('api/user/v1/crear-activo', datos);
    }

}

export default new ProductoServicioUser();