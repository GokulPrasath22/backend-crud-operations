const bcrypt = require('bcrypt');
const password = 'Gokul@1357'; // Change this
bcrypt.hash(password, 10).then(console.log);