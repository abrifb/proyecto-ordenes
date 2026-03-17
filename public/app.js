const url = "http://localhost:3000/api";

// MENSAJES
function mostrarError(error) {
    alert("❌ " + error.message);
}

function mostrarExito(msg) {
    alert("✅ " + msg);
}

// PRODUCTOS
async function cargarProductos() {
    try {
        const res = await fetch(url + "?filtro=productos");
        const data = await res.json();

        const lista = document.getElementById("lista");
        lista.innerHTML = "";

        data.forEach(p => {
            lista.innerHTML += `
            <li>
                <strong>${p.nombre}</strong><br>
                💰 $${p.precio}<br>
                📦 Stock: ${p.stock}
            </li>`;
        });

    } catch (error) {
        mostrarError(error);
    }
}


// ÓRDENES POR RUT

async function buscarOrdenes() {
    try {
        const rut = document.getElementById("rut").value;

        if (!rut) {
            alert("Ingresa un RUT");
            return;
        }

        const res = await fetch(url + `?filtro=ordenes&rut=${rut}`);
        const data = await res.json();

        const lista = document.getElementById("ordenes");
        lista.innerHTML = "";

        if (data.length === 0) {
            lista.innerHTML = "<li>No hay órdenes</li>";
            return;
        }

        data.forEach(o => {
            lista.innerHTML += `
            <li>
                🧾 Orden #${o.id_orden}<br>
                📅 ${new Date(o.fecha).toLocaleString()}
            </li>`;
        });

    } catch (error) {
        mostrarError(error);
    }
}

// CARGAR DIRECCIONES + PRODUCTOS

async function cargarDirecciones() {
    try {
        const rut = document.getElementById("rutOrden").value;

        if (!rut) {
            alert("Ingresa el RUT");
            return;
        }

        const resDir = await fetch(url + `?filtro=direcciones&rut=${rut}`);
        const direcciones = await resDir.json();

        const select = document.getElementById("direcciones");
        select.innerHTML = "";

        direcciones.forEach(d => {
            select.innerHTML += `<option value="${d.id_direccion}">${d.direccion}</option>`;
        });

        const resProd = await fetch(url + "?filtro=productos");
        const productos = await resProd.json();

        const cont = document.getElementById("productos");
        cont.innerHTML = "";

        productos.forEach(p => {
            cont.innerHTML += `
            <div>
                <strong>${p.nombre}</strong> (Stock: ${p.stock})
                <input type="number" min="0" value="0" id="prod-${p.id_producto}">
            </div>`;
        });

    } catch (error) {
        mostrarError(error);
    }
}

// CREAR ORDEN

async function crearOrden() {
    try {
        const rut = document.getElementById("rutOrden").value;
        const direccion = document.getElementById("direcciones").value;

        if (!rut || !direccion) {
            alert("Completa todos los campos");
            return;
        }

        const resProd = await fetch(url + "?filtro=productos");
        const productos = await resProd.json();

        let lista = [];

        productos.forEach(p => {
            const input = document.getElementById(`prod-${p.id_producto}`);
            if (input && input.value > 0) {
                lista.push({
                    id_producto: p.id_producto,
                    cantidad: Number(input.value)
                });
            }
        });

        if (lista.length === 0) {
            alert("Selecciona al menos un producto");
            return;
        }

        const res = await fetch("http://localhost:3000/orden", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ rut, direccion, productos: lista })
        });

        const data = await res.json();

        if (data.ok) {
            mostrarExito(data.mensaje);
        } else {
            mostrarError(data);
        }

    } catch (error) {
        mostrarError(error);
    }
}


// FUNCIONES EXTRA
async function cargarClientes() {
    const res = await fetch(url + "?filtro=clientes");
    const data = await res.json();
    alert(JSON.stringify(data, null, 2));
}

async function buscarCliente() {
    const rut = prompt("Ingrese RUT");
    const res = await fetch(url + `?filtro=clientes&rut=${rut}`);
    const data = await res.json();
    alert(JSON.stringify(data, null, 2));
}

async function buscarProductoPorId() {
    const id = prompt("Ingrese ID producto");
    const res = await fetch(url + `?filtro=productos&id=${id}`);
    const data = await res.json();
    alert(JSON.stringify(data, null, 2));
}

async function productosPorOrden() {
    const id = prompt("Ingrese ID orden");
    const res = await fetch(url + `?filtro=productos&orden=${id}`);
    const data = await res.json();
    alert(JSON.stringify(data, null, 2));
}

async function despachoPorOrden() {
    const id = prompt("Ingrese ID orden");
    const res = await fetch(url + `?filtro=despachos&orden=${id}`);
    const data = await res.json();
    alert(JSON.stringify(data, null, 2));
}