const jwt = require("jsonwebtoken");

const auth = (req, res, next) => {
    const token = req.headers.authorization;
    

    if(!token){
        return res.status(401).json({
            mensagem: "Sem token"
        })
    }

    try {
        const decoded = jwt.verify(token.split("")[1], process.env.JWT_SECRET);

        req.usuario = decoded;
        console.log(req.usuario);
        next();
        
    } catch (error) {
        
        return res.status(401).json({
            mensagem: "Token invalido"
        })
    }
}

module.exports = auth;