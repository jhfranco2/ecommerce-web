# Ecommerce Web

Aplicación web para la prueba técnica PRT-209 – Ingeniero de Desarrollo. Permite a los clientes consultar productos, realizar compras normales y aleatorias y revisar su historial. El administrador puede gestionar usuarios, catálogo, inventarios, promociones, órdenes, reportes y auditoría.

**Backend:** [ecommerce-api](https://github.com/jhfranco2/ecommerce-api) · **Rama de entrega:** `main`.

## 1. Tecnologías

| Tecnología | Uso |
| --- | --- |
| Angular 21.2 | Aplicación SPA con componentes standalone |
| TypeScript 5.9 | Tipado de modelos y servicios |
| Angular Material / CDK | Componentes visuales y navegación adaptable |
| Signals y RxJS 7.8 | Estado de interfaz y operaciones asíncronas |
| Angular Forms | Formularios y validaciones |
| Vitest | Pruebas unitarias y de componentes |
| Node.js 22 / npm | Instalación y compilación |
| Docker / Nginx | Publicación de archivos estáticos y proxy inverso |

## 2. Ejecución rápida con Docker (recomendada)

### Requisitos

- Git y acceso a los repositorios de backend y frontend.
- Docker Desktop o Docker Engine con Docker Compose v2, en ejecución y con contenedores Linux.
- Puertos `8080` y `4200` disponibles en el equipo.

Con esta alternativa no se necesita instalar Node.js, Angular CLI, Java, Maven ni MySQL localmente.

### 2.1. Iniciar el backend primero

Desde una carpeta de trabajo:

```bash
git clone -b main https://github.com/jhfranco2/ecommerce-api.git
cd ecommerce-api
```

Crear `.env` a partir de `.env.example`:

```powershell
Copy-Item .env.example .env
```

En Linux/macOS utilizar `cp .env.example .env`.

Completar las contraseñas de MySQL, la clave JWT Base64 y las credenciales administrativas conforme al [README del backend](https://github.com/jhfranco2/ecommerce-api/blob/main/README.md). Mantener el puerto estándar `8080`.

```bash
docker compose up -d --build
docker compose ps
```

Esperar a que la API esté disponible en <http://localhost:8080/actuator/health>. Este paso crea también la red Docker utilizada por el frontend.

### 2.2. Iniciar el frontend

Desde la misma carpeta de trabajo (fuera de `ecommerce-api`):

```bash
git clone -b main https://github.com/jhfranco2/ecommerce-web.git
cd ecommerce-web
docker compose up -d --build
docker compose ps
```

Abrir <http://localhost:4200>.

Iniciar sesión con el correo y la contraseña del administrador definidos en el `.env` del backend. Los clientes se registran desde <http://localhost:4200/auth/register>.

El `Dockerfile` utiliza Node.js 22 para ejecutar `npm ci` y compilar Angular. La imagen final utiliza Nginx 1.28 para servir únicamente los archivos estáticos generados. No es necesario ejecutar `npm start` cuando el frontend está en Docker.

## 3. Proxy inverso y comunicación con la API

```text
Navegador (http://localhost:4200)
            |
       Nginx :80
       /         \
 Archivos       /api/v1/**
 Angular             |
                api:8080
                Spring Boot
                     |
                 db:3306
                   MySQL
```

La aplicación utiliza una ruta relativa para todas las operaciones de negocio:

```typescript
apiUrl: '/api/v1'
```

Esto permite que el navegador consulte el mismo origen que sirve el frontend. En Docker, `nginx.conf` reenvía las rutas `/api/` hacia `http://api:8080` conservando la ruta original. En desarrollo, `proxy.conf.json` dirige las mismas peticiones a `http://127.0.0.1:8080`.

| Archivo | Responsabilidad |
| --- | --- |
| `Dockerfile` | Construcción multietapa de Angular y Nginx. |
| `compose.yaml` | Publicación local del puerto 4200 y conexión a la red externa `ecommerce_ecommerce-network`. |
| `nginx.conf` | Proxy inverso y soporte de navegación SPA mediante `try_files`. |
| `proxy.conf.json` | Proxy del servidor de desarrollo de Angular. |
| `src/environments/environment.ts` | URL relativa de la API. |

No se requiere desactivar CORS ni Spring Security. El proxy evita las solicitudes entre orígenes diferentes en la configuración estándar.

Para comprobar la comunicación sin autenticación:

```powershell
curl.exe -i http://localhost:4200/api/v1/products
```

En Linux/macOS utilizar `curl -i` en lugar de `curl.exe`. La respuesta esperada es HTTP `401 Unauthorized`, que indica que la petición llega al recurso protegido. El inicio de sesión y la consulta de catálogo permiten verificar después el flujo autenticado.

## 4. Ejecución en modo desarrollo (opcional)

Se recomienda Node.js 22 LTS actualizado, como mínimo 22.12, y npm. El proyecto declara Angular 21 y utiliza npm como gestor de paquetes. No es necesario instalar Angular CLI globalmente.

Con el backend disponible en `http://127.0.0.1:8080`, detener el contenedor web si ocupa el puerto 4200:

```bash
docker compose stop web
npm ci
npm start
```

Abrir <http://localhost:4200>. Angular utiliza automáticamente `proxy.conf.json` mediante su configuración en `angular.json`.

## 5. Organización del código

```text
src/app/
├── core/                  # Seguridad, interceptores, modelos y layout
├── features/
│   ├── auth/              # Registro e inicio de sesión
│   ├── products/          # Catálogo y administración de productos
│   ├── inventory/         # Existencias y movimientos
│   ├── orders/            # Carrito, compras e histórico
│   ├── promotions/        # Ventanas promocionales
│   ├── users/             # Gestión de usuarios y perfil
│   ├── reports/           # Panel administrativo y reportes
│   └── audit/             # Trazabilidad de operaciones
└── shared/                # Componentes, estilos y utilidades reutilizables
```

La organización se basa en funcionalidades de negocio. Los modelos TypeScript representan el contrato REST; los servicios encapsulan el acceso HTTP y los componentes gestionan la interacción y presentación. Se reutilizan componentes de búsqueda y utilidades de paginación. Las rutas se cargan bajo demanda y se protegen mediante guards.

## 6. Funcionalidades y navegación

| Ruta | Funcionalidad | Acceso |
| --- | --- | --- |
| `/auth/login` | Inicio de sesión | Público |
| `/auth/register` | Registro de clientes | Público |
| `/catalog` | Catálogo, filtros y disponibilidad | Autenticado |
| `/catalog/:productId` | Detalle de producto | Autenticado |
| `/cart` | Carrito y compra normal/aleatoria | Autenticado |
| `/orders` | Historial de pedidos | Autenticado |
| `/profile` | Perfil del usuario | Autenticado |
| `/admin` | Panel administrativo | ADMIN |
| `/admin/products` | Crear, consultar, editar, desactivar y reactivar productos | ADMIN |
| `/admin/inventory` | Entradas, ajustes e histórico de movimientos | ADMIN |
| `/admin/users` | Consultar, editar y desactivar cuentas | ADMIN |
| `/admin/promotions` | Crear y editar promociones | ADMIN |
| `/admin/orders` | Pedidos de todos los usuarios | ADMIN |
| `/admin/reports` | Productos activos y rankings | ADMIN |
| `/admin/audit` | Consulta de auditoría y cambios | ADMIN |

El registro de nuevas cuentas se realiza desde el formulario público; la administración de usuarios gestiona las cuentas existentes. El catálogo muestra los productos activos y deshabilita la incorporación al carrito de productos agotados.

La sesión utiliza JWT Bearer y `sessionStorage`. El interceptor añade la autorización a las peticiones de la API; los guards restringen la navegación según el rol. Las restricciones del frontend complementan, pero no reemplazan, la autorización del backend.

## 7. Guía de validación funcional

El siguiente escenario permite comprobar las principales reglas de negocio en una base de datos recién inicializada.

### 7.1. Preparación administrativa

Iniciar sesión como administrador y crear los siguientes productos. A continuación, registrar una entrada de inventario (`RECEIPT`) para cada uno desde la pantalla Inventario.

| SKU | Producto | Precio COP | Entrada |
| --- | --- | ---: | ---: |
| TEC-001 | Teclado | 100.000 | 10 |
| MOU-001 | Mouse | 50.000 | 20 |
| MON-001 | Monitor | 400.000 | 5 |

Antes de cargar existencias, verificar que cada producto nuevo tiene stock cero. Registrar tres clientes de prueba desde la página de registro, utilizando correos únicos y contraseñas propias.

### 7.2. Compras sin promoción

Como primer cliente, realizar tres compras **independientes**: un mouse, un teclado y un mouse. Verificar que no se aplique descuento y que el total de cada orden sea $50.000, $100.000 y $50.000 COP, respectivamente.

### 7.3. Promoción y cliente frecuente

Como administrador, crear una promoción cuya fecha de inicio sea anterior al momento actual y cuya fecha de fin sea posterior. Configurar 10% de descuento normal, 50% aleatorio y 5% adicional por frecuencia.

| Caso | Resultado esperado |
| --- | --- |
| Segundo cliente compra un teclado | 10% de descuento; total $90.000 COP. |
| Tercer cliente realiza una compra aleatoria desde Carrito | 50% de descuento; el subtotal depende de la selección automática. |
| Primer cliente compra un mouse (cuarta orden) | 15% total de descuento; total $42.500 COP. |

La compra aleatoria no necesita productos seleccionados previamente en el carrito. El backend determina los productos, el inventario, el precio y los descuentos definitivos. No se realiza ningún cobro real.

### 7.4. Verificaciones adicionales

| Comprobación | Resultado esperado |
| --- | --- |
| Histórico de cliente | Solo muestra sus propias órdenes. |
| Histórico administrativo | Muestra las órdenes de todos los usuarios. |
| Inventario | Descuenta unidades vendidas y registra movimientos `SALE`. |
| Ajuste que deja stock negativo | Operación rechazada. |
| Reportes | Ranking de unidades vendidas, ranking de compradores por órdenes y catálogo activo. |
| Auditoría | Registra acciones y permite consultar cambios. |
| Producto desactivado | Desaparece del catálogo de clientes; puede consultarse con el filtro administrativo. |
| Usuario desactivado | No puede iniciar sesión. |
| Cliente accede a `/admin/products` | Navegación rechazada; redirección al catálogo. |
| Cliente consulta directamente `GET /api/v1/users` | HTTP `403 Forbidden`. |

## 8. Compilación y pruebas

Para estas operaciones locales se requiere Node.js y npm.

```bash
npm ci
npm run build
npm run test:ci
npm run test:coverage
```

- `build`: compila la aplicación de producción en `dist/`.
- `test:ci`: ejecuta las pruebas sin modo de observación.
- `test:coverage`: ejecuta las pruebas y genera el informe de cobertura en `coverage/`.

Las pruebas automatizadas complementan la validación manual de los flujos integrados con Spring Boot y MySQL. No se necesita un backend activo para las pruebas unitarias que simulan sus dependencias.

## 9. Operación y solución de problemas

```bash
docker compose ps
docker compose logs --tail=100 web
docker compose up -d --build
```

- **Puerto 4200 ocupado:** detener `npm start` u otro proceso que utilice ese puerto antes de iniciar el contenedor.
- **Red externa no encontrada:** iniciar primero el Docker Compose de `ecommerce-api`.
- **HTTP 502 desde Nginx:** verificar que la API esté en ejecución y disponible; si se recreó el contenedor de backend, ejecutar `docker compose restart web`.
- **API no disponible en modo desarrollo:** verificar el puerto 8080 y el archivo `proxy.conf.json`.
- **Detener la solución:** ejecutar `docker compose down` primero en el frontend y luego en el backend. No eliminar el volumen de MySQL si se desea conservar las operaciones registradas.

## 10. Alcance

La entrega se orienta a ejecución local reproducible mediante Docker. La solución no integra una pasarela de pagos, un servidor público ni un proceso de despliegue productivo. La configuración de Nginx proporciona soporte SPA y proxy inverso para el entorno de evaluación.
