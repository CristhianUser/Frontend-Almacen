import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import AuthLogin from './Vista/auth/login'
import AuthRegistro from './Vista/auth/registro'
import ProductoCreate from './Vista/admin/pageProducto'
import RoleGuard from './Context/roleguard'
import ProductoList from './Vista/admin/pageListProductos'
import UsuarioList from './Vista/admin/pageListUsuarios'
import InformeCreate from './Vista/admin/pageInforme'
import InformeList from './Vista/admin/pageListInformes'
import ActualizarProducto from './Vista/admin/pageActualizarProducto'
import ListaActivoByUsuario from './Vista/usuario/pageListProductosUsu'
import CrearInforme from './Vista/usuario/pageCrearInforme'
import ListInformeByUsuario from './Vista/usuario/pageListInformesUsu'
import CrearActivoByUsuario from './Vista/usuario/pageCrearProducto'
import ProfileAdmin from './Vista/admin/profileAdmin'
import ProfileUser from './Vista/usuario/profileUser'
import HistorialProducto from './Vista/admin/pageHistorialProducto'
import './Styles/global.css'


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route exact path="/login" element={<AuthLogin />}></Route>
        <Route exact path="/registro" element={<AuthRegistro />}></Route>
        <Route element={<RoleGuard requiredRoles={['USER']} />}>
          <Route exact path="/user/profile" element={<ProfileUser />}></Route>
          <Route exact path="/user/crear-activo" element={<CrearActivoByUsuario />}></Route>
          <Route exact path="/user/mis-activos" element={<ListaActivoByUsuario />}></Route>
          <Route exact path="/user/crear-informe" element={<CrearInforme />}></Route>
          <Route exact path="user/mis-informes" element={<ListInformeByUsuario />}></Route>
        </Route>
        <Route element={<RoleGuard requiredRoles={['ADMIN']} />}>
          <Route exact path="/admin/profile" element={<ProfileAdmin />}></Route>
          <Route exact path="admin/Crear-Activo" element={<ProductoCreate />}></Route>
          <Route exact path="/admin/historial-activo/:id" element={<HistorialProducto />}></Route>
          <Route exact path="admin/activo/editar/:id" element={<ActualizarProducto />}></Route>
          <Route exact path="/crearInforme" element={<InformeCreate />} ></Route>
          <Route exact path="admin/Lista-Activos" element={<ProductoList />}></Route>
          <Route exact path="admin/Lista-Usuarios" element={<UsuarioList />}></Route>
          <Route exact path="admin/Lista-Informes" element={<InformeList />}></Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

export default App
