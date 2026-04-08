const joi = require('joi');

const postSchema = joi.object({
    titulo: joi.string().min(3).required().messages({
        "string.empty": "o titolo e obrigatorio",
        "string.min": "o titulo deve conter pelo menos 3 caracteres",
        "any.required": "o titulo e obrigatorio",
    }),
    conteudo: joi.string().min(5).required().messages({
        "string.empty": "o conteudo e obrigatorio",
        "string.min": "o conteudo deve conter pelo menos 5 caracteres",
        "any.required": "o conteudo e obrigatorio",
    }),
    // usuario_id: joi.number().integer().required().messages({
    //     "number.base": "o usuario_id deve ser um numero",
    //     "number.integer": "o usuario_id deve ser um numero inteiro",
    //     "any.required": "o usuario_id e obrigatorio",
    // }),
});

function validarPost(req, res, next) {
    const {error} = postSchema.validate(req.body, {abortEarly: false})
    if (error){
        console.log(error);
        return res.status(400).json({
            error: error.details.map(e => e.message)
        });
    }
    next();
}

module.exports = validarPost;

