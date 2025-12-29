import axios from "axios";
import http from "../../JwtUtils/api";

class InformeServicioUser{

    allInformeByUsuario(){
        return http.get('api/user/v1/mis-informes');
    }

    createInforme(datos){
        return http.post('api/user/v1/crear-informe', datos)
    }

}

export default new InformeServicioUser();