const express = require('express');
const app = express();
const port = 3000;  
const http = require('http');
const socketio = require('socket.io');
const path = require('path');


app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

const server = http.createServer(app);
const io = socketio(server);

io.on('connection', (socket) => {
//   console.log('New WebSocket connection with ID:', socket.id);
    // Listening for location data from client side (script.js)
    socket.on("send-location", (data) =>{
        // now broadcasting the received location data to all connected clients including sender using io.emit (ie: this will send data to all clients in frontend)
        io.emit("receive-location", {id: socket.id, ...data});
    })

    socket.on('disconnect', () => {
    //   when client disconnects 
    io.emit("user-disconnected", socket.id);
    });
});

app.get('/', (req, res) => {
  res.render('index.ejs');
});

server.listen(port, () => {
  console.log(`Server is running on port : ${port}`);
});