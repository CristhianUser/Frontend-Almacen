import axios from "axios";
import http from "../../JwtUtils/api";

class productoServicio {
    
    allProductos(search = ""){
        return http.get('api/admin/v1/listProductos',{
            params:{search: search}
        });
    }
    
    findById(id){
        return http.get(`api/admin/v1/producto/${id}`);
    }        

    createProducto(datos){
        return http.post('api/admin/v1/createProducto', datos);
    }

    updateProducto(id, datos){
        return http.post(`api/admin/v1/producto/actualizar/${id}`, datos);
    }

    deleteProducto(id){
        return http.patch(`api/admin/v1/producto/eliminar/${id}`)
    }

    historialProducto(id){
        return http.get(`api/admin/v1/historial-producto/${id}`)
    }

}

export default new productoServicio();