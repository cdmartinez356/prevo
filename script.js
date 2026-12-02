const formulario = document.getElementById("formulario");

const cliente = document.getElementById("cliente");
const monto = document.getElementById("monto");
const interes = document.getElementById("interes");
const plazo = document.getElementById("plazo");

const lista = document.getElementById("listaPrestamos");

const prestamos = [];

const MAX_CARACTERES = 30;

const LIMITES = {
    monto: { min: 1, max: 100000 },
    interes: { min: 0, max: 100 },
    plazo: { min: 1, max: 60 }
};

cliente.addEventListener("input", () => {
    cliente.value = cliente.value
        .replace(/[^A-Za-zÁÉÍÓÚáéíóúñÑ\s]/g, "")
        .replace(/\s+/g, " ")
        .slice(0, MAX_CARACTERES);
});

function controlarDecimal(input) {
    input.addEventListener("input", () => {
        let valor = input.value;

        valor = valor.replace(/[^0-9.]/g, "");

        const partes = valor.split(".");

        if (partes.length > 2) {
            valor = partes[0] + "." + partes[1];
        }

        if (partes[1]) {
            valor = partes[0] + "." + partes[1].slice(0, 2);
        }

        if (valor !== input.value) {
            input.value = valor;
        }
    });
}

controlarDecimal(monto);
controlarDecimal(interes);


plazo.addEventListener("input", () => {
    plazo.value = plazo.value.replace(/\D/g, "");
});

formulario.addEventListener("submit", function (e) {
    e.preventDefault();

    const nombre = cliente.value.trim();
    const montoValor = monto.value;
    const interesValor = interes.value;
    const plazoValor = plazo.value;

    // 🔹 VALIDACIONES

    if (nombre === "") {
        alert("El nombre es obligatorio");
        return;
    }

    if (nombre.length > MAX_CARACTERES) {
        alert("Máximo 30 caracteres en el nombre");
        return;
    }

    const regexNombre = /^[A-Za-zÁÉÍÓÚáéíóúñÑ\s]+$/;
    
    if (!regexNombre.test(nombre)) {
        alert("El nombre solo puede contener letras");
        return;
    }

    const regexDecimal = /^\d+(\.\d{1,2})?$/;

    if (!regexDecimal.test(montoValor)) {
        alert("Monto inválido (máx 2 decimales)");
        return;
    }

    if (!regexDecimal.test(interesValor)) {
        alert("Interés inválido (máx 2 decimales)");
        return;
    }

    const montoNum = Number(montoValor);
    const interesNum = Number(interesValor);
    const plazoNum = Number(plazoValor);

    if (isNaN(montoNum) || isNaN(interesNum) || isNaN(plazoNum)) {
        alert("Datos inválidos");
        return;
    }

    if (montoNum < LIMITES.monto.min || montoNum > LIMITES.monto.max) {
        alert(`Monto entre ${LIMITES.monto.min} y ${LIMITES.monto.max}`);
        return;
    }

    if (interesNum < LIMITES.interes.min || interesNum > LIMITES.interes.max) {
        alert(`Interés entre ${LIMITES.interes.min}% y ${LIMITES.interes.max}%`);
        return;
    }

    if (plazoNum < LIMITES.plazo.min || plazoNum > LIMITES.plazo.max) {
        alert(`Plazo entre ${LIMITES.plazo.min} y ${LIMITES.plazo.max} meses`);
        return;
    }

    // ✅ OBJETO
    const nuevoPrestamo = {
        cliente: nombre,
        monto: montoNum,
        interes: interesNum,
        plazo: plazoNum
    };

    // 🔥 CÁLCULOS
    const interesMensual = interesNum / 100 / 12;

    const total = montoNum + (montoNum * interesMensual * plazoNum);
    const cuota = total / plazoNum;

    nuevoPrestamo.total = total;
    nuevoPrestamo.cuota = cuota;

    prestamos.push(nuevoPrestamo);

    renderPrestamos();

    formulario.reset();
});

function renderPrestamos() {
    lista.innerHTML = "";

    prestamos.forEach(prestamo => {
        const fila = `
            <tr>
                <td>${prestamo.cliente}</td>
                <td>$${prestamo.monto.toFixed(2)}</td>
                <td>${prestamo.interes}% / ${prestamo.plazo}m</td>
                <td>$${prestamo.cuota.toFixed(2)}</td>
                <td>$${prestamo.total.toFixed(2)}</td>
            </tr>
        `;

        lista.innerHTML += fila;
    });
}