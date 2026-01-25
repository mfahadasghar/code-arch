// Level 4: Simple Encryption/Decryption
// Difficulty: Expert - Bitwise operations, complex logic

function generateKey(seed) {
  var key = [];
  var current = seed;
  for (var i = 0; i < 8; i++) {
    current = (current * 1103515245 + 12345) & 0x7fffffff;
    key.push(current % 256);
  }
  return key;
}

function encrypt(message, key) {
  var result = [];
  for (var i = 0; i < message.length; i++) {
    var charCode = message.charCodeAt(i);
    var keyByte = key[i % key.length];
    var encrypted = charCode ^ keyByte;
    result.push(encrypted);
  }
  return result;
}

function decrypt(encrypted, key) {
  var result = "";
  for (var i = 0; i < encrypted.length; i++) {
    var keyByte = key[i % key.length];
    var decrypted = encrypted[i] ^ keyByte;
    result += String.fromCharCode(decrypted);
  }
  return result;
}

function arrayToHex(arr) {
  var hex = "";
  for (var i = 0; i < arr.length; i++) {
    hex += arr[i].toString(16).padStart(2, "0");
  }
  return hex;
}

var secretKey = generateKey(42);
var message = "Hello, Secret World!";
var encrypted = encrypt(message, secretKey);
var decrypted = decrypt(encrypted, secretKey);

console.log("Original:", message);
console.log("Encrypted:", arrayToHex(encrypted));
console.log("Decrypted:", decrypted);
console.log("Match:", message === decrypted);
