// clientes/clinica.js
function processarResposta(texto, plataforma, idUsuario) {
    if (texto.match(/oi|ola/i)) {
        return "🏥 Clínica Saúde. Digite 1 para Agendar.";
    }
    return null;
}
module.exports = { processarResposta };