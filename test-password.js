const bcrypt = require('bcrypt');

const hash = '$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcg7b3XeKeUxWDeS5b.0HUK2DW6';
const password = 'password123';

bcrypt.compare(password, hash).then((result) => {
  console.log('Password match:', result);
}).catch((err) => {
  console.error('Error:', err);
});
