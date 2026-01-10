import axios from "axios";
import http from "../../JwtUtils/api";

class InformeServicio{

    allInforme(){
        return http.get('api/admin/v1/listInformes');
    }

    createInforme(datos){
        return http.post('api/admin/v1/createInforme', datos); 
    }

    respuestaInforme(id, estado, respuesta){
        return http.put('api/admin/v1/respuestaInforme', null,{
            params : {
                id: id,
                estado: estado,
                respuesta: respuesta
            }
        })
    }

}

export default new InformeServicio();