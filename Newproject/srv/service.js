const cds = require('@sap/cds');
const bcrypt = require('bcrypt');

// The class name should ideally match the service name
class BlogService extends cds.ApplicationService {
    async init() {
        const { Users } = this.entities;

        this.on('login', async (req) => {
            const { email, password } = req.data;
            
            // Your logic...
            const user = await SELECT.one.from('my.blog.User')
                .columns('ID', 'email', 'passwordHash')
                .where({ email });

            if (!user) return req.reject(401, 'Authentication failed');

            const isValid = await bcrypt.compare(password, user.passwordHash);
            if (!isValid) return req.reject(401, 'Authentication failed');

            return SELECT.one.from(Users).where({ ID: user.ID });
        });

        return super.init(); // Important: super.init() returns a promise
    }
}

module.exports = BlogService; // Direct export