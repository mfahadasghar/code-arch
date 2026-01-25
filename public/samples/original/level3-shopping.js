// Level 3: Shopping Cart System
// Difficulty: Hard - Class with methods, multiple operations

class ShoppingCart {
  constructor() {
    this.items = [];
    this.discount = 0;
  }

  addItem(name, price, quantity) {
    this.items.push({
      name: name,
      price: price,
      quantity: quantity
    });
    return this;
  }

  removeItem(name) {
    this.items = this.items.filter(function(item) {
      return item.name !== name;
    });
    return this;
  }

  applyDiscount(percent) {
    this.discount = percent;
    return this;
  }

  getSubtotal() {
    var total = 0;
    for (var i = 0; i < this.items.length; i++) {
      total += this.items[i].price * this.items[i].quantity;
    }
    return total;
  }

  getTotal() {
    var subtotal = this.getSubtotal();
    var discountAmount = subtotal * (this.discount / 100);
    return subtotal - discountAmount;
  }

  getItemCount() {
    var count = 0;
    for (var i = 0; i < this.items.length; i++) {
      count += this.items[i].quantity;
    }
    return count;
  }
}

var cart = new ShoppingCart();
cart.addItem("Laptop", 999, 1)
    .addItem("Mouse", 29, 2)
    .addItem("Keyboard", 79, 1)
    .applyDiscount(10);

console.log("Items:", cart.getItemCount());
console.log("Subtotal: $" + cart.getSubtotal());
console.log("Total with 10% off: $" + cart.getTotal());
