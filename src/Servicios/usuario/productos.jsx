import axios from "axios";
import http from "../../JwtUtils/api"

class ProductoServicioUser{

    allProductosByUsuario(){
        return http.get('api/user/v1/mis-activos');
    }

}

export default new ProductoServicioUser();