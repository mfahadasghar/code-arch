// Level 2: User Authentication Validator
// Difficulty: Medium - String encoding + decoder function

function createUser(username, password) {
  return {
    username: username,
    password: password
  };
}

function validateUser(user) {
  if (user.username.length < 3) {
    return "Username too short";
  }
  if (user.password.length < 8) {
    return "Password too weak";
  }
  if (user.username === "admin" && user.password === "secret123") {
    return "Authentication successful";
  }
  return "Invalid credentials";
}

var testUser = createUser("admin", "secret123");
console.log(validateUser(testUser));
