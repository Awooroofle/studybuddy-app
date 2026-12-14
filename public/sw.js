// public/sw.js

self.addEventListener('push', function (event) {
  // Parse the notification payload sent from our Next.js backend
  const data = event.data ? event.data.json() : { title: 'StudyBuddy', body: 'You have an upcoming event!' };
  
  const options = {
    body: data.body,
    icon: '/favicon.ico', // You can replace this with your app's logo path later
    badge: '/favicon.ico',
    vibrate: [200, 100, 200], // Makes Android phones vibrate in a pattern
    data: { url: '/' } // Tells the notification where to go when clicked
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window' }).then(windowClients => {
      // If the app is already open, focus it. Otherwise, open a new window.
      for (var i = 0; i < windowClients.length; i++) {
        var client = windowClients[i];
        if (client.url === '/' && 'focus' in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow('/');
    })
  );
});
