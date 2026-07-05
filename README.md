# ControlSV · Sistema de Control de Mantenimientos Vehiculares

Sistema web multi-empresa para gestión de flota vehicular: vehículos, conductores, mantenimientos preventivo/correctivo, inventario de repuestos, combustible, costos y reportes.

## 🚀 Quick start (modo prototipo)

El sistema funciona **sin configuración** usando un store local (localStorage) con datos de ejemplo. Para probarlo:

```bash
cd frontend
npm install
npm run dev
```

Abrir http://localhost:5173 e ingresar con alguna de las cuentas precargadas:

| Rol | Email | Password |
|---|---|---|
| Súper Admin | `admin@controlsv.sv` | `admin123` |
| Admin Empresa "El Sol" | `admin@sol.com` | `sol123` |
| Mecánico | `mecanico@sol.com` | `mec123` |
| Operador | `operador@sol.com` | `op123` |
| Admin Empresa "Logística" | `admin@logistica.com` | `log123` |

Para reiniciar los datos de ejemplo: en la consola del navegador ejecutar `localStorage.clear()` y recargar.

## 🔧 Conectar con Firebase (producción)

1. Crear un proyecto en https://console.firebase.google.com
2. Habilitar **Authentication** (método Email/Password)
3. Habilitar **Cloud Firestore** (modo producción o prueba)
4. Habilitar **Storage** (para fotos de vehículos)
5. Registrar una app web y copiar la configuración del SDK
6. Copiar `frontend/.env.example` a `frontend/.env.local` y completar:

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

Al reiniciar `npm run dev`, el sistema detecta las credenciales y usa Firestore en lugar del store local. Hay que aplicar las reglas de seguridad (`firestore.rules`, `storage.rules`) y los índices (`firestore.indexes.json`) con `firebase deploy --only firestore:rules,firestore:indexes,storage`.

## 📦 Despliegue a Firebase Hosting

```bash
npm install -g firebase-tools
cd frontend && npm run build
firebase login
firebase init hosting   # public dir: dist, SPA: yes
firebase deploy --only hosting
```

## 🏗️ Stack

- **Frontend**: React 18 + Vite + React Router v6 + TailwindCSS
- **Gráficos**: Recharts
- **PDF/Excel**: jsPDF + jspdf-autotable + SheetJS (xlsx)
- **Iconos**: lucide-react
- **Backend/BaaS**: Firebase (Firestore + Auth + Storage + Cloud Functions)

## 🧩 Módulos

1. **Dashboard** — KPIs, gráficos de flota y costos
2. **Vehículos** — ficha técnica, kilometraje, historial completo
3. **Conductores** — licencias con alerta de vencimiento
4. **Asignaciones** — vehículo ↔ conductor
5. **Mantenimientos** — órdenes preventivo/correctivo, consumo de repuestos y costos
6. **Inventario** — repuestos con alertas de stock mínimo
7. **Combustible** — cargas, cálculo de total, actualización de kilometraje
8. **Costos y facturación** — registro de gastos, exportación PDF
9. **Reportes** — filtros por fecha/vehículo, exportación Excel/PDF, gráficos
10. **Admin** (Súper Admin) — empresas, usuarios y roles

## 🔐 Roles

- **Súper Admin** — todo: empresas, usuarios globales
- **Admin de Empresa** — opera su empresa, gestiona usuarios de la misma
- **Mecánico/Técnico** — crea/edita órdenes de mantenimiento
- **Operador/Conductor** — registra combustible y kilometraje
- **Visualizador** — solo lectura (reportes y listados)

## 🗂️ Estructura

```
controlsv/
├── frontend/              # App React (Vite)
│   ├── src/
│   │   ├── components/    # UI reutilizables + layout
│   │   ├── context/      # AuthContext
│   │   ├── hooks/        # useCollection, useDoc
│   │   ├── pages/        # dashboard, admin, vehicles, drivers,
│   │   │                 #   maintenance, inventory, fuel, costs, reports
│   │   ├── services/     # firebase.js + db.js (abstracción Firestore/mock)
│   │   └── utils/        # format (es-SV), exports (PDF/Excel)
│   └── .env.example
├── functions/             # Cloud Functions (Node.js) — TODO producción
├── firestore.rules
├── firestore.indexes.json
└── storage.rules
```

## 🌐 Multi-tenant

Cada documento lleva `companyId`. Las reglas de Firestore validan que el usuario solo acceda a documentos de su empresa (excepto Súper Admin, que ve todo).

## 📝 Próximos pasos (modo producción)

- [ ] Implementar Cloud Functions para crear usuarios (Admin SDK) sin exponer permisos
- [ ] Sembrar Súper Admin inicial vía Cloud Function
- [ ] Subida real de fotos a Firebase Storage
- [ ] Notificaciones por email de mantenimientos próximos y stock bajo
- [ ] Plantillas de mantenimiento preventivo (cada X km)
- [ ] Code-splitting para reducir el bundle inicial
