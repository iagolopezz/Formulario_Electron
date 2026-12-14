const campos = ['nombre', 'email', 'pais'];
const formulario = document.getElementById('form-registro');

if (formulario) {
    formulario.addEventListener('submit', async evento => {
        evento.preventDefault();
        const boton = formulario.querySelector('button');
        const error = document.getElementById('error');
        boton.disabled = true;
        error.hidden = true;
        const datos = { terminos: document.getElementById('terminos').checked };
        for (const campo of campos) {
            datos[campo] = document.getElementById(campo).value.trim();
        }
        try {
            const respuesta = await fetch('/api/registros', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(datos)
            });
            if (respuesta.status !== 201) throw new Error();
        } catch {
            error.textContent = 'No se pudo confirmar el registro. Comprueba la conexión con MongoDB e inténtalo de nuevo.';
            error.hidden = false;
            boton.disabled = false;
            return;
        }
        sessionStorage.setItem('resumen', JSON.stringify(datos));
        location.assign(formulario.action);
    });
} else {
    const datos = JSON.parse(sessionStorage.getItem('resumen'));
    if (!datos) {
        location.replace('index.html');
    } else {
        for (const campo of campos) {
            document.getElementById('res-' + campo).textContent = datos[campo];
        }
    }
}
