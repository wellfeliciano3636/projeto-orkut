const {Pool} = require('pg');

module.exports = new Pool({
    ConnectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false,
    }
})