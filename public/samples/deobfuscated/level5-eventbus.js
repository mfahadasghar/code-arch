/**
 * Core Event System Module
 * Implements an EventEmitter with middleware support, priority-based listeners,
 * one-time subscriptions, and a history buffer.
 */
const eventSystem = (function() {
  let eventRegistry = {};
  let middlewareStack = [];
  let eventHistory = [];
  const HISTORY_LIMIT = 100;

  /**
   * Registers a middleware function to intercept/modify event data.
   * @param {Function} middlewareFn - Function receiving the event object.
   */
  function use(middlewareFn) {
    if (typeof middlewareFn === 'function') {
      middlewareStack.push(middlewareFn);
    }
    return this;
  }

  /**
   * Subscribes a callback to an event.
   * @param {string} eventName
   * @param {Function} callback
   * @param {Object} options - { once: boolean, priority: number }
   */
  function on(eventName, callback, options = {}) {
    if (!eventRegistry[eventName]) {
      eventRegistry[eventName] = [];
    }

    const listener = {
      callback: callback,
      once: options.once || false,
      priority: options.priority || 0
    };

    eventRegistry[eventName].push(listener);

    // Sort listeners by priority (descending)
    eventRegistry[eventName].sort((a, b) => b.priority - a.priority);

    // Return an unsubscribe function
    return function unsubscribe() {
      const index = eventRegistry[eventName].indexOf(listener);
      if (index > -1) {
        eventRegistry[eventName].splice(index, 1);
      }
    };
  }

  /**
   * Subscribes a callback that executes only once.
   */
  function once(eventName, callback, options = {}) {
    options.once = true;
    return on(eventName, callback, options);
  }

  /**
   * Processes and triggers an event.
   * @param {string} eventName
   * @param {any} data
   */
  function emit(eventName, data) {
    let eventPayload = {
      event: eventName,
      data: data,
      timestamp: Date.now()
    };

    // Execute middleware stack
    for (let i = 0; i < middlewareStack.length; i++) {
      eventPayload = middlewareStack[i](eventPayload);
      if (!eventPayload) return false; // Middleware can cancel the event
    }

    // Maintain history buffer
    if (eventHistory.length > HISTORY_LIMIT) {
      eventHistory.shift();
    }
    eventHistory.push(eventPayload);

    if (!eventRegistry[eventName]) return true;

    const indicesToRemove = [];
    const listeners = eventRegistry[eventName];

    // Execute listeners
    for (let i = 0; i < listeners.length; i++) {
      const listener = listeners[i];
      listener.callback(eventPayload.data, eventPayload);
      
      if (listener.once) {
        indicesToRemove.push(i);
      }
    }

    // Cleanup 'once' listeners in reverse to maintain correct indices
    for (let i = indicesToRemove.length - 1; i >= 0; i--) {
      listeners.splice(indicesToRemove[i], 1);
    }

    return true;
  }

  /**
   * Retrieves event history, optionally filtered by name.
   */
  function getHistory(eventName) {
    if (!eventName) return eventHistory.slice();
    return eventHistory.filter(item => item.event === eventName);
  }

  /**
   * Clears listeners for a specific event or all events.
   */
  function clear(eventName) {
    if (eventName) {
      delete eventRegistry[eventName];
    } else {
      eventRegistry = {};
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

// Example Usage & Initialization

// 1. Add a global logger middleware
eventSystem.use(function(eventObj) {
  console.log('[LOG]', eventObj.event, eventObj.data);
  return eventObj;
});

// 2. Register persistent listener
eventSystem.on('user:login', function(data) {
  console.log('User logged in:', data.username);
});

// 3. Register one-time listener
eventSystem.once('user:firstVisit', function(data) {
  console.log('Welcome, first time visitor:', data.username);
});

// 4. Trigger events
eventSystem.emit('user:login', {
  username: 'john_doe',
  role: 'admin'
});

// First visit: listener triggers
eventSystem.emit('user:firstVisit', {
  username: 'jane_doe'
});

// Second visit: listener does not trigger (due to .once)
eventSystem.emit('user:firstVisit', {
  username: 'bob'
});

// 5. Output internal state
console.log('Event history count:', eventSystem.getHistory().length);
