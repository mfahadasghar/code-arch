// Level 5: Event Bus with Middleware
// Difficulty: Extreme - Closures, callbacks, async patterns

var EventBus = (function() {
  var listeners = {};
  var middlewares = [];
  var eventHistory = [];
  var maxHistory = 100;

  function use(middleware) {
    if (typeof middleware === "function") {
      middlewares.push(middleware);
    }
    return this;
  }

  function on(event, callback, options) {
    options = options || {};
    if (!listeners[event]) {
      listeners[event] = [];
    }
    var listener = {
      callback: callback,
      once: options.once || false,
      priority: options.priority || 0
    };
    listeners[event].push(listener);
    listeners[event].sort(function(a, b) {
      return b.priority - a.priority;
    });
    return function unsubscribe() {
      var index = listeners[event].indexOf(listener);
      if (index > -1) {
        listeners[event].splice(index, 1);
      }
    };
  }

  function once(event, callback, options) {
    options = options || {};
    options.once = true;
    return on(event, callback, options);
  }

  function emit(event, data) {
    var payload = { event: event, data: data, timestamp: Date.now() };

    for (var i = 0; i < middlewares.length; i++) {
      payload = middlewares[i](payload);
      if (!payload) return false;
    }

    eventHistory.push(payload);
    if (eventHistory.length > maxHistory) {
      eventHistory.shift();
    }

    if (!listeners[event]) return true;

    var toRemove = [];
    for (var j = 0; j < listeners[event].length; j++) {
      var listener = listeners[event][j];
      listener.callback(payload.data, payload);
      if (listener.once) {
        toRemove.push(j);
      }
    }

    for (var k = toRemove.length - 1; k >= 0; k--) {
      listeners[event].splice(toRemove[k], 1);
    }

    return true;
  }

  function getHistory(event) {
    if (!event) return eventHistory.slice();
    return eventHistory.filter(function(e) {
      return e.event === event;
    });
  }

  function clear(event) {
    if (event) {
      delete listeners[event];
    } else {
      listeners = {};
    }
  }

  return {
    use: use,
    on: on,
    once: once,
    emit: emit,
    getHistory: getHistory,
    clear: clear
  };
})();

// Usage example
EventBus.use(function(payload) {
  console.log("[LOG]", payload.event, payload.data);
  return payload;
});

EventBus.on("user:login", function(data) {
  console.log("User logged in:", data.username);
});

EventBus.once("user:firstVisit", function(data) {
  console.log("Welcome, first time visitor:", data.username);
});

EventBus.emit("user:login", { username: "john_doe", role: "admin" });
EventBus.emit("user:firstVisit", { username: "jane_doe" });
EventBus.emit("user:firstVisit", { username: "bob" }); // Won't trigger (once)

console.log("Event history count:", EventBus.getHistory().length);
