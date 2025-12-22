import axios from "axios";
import http from "../../JwtUtils/api";

class InformeServicio{

    allInforme(){
        return http.get('api/admin/v1/listInformes');
    }

    createInforme(datos){
        return http.post('api/admin/v1/createInforme', datos); 
    }

}

export default new InformeServicio();