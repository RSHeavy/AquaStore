// Reglas compartidas entre registro y perfil.
window.Validaciones = Object.freeze({
    requisitosContrasena: [
        ["longitud", "Al menos 8 caracteres", (valor) => valor.length >= 8],
        ["mayuscula", "Una letra mayúscula", (valor) => /[A-ZÁÉÍÓÚÑ]/.test(valor)],
        ["minuscula", "Una letra minúscula", (valor) => /[a-záéíóúñ]/.test(valor)],
        ["numero", "Un número", (valor) => /\d/.test(valor)],
        ["especial", "Un carácter especial", (valor) => /[^A-Za-zÁÉÍÓÚÑáéíóúñ\d]/.test(valor)]
    ],
    nombre(valor) {
        const nombre = valor.trim();
        return nombre.length > 0 && nombre.length <= 50;
    },
    correo(valor) {
        const correo = valor.trim();
        return correo.length <= 50 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
    },
    telefono(valor) {
        return /^[0-9]{10}$/.test(valor.trim());
    },
    contrasena(valor) {
        return this.requisitosContrasena.every(([, , comprobar]) => comprobar(valor));
    },
    confirmacion(valor, contrasena) {
        return valor === contrasena;
    },
    fecha(valor) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
        const [anio, mes, dia] = valor.split("-").map(Number);
        const fecha = new Date(Date.UTC(anio, mes - 1, dia));
        
        return fecha.getUTCFullYear() === anio
            && fecha.getUTCMonth() === mes - 1
            && fecha.getUTCDate() === dia;
    }
});
