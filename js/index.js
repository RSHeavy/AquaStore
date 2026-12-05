const btnMasInfo = document.getElementById('btnMasInfo');
const TarjetaInformacion = document.getElementById('more-info');

btnMasInfo.addEventListener('click', function() {
    TarjetaInformacion.hidden = !TarjetaInformacion.hidden;

    if (!TarjetaInformacion.hidden) {
        btnMasInfo.textContent = "Mostrar menos";
    } else{
        btnMasInfo.textContent = "Conoce más de nosotros";
    }
});

