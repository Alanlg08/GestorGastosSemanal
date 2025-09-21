// Variables y selectores
const formulario = document.querySelector('#agregar-gasto');
const gastoListado = document.querySelector('#gastos ul');

// Eventos
eventListeners();
function eventListeners() {
    document.addEventListener('DOMContentLoaded', preguntarPresupuesto)
    formulario.addEventListener('submit', agregarGasto)
}

// Clases
class Presupuesto {
    constructor(presupuesto) {
        this.presupuesto = Number(presupuesto);
        this.restante = Number(presupuesto);
        this.gastos = [];
    }

    nuevoGasto(gasto) {
        this.gastos = [...this.gastos, gasto];
        this.calcularRestante();
    }

    calcularRestante() {
        const gastado = this.gastos.reduce((total, gasto) => total + gasto.cantidad, 0);
        this.restante = this.presupuesto - gastado;

    }

    eliminarGasto(id) {
        this.gastos = this.gastos.filter(gasto => gasto.id !== id);
        this.calcularRestante();
    }
}

let presupuesto

class UI {
    insertarPresupuesto(cantidad) {
        // Extrayendo los valores 
        const { presupuesto, restante } = cantidad;
        // agregando al HTML
        document.querySelector('#total').textContent = presupuesto;
        document.querySelector('#restante').textContent = restante; 
    }

    imprimirAlerta(mensaje, tipo) {
        // Crear el div
        const divMensaje = document.createElement('div');
        divMensaje.classList.add('text-center', 'alert');

        if (tipo === 'error') {
            divMensaje.classList.add('alert-danger');            
        } else {
            divMensaje.classList.add('alert-success');                       
        }

        // mensaje de error
        divMensaje.textContent = mensaje;
        // insertar en el HTML, insertBefore toma dos parametros, el primero el que se inserta y el segundo en que parte lo vamos a colocar
        document.querySelector('.primario').insertBefore(divMensaje, formulario);

        // quitar HTML
        setTimeout(() => {
            divMensaje.remove();
        }, 3000);
    }

    mostrarGastoListado(gastos) {
        this.limpiarHTML(); //Elimina el HTML previo
        // iterar sobre los gatros
        gastos.forEach(gasto => {
            const { cantidad, nombre, id } = gasto;
            // crear LI
            const nuevoGasto = document.createElement('li');
            nuevoGasto.className = 'list-group-item d-flex justify-content-between align-items-center';
            // los dos codigos de abajo hacen los MediaStreamAudioSourceNode, el de abajo es mas recomendabnle
            // nuevoGasto.setAttribute('data-id', id);
            nuevoGasto.dataset.id = id
            // Agregar el HTML del gasto
            nuevoGasto.innerHTML = `${nombre} <span class="badge badge-primary badge-pill">$ ${cantidad} </span>`;
            // Boton para borrar el gasto
            const btnBorrar = document.createElement('button');
            btnBorrar.classList.add('btn', 'btn-danger', 'borrar-gasto');
            btnBorrar.textContent = 'Borrar'
            btnBorrar.onclick = () => {
                eliminarGasto(id);
            }
            nuevoGasto.appendChild(btnBorrar);
            // Agregar al HTML
            gastoListado.appendChild(nuevoGasto);
        });
    }
    limpiarHTML() {
        while (gastoListado.firstChild) {
            gastoListado.removeChild(gastoListado.firstChild);
        }
    }
    actualizarRestante(restante) {
        document.querySelector('#restante').textContent = restante;
    }
    comprobarPResupuesto(presupuestoObj) {
        const { presupuesto, restante } = presupuestoObj;

        const restanteDiv = document.querySelector('.restante');
        // comprobar 25%
        if ((presupuesto / 4) > restante) {
            restanteDiv.classList.remove('alert-success', 'alert-warning');
            restanteDiv.classList.add('alert-danger');
        }
        // comprobar al gastar el 50%
        else if ((presupuesto / 2) > restante) {
            restanteDiv.classList.remove('alert-success', 'alert-danger');
            restanteDiv.classList.add('alert-warning');           
        }
        else {
            restanteDiv.classList.remove('alert-danger', 'alert-warning');
            restanteDiv.classList.add('alert-success');            
        }
        // si el total es 0 o menor
        if (restante <= 0) {
            ui.imprimirAlerta('El presupuesto se ha agotado', 'error');
            formulario.querySelector('button[type="submit"]').disabled = true;
        }
    }
}
// intanciamos
const ui = new UI();

// Funciones
// esta funcion agrega el prompt, las validaciones son para que en caso de mangar algo ErrorEvent, reinicie la pagina
function preguntarPresupuesto() {
    const presupuestoUsuario = prompt('¿Cual es tu presupuesto?');
    if (presupuestoUsuario === '' || presupuestoUsuario === null || isNaN(presupuestoUsuario) || presupuestoUsuario <= 0) {
        window.location.reload();
    }
    // Presupuesto valido
    presupuesto = new Presupuesto(presupuestoUsuario);
    ui.insertarPresupuesto(presupuesto);

}

function agregarGasto(e) {
    e.preventDefault();
    // leer datos del formulario
    const nombre = document.querySelector('#gasto').value;
    const cantidad = document.querySelector('#cantidad').value;

    // valdiar
    if (nombre === '' || cantidad === '') {
        ui.imprimirAlerta('Ambos campos son obligatorios', 'error');
        return;
    } else if (cantidad <= 0 || isNaN(cantidad)) {
        ui.imprimirAlerta('Cantidad no valida', 'error');
        return;
    }
    // Generar objeto con el gasto
    const gasto = { nombre, cantidad: Number(cantidad), id: Date.now() }
    // añade nuevo gasto
    presupuesto.nuevoGasto(gasto);
    // mensaje de okey
    ui.imprimirAlerta('Gasto agregado correctamente');   
    // imprimir los gastos
    const { gastos, restante } = presupuesto;
    ui.mostrarGastoListado(gastos);
    // pasar restante
    ui.actualizarRestante(restante);
    // comprobar presupuesto
    ui.comprobarPResupuesto(presupuesto);
    // reinicia el formulario
    formulario.reset();
  
}

function eliminarGasto(id) {
    presupuesto.eliminarGasto(id);
    const { gastos, restante } = presupuesto;
    ui.mostrarGastoListado(gastos);
     // pasar restante
    ui.actualizarRestante(restante);
    // comprobar presupuesto
    ui.comprobarPResupuesto(presupuesto);
}